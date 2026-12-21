<p align="center">
  <img src="assets/gbvi_wordmark.svg" alt="GBVI" width="340">
</p>

<p align="center">
  <a href="https://hesychyz.github.io/gbvi/"><img src="https://img.shields.io/badge/Project%20Page-online-f2a600" alt="Project page"></a>
  <a href="https://openreview.net/forum?id=IzG8PUZzVA"><img src="https://img.shields.io/badge/ICLR-2027-blue" alt="ICLR 2027"></a>
  <a href="https://arxiv.org/abs/2612.29701"><img src="https://img.shields.io/badge/arXiv-2612.29701-b31b1b?logo=arxiv&logoColor=white" alt="arXiv"></a>
  <a href="https://github.com/scope-lab-vu/GBVI"><img src="https://img.shields.io/badge/Code-scope--lab--vu%2FGBVI-14213d?logo=github&logoColor=white" alt="Code"></a>
</p>

# GBVI Project Page

This repository holds the source of the project page for **Semi-Implicit Belief Approximation with Learned Transport and Reweighting for POMDPs** (ICLR 2027).

- Project page: https://hesychyz.github.io/gbvi/
- Paper: https://arxiv.org/abs/2612.29701 ([OpenReview](https://openreview.net/forum?id=IzG8PUZzVA))
- Code: https://github.com/scope-lab-vu/GBVI

## Preview locally

The page is plain HTML, CSS and JavaScript, and it has no build step.

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

- `index.html`: the content of the page.
- `style.css`: the layout and the colours.
- `script.js`: the schematic animation at the top, the navigation and the BibTeX copy button.
- `charts.js`: the result charts and the numbers behind them, which are taken from the paper.
- `assets/`: the figures, the paper PDF, the logo and the font.

GitHub Pages serves the page from the `main` branch.

## Contact

Yunuo Zhang, yunuo.zhang@vanderbilt.edu
