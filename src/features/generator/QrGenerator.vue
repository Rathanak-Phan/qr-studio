<template>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-4 lg:gap-5">
    <!-- Top/Left: Template & Payload Form -->
    <div class="lg:col-span-7 space-y-2.5 sm:space-y-4">
      <div>
        <div class="flex items-center justify-between mb-1 sm:mb-2">
          <label class="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {{ t("generator.contentType") }}
          </label>
          <button
            v-if="payload"
            type="button"
            @click="clearFields"
            class="text-[11px] text-zinc-500 hover:text-rose-500 transition-colors cursor-pointer"
          >
            {{ t("generator.clearFields") }}
          </button>
        </div>
        <div class="flex overflow-x-auto no-scrollbar gap-1 sm:gap-1.5 pb-0.5 sm:pb-0 sm:grid sm:grid-cols-4 sm:overflow-visible">
          <button
            v-for="tpl in TEMPLATES"
            :key="tpl.id"
            type="button"
            @click="activeType = tpl.id"
            class="shrink-0 sm:shrink flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-2 py-1.5 rounded-md text-xs font-medium border transition-all cursor-pointer"
            :class="
              activeType === tpl.id
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
            "
          >
            <component :is="tpl.icon" class="w-3.5 h-3.5 shrink-0" />
            <span class="whitespace-nowrap sm:truncate">{{ t(`generator.templates.${tpl.id}`) }}</span>
          </button>
        </div>
      </div>

      <PayloadForm
        :active-type="activeType"
        :fields="fields"
        :payload="payload"
        :embedded-img-meta="embeddedImgMeta"
        v-model:embedded-max-bytes="embeddedMaxBytes"
        v-model:embedded-grayscale="embeddedGrayscale"
        @upload-image="handleEmbeddedImageUpload"
      />

      <!-- Desktop Style Studio (inline on lg+) -->
      <div class="hidden lg:block">
        <StyleStudio
          :style="style"
          :print-warnings="printWarnings"
          @apply-preset="applyStylePreset"
          @reset-style="resetStyle"
          @upload-logo="handleLogoUpload"
          @remove-logo="style.logoDataUrl = null"
        />
      </div>
    </div>

    <!-- Right (and immediately below form on mobile!): Live Preview, ISO Spec & Export -->
    <div class="lg:col-span-5">
      <div class="lg:sticky lg:top-20 p-2.5 sm:p-4 rounded-lg bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex flex-col items-center">
        <div class="w-full flex items-center justify-between mb-2 sm:mb-3 gap-1.5 sm:gap-2">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {{ t("generator.livePreview") }}
          </span>
          <div v-if="payload && qrMeta" class="flex items-center gap-1.5 text-[11px]">
            <span class="px-1.5 py-0.5 rounded bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono">
              V{{ qrMeta.version }} ({{ qrMeta.modules }}×{{ qrMeta.modules }})
            </span>
            <span class="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-medium">
              ECC {{ effectiveECC }}
            </span>
          </div>
        </div>

        <!-- Direct Above-QR Text Input -->
        <div class="relative w-full mb-1.5 sm:mb-2">
          <input
            v-model="style.topText"
            type="text"
            maxlength="40"
            :placeholder="t('generator.aboveQrPlaceholder')"
            class="w-full px-3 py-1.5 pr-7 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-xs text-center"
          />
          <button
            v-if="style.topText"
            type="button"
            @click="style.topText = ''"
            aria-label="Clear top text"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <div class="w-full aspect-square max-w-[240px] sm:max-w-[300px] rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 preview-grid flex flex-col items-center justify-center p-2.5 sm:p-4 overflow-hidden">
          <canvas v-show="payload" ref="qrCanvas" class="max-w-full max-h-full object-contain rounded-sm shadow-sm"></canvas>
          <div v-if="!payload" class="text-center text-zinc-400 dark:text-zinc-500 space-y-3 px-4">
            <QrCode class="w-10 h-10 mx-auto opacity-35" />
            <p class="text-xs leading-relaxed">{{ t("generator.emptyPreview") }}</p>
            <button
              type="button"
              @click="fillSample"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-blue-500 text-zinc-700 dark:text-zinc-300 text-xs font-medium cursor-pointer transition-colors"
            >
              <Sparkles class="w-3.5 h-3.5 text-blue-500" />
              {{ t("generator.trySample") }}
            </button>
          </div>
        </div>

        <!-- Direct Below-QR Text Input -->
        <div class="relative w-full mt-1.5 sm:mt-2">
          <input
            v-model="style.caption"
            type="text"
            maxlength="40"
            :placeholder="t('generator.belowQrPlaceholder')"
            class="w-full px-3 py-1.5 pr-7 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-xs text-center"
          />
          <button
            v-if="style.caption"
            type="button"
            @click="style.caption = ''"
            aria-label="Clear bottom text"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <div v-if="payload" class="w-full mt-2 sm:mt-3 space-y-1.5 sm:space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-1 px-2.5 py-1.5 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[11px]">
            <span class="text-zinc-500 dark:text-zinc-400">{{ t("generator.printSize") }}</span>
            <span class="font-mono text-[10px] sm:text-[11px] text-zinc-700 dark:text-zinc-300">20cm: 2cm · 1m: 10cm · 3m: 30cm</span>
          </div>

          <button
            type="button"
            @click="verifyScan"
            :disabled="verifying"
            class="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer"
            :class="
              verifyStatus === 'pass'
                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                : verifyStatus === 'fail'
                  ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                  : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:border-blue-500'
            "
          >
            <CheckCircle2 v-if="verifyStatus === 'pass'" class="w-3.5 h-3.5" />
            <AlertTriangle v-else-if="verifyStatus === 'fail'" class="w-3.5 h-3.5" />
            <ScanSearch v-else class="w-3.5 h-3.5 text-blue-500" />
            <span>
              {{
                verifying
                  ? t("generator.verifying")
                  : verifyStatus === "pass"
                    ? t("generator.verifiedPass")
                    : verifyStatus === "fail"
                      ? t("generator.verifiedFail")
                      : t("generator.selfCheck")
              }}
            </span>
          </button>
        </div>

        <div class="w-full mt-2 sm:mt-3 grid grid-cols-2 gap-1.5 sm:gap-2">
          <button type="button" :disabled="!payload" @click="downloadPNG" class="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium transition-colors cursor-pointer">
            <Download class="w-3.5 h-3.5" /> {{ t("generator.png") }}
          </button>
          <button type="button" :disabled="!payload" @click="downloadSVG" class="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium transition-colors cursor-pointer">
            <FileCode class="w-3.5 h-3.5" /> {{ t("generator.svg") }}
          </button>
          <button type="button" :disabled="!payload" @click="printPDF" class="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium transition-colors cursor-pointer">
            <Printer class="w-3.5 h-3.5" /> {{ t("generator.printPdf") }}
          </button>
          <button type="button" :disabled="!payload" @click="copyImage" class="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium transition-colors cursor-pointer">
            <Copy class="w-3.5 h-3.5" /> {{ t("generator.copyImage") }}
          </button>
        </div>

        <div class="w-full mt-1.5 sm:mt-2 flex gap-1.5 sm:gap-2">
          <button type="button" :disabled="!payload" @click="saveToHistory" class="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-500 disabled:opacity-40 text-xs font-medium transition-colors cursor-pointer">
            <BookmarkPlus class="w-3.5 h-3.5" /> {{ t("generator.saveHistory") }}
          </button>
          <button v-if="canShare && payload" type="button" @click="shareQR" class="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors cursor-pointer">
            <Share2 class="w-3.5 h-3.5" /> {{ t("generator.share") }}
          </button>
        </div>

        <div id="qr-verify-node" class="hidden"></div>
      </div>
    </div>

    <!-- Mobile Style Studio (below Live Preview so QR is visible immediately on phone) -->
    <div class="lg:hidden">
      <StyleStudio
        :style="style"
        :print-warnings="printWarnings"
        @apply-preset="applyStylePreset"
        @reset-style="resetStyle"
        @upload-logo="handleLogoUpload"
        @remove-logo="style.logoDataUrl = null"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from "vue";
