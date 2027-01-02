<template>
  <div class="space-y-2.5 sm:space-y-4">
    <!-- Camera Controls Bar -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 sm:p-2.5 rounded-lg bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800">
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          @click="toggleCamera"
          class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer"
          :class="isScanning ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-blue-600 hover:bg-blue-500 text-white'"
        >
          <component :is="isScanning ? VideoOff : Video" class="w-3.5 h-3.5" />
          {{ isScanning ? t("scanner.stopCamera") : t("scanner.startCamera") }}
        </button>

        <select
          v-if="cameras.length > 1"
          v-model="selectedCameraId"
          @change="switchCamera"
          class="flex-1 sm:flex-none px-2.5 py-2 sm:py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs sm:max-w-[200px]"
        >
          <option v-for="cam in cameras" :key="cam.id" :value="cam.id">
            {{ cam.label || `Camera ${cam.id.slice(0, 6)}` }}
          </option>
        </select>

        <button
          v-if="torchSupported && isScanning"
          type="button"
          @click="toggleTorch"
          class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer transition-colors"
          :class="torchOn ? 'bg-amber-500 text-white border-amber-500' : 'bg-white dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700'"
        >
          <Flashlight class="w-3.5 h-3.5" />
          {{ t("scanner.torch") }}
        </button>
      </div>

      <div class="flex items-center gap-3 px-1">
        <label class="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer">
          <input v-model="multiBarcode" type="checkbox" class="rounded accent-blue-600" @change="restartIfScanning" />
          {{ t("scanner.barcodes1d") }}
        </label>
        <label class="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer">
          <input v-model="soundEnabled" type="checkbox" class="rounded accent-blue-600" />
          {{ t("scanner.beep") }}
        </label>
      </div>
    </div>

    <!-- Camera Viewport -->
    <div class="relative rounded-lg overflow-hidden bg-zinc-950 border border-zinc-200 dark:border-zinc-800 min-h-[260px] flex items-center justify-center">
      <div id="qr-reader" class="w-full"></div>
      <div v-if="!isScanning" class="absolute inset-0 flex flex-col items-center justify-center text-zinc-400 p-6 text-center pointer-events-none">
        <Camera class="w-9 h-9 mb-2 opacity-40" />
        <p class="text-sm font-medium text-zinc-300">{{ t("scanner.cameraPaused") }}</p>
        <p class="text-xs text-zinc-500 mt-1">{{ t("scanner.cameraHint") }}</p>
      </div>
    </div>

    <!-- Camera Error -->
    <div v-if="cameraError" class="flex items-start gap-2.5 p-3 rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
      <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
      <div>
        <p class="font-semibold">{{ t("scanner.cameraUnavailable") }}</p>
        <p class="opacity-90 mt-0.5">{{ cameraError }}</p>
      </div>
    </div>

    <!-- Drag & Drop / Paste / File Scan -->
    <div
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="handleDrop"
      class="p-2.5 sm:p-3.5 rounded-lg border border-dashed transition-colors flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3"
      :class="isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30' : 'border-zinc-300 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-950/50'"
    >
      <div class="flex items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
        <Upload class="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
        <div>
          <p class="font-medium text-zinc-800 dark:text-zinc-200">{{ t("scanner.scanFromFile") }}</p>
          <p>{{ t("scanner.scanFromFileHint") }}</p>
        </div>
      </div>
      <div class="flex items-center gap-2 w-full sm:w-auto shrink-0">
        <button type="button" @click="pasteFromClipboard" class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-blue-500 text-xs font-medium cursor-pointer">
          <ClipboardPaste class="w-3.5 h-3.5" /> {{ t("scanner.paste") }}
        </button>
        <label class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-medium cursor-pointer">
          <ImageIcon class="w-3.5 h-3.5" /> {{ t("scanner.chooseImage") }}
          <input type="file" accept="image/*" class="hidden" @change="handleFileInput" />
        </label>
      </div>
    </div>

    <div id="qr-file-scanner" class="hidden"></div>

    <!-- Uploaded / Pasted Image Preview -->
    <div v-if="uploadedImageUrl" class="p-3 rounded-lg bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <img :src="uploadedImageUrl" alt="Scanned QR image" class="w-16 h-16 rounded-md object-contain bg-white border border-zinc-200 dark:border-zinc-700 p-1 shrink-0" />
        <div class="min-w-0">
          <p class="text-xs font-medium text-zinc-800 dark:text-zinc-200 truncate">{{ uploadedImageName || "Uploaded image" }}</p>
          <p class="text-[11px] text-zinc-500 dark:text-zinc-400">{{ parsed ? t("scanner.decodedOk") : t("scanner.decodedFail") }}</p>
        </div>
      </div>
      <button type="button" @click="clearUploadedImage" class="px-2.5 py-1 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-rose-500 hover:text-rose-600 text-xs cursor-pointer shrink-0">
        {{ t("scanner.clear") }}
      </button>
    </div>

    <ScanResultCard
      v-if="parsed"
      :parsed="parsed"
      :detected-format="detectedFormat"
      @copy="copyText"
      @save-contact="saveContact"
      @save-event="saveEvent"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import {
  Video, VideoOff, Flashlight, Camera, AlertCircle,
  Upload, ClipboardPaste, Image as ImageIcon,
} from "lucide-vue-next";
import ScanResultCard from "./ScanResultCard.vue";
import { parsePayload, downloadVCard, downloadICS } from "../../utils/qrPayload";
import { useHistory } from "../../composables/useHistory";
import { useToast } from "../../composables/useToast";
import { useI18n } from "../../composables/useI18n";

