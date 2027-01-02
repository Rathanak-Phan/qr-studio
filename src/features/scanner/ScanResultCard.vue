<template>
  <div class="p-2.5 sm:p-4 rounded-lg bg-zinc-50/80 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 space-y-2.5 sm:space-y-3">
    <div class="flex items-center justify-between gap-2">
      <div class="flex flex-wrap items-center gap-1.5">
        <span class="px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300">
          {{ parsed.label }}
        </span>
        <span v-if="detectedFormat" class="text-[11px] font-mono text-zinc-400">
          {{ detectedFormat }}
        </span>
      </div>
      <button
        type="button"
        @click="$emit('copy', parsed.raw)"
        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-blue-500 text-xs font-medium cursor-pointer"
      >
        <Copy class="w-3.5 h-3.5" />
        {{ t("scanner.copyRaw") }}
      </button>
    </div>

    <!-- Offline Embedded Image QR -->
    <div v-if="parsed.type === 'embedded-image'" class="space-y-3">
      <div class="p-3 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex flex-col items-center gap-2">
        <img
          :src="parsed.details.dataUrl"
          alt="Decoded offline image"
          class="max-h-64 min-w-[140px] w-auto rounded border border-zinc-200 dark:border-zinc-800 object-contain bg-zinc-50 dark:bg-zinc-950"
        />
        <span class="text-[11px] font-mono text-zinc-500">
          {{ parsed.details.ext.toUpperCase() }} · {{ parsed.details.bytes.toLocaleString() }} bytes (decoded 100% offline)
        </span>
      </div>
      <a
        :href="parsed.details.dataUrl"
        :download="`qr-image-${Date.now()}.${parsed.details.ext}`"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium"
      >
        <Download class="w-3.5 h-3.5" />
        {{ t("scanner.downloadImage") }} (.{{ parsed.details.ext }})
      </a>
    </div>

    <!-- Dangerous Scheme Warning -->
    <div v-else-if="parsed.type === 'danger'" class="p-3 rounded-md bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs space-y-1">
      <p class="font-semibold flex items-center gap-1.5">
        <ShieldAlert class="w-4 h-4 shrink-0" />
        Quishing / Unsafe Payload Blocked
      </p>
      <p>{{ parsed.details.warning }}</p>
      <pre class="mt-2 p-2 rounded bg-white/70 dark:bg-zinc-950 font-mono break-all whitespace-pre-wrap">{{ parsed.raw }}</pre>
    </div>

    <!-- EMVCo Payment QR -->
    <div v-else-if="parsed.type === 'emvco'" class="space-y-3 text-xs">
      <div class="flex flex-wrap items-center gap-2">
        <span
          class="inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold"
          :class="
            parsed.details.crcValid
              ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300'
          "
        >
          <ShieldCheck v-if="parsed.details.crcValid" class="w-3.5 h-3.5" />
          <ShieldAlert v-else class="w-3.5 h-3.5" />
          CRC-16 {{ parsed.details.crcValid ? "Valid" : "Invalid" }} ({{ parsed.details.actualCrc }})
        </span>
        <span class="px-2 py-0.5 rounded bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
          {{ parsed.details.poi }}
        </span>
        <span v-if="parsed.details.country" class="px-2 py-0.5 rounded bg-zinc-200/80 dark:bg-zinc-800 font-mono">
          {{ parsed.details.country }}
        </span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div class="p-2.5 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <span class="block text-[11px] text-zinc-400">Merchant</span>
          <span class="font-semibold text-sm">{{ parsed.details.merchantName }}</span>
          <span v-if="parsed.details.merchantCity" class="block text-[11px] text-zinc-500">{{ parsed.details.merchantCity }}</span>
        </div>
        <div class="p-2.5 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <span class="block text-[11px] text-zinc-400">Amount / Currency</span>
          <span class="font-semibold text-sm font-mono">
            {{ parsed.details.amount ? `${parsed.details.amount} ${parsed.details.currency}` : `Open Amount (${parsed.details.currency})` }}
          </span>
        </div>
      </div>

      <div v-if="parsed.details.accountInfo || parsed.details.additional?.billNumber" class="p-2.5 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1 font-mono">
        <p v-if="parsed.details.accountInfo"><span class="text-zinc-400">Account:</span> {{ parsed.details.accountInfo }}</p>
        <p v-if="parsed.details.additional?.billNumber"><span class="text-zinc-400">Bill #:</span> {{ parsed.details.additional.billNumber }}</p>
        <p v-if="parsed.details.additional?.reference"><span class="text-zinc-400">Ref:</span> {{ parsed.details.additional.reference }}</p>
      </div>

      <p class="text-[11px] text-zinc-500 dark:text-zinc-400">
        Note: CRC-16 checks data integrity, not merchant identity. Always verify the payee name in your banking app before confirming payment.
      </p>
    </div>

    <!-- GS1 Digital Link -->
    <div v-else-if="parsed.type === 'gs1'" class="space-y-2.5 text-xs">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div class="p-2 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <span class="block text-[10px] text-zinc-400">GTIN (01)</span>
          <span class="font-mono font-semibold">{{ parsed.details.gtin }}</span>
        </div>
        <div v-if="parsed.details.lot" class="p-2 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <span class="block text-[10px] text-zinc-400">Batch/Lot (10)</span>
          <span class="font-mono font-semibold">{{ parsed.details.lot }}</span>
        </div>
        <div v-if="parsed.details.serial" class="p-2 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <span class="block text-[10px] text-zinc-400">Serial (21)</span>
          <span class="font-mono font-semibold">{{ parsed.details.serial }}</span>
        </div>
        <div v-if="parsed.details.expiry" class="p-2 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <span class="block text-[10px] text-zinc-400">Expiry (17)</span>
          <span class="font-mono font-semibold">{{ parsed.details.expiry }}</span>
        </div>
      </div>
      <a :href="parsed.details.href" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium">
        <ExternalLink class="w-3.5 h-3.5" />
        Open GS1 Resolver ({{ parsed.details.host }})
      </a>
    </div>

    <!-- URL + Quishing Shield -->
    <div v-else-if="parsed.type === 'url'" class="space-y-2.5">
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span
          class="inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold"
          :class="
            parsed.details.safety.level === 'safe'
              ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
              : parsed.details.safety.level === 'caution'
                ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300'
                : 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300'
          "
        >
          <ShieldCheck v-if="parsed.details.safety.level === 'safe'" class="w-3.5 h-3.5" />
          <ShieldAlert v-else class="w-3.5 h-3.5" />
          {{
            parsed.details.safety.level === "safe"
              ? "HTTPS Verified Domain"
              : parsed.details.safety.level === "caution"
                ? "Caution — Inspect Before Opening"
                : "High Quishing Risk"
          }}
        </span>
        <span class="text-zinc-500 dark:text-zinc-400">
          Host: <strong class="text-zinc-800 dark:text-zinc-200">{{ parsed.details.host }}</strong>
        </span>
      </div>

      <ul
        v-if="parsed.details.safety.warnings.length"
        class="p-2.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs space-y-1 list-disc list-inside"
      >
        <li v-for="w in parsed.details.safety.warnings" :key="w">{{ w }}</li>
      </ul>

      <p class="text-xs break-all text-blue-600 dark:text-blue-400 font-mono bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-md">
        {{ parsed.details.href }}
      </p>

      <div
        v-if="isImageUrl(parsed.details.href)"
        class="p-2.5 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2"
      >
        <div v-if="!loadRemotePreview" class="flex items-center justify-between gap-2">
          <span class="text-[11px] text-zinc-500 dark:text-zinc-400">
            {{ t("scanner.remoteHidden") }}
          </span>
          <button
            type="button"
            @click="loadRemotePreview = true"
            class="px-2.5 py-1 rounded-md border border-zinc-300 dark:border-zinc-700 hover:border-blue-500 text-xs font-medium cursor-pointer shrink-0"
          >
            {{ t("scanner.loadPreview") }}
          </button>
        </div>
        <template v-else>
          <span class="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Remote Image Preview</span>
          <img
            :src="parsed.details.href"
            referrerpolicy="no-referrer"
            alt="Linked image preview"
            class="max-h-64 w-auto rounded border border-zinc-200 dark:border-zinc-800 object-contain"
          />
        </template>
      </div>

      <a :href="parsed.details.href" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium">
        <ExternalLink class="w-3.5 h-3.5" />
        {{ t("scanner.openLink") }}
      </a>
    </div>

    <!-- Wi-Fi -->
    <div v-else-if="parsed.type === 'wifi'" class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
      <div class="p-2.5 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <span class="block text-[11px] text-zinc-400">Network (SSID)</span>
        <span class="font-semibold">{{ parsed.details.ssid }}</span>
      </div>
      <div class="p-2.5 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2">
        <div class="min-w-0">
          <span class="block text-[11px] text-zinc-400">Password ({{ parsed.details.encryption }})</span>
          <span class="font-mono truncate block">{{ parsed.details.password || "None" }}</span>
        </div>
        <button v-if="parsed.details.password" type="button" @click="$emit('copy', parsed.details.password)" class="px-2 py-1 rounded bg-blue-600 text-white text-xs font-medium shrink-0 cursor-pointer">
          Copy
        </button>
      </div>
    </div>

    <!-- vCard / MECARD -->
    <div v-else-if="parsed.type === 'vcard'" class="space-y-2 text-sm">
      <div class="p-3 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1">
        <p class="font-semibold">{{ parsed.details.name }}</p>
        <p v-if="parsed.details.org" class="text-xs text-zinc-500">{{ parsed.details.org }}</p>
        <p v-if="parsed.details.phone" class="text-xs">Phone: {{ parsed.details.phone }}</p>
        <p v-if="parsed.details.email" class="text-xs">Email: {{ parsed.details.email }}</p>
      </div>
      <button type="button" @click="$emit('save-contact', parsed.details.vcardDownload || parsed.raw, parsed.details.name)" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium cursor-pointer">
        <Download class="w-3.5 h-3.5" />
        {{ t("scanner.downloadContact") }}
      </button>
    </div>

    <!-- Calendar Event -->
    <div v-else-if="parsed.type === 'event'" class="space-y-2 text-xs">
      <div class="p-3 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1">
        <p class="font-semibold text-sm">{{ parsed.details.summary }}</p>
        <p v-if="parsed.details.start">Start: <span class="font-mono">{{ parsed.details.start }}</span></p>
        <p v-if="parsed.details.end">End: <span class="font-mono">{{ parsed.details.end }}</span></p>
        <p v-if="parsed.details.location">Location: {{ parsed.details.location }}</p>
      </div>
      <button type="button" @click="$emit('save-event', parsed.raw, parsed.details.summary)" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium cursor-pointer">
        <Download class="w-3.5 h-3.5" />
        {{ t("scanner.downloadCalendar") }}
      </button>
    </div>

    <!-- 2FA Authenticator -->
    <div v-else-if="parsed.type === 'otp'" class="space-y-2 text-xs">
      <div class="p-3 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1">
        <p class="font-semibold text-sm">{{ parsed.details.label }}</p>
        <div class="flex items-center justify-between gap-2 pt-1">
          <span class="font-mono">Secret: {{ revealSecret ? parsed.details.secret : "••••••••••••••••" }}</span>
          <div class="flex items-center gap-1.5">
            <button type="button" @click="revealSecret = !revealSecret" class="px-2 py-1 rounded border border-zinc-300 dark:border-zinc-700 cursor-pointer">
              {{ revealSecret ? "Hide" : "Reveal" }}
            </button>
            <button type="button" @click="$emit('copy', parsed.details.secret)" class="px-2 py-1 rounded bg-blue-600 text-white cursor-pointer">
              Copy
            </button>
          </div>
        </div>
      </div>
      <p class="text-[11px] text-amber-600 dark:text-amber-400">
        Keep this Base32 TOTP secret private — it is never saved to History.
      </p>
    </div>

    <!-- SEPA / Crypto / Email / Phone / SMS / Geo / Text -->
    <div v-else-if="parsed.type === 'sepa'" class="p-3 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1 text-xs">
      <p class="font-semibold text-sm">{{ parsed.details.name }}</p>
      <p class="font-mono">IBAN: {{ parsed.details.iban }}</p>
      <p v-if="parsed.details.amount" class="font-mono font-semibold">Amount: {{ parsed.details.amount }}</p>
      <p v-if="parsed.details.reference">Ref: {{ parsed.details.reference }}</p>
    </div>

    <div v-else-if="parsed.type === 'crypto'" class="p-3 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1 text-xs">
      <p class="font-mono break-all">{{ parsed.details.address }}</p>
      <p v-if="parsed.details.amount" class="font-semibold">Amount: {{ parsed.details.amount }}</p>
      <button type="button" @click="$emit('copy', parsed.details.address)" class="mt-1 px-2.5 py-1 rounded bg-blue-600 text-white cursor-pointer">
        Copy Address
      </button>
    </div>

    <div v-else-if="parsed.type === 'email'" class="space-y-2">
      <p class="text-sm font-medium">{{ parsed.details.to }}</p>
      <p v-if="parsed.details.subject" class="text-xs text-zinc-500">Subject: {{ parsed.details.subject }}</p>
      <a :href="parsed.raw" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 text-white text-xs font-medium">
        <Mail class="w-3.5 h-3.5" /> Compose Email
      </a>
    </div>

    <div v-else-if="parsed.type === 'phone'" class="space-y-2">
      <p class="text-sm font-mono">{{ parsed.details.number }}</p>
      <a :href="parsed.raw" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 text-white text-xs font-medium">
        <Phone class="w-3.5 h-3.5" /> Call Number
      </a>
    </div>

    <div v-else-if="parsed.type === 'sms'" class="space-y-2 text-xs">
      <p class="text-sm font-mono">{{ parsed.details.number }}</p>
      <p v-if="parsed.details.body" class="p-2 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">{{ parsed.details.body }}</p>
      <a :href="parsed.details.href" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 text-white text-xs font-medium">
        <MessageSquare class="w-3.5 h-3.5" /> Open SMS Draft
      </a>
    </div>

    <div v-else-if="parsed.type === 'geo'" class="space-y-2">
      <p class="text-sm font-mono">{{ parsed.summary }}</p>
      <a :href="parsed.details.mapsUrl" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 text-white text-xs font-medium">
        <MapPin class="w-3.5 h-3.5" /> Open in Google Maps
      </a>
    </div>

    <pre v-else class="text-xs whitespace-pre-wrap break-all font-mono bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3 rounded-md text-zinc-800 dark:text-zinc-200">{{ parsed.raw }}</pre>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import {
  Copy, ShieldCheck, ShieldAlert, ExternalLink, Download,
  Mail, Phone, MessageSquare, MapPin,
} from "lucide-vue-next";
import { useI18n } from "../../composables/useI18n";

const { t } = useI18n();

const props = defineProps({
  parsed: { type: Object, required: true },
  detectedFormat: { type: String, default: "" },
});

defineEmits(["copy", "save-contact", "save-event"]);

const revealSecret = ref(false);
const loadRemotePreview = ref(false);

watch(
  () => props.parsed,
  () => {
    revealSecret.value = false;
    loadRemotePreview.value = false;
  }
);

function isImageUrl(url = "") {
  return /\.(png|jpe?g|gif|webp|svg|avif)(\?.*)?$/i.test(url);
}
</script>
