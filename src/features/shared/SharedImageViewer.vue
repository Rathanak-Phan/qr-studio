<template>
  <section class="bg-white dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-lg p-5 sm:p-6 shadow-xs flex flex-col items-center text-center space-y-4">
    <div class="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
      <ShieldCheck class="w-4 h-4" />
      <span>{{ t("shared.badge") }}</span>
    </div>

    <div class="w-full max-w-md p-4 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 preview-grid flex items-center justify-center">
      <img
        :src="image.dataUrl"
        alt="Shared QR Image"
        class="max-h-[60vh] min-w-[180px] w-auto rounded object-contain shadow-sm"
      />
    </div>

    <p class="text-xs font-mono text-zinc-500">
      {{ image.ext.toUpperCase() }} · {{ image.bytes.toLocaleString() }} bytes
    </p>

    <div class="flex flex-wrap items-center justify-center gap-2">
      <a
        :href="image.dataUrl"
        :download="`qr-shared-image.${image.ext}`"
        class="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors"
      >
        <Download class="w-3.5 h-3.5" />
        {{ t("shared.download") }}
      </a>
      <button
        type="button"
        @click="$emit('close')"
        class="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-blue-500 text-xs font-medium cursor-pointer"
      >
        <QrCode class="w-3.5 h-3.5" />
        {{ t("shared.openStudio") }}
      </button>
    </div>
  </section>
</template>

<script setup>
import { ShieldCheck, Download, QrCode } from "lucide-vue-next";
import { useI18n } from "../../composables/useI18n";

const { t } = useI18n();

defineProps({
  image: { type: Object, required: true },
});

defineEmits(["close"]);
</script>
