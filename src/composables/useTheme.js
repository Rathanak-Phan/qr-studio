import { ref, watch } from "vue";

const THEME_KEY = "qr-studio-theme";

function getInitialDark() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark") return true;
    if (saved === "light") return false;
  } catch {
    // ignore
  }
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

const isDark = ref(getInitialDark());

function applyTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", dark ? "#0f172a" : "#2563eb");
}

applyTheme(isDark.value);

watch(isDark, (val) => {
  applyTheme(val);
  try {
    localStorage.setItem(THEME_KEY, val ? "dark" : "light");
  } catch {
    // ignore
  }
});

export function useTheme() {
  function toggleTheme() {
    isDark.value = !isDark.value;
  }
  return { isDark, toggleTheme };
}
