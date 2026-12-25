// Version of the LinkedIn Banner Generator
// On a version bump, also change every ?v= in index.html (cache busting) and add an entry to CHANGELOG.md
const VERSION = "2.4.1";
const BUILD_DATE = "2026-12-25";

console.log(`LinkedIn Banner Generator v${VERSION} (${BUILD_DATE})`);

window.APP_VERSION = VERSION;
window.BUILD_DATE = BUILD_DATE;
