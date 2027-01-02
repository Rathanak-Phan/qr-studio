import { ref, watch } from "vue";
import en from "../locales/en";
import km from "../locales/km";

const LANG_KEY = "qr-studio-lang";
const messages = { en, km };

function detectCambodiaOrKhmer() {
  try {
    if (typeof navigator !== "undefined") {
      const langs = [
        ...(Array.isArray(navigator.languages) ? navigator.languages : []),
        navigator.language || "",
      ];
      if (langs.some((l) => /^km\b|-kh\b/i.test(String(l)))) {
        return true;
      }
    }
    if (typeof Intl !== "undefined") {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (/^Asia\/Phnom_Penh$/i.test(tz)) {
        return true;
      }
    }
  } catch {
    // ignore
  }
  return false;
}

function getInitialLocale() {
  try {
    // 1. Explicit URL parameter (?lang=km or ?lang=en) always wins (great for Googlebot & links)
    if (typeof window !== "undefined") {
      const param = new URLSearchParams(window.location.search).get("lang");
      if (param === "km" || param === "en") return param;
    }
    // 2. Saved manual preference
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "km" || saved === "en") return saved;
  } catch {
    // ignore
  }
  // 3. Auto-detect: Cambodia / Khmer -> km, everyone else -> en
  return detectCambodiaOrKhmer() ? "km" : "en";
}

const locale = ref(getInitialLocale());

function setMeta(selector, value) {
  const el = document.querySelector(selector);
  if (el && value) el.setAttribute("content", value);
}

function setLink(rel, href, hreflang = null) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]`;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement("link");
    el.rel = rel;
    if (hreflang) el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

function applySeoAndLang(lang) {
  if (typeof document === "undefined") return;
  const pack = messages[lang] || messages.en;
  document.documentElement.lang = lang;
  if (pack.seo?.title) document.title = pack.seo.title;
  setMeta('meta[name="description"]', pack.seo?.description);
  setMeta('meta[property="og:title"]', pack.seo?.title);
  setMeta('meta[property="og:description"]', pack.seo?.description);
  setMeta('meta[property="og:locale"]', lang === "km" ? "km_KH" : "en_US");
  setMeta('meta[name="twitter:title"]', pack.seo?.title);
  setMeta('meta[name="twitter:description"]', pack.seo?.description);

  if (typeof window !== "undefined") {
    const base = window.location.origin + window.location.pathname;
    setLink("canonical", `${base}?lang=${lang}`);
    setLink("alternate", `${base}?lang=km`, "km-KH");
    setLink("alternate", `${base}?lang=km`, "km");
    setLink("alternate", `${base}?lang=en`, "en");
    setLink("alternate", base, "x-default");
  }
}

applySeoAndLang(locale.value);

watch(locale, (val) => {
  applySeoAndLang(val);
  try {
    localStorage.setItem(LANG_KEY, val);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", val);
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  } catch {
    // ignore
  }
});

export function useI18n() {
  function t(path) {
    const parts = path.split(".");
    let cur = messages[locale.value];
    for (const p of parts) {
      if (cur && typeof cur === "object" && p in cur) cur = cur[p];
      else {
        cur = messages.en;
        for (const fp of parts) cur = cur?.[fp];
        return cur ?? path;
      }
    }
    return cur ?? path;
  }

  function toggleLocale() {
    locale.value = locale.value === "en" ? "km" : "en";
  }

  function setLocale(lang) {
    if (lang === "en" || lang === "km") locale.value = lang;
  }

  return { locale, t, toggleLocale, setLocale };
}
