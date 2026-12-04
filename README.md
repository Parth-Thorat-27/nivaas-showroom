# Nivaas Smart Home

A static smart-home showroom with a photographic landing page, a filterable device collection, a filmed villa walkthrough and an interactive Three.js house tour. All three pages share a device shortlist. Visitors can download their device shortlist and room notes as a project brief.

## Run locally

Open this folder in VS Code and choose **Open with Live Server** on `index.html`, or run the following command from this folder.

```sh
python -m http.server 5500
```

Open http://localhost:5500 in a browser. The existing `npm start` command also serves the site. Use an HTTP server for the tour so the browser can load its JavaScript modules.

## Where to edit

| File or directory | Contents |
| --- | --- |
| `index.html`, `css/home.css`, `js/home.js` | Homepage, responsive layouts, scene selector and collection filters |
| `js/catalog.js` | Shared product names, descriptions, specifications and sample INR prices |
| `js/commerce.js` | Shortlist, quantities and project brief download |
| `tour.html`, `css/tour.css`, `js/tour.js` | Scroll-driven villa tour, lighting comparisons, floor-plan navigation, room shopping and guided playback |
| `assets/tour/` | Optimized, silent MP4 clips from the supplied footage, plus posters and thumbnails |
| `tour-3d.html`, `css/style.css`, `js/app.js` | Interactive 3D device controls, scene presets and scroll tracking |
| `js/scene.js`, `js/vendor/three/` | 3D architecture, lighting, camera movement and bundled Three.js |
| `assets/scenes/` | Generated WebP architectural imagery and responsive variants |
| `assets/products/` | Generated product illustrations for each catalog ID |

The shortlist uses browser local storage. Project briefs download as text files on the visitor's device. Receiving inquiries online requires connecting a business endpoint. Architectural and product images are generated concepts. Font files load from Google Fonts with local fallbacks.
