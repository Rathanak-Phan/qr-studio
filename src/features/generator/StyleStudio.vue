<template>
  <div class="p-2.5 sm:p-4 rounded-lg bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-2.5 sm:space-y-3">
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-1.5">
        <Palette class="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
        <span class="text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
          {{ t("generator.style.title") }}
        </span>
      </div>
      <button type="button" @click="onReset" class="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
        <RotateCcw class="w-3 h-3" />
        {{ t("generator.style.reset") }}
      </button>
    </div>

    <!-- All Style Presets: 1-row swipe strip on phone, wrapping grid on tablet/desktop -->
    <div class="flex overflow-x-auto no-scrollbar gap-1 sm:gap-1.5 pb-0.5 sm:pb-0 sm:flex-wrap sm:overflow-visible">
      <button
        v-for="sp in STYLE_PRESETS"
        :key="sp.name"
        type="button"
        :title="sp.name"
        @click="selectPreset(sp)"
        class="shrink-0 inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all cursor-pointer"
        :class="
          activePreset === sp.name
            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
            : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:border-blue-400'
        "
      >
        <span
          class="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
          :style="{ backgroundColor: sp.frameColor || sp.fgColor }"
        ></span>
        <span class="whitespace-nowrap">{{ sp.name }}</span>
      </button>
    </div>

    <!-- Style Sub-Tabs -->
    <div class="grid grid-cols-4 gap-1 p-1 rounded-md bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
      <button
        v-for="st in STYLE_TABS"
        :key="st.id"
        type="button"
        @click="activeTab = st.id"
        class="py-1.5 px-1 sm:px-2 rounded text-[11px] sm:text-xs font-medium transition-colors cursor-pointer whitespace-nowrap truncate"
        :class="
          activeTab === st.id
            ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
        "
      >
        {{ t(`generator.style.tabs.${st.id}`) }}
      </button>
    </div>

    <!-- SUB-TAB 1: SHAPES -->
    <div v-if="activeTab === 'shapes'" class="space-y-2 sm:space-y-3">
      <div>
        <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1 sm:mb-1.5">{{ t("generator.style.bodyPattern") }}</label>
        <div class="grid grid-cols-3 sm:grid-cols-5 gap-1 sm:gap-1.5">
          <button
            v-for="opt in DOT_OPTIONS"
            :key="opt.id"
            type="button"
            @click="style.dotStyle = opt.id"
            class="py-1.5 sm:py-2 px-1.5 sm:px-2 rounded-md border text-xs font-medium transition-all cursor-pointer text-center"
            :class="
              style.dotStyle === opt.id
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400'
            "
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1.5">{{ t("generator.style.eyeFrame") }}</label>
          <div class="grid grid-cols-3 gap-1.5">
            <button
              v-for="opt in EYE_OUTER_OPTIONS"
              :key="opt.id"
              type="button"
              @click="style.eyeOuterStyle = opt.id"
              class="py-1.5 px-2 rounded-md border text-xs font-medium transition-all cursor-pointer"
              :class="
                style.eyeOuterStyle === opt.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400'
              "
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1.5">{{ t("generator.style.eyeCenter") }}</label>
          <div class="grid grid-cols-3 gap-1.5">
            <button
              v-for="opt in EYE_INNER_OPTIONS"
              :key="opt.id"
              type="button"
              @click="style.eyeInnerStyle = opt.id"
              class="py-1.5 px-2 rounded-md border text-xs font-medium transition-all cursor-pointer"
              :class="
                style.eyeInnerStyle === opt.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400'
              "
            >
              {{ opt.label }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- SUB-TAB 2: COLORS & GRADIENT -->
    <div v-else-if="activeTab === 'colors'" class="space-y-3">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">
            {{ style.useGradient ? t("generator.style.gradientStart") : t("generator.style.foreground") }}
          </label>
          <label class="flex items-center gap-2 px-2 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer">
            <span class="w-4 h-4 rounded-sm border border-zinc-300 dark:border-zinc-600 shrink-0" :style="{ backgroundColor: style.fgColor }"></span>
            <span class="text-xs font-mono uppercase truncate">{{ style.fgColor }}</span>
            <input v-model="style.fgColor" type="color" class="sr-only" />
          </label>
        </div>

        <div v-if="style.useGradient">
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">{{ t("generator.style.gradientEnd") }}</label>
          <label class="flex items-center gap-2 px-2 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer">
            <span class="w-4 h-4 rounded-sm border border-zinc-300 dark:border-zinc-600 shrink-0" :style="{ backgroundColor: style.fgColor2 }"></span>
            <span class="text-xs font-mono uppercase truncate">{{ style.fgColor2 }}</span>
            <input v-model="style.fgColor2" type="color" class="sr-only" />
          </label>
        </div>

        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">{{ t("generator.style.background") }}</label>
          <label
            class="flex items-center gap-2 px-2 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer"
            :class="style.transparentBg ? 'opacity-45 pointer-events-none' : ''"
          >
            <span class="w-4 h-4 rounded-sm border border-zinc-300 dark:border-zinc-600 shrink-0" :style="{ backgroundColor: style.bgColor }"></span>
            <span class="text-xs font-mono uppercase truncate">{{ style.bgColor }}</span>
            <input v-model="style.bgColor" type="color" class="sr-only" />
          </label>
        </div>

        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">{{ t("generator.style.frameColor") }}</label>
          <label class="flex items-center gap-2 px-2 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer">
            <span class="w-4 h-4 rounded-sm border border-zinc-300 dark:border-zinc-600 shrink-0" :style="{ backgroundColor: style.frameColor }"></span>
            <span class="text-xs font-mono uppercase truncate">{{ style.frameColor }}</span>
            <input v-model="style.frameColor" type="color" class="sr-only" />
          </label>
        </div>

        <div v-if="style.customEyeColor">
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">{{ t("generator.style.cornerEyes") }}</label>
          <label class="flex items-center gap-2 px-2 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer">
            <span class="w-4 h-4 rounded-sm border border-zinc-300 dark:border-zinc-600 shrink-0" :style="{ backgroundColor: style.eyeColor }"></span>
            <span class="text-xs font-mono uppercase truncate">{{ style.eyeColor }}</span>
            <input v-model="style.eyeColor" type="color" class="sr-only" />
          </label>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs text-zinc-600 dark:text-zinc-400">
        <label class="inline-flex items-center gap-1.5 cursor-pointer">
          <input v-model="style.useGradient" type="checkbox" class="rounded accent-blue-600" />
          {{ t("generator.style.linearGradient") }}
        </label>
        <select
          v-if="style.useGradient"
          v-model="style.gradientDir"
          class="px-2 py-1 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
        >
          <option value="diagonal">Diagonal</option>
          <option value="horizontal">Horizontal</option>
          <option value="vertical">Vertical</option>
        </select>
        <label class="inline-flex items-center gap-1.5 cursor-pointer">
          <input v-model="style.customEyeColor" type="checkbox" class="rounded accent-blue-600" />
          {{ t("generator.style.customEyeColor") }}
        </label>
        <label class="inline-flex items-center gap-1.5 cursor-pointer">
          <input v-model="style.transparentBg" type="checkbox" class="rounded accent-blue-600" />
          {{ t("generator.style.transparentBg") }}
        </label>
      </div>
    </div>

    <!-- SUB-TAB 3: LOGO -->
    <div v-else-if="activeTab === 'logo'" class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs font-medium hover:border-blue-500 cursor-pointer transition-colors">
            <ImagePlus class="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>{{ style.logoDataUrl ? t("generator.style.changeLogo") : t("generator.style.uploadLogo") }}</span>
            <input ref="logoInput" type="file" accept="image/*" class="hidden" @change="$emit('upload-logo', $event)" />
          </label>
          <button
            v-if="style.logoDataUrl"
            type="button"
            @click="onRemoveLogo"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <X class="w-3.5 h-3.5" />
            {{ t("generator.style.remove") }}
          </button>
        </div>
        <span class="text-[11px] text-zinc-500">{{ t("generator.style.logoEccNote") }}</span>
      </div>

      <div v-if="style.logoDataUrl" class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">
            Logo Size: {{ Math.round(style.logoScale * 100) }}%
          </label>
          <input v-model.number="style.logoScale" type="range" min="0.14" max="0.26" step="0.01" class="w-full accent-blue-600" />
        </div>
        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Logo Shape</label>
          <div class="grid grid-cols-3 gap-1.5">
            <button
              v-for="s in ['square', 'rounded', 'circle']"
              :key="s"
              type="button"
              @click="style.logoShape = s"
              class="py-1 rounded-md border text-xs capitalize cursor-pointer"
              :class="
                style.logoShape === s
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
              "
            >
              {{ s }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- SUB-TAB 4: FRAME & ISO PRINT -->
    <div v-else-if="activeTab === 'frame'" class="space-y-3">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">{{ t("generator.style.topName") }}</label>
          <input v-model="style.topText" type="text" maxlength="40" :placeholder="t('generator.style.topNamePlaceholder')" class="w-full px-2.5 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs" />
        </div>
        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">{{ t("generator.style.bottomName") }}</label>
          <input v-model="style.caption" type="text" maxlength="40" :placeholder="t('generator.style.bottomNamePlaceholder')" class="w-full px-2.5 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">{{ t("generator.style.frameStyle") }}</label>
          <select v-model="style.frameStyle" class="w-full px-2.5 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs">
            <option value="label">{{ t("generator.style.framePlain") }}</option>
            <option value="banner">{{ t("generator.style.frameBanner") }}</option>
            <option value="box">{{ t("generator.style.frameBox") }}</option>
            <option value="khmer">{{ t("generator.style.frameKhmer") }}</option>
            <option value="khmer-gold">{{ t("generator.style.frameKhmerGold") }}</option>
            <option value="khmer-temple">{{ t("generator.style.frameKhmerTemple") }}</option>
            <option value="khmer-palace">{{ t("generator.style.frameKhmerPalace") }}</option>
            <option value="khmer-ribbon">{{ t("generator.style.frameKhmerRibbon") }}</option>
            <option value="khmer-lotus">{{ t("generator.style.frameKhmerLotus") }}</option>
            <option value="khqr-card">{{ t("generator.style.frameKhqr") }}</option>
            <option value="cyber-corners">{{ t("generator.style.frameCyber") }}</option>
            <option value="polaroid">{{ t("generator.style.framePolaroid") }}</option>
          </select>
        </div>
        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">{{ t("generator.style.frameColor") }}</label>
          <label class="flex items-center gap-2 px-2 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer">
            <span class="w-4 h-4 rounded-sm border border-zinc-300 dark:border-zinc-600 shrink-0" :style="{ backgroundColor: style.frameColor }"></span>
            <span class="text-xs font-mono uppercase truncate">{{ style.frameColor }}</span>
            <input v-model="style.frameColor" type="color" class="sr-only" />
          </label>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Error Correction</label>
          <select
            v-model="style.errorCorrection"
            :disabled="Boolean(style.logoDataUrl)"
            class="w-full px-2 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs disabled:opacity-50"
          >
            <option value="L">L (7% — Screen)</option>
            <option value="M">M (15% — Print/EMV)</option>
            <option value="Q">Q (25% — Outdoor)</option>
            <option value="H">H (30% — Logo)</option>
          </select>
        </div>
        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Quiet Zone: {{ style.quietZone }} mod</label>
          <input v-model.number="style.quietZone" type="range" min="0" max="8" step="1" class="w-full accent-blue-600 mt-1.5" />
        </div>
        <div>
          <label class="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Size: {{ style.size }}px</label>
          <input v-model.number="style.size" type="range" min="256" max="1024" step="64" class="w-full accent-blue-600 mt-1.5" />
        </div>
      </div>
    </div>

    <!-- ISO / Print Warnings -->
    <div v-if="printWarnings.length" class="space-y-1.5">
      <div
        v-for="w in printWarnings"
        :key="w"
        class="flex items-center gap-2 text-xs px-3 py-2 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
      >
        <AlertTriangle class="w-3.5 h-3.5 shrink-0" />
        <span>{{ w }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { Palette, ImagePlus, X, AlertTriangle, RotateCcw } from "lucide-vue-next";
import {
  STYLE_TABS,
  DOT_OPTIONS,
  EYE_OUTER_OPTIONS,
  EYE_INNER_OPTIONS,
  STYLE_PRESETS,
} from "./generatorConfig";
import { useI18n } from "../../composables/useI18n";

const { t } = useI18n();

defineProps({
  style: { type: Object, required: true },
  printWarnings: { type: Array, default: () => [] },
});

const emit = defineEmits(["apply-preset", "reset-style", "upload-logo", "remove-logo"]);
const activeTab = ref("shapes");
const activePreset = ref("Classic");
const logoInput = ref(null);

function selectPreset(sp) {
  activePreset.value = sp.name;
  emit("apply-preset", sp);
}

function onReset() {
  activePreset.value = "Classic";
  emit("reset-style");
}

function onRemoveLogo() {
  if (logoInput.value) logoInput.value.value = "";
  emit("remove-logo");
}
</script>
