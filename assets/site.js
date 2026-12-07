(() => {
  'use strict';
  const root = document.documentElement;
  const text = JSON.parse(document.getElementById('interface-text').textContent);
  const key = 'loomsenti.preferences';
  const allowedSizes = ['1','1.25','1.5'];
  const allowedSpeeds = ['0.75','1','1.25','1.5'];
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch { saved = null; }
  const preferences = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  function save() {
    try { localStorage.setItem(key, JSON.stringify(preferences)); } catch { /* Controls still work. */ }
  }

  const languageLinks = [...document.querySelectorAll('[data-language]')];
  const preferredLanguage = languageLinks.find(link => link.dataset.language === preferences.language);
  if (root.lang === 'en' && preferredLanguage && preferredLanguage.dataset.language !== 'en' &&
      !location.hash && !location.search && !document.referrer.startsWith(location.origin + '/')) {
    location.replace(preferredLanguage.href);
  } else {
    preferences.language = root.lang;
    save();
  }
  for (const link of languageLinks) {
    link.addEventListener('click', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      preferences.language = link.dataset.language;
      save();
      if (location.hash) link.hash = location.hash;
    });
    window.addEventListener('hashchange', () => { link.hash = location.hash; });
    if (location.hash) link.hash = location.hash;
  }

  const settings = document.querySelector('[data-accessibility]');
  const contrast = document.getElementById('contrast');
  const size = document.getElementById('text-size');
  contrast.checked = preferences.contrast === true;
  size.value = allowedSizes.includes(preferences.size) ? preferences.size : '1';
  function applySettings() {
    root.dataset.contrast = contrast.checked ? 'high' : 'standard';
    root.style.fontSize = Number(size.value) * 100 + '%';
  }
  settings.hidden = false;
  applySettings();
  contrast.addEventListener('change', () => {
    preferences.contrast = contrast.checked;
    applySettings();
    save();
  });
  size.addEventListener('change', () => {
    preferences.size = size.value;
    applySettings();
    save();
  });

  const supportsSpeech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const engine = supportsSpeech ? window.speechSynthesis : null;
  // Let the browser load its available voices before a visitor presses Play.
  engine?.getVoices();
  const locale = {en:'en',ru:'ru-RU'}[root.lang];
  const segmenter = locale && typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(locale,{granularity:'sentence'}) : null;
  let active = null;
  let utterance = null;
  let index = 0;
  let mode = 'idle';
  let speedChangedWhilePaused = false;

  const players = [...document.querySelectorAll('[data-player]')].map(node => {
    const article = node.closest('article');
    const recording = node.querySelector('audio');
    const narrate = recording ? [] : [...article.querySelectorAll('[data-narration] p')].flatMap(p => {
      const copy = p.textContent.trim();
      if (!segmenter) return (copy.match(/[^.!?]+[.!?]+|[^.!?]+$/gu) ?? []).map(line => line.trim());
      return [...segmenter.segment(copy)].map(part => part.segment.trim());
    }).filter(Boolean);
    return {
      node, article, narrate, recording,
      play:node.querySelector('[data-play]'),
      pause:node.querySelector('[data-pause]'),
      replay:node.querySelector('[data-replay]'),
      speed:node.querySelector('[data-speed]'),
      controls:node.querySelector('.controls'),
      status:node.querySelector('[role=status]')
    };
  });

  function setMode(next) {
    mode = next;
    if (!active || active.recording) return;
    active.play.textContent = text.play;
    active.pause.textContent = mode === 'paused' ? text.resume : text.pause;
    active.pause.disabled = mode === 'idle';
  }

  function stop(clearStatus = true) {
    if (!active) return;
    const player = active;
    setMode('idle');
    active = null;
    if (player.recording) {
      player.recording.pause();
      if (player.recording.readyState > 0) player.recording.currentTime = 0;
    } else {
      utterance = null;
      engine.cancel();
      if (engine.paused) engine.resume();
    }
    if (clearStatus) player.status.textContent = '';
    index = 0;
    speedChangedWhilePaused = false;
  }

  function failPlayback(player) {
    player.status.textContent = text.playbackError;
    stop(false);
  }

  function applyRecordingSpeed(player) {
    const rate = Number(player.speed.value);
    player.recording.defaultPlaybackRate = rate;
    player.recording.playbackRate = rate;
  }

  function bindRecording(player) {
    const audio = player.recording;
    player.node.querySelector('[data-rate-control]').hidden = false;
    applyRecordingSpeed(player);
    audio.addEventListener('play', () => {
      if (active !== player) {
        stop();
        active = player;
      }
      applyRecordingSpeed(player);
      setMode('playing');
      player.status.textContent = text.loading;
    });
    audio.addEventListener('playing', () => {
      if (active === player) player.status.textContent = text.playing;
    });
    audio.addEventListener('pause', () => {
      if (active !== player || audio.ended) return;
      setMode('paused');
      player.status.textContent = text.paused;
    });
    audio.addEventListener('ended', () => {
      if (active !== player || !audio.ended) return;
      player.status.textContent = text.completed;
      setMode('idle');
      active = null;
    });
    audio.addEventListener('error', () => {
      if (active === player) failPlayback(player);
      else player.status.textContent = text.playbackError;
    });
  }

  function speakSentence() {
    const player = active;
    if (!player) return;
    if (index >= player.narrate.length) {
      player.status.textContent = text.completed;
      stop(false);
      return;
    }
    const voices = engine.getVoices().filter(voice => voice.lang.toLowerCase().split(/[-_]/)[0] === root.lang);
    const voice = voices.find(item => item.lang.toLowerCase() === locale.toLowerCase()) || voices.find(item => item.localService) || voices[0];
    if (!voice) {
      player.status.textContent = text.noVoice;
      stop(false);
      return;
    }
    const sentence = new SpeechSynthesisUtterance(player.narrate[index]);
    utterance = sentence;
    sentence.voice = voice;
    sentence.lang = voice.lang;
    sentence.rate = Number(player.speed.value);
    sentence.onend = () => {
      if (utterance !== sentence || active !== player) return;
      utterance = null;
      index += 1;
      if (mode === 'playing') speakSentence();
    };
    sentence.onerror = () => {
      if (utterance !== sentence || active !== player) return;
      failPlayback(player);
    };
    engine.speak(sentence);
  }

  function start(player) {
    stop();
    active = player;
    speedChangedWhilePaused = false;
    index = 0;
    setMode('playing');
    player.status.textContent = text.playing;
    speakSentence();
  }

  function togglePause(player) {
    if (player !== active) return;
    if (mode === 'paused') {
      setMode('playing');
      player.status.textContent = text.playing;
      if (speedChangedWhilePaused) {
        speedChangedWhilePaused = false;
        utterance = null;
        engine.cancel();
        if (engine.paused) engine.resume();
        speakSentence();
      } else if (utterance) {
        engine.resume();
      } else {
        if (engine.paused) engine.resume();
        speakSentence();
      }
    } else if (mode === 'playing') {
      engine.pause();
      setMode('paused');
      player.status.textContent = text.paused;
    }
  }

  for (const player of players) {
    player.node.hidden = false;
    player.speed.value = allowedSpeeds.includes(preferences.speed) ? preferences.speed : '1';
    if (player.recording) {
      bindRecording(player);
    } else if (!engine) {
      player.controls.hidden = true;
      player.status.textContent = text.unsupported;
      continue;
    } else {
      player.play.addEventListener('click', () => {
        if (active !== player) start(player);
        else if (mode === 'paused') togglePause(player);
      });
      player.pause.addEventListener('click', () => togglePause(player));
      player.replay.addEventListener('click', () => start(player));
    }
    player.speed.addEventListener('change', () => {
      preferences.speed = player.speed.value;
      for (const other of players) other.speed.value = preferences.speed;
      save();
      if (active?.recording) {
        applyRecordingSpeed(active);
      } else if (mode === 'paused') {
        speedChangedWhilePaused = true;
      } else if (mode === 'playing') {
        utterance = null;
        engine.cancel();
        active.status.textContent = text.rateRestart;
        speakSentence();
      }
    });
  }
  window.addEventListener('pagehide', () => stop());

  const filter = document.getElementById('technique');
  const count = document.getElementById('filter-status');
  const items = [...document.querySelectorAll('[data-kind]')];
  function applyFilter() {
    for (const item of items) {
      item.hidden = filter.value !== 'all' && item.dataset.kind !== filter.value;
    }
    if (active?.article.hidden) stop();
    const visible = players.filter(player => player.article.dataset.kind && !player.article.hidden).length;
    const pluralIndex = visible === 1 ? 0 : root.lang === 'ru' && visible >= 5 ? 2 : 1;
    count.textContent = text.results[pluralIndex].replace('{n}', visible);
  }
  document.getElementById('filters').hidden = false;
  filter.addEventListener('change', applyFilter);
  applyFilter();

  function revealLinkedExhibit(hash) {
    const id = hash.slice(1);
    const player = players.find(item => item.article.querySelector('h3').id === id);
    if (!player?.article.hidden) return;
    filter.value = 'all';
    applyFilter();
    const heading = document.getElementById(id);
    heading.focus({preventScroll:true});
    heading.scrollIntoView();
  }
  window.addEventListener('hashchange', () => revealLinkedExhibit(location.hash));
  for (const link of document.querySelectorAll('a[href^="#"]')) {
    link.addEventListener('click', () => revealLinkedExhibit(link.hash));
  }

  const form = document.getElementById('feedback-form');
  const message = document.getElementById('feedback-message');
  const github = document.getElementById('prepare-feedback');
  const feedbackStatus = document.getElementById('feedback-status');
  let destination = document.body.dataset.repository;
  if (!destination && location.hostname.endsWith('.github.io')) {
    const owner = location.hostname.slice(0, -'.github.io'.length);
    const first = location.pathname.split('/').filter(Boolean)[0];
    const repository = first && !['index.html','az','ru'].includes(first) ? first : owner + '.github.io';
    destination = 'https://github.com/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repository) + '/issues/new';
  }
  if (destination) {
    github.hidden = false;
    document.getElementById('feedback-help').textContent = text.feedbackPublic;
  }
  form.hidden = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const draft = message.value.trim();
    if (!draft) return;
    if (event.submitter === github && destination) {
      const url = new URL(destination);
      url.searchParams.set('title', text.feedback);
      url.searchParams.set('body', draft);
      location.assign(url.href);
      return;
    }
    const file = new Blob([draft + '\n'], {type:'text/plain;charset=utf-8'});
    const objectURL = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = objectURL;
    link.download = 'LoomSenti-feedback.txt';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectURL), 1000);
    feedbackStatus.textContent = text.downloaded;
  });
})();
