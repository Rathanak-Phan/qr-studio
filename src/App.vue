<template>
  <div class="min-h-[100dvh] flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
    <!-- Top Header -->
    <header class="sticky top-0 z-30 backdrop-blur-md bg-white/90 dark:bg-zinc-950/90 border-b border-zinc-200 dark:border-zinc-800/90">
      <div class="max-w-5xl mx-auto px-2 sm:px-6 h-11 sm:h-14 flex items-center justify-between gap-1.5 sm:gap-2">
        <div class="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <img
            src="/logo.png"
            alt="Rathanak Phan Logo"
            class="w-7 h-7 sm:w-9 sm:h-9 rounded-md object-cover bg-black border border-zinc-200 dark:border-zinc-700 shadow-xs shrink-0"
          />
          <div class="flex items-baseline gap-2 min-w-0">
            <h1 class="text-sm sm:text-base font-semibold tracking-tight truncate">QR Studio</h1>
            <span class="hidden md:inline-block text-[11px] font-medium px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 shrink-0">
              ISO/IEC 18004:2024
            </span>
          </div>
        </div>

        <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span class="hidden md:inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-2 py-1 rounded">
            <ShieldCheck class="w-3.5 h-3.5" />
            {{ t("app.clientSide") }}
          </span>

          <button
            v-if="deferredPrompt"
            type="button"
            @click="installPWA"
            class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium cursor-pointer transition-colors"
          >
            <Download class="w-3.5 h-3.5" />
            {{ t("app.install") }}
          </button>

          <span
            v-if="!isOnline"
            class="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 text-[11px] font-medium border border-amber-200 dark:border-amber-800"
          >
            <WifiOff class="w-3 h-3" />
            {{ t("app.offline") }}
          </span>

          <!-- Quick Report / Feedback Button -->
          <button
            type="button"
            @click="showFeedback = true"
            :title="t('app.reportFeedback')"
            class="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-medium text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
          >
            <MessageSquareHeart class="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span class="hidden sm:inline">{{ t("app.reportFeedback") }}</span>
          </button>

          <!-- EN / ខ្មែរ Language Switcher -->
          <div class="inline-flex items-center rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900 p-0.5 text-xs">
            <button
              type="button"
              @click="setLocale('en')"
              class="px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer"
              :class="locale === 'en' ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-xs' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'"
            >
              EN
            </button>
            <button
              type="button"
              @click="setLocale('km')"
              class="px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer"
              :class="locale === 'km' ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-xs' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'"
            >
              ខ្មែរ
            </button>
          </div>

          <button
            type="button"
            @click="toggleTheme"
            :title="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
            class="p-2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Sun v-if="isDark" class="w-4 h-4 text-amber-400" />
            <Moon v-else class="w-4 h-4 text-zinc-600" />
          </button>
        </div>
      </div>
    </header>

    <!-- Main Container -->
    <main class="flex-1 w-full max-w-5xl mx-auto px-1.5 sm:px-6 py-2 sm:py-5 space-y-2.5 sm:space-y-4">
      <SharedImageViewer v-if="sharedImage" :image="sharedImage" @close="closeSharedImage" />

      <template v-else>
        <!-- Desktop / Tablet Segmented Nav -->
        <nav aria-label="Main navigation" class="hidden sm:grid grid-cols-4 gap-1 p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <button
            v-for="tItem in tabs"
            :key="tItem.id"
            type="button"
            @click="activeTab = tItem.id"
            class="flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-all cursor-pointer"
            :class="
              activeTab === tItem.id
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs ring-1 ring-zinc-200/80 dark:ring-zinc-700'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-white/40 dark:hover:bg-zinc-800/40'
            "
          >
            <component :is="tItem.icon" class="w-4 h-4 shrink-0" :class="activeTab === tItem.id ? 'text-blue-600 dark:text-blue-400' : ''" />
            <span>{{ t(`app.tabs.${tItem.id}`) }}</span>
            <span
              v-if="tItem.id === 'history' && historyItems.length"
              class="inline-flex px-1.5 py-0.5 text-[10px] font-semibold rounded bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300"
            >
              {{ historyItems.length }}
            </span>
          </button>
        </nav>

        <section class="bg-white dark:bg-zinc-900/75 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2.5 sm:p-5 shadow-xs">
          <QrGenerator v-if="activeTab === 'generate'" :prefill="generatorPrefill" />
          <QrScanner v-else-if="activeTab === 'scan'" />
          <BatchTools v-else-if="activeTab === 'batch'" />
          <HistoryPanel v-else-if="activeTab === 'history'" @use-in-generator="loadIntoGenerator" />
        </section>

        <SeoGuideSection />
      </template>
    </main>

    <!-- Footer (extra bottom padding on mobile for bottom nav bar) -->
    <footer class="mt-4 sm:mt-8 pb-16 sm:pb-0 border-t border-zinc-200 dark:border-zinc-800/90 bg-white/60 dark:bg-zinc-950/80">
      <div class="max-w-5xl mx-auto px-2.5 sm:px-6 py-3.5 sm:py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4 text-xs text-zinc-500 dark:text-zinc-400">
        <div class="space-y-2 flex-1">
          <div class="flex items-center gap-2 font-medium text-zinc-800 dark:text-zinc-200">
            <QrCode class="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>QR Studio</span>
            <span class="text-zinc-400 dark:text-zinc-600">·</span>
            <span class="text-[11px] font-normal text-zinc-500">{{ t("app.footer.subtitle") }}</span>
          </div>
          <p class="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-xl">
            {{ t("app.footer.standards") }}
          </p>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] pt-0.5">
            <button
              v-for="tItem in tabs"
              :key="tItem.id"
              type="button"
              @click="activeTab = tItem.id"
              class="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            >
              {{ t(`app.tabs.${tItem.id}`) }}
            </button>
            <span class="text-zinc-300 dark:text-zinc-700">|</span>
            <button
              type="button"
              @click="showFeedback = true"
              class="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
            >
              <MessageSquareHeart class="w-3 h-3" />
              {{ t("app.footer.feedback") }}
            </button>
            <span class="text-zinc-300 dark:text-zinc-700">|</span>
            <span class="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <Lock class="w-3 h-3" />
              {{ t("app.footer.privacy") }}
            </span>
          </div>
        </div>

        <PortfolioCard />
      </div>
    </footer>

    <!-- Mobile Fixed Bottom Navigation -->
    <nav
      v-if="!sharedImage"
      aria-label="Mobile navigation"
      class="sm:hidden fixed bottom-0 inset-x-0 z-40 backdrop-blur-md bg-white/95 dark:bg-zinc-950/95 border-t border-zinc-200 dark:border-zinc-800 px-1.5 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))]"
    >
      <div class="grid grid-cols-4 gap-0.5">
        <button
          v-for="tItem in tabs"
          :key="tItem.id"
          type="button"
          @click="activeTab = tItem.id"
          class="relative flex flex-col items-center justify-center gap-0.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer"
          :class="
            activeTab === tItem.id
              ? 'text-blue-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-500/10'
              : 'text-zinc-500 dark:text-zinc-400'
          "
        >
          <component :is="tItem.icon" class="w-4 h-4" />
          <span class="truncate max-w-full px-1">{{ t(`app.tabs.${tItem.id}`) }}</span>
          <span
            v-if="tItem.id === 'history' && historyItems.length"
            class="absolute top-1 right-2.5 px-1 text-[9px] font-bold rounded-full bg-blue-600 text-white leading-tight"
          >
            {{ historyItems.length > 99 ? "99+" : historyItems.length }}
          </span>
        </button>
      </div>
    </nav>

    <!-- Feedback Modal (Exit-intent + Manual trigger) -->
    <FeedbackModal
      :open="showFeedback"
      @skip="dismissFeedback"
      @submitted="dismissFeedback"
    />

    <!-- Toast Notifications -->
    <div class="fixed bottom-20 sm:bottom-4 right-3 sm:right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-[calc(100vw-1.5rem)]">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="px-3.5 py-2 rounded-md shadow-lg text-xs font-medium text-white flex items-center gap-2 border pointer-events-auto"
        :class="
          toast.type === 'error'
            ? 'bg-rose-600 border-rose-500'
            : 'bg-zinc-900 dark:bg-blue-600 border-zinc-700 dark:border-blue-500'
        "
      >
        <span>{{ toast.message }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { QrCode, ScanLine, Layers, History, Sun, Moon, Download, WifiOff, ShieldCheck, Lock, MessageSquareHeart } from "lucide-vue-next";
import QrGenerator from "./features/generator/QrGenerator.vue";
import QrScanner from "./features/scanner/QrScanner.vue";
import BatchTools from "./features/batch/BatchTools.vue";
import HistoryPanel from "./features/history/HistoryPanel.vue";
import SharedImageViewer from "./features/shared/SharedImageViewer.vue";
import PortfolioCard from "./features/shared/PortfolioCard.vue";
import FeedbackModal from "./features/shared/FeedbackModal.vue";
import SeoGuideSection from "./features/shared/SeoGuideSection.vue";
import { useTheme } from "./composables/useTheme";
import { useHistory } from "./composables/useHistory";
import { useToast } from "./composables/useToast";
import { useI18n } from "./composables/useI18n";
import { decodeImageHash } from "./utils/qrPayload";

const { isDark, toggleTheme } = useTheme();
const { items: historyItems } = useHistory();
const { toasts, showToast } = useToast();
const { locale, t, setLocale } = useI18n();

const activeTab = ref("generate");
const generatorPrefill = ref(null);
const deferredPrompt = ref(null);
const isOnline = ref(typeof navigator !== "undefined" ? navigator.onLine : true);
const sharedImage = ref(null);
const showFeedback = ref(false);

const FEEDBACK_SEEN_KEY = "qr-studio-feedback-seen";
let readyForExitPrompt = false;
let exitTimer = null;

function dismissFeedback() {
  showFeedback.value = false;
  try {
    localStorage.setItem(FEEDBACK_SEEN_KEY, "1");
  } catch {
    // ignore
  }
}

function handleExitIntent(e) {
  if (!readyForExitPrompt || showFeedback.value || sharedImage.value) return;
  if (e.relatedTarget || e.clientY > 12) return;
  try {
    if (localStorage.getItem(FEEDBACK_SEEN_KEY)) return;
  } catch {
    // ignore
  }
  showFeedback.value = true;
}

function handleKeydown(e) {
  if (e.key === "Escape" && showFeedback.value) dismissFeedback();
}

const tabs = [
  { id: "generate", label: "Generate", icon: QrCode },
  { id: "scan", label: "Scan", icon: ScanLine },
  { id: "batch", label: "Batch", icon: Layers },
  { id: "history", label: "History", icon: History },
];

function syncHashImage() {
  if (typeof window === "undefined") return;
  sharedImage.value = decodeImageHash(window.location.hash);
}

function closeSharedImage() {
  sharedImage.value = null;
  if (typeof window !== "undefined") {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
}

function loadIntoGenerator(item) {
  generatorPrefill.value = { content: item.content, ts: Date.now() };
  activeTab.value = "generate";
  showToast("Loaded into Generator");
}

function handleBeforeInstall(e) {
  e.preventDefault();
  deferredPrompt.value = e;
}

async function installPWA() {
  if (!deferredPrompt.value) return;
  deferredPrompt.value.prompt();
  const { outcome } = await deferredPrompt.value.userChoice;
  if (outcome === "accepted") showToast("App installed!");
  deferredPrompt.value = null;
}

function updateOnline() {
  isOnline.value = navigator.onLine;
}

onMounted(() => {
  syncHashImage();
  exitTimer = setTimeout(() => {
    readyForExitPrompt = true;
  }, 3000);
  document.addEventListener("mouseout", handleExitIntent);
  window.addEventListener("keydown", handleKeydown);
  window.addEventListener("hashchange", syncHashImage);
  window.addEventListener("beforeinstallprompt", handleBeforeInstall);
  window.addEventListener("online", updateOnline);
  window.addEventListener("offline", updateOnline);
});

onBeforeUnmount(() => {
  clearTimeout(exitTimer);
  document.removeEventListener("mouseout", handleExitIntent);
  window.removeEventListener("keydown", handleKeydown);
  window.removeEventListener("hashchange", syncHashImage);
  window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
  window.removeEventListener("online", updateOnline);
  window.removeEventListener("offline", updateOnline);
});
</script>