import { Html5Qrcode } from "html5-qrcode";
import {
  QrCode, Sparkles, CheckCircle2, AlertTriangle, ScanSearch,
  Download, FileCode, Printer, Copy, BookmarkPlus, Share2, X,
} from "lucide-vue-next";
import PayloadForm from "./PayloadForm.vue";
import StyleStudio from "./StyleStudio.vue";
import {
  TEMPLATES,
  createDefaultFields,
  createDefaultStyle,
  populateSampleFields,
} from "./generatorConfig";
import { buildPayload, compressImageForQR, getContrastRatio, isInvertedColors } from "../../utils/qrPayload";
import { renderStyledCanvas, renderStyledSVG } from "../../utils/qrRenderer";
import { useHistory } from "../../composables/useHistory";
import { useToast } from "../../composables/useToast";
import { useI18n } from "../../composables/useI18n";

const props = defineProps({ prefill: { type: Object, default: null } });
const { addHistory } = useHistory();
const { showToast } = useToast();
const { t } = useI18n();

const activeType = ref("url");
const fields = reactive(createDefaultFields());
const style = reactive(createDefaultStyle());

const embeddedImageFile = ref(null);
const embeddedImgMeta = ref(null);
const embeddedMaxBytes = ref(750);
const embeddedGrayscale = ref(false);

