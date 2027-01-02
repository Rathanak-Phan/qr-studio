<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/50 backdrop-blur-xs"
      @click.self="$emit('skip')"
    >
      <div
        role="dialog"
        aria-modal="true"
        :aria-label="t('feedback.title')"
        class="w-full max-w-md rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl p-3.5 sm:p-5 space-y-3 sm:space-y-4"
      >
        <!-- Header -->
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-md bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <MessageSquareHeart class="w-4 h-4" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {{ t("feedback.title") }}
              </h2>
              <p class="text-[11px] text-zinc-500 dark:text-zinc-400">
                {{ t("feedback.subtitle") }}
              </p>
            </div>
          </div>
          <button
            type="button"
            @click="$emit('skip')"
            aria-label="Close"
            class="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Form -->
        <form @submit.prevent="submitFeedback" class="space-y-3.5">
          <!-- Star Rating -->
          <div>
            <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              {{ t("feedback.ratingLabel") }}
            </label>
            <div class="flex items-center gap-1.5">
              <button
                v-for="n in 5"
                :key="n"
                type="button"
                @click="rating = n"
                class="p-1 rounded hover:scale-110 transition-transform cursor-pointer"
                :aria-label="`${n} stars`"
              >
                <Star
                  class="w-6 h-6 transition-colors"
                  :class="n <= rating ? 'text-amber-400 fill-amber-400' : 'text-zinc-300 dark:text-zinc-700'"
                />
              </button>
            </div>
          </div>

          <!-- Category -->
          <div>
            <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              {{ t("feedback.topicLabel") }}
            </label>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <button
                v-for="cat in categories"
                :key="cat"
                type="button"
                @click="category = cat"
                class="px-2 py-1.5 rounded-md border text-[11px] font-medium transition-colors cursor-pointer"
                :class="
                  category === cat
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-blue-400'
                "
              >
                {{ t(`feedback.topics.${cat}`) }}
              </button>
            </div>
          </div>

          <!-- Message -->
          <div>
            <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              {{ t("feedback.messageLabel") }}
            </label>
            <textarea
              v-model="message"
              required
              rows="3"
              maxlength="1000"
              :placeholder="t('feedback.messagePlaceholder')"
              class="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 resize-y"
            ></textarea>
          </div>

          <!-- Actions -->
          <div class="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              @click="$emit('skip')"
              class="px-3.5 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-600 dark:text-zinc-300 cursor-pointer"
            >
              {{ t("feedback.skip") }}
            </button>
            <button
              type="submit"
              :disabled="sending || !message.trim()"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-45 text-white text-xs font-medium cursor-pointer transition-colors"
            >
              <Send class="w-3.5 h-3.5" />
              {{ sending ? t("feedback.sending") : t("feedback.submit") }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref } from "vue";
import { MessageSquareHeart, X, Star, Send } from "lucide-vue-next";
import { useI18n } from "../../composables/useI18n";
import { useToast } from "../../composables/useToast";

const TARGET_EMAIL = "rathanak.dev.kh@gmail.com";
const WEB3FORMS_KEY = (
  import.meta.env.VITE_WEB3FORMS_KEY || "19313063-df5e-4bd6-8758-0ad78d47431c"
).trim();

defineProps({
  open: { type: Boolean, default: false },
});

const emit = defineEmits(["skip", "submitted"]);
const { t, locale } = useI18n();
const { showToast } = useToast();

const categories = ["idea", "bug", "ux", "general"];
const rating = ref(5);
const category = ref("general");
const message = ref("");
const sending = ref(false);

function openMailFallback() {
  const subject = encodeURIComponent(`[QR Studio Feedback] ${rating.value}/5 (${category.value})`);
  const body = encodeURIComponent(
    `Rating: ${rating.value}/5\nTopic: ${category.value}\nLanguage: ${locale.value}\n\n${message.value.trim()}`
  );
  window.location.href = `mailto:${TARGET_EMAIL}?subject=${subject}&body=${body}`;
  showToast(t("feedback.fallbackMail"));
  message.value = "";
  emit("submitted");
}

async function submitFeedback() {
  if (!message.value.trim() || sending.value) return;
  if (!WEB3FORMS_KEY) {
    openMailFallback();
    return;
  }

  sending.value = true;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: `[QR Studio Feedback] ${rating.value}/5 ★ (${category.value})`,
        from_name: "QR Studio User",
        rating: `${rating.value} / 5`,
        topic: category.value,
        message: message.value.trim(),
        language: locale.value,
        page: window.location.href,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) throw new Error(data.message || "Submit failed");

    showToast(t("feedback.thanks"));
    message.value = "";
    emit("submitted");
  } catch {
    openMailFallback();
  } finally {
    clearTimeout(timeoutId);
    sending.value = false;
  }
}
</script>
