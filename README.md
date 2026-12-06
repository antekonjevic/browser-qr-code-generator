# QR Code Generator

A free, open-source QR code generator that runs entirely in your browser.

![Screenshot of the generator: content form on the left, styled QR preview and download buttons on the right](docs/screenshot.png)

- **Private by design.** No server, no account, no tracking, no analytics. Nothing you type or upload leaves your device. The test suite fails if the page makes any external network request.
- **Static codes.** The content is encoded directly in the image, so codes never expire. They also can't be edited or tracked after download.
- **No pricing, no limits.** MIT licensed.

<!-- After deploying, replace this line with: **Live:** https://<user>.github.io/<repo>/ -->

## Features

- **Content types:** URL, Text, Email, Phone, SMS, vCard, MeCard, Location, Facebook, X/Twitter, YouTube, Wi-Fi, Event, Crypto (Bitcoin, Bitcoin Cash, Litecoin, Dash, Ethereum)
- **Colors:** single color or linear/radial gradient, custom eye colors, background color or transparent
- **Logo:** built-in generic icons or upload your own (PNG, JPG, SVG, WEBP), with size, margin and clearing the dots behind it
- **Shapes:** 6 body shapes, 7 eye frame shapes, 6 eye ball shapes
- **Settings:** error correction level, quiet zone, output size 200–4000 px
- **Download:** PNG, SVG, PDF, JPG, WEBP
- **Templates:** starter designs; save your own in the browser (localStorage); export/import designs as JSON files

## Known limitations

- **PDF export is a raster image** (a high-resolution PNG placed on a 100 × 100 mm page), not vector shapes. Use SVG for vector output.
- **The "Dotted" eye frame scans less reliably.** In testing, only one of two QR readers could decode it. The app shows a warning when it's selected.
- **Contact and event formats vary between phones.** vCard, MeCard and calendar events are parsed by the phone's camera app, and support differs between iOS, Android and third-party apps. Test with your target devices.
- **No hosted content.** File-based types some services offer (PDF, MP3, image, app-store redirects) need a server to host the file, so they're intentionally absent.
- **Shapes are limited to what [qr-code-styling](https://github.com/kozakdenys/qr-code-styling) provides.** More may be added later.

## Development

Requires Node.js 20+.

```sh
npm install
npm run dev          # local dev server
npm run build        # production build in dist/
npm run preview      # serve the build locally
npm run lint         # ESLint
npm run format       # Prettier
npm test             # end-to-end tests (needs Google Chrome)
```

### Tests

`npm test` builds the app, serves it, drives it in headless Chrome and downloads a code for every content type, template, shape and logo preset. Each downloaded image is decoded with two independent QR readers ([jsQR](https://github.com/cozmo/jsQR) and [ZXing](https://github.com/Sec-ant/zxing-wasm)) and must match the expected text exactly. The run also fails on any page error or any network request to another origin. Pass `--keep` to keep the downloaded files for inspection.

## Deploying to GitHub Pages

1. Push this repository to GitHub (default branch `main`).
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` runs lint, format check and tests, then deploys via [.github/workflows/deploy.yml](.github/workflows/deploy.yml). Pull requests run the checks without deploying.

The build uses relative paths, so it works at `https://<user>.github.io/<repo>/` without extra configuration.
To show a GitHub link in the app, set `REPO_URL` in [src/App.vue](src/App.vue).

## Project structure

```
src/
  App.vue                 page layout and privacy notice
  state.js                in-memory app state (never persisted automatically)
  lib/payloads.js         content types → QR text (vCard, WIFI:, mailto:, …)
  lib/qrOptions.js        design model → qr-code-styling options; import sanitising
  lib/exporter.js         downloads (PNG/SVG/JPG/WEBP via qr-code-styling, PDF via jsPDF)
  lib/templates.js        starter designs, localStorage templates, JSON import/export
  lib/logos.js            generic logo icons, local image reading
  components/             UI panels
tests/e2e.mjs             end-to-end scan tests
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The short version: keep it offline, keep it small, run `npm test`.

## Credits

- [qr-code-styling](https://github.com/kozakdenys/qr-code-styling) (MIT): QR rendering and styling
- [jsPDF](https://github.com/parallax/jsPDF) (MIT): PDF export
- [Vue](https://vuejs.org) and [Vite](https://vitejs.dev) (MIT)

"QR Code" is a registered trademark of DENSO WAVE INCORPORATED.

## License

[MIT](LICENSE)
