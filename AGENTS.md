# AGENTS.md — linkedin-banner-generator

Static single-page tool, no build step, no package manager. Hand-written HTML/CSS/JS.

## Layout

- `index.html` (page and controls), `styles.css`, `script.js` (particle animation, settings, export).
- All asset paths are relative, because the site is served from the `/linkedin-banner-generator/` subpath.

## Deploy on push

`.github/workflows/pages.yml` publishes the repo to <https://barokai.github.io/linkedin-banner-generator/> on every push
to `main`. Merging to `main` is publishing.

## Preview and test

No build or test commands. Preview with a static server (e.g. `npx http-server`), then check: desktop and mobile width,
saving, loading and resetting settings, and the PNG and JPG export (1584 x 396 pixels).

## Conventions

- The user interface is German only and has no light/dark switch.
- Settings live in local storage (`linkedinBannerSettings`, `linkedinBannerConfig`); keep saved settings loadable.
- Bump the `?v=` query of `styles.css` in `index.html` when the CSS changes (cache busting).
- Only generic sample data (e.g. "Max Mustermann"), never real personal data.
- Keep the copyright notice for the particle animation (MIT, see `LICENSE`).
- Follow `.editorconfig` and `.prettierrc`; fix markdown lint issues in `.md` files you edit.
- Ask before large refactors, architecture changes, new dependencies or breaking changes.

## Commits and pull requests

- Conventional Commits: `type(scope): subject`, English, imperative, no trailing period, first line max 72 characters.
  The scope is optional.
- Types: `feat` (new capability), `fix` (bug, security, runtime dependency update), `docs`, `refactor`, `perf`, `test`,
  `build` (toolchain, dev dependencies), `ci` (workflows, Renovate config), `style`, `revert`. Avoid `chore`; use it
  only if no other type fits.
- Breaking change: `!` after the type or scope, e.g. `feat(api)!: drop v1`.
- Dependency updates (Renovate): `fix(deps)` runtime, `build(deps)` dev dependencies and toolchain, `ci(deps)` GitHub
  Actions.
- The PR title becomes the squash commit on `main`, so it follows the same format.
- PR description: compact, 2-6 lines or bullets with what and why and how it was verified. No filler sections.
