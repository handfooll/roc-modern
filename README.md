# ROC modern

A modern redesign study of the Russian Education Centre (俄罗斯教育中心) landing page. Not the production site.

Live preview: https://handfooll.github.io/roc-modern/

- Static, mobile first (WeChat browser), no external requests or fonts.
- Same content and blocks as the approved draft; new motion: word-by-word headline, count-up stat,
  partner logo marquee, pointer spotlight on cards, scroll-filled admission timeline.
- Open-source references, ported to vanilla CSS/JS: React Bits (BlurText, CountUp, SpotlightCard),
  Magic UI (Marquee, DotPattern, BlurFade).

`_src/` holds the template and build script. `ROC_REPO=<path to the draft repo> node _src/build.mjs` rebuilds
into `roc-modern/` next to `_src/`; copy that output to the repo root.
