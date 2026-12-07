# LoomSenti — Heritage Beyond Sight

A static, multilingual museum about Azerbaijani carpet heritage. Open `index.html` to preview the English site. The Azerbaijani and Russian versions are in `az/` and `ru/`. The content, catalogue links and transcripts also work with JavaScript disabled.

## Publish using GitHub Pages

1. Extract this archive. Put its **contents** at the root of a new or existing GitHub repository. Include the hidden `.github` directory and `.nojekyll`. Use the `main` branch.
2. In the repository, open **Settings → Pages** and select **GitHub Actions** as the source. Enable **Issues** under **Settings → General → Features** to receive accessibility feedback.
3. Open **Actions → Deploy LoomSenti to GitHub Pages → Run workflow**, or push a commit to `main`. When the workflow finishes, open the address shown under **Settings → Pages**.
4. Open the published `sitemap.xml` and confirm its URLs use your live address. The workflow inserts the canonical and sitemap URLs, social-image URL, and GitHub Issues address at deploy time. To add the site to Google Search Console, submit the deployed sitemap URL.

To use **Deploy from a branch** instead, select `main` and `/(root)`. Replace every instance of `https://example.invalid/loomsenti/` in the three HTML files, `sitemap.xml` and `robots.txt` with the public URL including its trailing slash. In all three HTML files, set `data-repository` on the body to your GitHub issue creation URL if you use a custom domain. On standard GitHub Pages URLs it is inferred. Use the official [GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) if the Pages source menu differs.

## Narration and feedback

The Azerbaijani page uses native audio controls and direct downloads for six WAV recordings in `assets/audio/az/`, covering the three catalogued exhibits and the three workshop carpets. Playback and downloads work with JavaScript disabled. The optional speed control adjusts Azerbaijani playback at its current position. The WAV recordings were generated with [Kokoro-82M Azerbaijani](https://huggingface.co/orucexe/kokoro-tts-azerbaijani). English and Russian audio uses browser speech synthesis and requires a voice in the selected language. Full transcripts are available in every language. For browser speech, changing speed restarts the current sentence.

The feedback form prepares a GitHub Issues draft on the published site with Issues enabled. The visitor reviews and posts it from GitHub. Posting requires a GitHub account and makes the message public on a public repository. A plain-text download is available on every installation. The site does not store the feedback itself.

## Exhibits, references and rights

The three photographs are The Metropolitan Museum of Art public-domain images made available through [The Met Open Access](https://www.metmuseum.org/hubs/open-access). The files were converted to WebP and the home page uses a labelled detail crop. The catalogue links document date, materials, attribution, dimensions and credit. Descriptions of visual features were written for LoomSenti. The Shirvan source image is monochrome, so the transcript identifies differences in tone and leaves its original colours unspecified.

| Image | Catalogue and credit | Licence |
| --- | --- | --- |
| `assets/dragon.webp`, `assets/dragon-hero.webp` | [Dragon Carpet, 22.100.119](https://www.metmuseum.org/art/collection/search/447577), The James F. Ballard Collection, Gift of James F. Ballard, 1922 | Public domain |
| `assets/shirvan.webp` | [Carpet Fragment, 23.211.20](https://www.metmuseum.org/art/collection/search/447723), Rogers Fund, 1923 | Public domain |
| `assets/karabakh.webp` | [Dragon Carpet, 1971.263.5](https://www.metmuseum.org/art/collection/search/452312), Gift of Joseph V. McMullan, 1971 | Public domain |

The education section links to the [UNESCO inscription](https://ich.unesco.org/en/RL/traditional-art-of-azerbaijani-carpet-weaving-in-the-republic-of-azerbaijan-00389), the [Azerbaijan Ministry of Foreign Affairs' account of the seven schools](https://beijing.mfa.gov.az/en/news/a-delegation-led-by-chairman-of-the-standing-committee-of-the-national-peoples-congress-npc-of-china-li-zhanshu-visited-the-carpet-museum) and a Met catalogue record. The workshop photographs in `assets/field/` were supplied by Hasan Habibzada. The workshop tracks describe visible details. The field-card titles identify visual features of the carpets. The founder section includes the photograph of Hasan Habibzada and Sulhiyya and his account of how they developed the idea together.

## Maintenance

Update the corresponding `index.html` file for each language when adding or changing exhibit text. Each exhibit’s transcript is the source for narration. When editing an Azerbaijani transcript, update its bundled audio recording as well. Shared styling and interaction are in `assets/site.css` and `assets/site.js`. The site uses no runtime framework, server, analytics or API keys.
