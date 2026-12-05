# My Library
Personal book catalog. No server, no build step. Data is stored in the browser (IndexedDB).

## Files
- index.html        page skeleton
- css/style.css     all styling (colors are variables at the top)
- js/config.js      settings (categories, image size)
- js/db.js          database code
- js/image.js       photo shrinking
- js/ui.js          drawing the screens
- js/app.js         main logic, buttons
- sw.js             offline support (change VERSION after every edit)
- manifest.json     makes it installable on the phone

## Run
ES modules need a web server (not double-click). Use GitHub Pages, or locally: `python3 -m http.server`.