const qrCanvas = ref(null);
const qrMeta = ref(null);
const verifyStatus = ref("idle");
const verifying = ref(false);

const canShare = computed(() => typeof navigator !== "undefined" && Boolean(navigator.share));
const effectiveECC = computed(() => {
  if (activeType.value === "image") return "L";
  return style.logoDataUrl ? "H" : style.errorCorrection;
});
const payload = computed(() => buildPayload(activeType.value, fields));
const contrastRatio = computed(() => getContrastRatio(style.fgColor, style.bgColor));
const renderOpts = computed(() => ({ ...style, ecc: effectiveECC.value }));

const printWarnings = computed(() => {
  const list = [];
  if (style.quietZone < 4) list.push(`Quiet zone is ${style.quietZone} modules — ISO/IEC 18004 requires at least 4 modules.`);
  if (!style.transparentBg && isInvertedColors(style.fgColor, style.bgColor)) list.push("Inverted colors (light on dark) fail on many scanners.");
  if (!style.transparentBg && contrastRatio.value < 3.5) list.push(`Low contrast ratio (${contrastRatio.value.toFixed(1)}:1).`);
  if (payload.value.length > 300 && activeType.value !== "image") list.push(`Dense payload (${payload.value.length} chars). Keep under ~300 for print.`);
  return list;
});

watch(
  () => props.prefill,
  (val) => {
    if (!val?.content) return;
    if (/^https?:\/\//i.test(val.content)) {
      activeType.value = "url";
      fields.url = val.content;
    } else {
      activeType.value = "text";
      fields.text = val.content;
    }
  },
  { immediate: true }
);

watch([embeddedMaxBytes, embeddedGrayscale], () => recompressEmbeddedImage());

let renderTimer = null;
watch(
  [payload, renderOpts],
  () => {
    verifyStatus.value = "idle";
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderCanvas, 60);
  },
  { immediate: true, deep: true }
);

function applyStylePreset(preset) {
  Object.assign(style, preset);
  showToast(`Applied "${preset.name}" style`);
}

function resetStyle() {
  Object.assign(style, createDefaultStyle());
}

function clearFields() {
  embeddedImageFile.value = null;
  embeddedImgMeta.value = null;
  Object.assign(fields, createDefaultFields());
}

function fillSample() {
  if (activeType.value === "image") {
    const c = document.createElement("canvas");
    c.width = 48;
    c.height = 48;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 48, 48);
    grad.addColorStop(0, "#2563eb");
    grad.addColorStop(1, "#7c3aed");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 48, 48);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("QR", 24, 25);
    const dataUrl = c.toDataURL("image/webp", 0.55);
    fields.imageDataUrl = dataUrl;
    embeddedImgMeta.value = { dataUrl, width: 48, height: 48, bytes: dataUrl.length, mime: "image/webp" };
    return;
  }
  populateSampleFields(activeType.value, fields);
}

async function handleEmbeddedImageUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  embeddedImageFile.value = file;
  await recompressEmbeddedImage();
  e.target.value = "";
}

async function recompressEmbeddedImage() {
  if (!embeddedImageFile.value) return;
  try {
    const res = await compressImageForQR(embeddedImageFile.value, {
      maxBytes: embeddedMaxBytes.value,
      grayscale: embeddedGrayscale.value,
    });
    embeddedImgMeta.value = res;
    fields.imageDataUrl = res.dataUrl;
    showToast(`Image embedded (${res.width}×${res.height}px · ${res.bytes} bytes)`);
  } catch {
    showToast("Failed to compress image", "error");
  }
}

function handleLogoUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const objUrl = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    const maxDim = 256;
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.width * scale));
    c.height = Math.max(1, Math.round(img.height * scale));
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    style.logoDataUrl = c.toDataURL("image/png");
    URL.revokeObjectURL(objUrl);
    showToast("Logo added (ECC auto-set to High)");
  };
  img.onerror = () => {
    URL.revokeObjectURL(objUrl);
    showToast("Invalid image file", "error");
  };
  img.src = objUrl;
}

