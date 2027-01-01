import { ref, watch } from "vue";
import en from "../locales/en";
import km from "../locales/km";

const LANG_KEY = "qr-studio-lang";
const messages = { en, km };

function getInitialLocale() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "km" || saved === "en") return saved;
  } catch {
    // ignore
  }
  return "en";
}

const locale = ref(getInitialLocale());

function applyLang(lang) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = lang;
  }
}

applyLang(locale.value);

watch(locale, (val) => {
  applyLang(val);
  try {
    localStorage.setItem(LANG_KEY, val);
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
        // fallback to en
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
