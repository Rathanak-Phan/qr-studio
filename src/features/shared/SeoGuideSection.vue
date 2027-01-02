<template>
  <section
    aria-labelledby="seo-guide-heading"
    class="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 sm:p-5 space-y-4 shadow-xs"
  >
    <div class="space-y-1.5">
      <h2 id="seo-guide-heading" class="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100">
        {{ t("seoGuide.heading") }}
      </h2>
      <p class="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
        {{ t("seoGuide.intro") }}
      </p>
    </div>

    <!-- 3 Feature Highlights -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3">
      <article
        v-for="(item, idx) in highlights"
        :key="idx"
        class="p-2.5 sm:p-3 rounded-md bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 space-y-1"
      >
        <h3 class="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
          <component :is="icons[idx]" class="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
          <span>{{ item.title }}</span>
        </h3>
        <p class="text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
          {{ item.desc }}
        </p>
      </article>
    </div>

    <!-- Compact Accordion FAQ -->
    <div class="space-y-2 pt-1">
      <h3 class="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {{ t("seoGuide.faqHeading") }}
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
        <details
          v-for="(faq, idx) in faqs"
          :key="idx"
          class="group rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/50 px-3 py-2 text-xs"
        >
          <summary class="flex items-center justify-between gap-2 font-medium text-zinc-800 dark:text-zinc-200 cursor-pointer list-none">
            <span>{{ faq.q }}</span>
            <ChevronDown class="w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform group-open:rotate-180" />
          </summary>
          <p class="mt-1.5 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
            {{ faq.a }}
          </p>
        </details>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";
import { Sparkles, Layers, ShieldCheck, ChevronDown } from "lucide-vue-next";
import { useI18n } from "../../composables/useI18n";

const { t } = useI18n();
const icons = [Sparkles, Layers, ShieldCheck];

const highlights = computed(() => {
  const val = t("seoGuide.highlights");
  return Array.isArray(val) ? val : [];
});

const faqs = computed(() => {
  const val = t("seoGuide.faqs");
  return Array.isArray(val) ? val : [];
});
</script>
