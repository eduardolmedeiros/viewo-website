/*
 * Viewo website: language, theme and the screenshot showcase.
 *
 * Language: ?lang=<code> wins; otherwise the first supported browser language; otherwise English.
 * The choice travels in links between pages, without cookies or storage. The privacy policy has a
 * static page per language, so the site moves to that page instead of translating it in place.
 * Theme: the button's choice is remembered; without one, the page follows the system.
 */
(function () {
  "use strict";

  var supported = ["en", "pt-BR", "es", "fr", "de", "nl"];
  var folders = { en: "en", "pt-BR": "pt-br", es: "es", fr: "fr", de: "de", nl: "nl" };
  var root = document.documentElement;
  var page = document.body.dataset.page || "home";
  var picker = document.getElementById("language-picker");
  var dictionaries = typeof translations !== "undefined" ? translations : { en: {} };
  var english = new Map();
  var language = "en";

  // English lives in the HTML.
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    english.set(el.dataset.i18n, el.innerHTML);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
    english.set(el.dataset.i18nAria, el.getAttribute("aria-label"));
  });
  document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
    english.set(el.dataset.i18nAlt, el.getAttribute("alt"));
  });

  function normalize(value) {
    if (!value) return null;
    var base = value.toLowerCase().split("-")[0];
    if (base === "pt") return "pt-BR";
    return supported.indexOf(base) >= 0 ? base : null;
  }

  function requestedLanguage() {
    return new URLSearchParams(location.search).get("lang");
  }

  function browserLanguage() {
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    for (var i = 0; i < list.length; i++) {
      var code = normalize(list[i]);
      if (code) return code;
    }
    return "en";
  }

  function t(key) {
    var dictionary = dictionaries[language] || {};
    if (dictionary[key] != null) return dictionary[key];
    if (english.has(key)) return english.get(key);
    return (dictionaries.en || {})[key];
  }

  // The privacy policy: one static page per language.
  var privacyPath = /\/privacy\/(?:(?:pt-br|es|fr|de|nl)\/)?(?:index\.html)?$/;
  function privacyPathFor(pathname, code) {
    var base = pathname.replace(privacyPath, "/privacy/");
    return code === "en" ? base : base + folders[code] + "/";
  }
  function privacyURL(code) {
    var url = new URL(location.href);
    url.pathname = privacyPathFor(url.pathname, code);
    url.searchParams.set("lang", code);
    return url;
  }

  if (page === "privacy") {
    var pageLanguage = normalize(root.lang) || "en";
    var requested = requestedLanguage();
    // A translated page keeps its language unless a link asks for another one.
    var wanted = requested !== null ? normalize(requested) || "en" : pageLanguage === "en" ? browserLanguage() : pageLanguage;
    if (wanted !== pageLanguage) {
      location.replace(privacyURL(wanted).href);
      return;
    }
    language = pageLanguage;
  } else {
    var asked = requestedLanguage();
    language = asked !== null ? normalize(asked) || "en" : browserLanguage();
  }

  function rewriteLinks() {
    document.querySelectorAll("a[href]").forEach(function (link) {
      var url = new URL(link.getAttribute("href"), location.href);
      if (url.origin !== location.origin || /\.[a-z0-9]+$/i.test(url.pathname) && !/\.html$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.hash && !link.hasAttribute("hreflang")) return;
      var code = link.hasAttribute("hreflang") ? normalize(link.getAttribute("hreflang")) || "en" : language;
      if (privacyPath.test(url.pathname) && !link.hasAttribute("hreflang")) {
        url.pathname = privacyPathFor(url.pathname, code);
      }
      url.searchParams.set("lang", code);
      link.href = url.href;
    });
  }

  function apply() {
    if (page !== "privacy") root.lang = language;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var value = t(el.dataset.i18n);
      if (value != null) el.innerHTML = value;
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var value = t(el.dataset.i18nAria);
      if (value != null) el.setAttribute("aria-label", value);
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      var value = t(el.dataset.i18nAlt);
      if (value != null) el.alt = value;
    });
    // Screenshots are captured from the app in each language.
    document.querySelectorAll("img[data-shot]").forEach(function (img) {
      var current = img.getAttribute("src");
      var source = current.replace(/screens\/[^/]+\//, "screens/" + folders[language] + "/");
      if (current !== source) img.setAttribute("src", source);
      // A screenshot missing in this language falls back to English.
      img.onerror = function () {
        var english = img.getAttribute("src").replace(/screens\/[^/]+\//, "screens/en/");
        if (english !== img.getAttribute("src")) img.setAttribute("src", english);
      };
    });

    if (page !== "privacy") {
      var title = t("title_" + page);
      var description = t("description_" + page);
      if (title) document.title = title;
      var meta = document.querySelector('meta[name="description"]');
      if (description && meta) meta.content = description;
    }

    if (picker) {
      picker.value = language;
      picker.disabled = false;
    }
    rewriteLinks();
    updateThemeLabel();
  }

  if (picker) {
    picker.addEventListener("change", function () {
      var next = normalize(picker.value) || "en";
      if (page === "privacy") {
        location.assign(privacyURL(next).href);
        return;
      }
      language = next;
      var url = new URL(location.href);
      url.searchParams.set("lang", next);
      history.replaceState(null, "", url);
      apply();
    });
  }

  // Theme.
  var themeButton = document.querySelector(".theme");
  var system = matchMedia("(prefers-color-scheme: dark)");
  function currentTheme() {
    return root.dataset.theme || (system.matches ? "dark" : "light");
  }
  function updateThemeLabel() {
    if (!themeButton) return;
    var key = currentTheme() === "dark" ? "themeLight" : "themeDark";
    var label = t(key) || (key === "themeLight" ? "Switch to light mode" : "Switch to dark mode");
    themeButton.setAttribute("aria-label", label);
    themeButton.title = label;
  }
  if (themeButton) {
    themeButton.addEventListener("click", function () {
      root.dataset.theme = currentTheme() === "dark" ? "light" : "dark";
      try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
      updateThemeLabel();
    });
  }
  system.addEventListener("change", function () {
    try { if (localStorage.getItem("theme")) return; } catch (e) {}
    root.dataset.theme = system.matches ? "dark" : "light";
    updateThemeLabel();
  });

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Showcase tabs.
  var tablist = document.querySelector(".showcase__tabs");
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var select = function (tab, focus) {
      tabs.forEach(function (other) {
        var selected = other === tab;
        var panel = document.getElementById(other.getAttribute("aria-controls"));
        other.setAttribute("aria-selected", String(selected));
        other.tabIndex = selected ? 0 : -1;
        panel.classList.toggle("is-active", selected);
        panel.hidden = !selected;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
        else if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
        else if (event.key === "Home") next = tabs[0];
        else if (event.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          event.preventDefault();
          select(next, true);
        }
      });
    });
    tablist.hidden = false;
  }

  // Sections ease in as they scroll into view; neighbours follow one another.
  var revealing = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealing.length) {
    revealing.forEach(function (el) {
      var siblings = Array.prototype.filter.call(el.parentElement.children, function (child) {
        return child.classList.contains("reveal");
      });
      var index = siblings.indexOf(el);
      if (index > 0) el.style.setProperty("--delay", Math.min(index, 5) * 0.08 + "s");
    });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealing.forEach(function (el) { observer.observe(el); });
  } else {
    revealing.forEach(function (el) { el.classList.add("is-visible"); });
  }

  apply();
})();
