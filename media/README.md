# Sittella media

`banner-light.png` and `banner-dark.png` use the **Dive** mark and wordmark framed by flowering gum. The [vector originals](brand/) include single-colour, toolbar and launcher variants. The [full identity kit](https://github.com/sittella/.github/tree/main/brand) includes additional sizes and motion assets.

## Screenshots

These are real views of the [GUI showcase](../sittella-agent/gui/tests/e2e/route-showcase.tsx) with synthetic project data. Each light image has a `-dark.png` counterpart. No live account, provider or project is needed.

| File | Showcase query | Viewport (CSS pixels) |
| --- | --- | ---: |
| `hero.png` | `route=home-activity` | 1160 × 560 |
| `review.png` | `route=workspace-git-diff` | 1360 × 742 |
| `chat.png` | `route=chat` | 946 × 530 |
| `byok.png` | `route=settings&settings=providers` | 1100 × 694 |
| `mcp-skills.png` | `route=marketplace&marketplace=skills` | 1060 × 613 |

After installing the GUI dependencies, run this from `sittella-agent/gui`:

```sh
NODE_ENV=development node node_modules/vite/bin/vite.js --config tests/e2e/playwright.vite.config.ts --host 127.0.0.1
```

On the printed local origin, open `/tests/e2e/route-showcase.html?route=home-activity&theme=light`. Substitute a query from the table and use `theme=dark` for its pair. Capture the viewport at a device scale factor of 1.5 with reduced motion, once the view and fonts are ready. Check both versions before updating the root README.