const { addHistory } = useHistory();
const { showToast } = useToast();
const { t } = useI18n();

const cameras = ref([]);
const selectedCameraId = ref("");
const isScanning = ref(false);
const cameraError = ref("");
const isDragging = ref(false);
const multiBarcode = ref(true);
const soundEnabled = ref(true);
const torchSupported = ref(false);
const torchOn = ref(false);

const parsed = ref(null);
const detectedFormat = ref("");
const uploadedImageUrl = ref("");
const uploadedImageName = ref("");

let scanner = null;
let lastScannedText = "";
let lastScannedAt = 0;

function getFormats() {
  if (!multiBarcode.value) return [Html5QrcodeSupportedFormats.QR_CODE];
  return [
    Html5QrcodeSupportedFormats.QR_CODE,
    Html5QrcodeSupportedFormats.EAN_13,
    Html5QrcodeSupportedFormats.EAN_8,
    Html5QrcodeSupportedFormats.UPC_A,
    Html5QrcodeSupportedFormats.UPC_E,
    Html5QrcodeSupportedFormats.CODE_128,
    Html5QrcodeSupportedFormats.CODE_39,
    Html5QrcodeSupportedFormats.DATA_MATRIX,
    Html5QrcodeSupportedFormats.PDF_417,
  ];
}

function playFeedback() {
  if (navigator.vibrate) navigator.vibrate(60);
  if (!soundEnabled.value) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => { osc.stop(); ctx.close(); }, 90);
  } catch { /* ignore */ }
}

function handleDecoded(decodedText, decodedResult) {
  const now = Date.now();
  if (decodedText === lastScannedText && now - lastScannedAt < 2500) return;
  lastScannedText = decodedText;
  lastScannedAt = now;

  const formatName = decodedResult?.result?.format?.formatName || "QR_CODE";
  detectedFormat.value = formatName;
  parsed.value = parsePayload(decodedText);
  addHistory({ content: decodedText, source: "scanned", format: formatName });
  playFeedback();
  showToast(`Scanned ${parsed.value.label}`);
}

