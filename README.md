# Viewo website

Static site for [Viewo](https://viewo.emedeiros.me/), hosted on GitHub Pages.

## Preview locally

From this repository, run:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open [localhost:8765](http://localhost:8765/) and refresh after editing. Press Ctrl+C to stop the server.

## Languages

The site is in English (`en`), Brazilian Portuguese (`pt-BR`), Spanish (`es`), French (`fr`), German (`de`) and Dutch (`nl`), like the app. Use `?lang=de` (or any supported code) to link to a language. Without it, the site uses the first supported browser language and falls back to English. The picker in the header keeps the choice in links between pages, without cookies or local storage.

- English lives in the HTML. Every translatable element has `data-i18n` (content), `data-i18n-aria` (accessibility label) or `data-i18n-alt` (image description) with a key.
- `assets/js/locales.js` holds the other five languages, the page titles and descriptions, and the support form strings shared with the other apps' websites. Add every new key to all languages.
- The privacy policy is a static page per language in `privacy/<lang>/`. The picker moves to that page, and `/privacy/` opens the browser language's page.
- The license text on the Licenses page stays in English, its official version.

## Light and dark

The site follows the system appearance. The button in the header switches it and remembers the choice in local storage. Colors are variables in `assets/css/style.css`; `legal.css` and `support/contact.css` use the same variables.

## Brand assets

- `assets/img/logo-dark-background.svg` and `assets/img/logo-light-background.svg` are the wordmarks from the Viewo brand kit (`Marketing/brand/web/`), shown in the dark and light themes.
- `assets/img/app-icon.png` is the 512 × 512 square mark used for the site's favicon, Apple touch icon, link preview, and launch section. It comes from `web/icon-512.png` in the Viewo brand kit.

## Screenshots

`assets/img/screens/<lang>/` holds the app screenshots in each language, as the page shows them: Apple TV (1920 × 1080), iPhone (660 × 1434, player 1434 × 660) and iPad (1600 × 1200). They are raw captures from the App Store screenshot pipeline in the Viewo repository (`Marketing/pipeline/`, step 2, `capture.sh`), resized to JPEG. The page swaps the folder to match the language. All content in them is fictional or CC0.

## Site maintenance

- Home, Support, Privacy, and Licenses share the header, footer and styles in `assets/css/style.css`. Keep the menu order and destinations in sync across their HTML files. Mark the current page with `aria-current="page"`.
- The support page is the detailed reference for the planned Free and Viewo Pro feature split. Update its comparison table and the home page summary together when launch details change.
- Update the launch section and the planned feature availability copy when the App Store release is confirmed.
