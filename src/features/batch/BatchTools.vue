<template>
  <div class="space-y-2.5 sm:space-y-4">
    <!-- Mode Switcher -->
    <div class="inline-flex p-1 rounded-md bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
      <button
        type="button"
        @click="mode = 'generate'"
        class="px-3.5 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer"
        :class="
          mode === 'generate'
            ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
            : 'text-zinc-600 dark:text-zinc-400'
        "
      >
        {{ t("batch.generator") }}
      </button>
      <button
        type="button"
        @click="mode = 'scan'"
        class="px-3.5 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer"
        :class="
          mode === 'scan'
            ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
            : 'text-zinc-600 dark:text-zinc-400'
        "
      >
        {{ t("batch.scanner") }}
      </button>
    </div>

    <!-- BATCH GENERATOR -->
    <div v-if="mode === 'generate'" class="space-y-4">
      <div class="p-2.5 sm:p-4 rounded-lg bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-2 sm:space-y-3">
        <label class="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          {{ t("batch.onePerLine") }}
        </label>
        <textarea
          v-model="batchInput"
          rows="5"
          placeholder="https://example.com/item-1&#10;https://example.com/item-2&#10;SKU-10042"
          class="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
        ></textarea>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs text-zinc-500">{{ parsedLines.length }} valid line{{ parsedLines.length === 1 ? "" : "s" }}</span>
          <div class="flex items-center gap-2">
            <button
              type="button"
              :disabled="!parsedLines.length"
              @click="generateBatch"
              class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-medium cursor-pointer"
            >
              <Layers class="w-3.5 h-3.5" />
              {{ t("batch.generateBtn") }} ({{ parsedLines.length }})
            </button>
            <button
              v-if="generatedCards.length"
              type="button"
              @click="printBatch"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium cursor-pointer"
            >
              <Printer class="w-3.5 h-3.5" />
              {{ t("batch.printSheet") }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="generatedCards.length" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        <div
          v-for="(card, idx) in generatedCards"
          :key="idx"
          class="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex flex-col items-center gap-2"
        >
          <img :src="card.dataUrl" :alt="card.text" class="w-full aspect-square object-contain rounded bg-white p-1" />
          <p class="text-[11px] font-mono text-zinc-600 dark:text-zinc-300 truncate w-full text-center" :title="card.text">
            {{ card.text }}
          </p>
          <button
            type="button"
            @click="downloadSingle(card, idx)"
            class="w-full py-1.5 rounded-md bg-zinc-200/80 dark:bg-zinc-800 hover:bg-blue-600 hover:text-white text-[11px] font-medium transition-colors cursor-pointer"
          >
            {{ t("batch.downloadPng") }}
          </button>
        </div>
      </div>
    </div>

    <!-- BATCH SCANNER -->
    <div v-else class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          @click="toggleBatchScan"
          class="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-md text-xs font-medium text-white cursor-pointer"
          :class="isBatchScanning ? 'bg-rose-600 hover:bg-rose-500' : 'bg-blue-600 hover:bg-blue-500'"
        >
          <component :is="isBatchScanning ? VideoOff : Video" class="w-3.5 h-3.5" />
          {{ isBatchScanning ? t("batch.stopScan") : t("batch.startScan") }}
        </button>

        <div class="flex items-center gap-2">
          <button
            type="button"
            :disabled="!scannedBatch.length"
            @click="exportBatchCSV"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 disabled:opacity-40 text-xs font-medium cursor-pointer"
          >
            <Download class="w-3.5 h-3.5" />
            CSV ({{ scannedBatch.length }})
          </button>
          <button
            type="button"
            :disabled="!scannedBatch.length"
            @click="exportBatchJSON"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 disabled:opacity-40 text-xs font-medium cursor-pointer"
          >
            <FileJson class="w-3.5 h-3.5" />
            JSON
          </button>
          <button
            v-if="scannedBatch.length"
            type="button"
            @click="scannedBatch = []"
            class="px-2.5 py-1.5 rounded-md text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            {{ t("batch.clear") }}
          </button>
        </div>
      </div>

      <div class="rounded-lg overflow-hidden bg-zinc-950 border border-zinc-200 dark:border-zinc-800 min-h-[200px] flex items-center justify-center relative">
        <div id="batch-qr-reader" class="w-full"></div>
        <p v-if="!isBatchScanning" class="absolute text-xs text-zinc-500 pointer-events-none">
          {{ t("batch.scanHint") }}
        </p>
      </div>

      <div v-if="scannedBatch.length" class="space-y-1.5">
        <div
          v-for="(entry, idx) in scannedBatch"
          :key="entry.text"
          class="px-3 py-2 rounded-md bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 text-xs"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-5 h-5 rounded bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 font-semibold flex items-center justify-center shrink-0 text-[11px]">
              {{ idx + 1 }}
            </span>
            <span class="font-mono truncate">{{ entry.text }}</span>
          </div>
          <span class="text-[11px] text-zinc-400 shrink-0">{{ entry.format }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from "vue";
import QRCode from "qrcode";
import { Html5Qrcode } from "html5-qrcode";
import { Layers, Printer, Video, VideoOff, Download, FileJson } from "lucide-vue-next";
import { useHistory } from "../../composables/useHistory";
import { useToast } from "../../composables/useToast";
import { useI18n } from "../../composables/useI18n";

const { addHistory } = useHistory();
const { showToast } = useToast();
const { t } = useI18n();

const mode = ref("generate");
const batchInput = ref("");
const generatedCards = ref([]);

const isBatchScanning = ref(false);
const scannedBatch = ref([]);
let batchScanner = null;

const parsedLines = computed(() =>
  batchInput.value
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 50)
);

async function generateBatch() {
  const results = [];
  for (const text of parsedLines.value) {
    const dataUrl = await QRCode.toDataURL(text, {
      width: 280,
      margin: 2,
      errorCorrectionLevel: "M",
    });
    results.push({ text, dataUrl });
  }
  generatedCards.value = results;
  showToast(`Generated ${results.length} QR codes`);
}

function downloadSingle(card, idx) {
  const a = document.createElement("a");
  a.href = card.dataUrl;
  a.download = `batch-qr-${idx + 1}.png`;
  a.click();
}

function printBatch() {
  const win = window.open("", "_blank");
  if (!win) return;
  const doc = win.document;
  doc.title = "Batch QR Print Sheet";
  doc.body.style.padding = "16px";
  const frag = doc.createDocumentFragment();

  for (const c of generatedCards.value) {
    const box = doc.createElement("div");
    box.style.cssText =
      "display:inline-block;width:180px;margin:12px;text-align:center;font-family:sans-serif;page-break-inside:avoid;";
    const img = doc.createElement("img");
    img.src = c.dataUrl;
    img.alt = "QR Code";
    img.style.cssText = "width:160px;height:160px;";
    const label = doc.createElement("div");
    label.style.cssText = "font-size:11px;word-break:break-all;margin-top:4px;";
    label.textContent = c.text;
    box.appendChild(img);
    box.appendChild(label);
    frag.appendChild(box);
  }
  doc.body.replaceChildren(frag);
  win.focus();
  win.print();
}

async function stopBatchScan() {
  if (batchScanner && isBatchScanning.value) {
    try {
      await batchScanner.stop();
      batchScanner.clear();
    } catch {
      // ignore
    }
  }
  isBatchScanning.value = false;
}

async function toggleBatchScan() {
  if (isBatchScanning.value) {
    await stopBatchScan();
    return;
  }
  try {
    const cams = await Html5Qrcode.getCameras();
    if (!cams.length) {
      showToast("No camera found", "error");
      return;
    }
    const back = cams.find((c) => /back|rear|environment/i.test(c.label));
    const camId = back ? back.id : cams[0].id;
    batchScanner = new Html5Qrcode("batch-qr-reader", { verbose: false });
    await batchScanner.start(
      camId,
      { fps: 10, qrbox: { width: 220, height: 220 } },
      (decodedText, decodedResult) => {
        if (scannedBatch.value.some((e) => e.text === decodedText)) return;
        const format = decodedResult?.result?.format?.formatName || "QR_CODE";
        scannedBatch.value.unshift({
          text: decodedText,
          format,
          scannedAt: new Date().toISOString(),
        });
        addHistory({ content: decodedText, source: "scanned", format });
        if (navigator.vibrate) navigator.vibrate(40);
        showToast(`Added #${scannedBatch.value.length}`);
      },
      () => {}
    );
    isBatchScanning.value = true;
  } catch (err) {
    showToast(err?.message || "Could not start camera", "error");
  }
}

function safeCsvCell(val) {
  let s = String(val ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function exportBatchCSV() {
  const rows = scannedBatch.value.map((e) =>
    [safeCsvCell(e.scannedAt), safeCsvCell(e.format), safeCsvCell(e.text)].join(",")
  );
  const blob = new Blob([["Timestamp,Format,Content", ...rows].join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `batch-scan-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function exportBatchJSON() {
  const blob = new Blob([JSON.stringify(scannedBatch.value, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `batch-scan-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

watch(mode, () => {
  if (mode.value !== "scan") stopBatchScan();
});

onBeforeUnmount(() => {
  stopBatchScan();
});
</script>
