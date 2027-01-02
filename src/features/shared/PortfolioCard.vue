<template>
  <div class="w-full md:w-auto flex items-center gap-2.5 sm:gap-3 p-2 sm:p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 shadow-xs shrink-0">
    <!-- Scannable Portfolio QR -->
    <a
      :href="PORTFOLIO_URL"
      target="_blank"
      rel="noopener noreferrer"
      :title="t('app.footer.scanPortfolio')"
      class="block p-1 rounded bg-white border border-zinc-200 dark:border-zinc-700 shrink-0 hover:border-blue-500 transition-colors"
    >
      <img
        v-if="qrDataUrl"
        :src="qrDataUrl"
        alt="QR code to Rathanak Phan Portfolio"
        class="w-16 h-16 block"
      />
    </a>

    <!-- Creator Info & Link -->
    <div class="space-y-1 min-w-0">
      <div class="flex items-center gap-1.5">
        <img
          src="/logo.png"
          alt="Rathanak Phan"
          class="w-5 h-5 rounded object-cover bg-black border border-zinc-200 dark:border-zinc-700"
        />
        <span class="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
          Rathanak Phan
        </span>
      </div>
      <p class="text-[11px] text-zinc-500 dark:text-zinc-400">
        {{ t("app.footer.scanPortfolio") }}
      </p>
      <a
        :href="PORTFOLIO_URL"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
      >
        <span>{{ t("app.footer.visitPortfolio") }}</span>
        <ExternalLink class="w-3 h-3" />
      </a>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import QRCode from "qrcode";
import { ExternalLink } from "lucide-vue-next";
import { useI18n } from "../../composables/useI18n";

const PORTFOLIO_URL = "https://rathanak-phan.vercel.app/";
const { t } = useI18n();
const qrDataUrl = ref("");

onMounted(async () => {
  try {
    qrDataUrl.value = await QRCode.toDataURL(PORTFOLIO_URL, {
      width: 128,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: "#09090b", light: "#ffffff" },
    });
  } catch {
    // ignore
  }
});
</script>