async function startCamera() {
  cameraError.value = "";
  try {
    const list = await Html5Qrcode.getCameras();
    cameras.value = list;
    if (!list.length) {
      cameraError.value = "No camera found on this device. You can still scan from an image file or clipboard.";
      return;
    }
    if (!selectedCameraId.value) {
      const back = list.find((c) => /back|rear|environment/i.test(c.label));
      selectedCameraId.value = back ? back.id : list[0].id;
    }
    scanner = new Html5Qrcode("qr-reader", { formatsToSupport: getFormats(), verbose: false });
    await scanner.start(selectedCameraId.value, { fps: 12, qrbox: { width: 240, height: 240 } }, handleDecoded, () => {});
    isScanning.value = true;
    try {
      const caps = scanner.getRunningTrackCameraCapabilities();
      torchSupported.value = Boolean(caps?.torchFeature?.()?.isSupported?.());
    } catch { torchSupported.value = false; }
  } catch (err) {
    isScanning.value = false;
    cameraError.value = err?.message || "Permission denied or camera is in use by another app.";
  }
}

async function stopCamera() {
  if (scanner && isScanning.value) {
    try { await scanner.stop(); scanner.clear(); } catch { /* ignore */ }
  }
  isScanning.value = false;
  torchOn.value = false;
  torchSupported.value = false;
}

const toggleCamera = () => (isScanning.value ? stopCamera() : startCamera());
const switchCamera = async () => { if (isScanning.value) { await stopCamera(); await startCamera(); } };
const restartIfScanning = switchCamera;

async function toggleTorch() {
  if (!scanner || !isScanning.value) return;
  try {
    const next = !torchOn.value;
    await scanner.applyVideoConstraints({ advanced: [{ torch: next }] });
    torchOn.value = next;
  } catch { showToast("Torch not supported on this camera", "error"); }
}

function clearUploadedImage() {
  if (uploadedImageUrl.value) URL.revokeObjectURL(uploadedImageUrl.value);
  uploadedImageUrl.value = "";
  uploadedImageName.value = "";
}

async function scanFile(file) {
  if (!file) return;
  clearUploadedImage();
  uploadedImageUrl.value = URL.createObjectURL(file);
  uploadedImageName.value = file.name || "Pasted Image";

  const fileScanner = new Html5Qrcode("qr-file-scanner", { formatsToSupport: getFormats(), verbose: false });
  try {
    const res = await fileScanner.scanFileV2(file, false);
    handleDecoded(res.decodedText, { result: res.result });
  } catch {
    parsed.value = null;
    showToast("No QR code or barcode detected in that image", "error");
  } finally {
    try { fileScanner.clear(); } catch { /* ignore */ }
  }
}

function handleFileInput(e) {
  const file = e.target.files?.[0];
  if (file) scanFile(file);
  e.target.value = "";
}

function handleDrop(e) {
  isDragging.value = false;
  const file = e.dataTransfer?.files?.[0];
  if (file?.type.startsWith("image/")) scanFile(file);
}

async function pasteFromClipboard() {
  try {
    const items = await navigator.clipboard.read();
    for (const item of items) {
      const imgType = item.types.find((t) => t.startsWith("image/"));
      if (imgType) {
        const blob = await item.getType(imgType);
        await scanFile(new File([blob], "clipboard.png", { type: imgType }));
        return;
      }
    }
    showToast("No image found in clipboard", "error");
  } catch {
    showToast("Clipboard read blocked — try pressing Ctrl+V directly", "error");
  }
}

function onWindowPaste(e) {
  for (const item of e.clipboardData?.items || []) {
    if (item.type.startsWith("image/")) {
      const file = item.getAsFile();
      if (file) scanFile(file);
      break;
    }
  }
}

function copyText(text) {
  navigator.clipboard.writeText(text).then(
    () => showToast("Copied to clipboard"),
    () => showToast("Failed to copy", "error")
  );
}

function saveContact(raw, name) {
  downloadVCard(raw, `${(name || "contact").replace(/\s+/g, "_")}.vcf`);
  showToast("Contact .vcf downloaded");
}

function saveEvent(raw, title) {
  downloadICS(raw, `${(title || "event").replace(/\s+/g, "_")}.ics`);
  showToast("Calendar .ics downloaded");
}

onMounted(() => { window.addEventListener("paste", onWindowPaste); startCamera(); });
onBeforeUnmount(() => { window.removeEventListener("paste", onWindowPaste); clearUploadedImage(); stopCamera(); });
</script>
