# Viewo website

Static site for [Viewo](https://viewo.emedeiros.me/), hosted on GitHub Pages.

## Preview locally

From this repository, run:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open [localhost:8765](http://localhost:8765/) and refresh after editing. Press Ctrl+C to stop the server.

## Brand assets

- `assets/img/logo-dark-background.svg` is the wordmark used in the header and footer of the home, privacy, support, and licenses pages.
- `assets/img/app-icon.png` is the 512 × 512 square mark used for the site's favicon, Apple touch icon, link preview, and landing-page artwork. It comes from `web/icon-512.png` in the Viewo brand kit.

## Site maintenance

- The home page presents Home, Multi-View, and the program guide on Apple TV and iPhone. The carousel supports direct selection and horizontal scrolling. Replace screenshots in `assets/img/` with exports from the Viewo marketing or review assets, then update the corresponding image dimensions and alt text in `index.html`.
- Home, Support, Privacy, and Licenses share the header styles in `assets/css/style.css`. Keep the menu order and destinations in sync across their HTML files. Mark the current page with `aria-current="page"`.
- The support page is the detailed reference for the planned Free and Viewo Pro feature split. Update its comparison table and the home page summary together when launch details change.
- The Launch info link points to the App Store announcement on the home page. Update that announcement and the planned feature availability copy when the App Store release is confirmed.
