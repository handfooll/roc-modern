# ROC modern

A modern redesign study of the Russian Education Centre (俄罗斯教育中心) landing page. Not the production site.

Live preview: https://handfooll.github.io/roc-modern/

- Chinese at `/`, Russian at `/ru/`. Static, mobile first (WeChat browser), no external requests or fonts.
- Same content and blocks as the approved draft; new motion: word-by-word headline, count-up stat,
  partner logo marquee, pointer spotlight on cards, scroll-filled admission timeline.
- Open-source references, ported to vanilla CSS/JS: React Bits (BlurText, CountUp, SpotlightCard),
  Magic UI (Marquee, DotPattern, BlurFade).

`_src/` holds the template and build script. `node _src/build.mjs` rebuilds the site into the repo root;
content and images come from the client repo (`ROC_REPO`, default `../roc-xiamen-draft`).
