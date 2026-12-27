# AutoPampanga publisher preview

Static guide site, separate from the Next.js app in this repository. Not launched.

- Build: `node build.cjs` (writes `out/`)
- Test: `node test.cjs`
- Check photos against their licence log, after a build: `node ap-i02/verify.cjs`

Run these from this folder. No packages to install.

- Guide text: `content.json`. Source link names: `sources.json`.
- Photos: `assets/`, with alt text and credits in `photos.json`. Photo sources and licences: `ap-i01/image-log.json` and `ap-i02.json`.
- `ap-i02/add.cjs` and `ap-i02/sizes.cjs` import and resize new photos. They need macOS.
- `node build.cjs --live` stops until launch is approved in `content.json`. Do not use it before release approval.
