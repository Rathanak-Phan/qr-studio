import { ref, watch } from "vue";
import { parsePayload } from "../utils/qrPayload";

const STORAGE_KEY = "qr-studio-history-v1";
const MAX_ITEMS = 200;

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

const items = ref(loadItems());

watch(
  items,
  (val) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val));
    } catch {
      // ignore quota errors
    }
  },
  { deep: true }
);

export function useHistory() {
  function addHistory({ content, source = "scanned", format = "QR_CODE", meta = null }) {
    const trimmed = (content || "").trim();
    if (!trimmed) return;

    const parsed = parsePayload(trimmed);
    // Security: never persist 2FA TOTP secrets in plaintext localStorage
    if (parsed.type === "otp") return false;

    const existingIdx = items.value.findIndex(
      (i) => i.content === trimmed && i.source === source
    );

    if (existingIdx !== -1) {
      const existing = items.value[existingIdx];
      items.value.splice(existingIdx, 1);
      items.value.unshift({
        ...existing,
        timestamp: Date.now(),
        format: format || existing.format,
        meta: meta || existing.meta,
      });
      return;
    }

    items.value.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      content: trimmed,
      source, // 'scanned' | 'generated'
      type: parsed.type,
      label: parsed.label,
      summary: parsed.summary,
      format,
      favorite: false,
      timestamp: Date.now(),
      meta,
    });

    if (items.value.length > MAX_ITEMS) {
      items.value = items.value.slice(0, MAX_ITEMS);
    }
  }

  function toggleFavorite(id) {
    const item = items.value.find((i) => i.id === id);
    if (item) item.favorite = !item.favorite;
  }

  function removeItem(id) {
    items.value = items.value.filter((i) => i.id !== id);
  }

  function clearHistory(onlyNonFavorites = false) {
    if (onlyNonFavorites) {
      items.value = items.value.filter((i) => i.favorite);
    } else {
      items.value = [];
    }
  }

  return {
    items,
    addHistory,
    toggleFavorite,
    removeItem,
    clearHistory,
  };
}
