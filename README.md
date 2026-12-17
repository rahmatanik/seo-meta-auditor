# seo-meta-auditor

[![CI](https://github.com/rahmatanik/seo-meta-auditor/actions/workflows/ci.yml/badge.svg)](https://github.com/rahmatanik/seo-meta-auditor/actions/workflows/ci.yml) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white) ![Node](https://img.shields.io/badge/node-%3E%3D22.6-339933?logo=node.js&logoColor=white) ![Zero deps](https://img.shields.io/badge/dependencies-0-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue)

A fast on-page SEO check for any URL or HTML file — run it before launching a WordPress/WooCommerce site,
after a theme change, or in CI on every deploy.

```bash
npx seo-meta-auditor https://example.com https://example.com/shop/

https://example.com — score 70/100
  ✖ error   Missing meta description
  ▲ warning Title is 72 chars and may be truncated (aim for 30–60)
  ▲ warning 3/12 images have no alt attribute
  ℹ info    Missing og:image (social previews)
```

## Checks

| Area | Rules |
|---|---|
| Title | missing, length 30–60, duplicates |
| Meta description | missing, length 70–160 |
| Headings | missing/multiple `h1`, skipped levels |
| Indexability | `noindex`, canonical present |
| Mobile & a11y | `lang`, viewport, image `alt` |
| Social | `og:title`, `og:description`, `og:image` |

Score = 100 − 15 per error − 5 per warning. Exit code is `1` when any error is found, so it can gate a CI pipeline.
`--json` prints machine-readable reports. Scripts, styles and HTML comments are ignored when scanning.

```ts
import { audit } from "seo-meta-auditor";
const report = audit(html, url);
```

## Development

```bash
npm install
npm test        # node:test, runs the TypeScript sources directly
npm run build   # compiles to dist/ with .d.ts files
```

## License

MIT © Rahmat Ullah
