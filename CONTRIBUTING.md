# Contributing

Thanks for your interest. This is a small project, so the process is simple.

## Ground rules

- **Nothing leaves the browser.** No analytics, no remote fonts, no CDN scripts, no API calls. Pull requests that add a network request will not be merged. The test suite checks this.
- **No brand assets.** Logo presets are generic icons drawn for this project. Please don't add trademarked logos.
- **Keep it small.** Prefer a few readable lines over a new dependency.

## Setup

```sh
npm install
npm run dev
```

## Before you open a pull request

```sh
npm run lint       # ESLint
npm run format     # Prettier (writes)
npm test           # builds the app and scans every generated code in Chrome
```

`npm test` needs Google Chrome installed. It downloads codes for every content type, shape, template and logo and decodes them with two independent QR readers, so a change that breaks scanning fails the build.

## Adding a content type

Add one entry to `CONTENT_TYPES` in `src/lib/payloads.js`: its fields, defaults and a `build()` function that returns the text to encode. The form renders itself from the field list. Then add a case to `tests/e2e.mjs`.

## Adding a shape

Shapes come from [qr-code-styling](https://github.com/kozakdenys/qr-code-styling). New shapes need either an upstream release or a custom drawing extension; open an issue first so we can agree on the approach.
