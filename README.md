# LinkedIn Banner Generator

Creates LinkedIn profile banners (1584 x 396 pixels) with an animated particle background, right in the browser. The
user interface is in German.

**Live:** <https://barokai.github.io/linkedin-banner-generator/>

## Features

- Live preview, drawn like the export, with the safe zone and an optional profile photo placeholder
- Title and subtitle on the banner, shown by default and can be switched off; either one can be left empty. Text colors stay
  readable on any background, and long texts shrink to fit
- Particle density, opacity and connections, background gradient and theme colors
- Color presets, or colors taken from an image of your choice (read in the browser), with a way back to the default
- Light, dark or system page design, remembered in the browser
- Text position (left, center, right and top, middle, bottom), line distance and a choice of device fonts
- A link that shares colors and layout, without the texts
- Export as PNG or JPG in 1584 x 396 pixels
- Texts and all settings, including the display options, are kept in the browser's local storage; nothing is sent to a
  server

## Development

Plain HTML, CSS and JavaScript without a build step:

- `index.html`: page and controls
- `styles.css`: styling
- `favicon.svg`: page icon
- `script.js`: banner rendering, particle animation, settings and export
- `version.js`: version number and date; changes are listed in the [changelog](CHANGELOG.md), and
  each version is tagged `v<version>` on `main`

Preview it with any static server, e.g. `npx http-server`. Every push to `main` is published to GitHub Pages by
`.github/workflows/pages.yml`.

## License

[MIT](LICENSE). The particle animation is based on a
[pen by Bogdan Sandu](https://codepen.io/bogdansandu/pen/bNGrzKV), also under the MIT License.