async function renderCanvas() {
  if (!payload.value) {
    qrMeta.value = null;
    return;
  }
  await nextTick();
  if (!qrCanvas.value) return;
  try {
    qrMeta.value = await renderStyledCanvas(qrCanvas.value, payload.value, renderOpts.value);
  } catch (err) {
    console.error("QR render error:", err);
  }
}

async function verifyScan() {
  if (!qrCanvas.value || !payload.value) return;
  verifying.value = true;
  verifyStatus.value = "idle";
  const verifier = new Html5Qrcode("qr-verify-node", { verbose: false });
  try {
    const temp = document.createElement("canvas");
    temp.width = qrCanvas.value.width;
    temp.height = qrCanvas.value.height;
    const tctx = temp.getContext("2d");
    tctx.fillStyle = "#ffffff";
    tctx.fillRect(0, 0, temp.width, temp.height);
    tctx.drawImage(qrCanvas.value, 0, 0);
    const blob = await new Promise((resolve) => temp.toBlob(resolve, "image/png"));
    const res = await verifier.scanFileV2(new File([blob], "verify.png", { type: "image/png" }), false);
    verifyStatus.value = res.decodedText === payload.value ? "pass" : "fail";
    showToast(verifyStatus.value === "pass" ? "Verified: QR decodes cleanly" : "Decoded text mismatch", verifyStatus.value === "pass" ? "success" : "error");
  } catch {
    verifyStatus.value = "fail";
    showToast("Scan check failed — try higher contrast or simpler dots", "error");
  } finally {
    try { verifier.clear(); } catch { /* ignore */ }
    verifying.value = false;
  }
}

function saveToHistory() {
  if (!payload.value) return;
  const saved = addHistory({ content: payload.value, source: "generated", format: "QR_CODE" });
  showToast(saved === false ? "2FA secrets are not stored in history for security" : "Saved to History");
}

function downloadPNG() {
  if (!qrCanvas.value || !payload.value) return;
  const link = document.createElement("a");
  link.download = `qr-${activeType.value}-${Date.now()}.png`;
  link.href = qrCanvas.value.toDataURL("image/png");
  link.click();
  addHistory({ content: payload.value, source: "generated", format: "QR_CODE" });
  showToast("Styled PNG downloaded");
}

function downloadSVG() {
  if (!payload.value) return;
  const blob = new Blob([renderStyledSVG(payload.value, renderOpts.value)], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = `qr-${activeType.value}-${Date.now()}.svg`;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
  addHistory({ content: payload.value, source: "generated", format: "QR_CODE" });
  showToast("Styled Vector SVG downloaded");
}

function printPDF() {
  if (!payload.value || !qrCanvas.value) return;
  const dataUrl = qrCanvas.value.toDataURL("image/png");
  const win = window.open("", "_blank");
  if (!win) return;
  const doc = win.document;
  doc.title = "QR Print Sheet";
  doc.body.style.cssText = "font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:95vh;margin:0;color:#111;";
  const card = doc.createElement("div");
  card.style.cssText = "border:1px solid #e4e4e7;border-radius:8px;padding:32px;text-align:center;max-width:420px;";
  const img = doc.createElement("img");
  img.src = dataUrl;
  img.alt = "QR Code";
  img.style.cssText = "width:280px;height:auto;display:block;margin:0 auto;";
  const meta = doc.createElement("p");
  meta.style.cssText = "font-size:11px;color:#71717a;margin-top:16px;";
  meta.textContent = `ISO/IEC 18004 Model 2 · Quiet Zone ${style.quietZone}m · ECC ${effectiveECC.value}`;
  card.appendChild(img);
  card.appendChild(meta);
  doc.body.replaceChildren(card);
  win.focus();
  win.print();
}

async function copyImage() {
  if (!qrCanvas.value) return;
  try {
    const blob = await new Promise((resolve) => qrCanvas.value.toBlob(resolve, "image/png"));
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    showToast("QR image copied to clipboard");
  } catch {
    showToast("Clipboard image copy not supported in this browser", "error");
  }
}

async function shareQR() {
  if (!qrCanvas.value) return;
  try {
    const blob = await new Promise((resolve) => qrCanvas.value.toBlob(resolve, "image/png"));
    const file = new File([blob], "qr-code.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ title: "QR Code", files: [file] });
    else await navigator.share({ title: "QR Code", text: payload.value });
  } catch { /* cancelled */ }
}
</script>
