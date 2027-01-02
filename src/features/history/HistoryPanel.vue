<template>
  <div class="space-y-2.5 sm:space-y-4">
    <!-- Search & Filter Bar -->
    <div class="flex flex-col sm:flex-row gap-2">
      <div class="relative flex-1">
        <Search class="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          v-model="query"
          type="text"
          :placeholder="t('history.searchPlaceholder')"
          class="w-full pl-9 pr-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
        />
      </div>

      <div class="flex items-center gap-1 overflow-x-auto no-scrollbar">
        <button
          v-for="f in filters"
          :key="f.id"
          type="button"
          @click="activeFilter = f.id"
          class="px-3 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer"
          :class="
            activeFilter === f.id
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-zinc-400'
          "
        >
          {{ t(`history.${f.id === 'favorites' ? 'pinned' : f.id}`) }}
        </button>
      </div>
    </div>

    <!-- Actions Bar -->
    <div v-if="items.length" class="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
      <span>{{ filtered.length }} of {{ items.length }} item{{ items.length === 1 ? "" : "s" }} (stored locally)</span>
      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="exportCSV"
          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 text-zinc-700 dark:text-zinc-300 cursor-pointer"
        >
          <Download class="w-3.5 h-3.5" />
          {{ t("history.exportCsv") }}
        </button>
        <button
          type="button"
          @click="clearNonFavorites"
          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
        >
          <Trash2 class="w-3.5 h-3.5" />
          {{ t("history.clearUnpinned") }}
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-if="!filtered.length"
      class="py-12 text-center rounded-lg border border-dashed border-zinc-300 dark:border-zinc-800 text-zinc-400"
    >
      <History class="w-9 h-9 mx-auto mb-2 opacity-35" />
      <p class="text-sm font-medium text-zinc-600 dark:text-zinc-300">
        {{ items.length ? t("history.noMatch") : t("history.emptyTitle") }}
      </p>
      <p class="text-xs mt-1">{{ t("history.emptyHint") }}</p>
    </div>

    <!-- History List -->
    <div v-else class="space-y-2">
      <div
        v-for="item in filtered"
        :key="item.id"
        class="p-2.5 sm:p-3 rounded-lg bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-2 sm:gap-3 transition-colors hover:border-zinc-300 dark:hover:border-zinc-700"
      >
        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex flex-wrap items-center gap-1.5">
            <span
              class="px-1.5 py-0.5 rounded text-[11px] font-medium"
              :class="
                item.source === 'scanned'
                  ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-blue-100 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300'
              "
            >
              {{ item.source === "scanned" ? t("history.scanned") : t("history.generated") }}
            </span>
            <span class="px-1.5 py-0.5 rounded text-[11px] bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
              {{ item.label }}
            </span>
            <span class="text-[11px] text-zinc-400">
              {{ formatTime(item.timestamp) }}
            </span>
          </div>

          <p class="text-sm font-medium text-zinc-800 dark:text-zinc-100 break-all">
            {{ item.summary }}
          </p>
          <p v-if="item.summary !== item.content" class="text-xs font-mono text-zinc-500 dark:text-zinc-400 truncate">
            {{ item.content }}
          </p>
        </div>

        <div class="flex items-center gap-1 shrink-0">
          <button
            type="button"
            title="Pin / Favorite"
            @click="toggleFavorite(item.id)"
            class="p-1.5 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
            :class="item.favorite ? 'text-amber-500' : 'text-zinc-400'"
          >
            <Star class="w-4 h-4" :class="item.favorite ? 'fill-amber-500' : ''" />
          </button>
          <button
            type="button"
            title="Copy content"
            @click="copyItem(item.content)"
            class="p-1.5 rounded-md text-zinc-500 hover:text-blue-600 hover:bg-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <Copy class="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Open in Generator"
            @click="$emit('use-in-generator', item)"
            class="p-1.5 rounded-md text-zinc-500 hover:text-blue-600 hover:bg-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <QrCode class="w-4 h-4" />
          </button>
          <a
            v-if="item.type === 'url' && /^https?:\/\//i.test(item.content)"
            :href="item.content"
            target="_blank"
            rel="noopener noreferrer"
            title="Open URL"
            class="p-1.5 rounded-md text-zinc-500 hover:text-blue-600 hover:bg-zinc-200 dark:hover:bg-zinc-800"
          >
            <ExternalLink class="w-4 h-4" />
          </a>
          <button
            type="button"
            title="Delete"
            @click="removeItem(item.id)"
            class="p-1.5 rounded-md text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import {
  Search,
  Download,
  Trash2,
  History,
  Star,
  Copy,
  QrCode,
  ExternalLink,
  X,
} from "lucide-vue-next";
import { useHistory } from "../../composables/useHistory";
import { useToast } from "../../composables/useToast";
import { useI18n } from "../../composables/useI18n";

defineEmits(["use-in-generator"]);

const { items, toggleFavorite, removeItem, clearHistory } = useHistory();
const { showToast } = useToast();
const { t } = useI18n();

const query = ref("");
const activeFilter = ref("all");

const filters = [
  { id: "all", label: "All" },
  { id: "favorites", label: "Pinned" },
  { id: "scanned", label: "Scanned" },
  { id: "generated", label: "Generated" },
];

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return items.value
    .filter((item) => {
      if (activeFilter.value === "favorites" && !item.favorite) return false;
      if (activeFilter.value === "scanned" && item.source !== "scanned") return false;
      if (activeFilter.value === "generated" && item.source !== "generated") return false;
      if (q) {
        return (
          item.content.toLowerCase().includes(q) ||
          item.label.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.timestamp - a.timestamp);
});

function formatTime(ts) {
  return new Date(ts).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function copyItem(text) {
  navigator.clipboard.writeText(text).then(
    () => showToast("Copied to clipboard"),
    () => showToast("Failed to copy", "error")
  );
}

function clearNonFavorites() {
  clearHistory(true);
  showToast("Cleared unpinned history");
}

function safeCsvCell(val) {
  let s = String(val ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function exportCSV() {
  const header = ["Timestamp", "Source", "Type", "Format", "Pinned", "Content"];
  const rows = filtered.value.map((i) => [
    safeCsvCell(new Date(i.timestamp).toISOString()),
    safeCsvCell(i.source),
    safeCsvCell(i.label),
    safeCsvCell(i.format || "QR_CODE"),
    safeCsvCell(i.favorite ? "yes" : "no"),
    safeCsvCell(i.content),
  ]);
  const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `qr-history-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("History exported as CSV");
}
</script>
