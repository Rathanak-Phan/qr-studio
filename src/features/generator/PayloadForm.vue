<template>
  <div class="p-2.5 sm:p-4 rounded-lg bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-2 sm:space-y-3">
    <!-- URL -->
    <template v-if="activeType === 'url'">
      <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300">{{ t("generator.form.websiteUrl") }}</label>
      <input v-model="fields.url" type="url" placeholder="https://example.com" class="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm" />
    </template>

    <!-- Text -->
    <template v-else-if="activeType === 'text'">
      <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300">{{ t("generator.form.plainText") }}</label>
      <textarea v-model="fields.text" rows="3" placeholder="Enter any text, note, or code..." class="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm resize-y"></textarea>
    </template>

    <!-- Wi-Fi -->
    <template v-else-if="activeType === 'wifi'">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">{{ t("generator.form.ssid") }}</label>
          <input v-model="fields.ssid" type="text" placeholder="MyHomeWiFi" class="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">{{ t("generator.form.security") }}</label>
          <select v-model="fields.encryption" class="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm">
            <option value="WPA">WPA / WPA2 (Standard)</option>
            <option value="SAE">WPA3 Only (SAE)</option>
            <option value="WEP">WEP</option>
            <option value="nopass">Open (No Password)</option>
          </select>
        </div>
      </div>
      <div v-if="fields.encryption !== 'nopass'">
        <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">{{ t("generator.form.password") }}</label>
        <input v-model="fields.password" type="text" placeholder="Wi-Fi password" class="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <label class="inline-flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer">
          <input v-model="fields.hidden" type="checkbox" class="rounded accent-blue-600" />
          Hidden SSID network
        </label>
        <span class="text-[11px] text-zinc-500">Generated 100% locally · Password is plaintext</span>
      </div>
    </template>

    <!-- vCard -->
    <template v-else-if="activeType === 'vcard'">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">First Name</label>
          <input v-model="fields.firstName" type="text" placeholder="Jane" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Last Name</label>
          <input v-model="fields.lastName" type="text" placeholder="Doe" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Phone</label>
          <input v-model="fields.phone" type="tel" placeholder="+855 12 345 678" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Email</label>
          <input v-model="fields.email" type="email" placeholder="jane@company.com" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Company / Org</label>
          <input v-model="fields.org" type="text" placeholder="Acme Inc." class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Website</label>
          <input v-model="fields.website" type="url" placeholder="https://janedoe.dev" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
      </div>
    </template>

    <!-- MECARD -->
    <template v-else-if="activeType === 'mecard'">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Name</label>
          <input v-model="fields.meName" type="text" placeholder="Doe,Jane" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Phone</label>
          <input v-model="fields.mePhone" type="tel" placeholder="+85512345678" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Email</label>
          <input v-model="fields.meEmail" type="email" placeholder="jane@example.com" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">URL</label>
          <input v-model="fields.meUrl" type="url" placeholder="https://example.com" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
      </div>
    </template>

    <!-- Event -->
    <template v-else-if="activeType === 'event'">
      <div>
        <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Event Title</label>
        <input v-model="fields.eventTitle" type="text" placeholder="Product Launch Meetup" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Start</label>
          <input v-model="fields.eventStart" type="datetime-local" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">End</label>
          <input v-model="fields.eventEnd" type="datetime-local" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs" />
        </div>
      </div>
      <div>
        <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Location (optional)</label>
        <input v-model="fields.eventLocation" type="text" placeholder="Phnom Penh Innovation Hub" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
      </div>
    </template>

    <!-- Email -->
    <template v-else-if="activeType === 'email'">
      <div>
        <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Recipient Email</label>
        <input v-model="fields.emailTo" type="email" placeholder="hello@example.com" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
      </div>
      <div>
        <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Subject (optional)</label>
        <input v-model="fields.emailSubject" type="text" placeholder="Quick question" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
      </div>
      <div>
        <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Message (optional)</label>
        <textarea v-model="fields.emailBody" rows="2" placeholder="Hi there..." class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"></textarea>
      </div>
    </template>

    <!-- Phone -->
    <template v-else-if="activeType === 'phone'">
      <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Phone Number</label>
      <input v-model="fields.phoneNum" type="tel" placeholder="+855 12 345 678" class="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
    </template>

    <!-- SMS -->
    <template v-else-if="activeType === 'sms'">
      <div>
        <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Phone Number</label>
        <input v-model="fields.smsNum" type="tel" placeholder="+1 555 000 1234" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
      </div>
      <div>
        <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Pre-filled Message</label>
        <textarea v-model="fields.smsBody" rows="2" placeholder="Hello!" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"></textarea>
      </div>
    </template>

    <!-- WhatsApp -->
    <template v-else-if="activeType === 'whatsapp'">
      <div>
        <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">WhatsApp Number (with country code)</label>
        <input v-model="fields.waNum" type="tel" placeholder="85512345678" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
      </div>
      <div>
        <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Message (optional)</label>
        <input v-model="fields.waMsg" type="text" placeholder="Hi! I scanned your QR code." class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
      </div>
    </template>

    <!-- Geo -->
    <template v-else-if="activeType === 'geo'">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Latitude</label>
          <input v-model="fields.geoLat" type="text" placeholder="11.5564" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Longitude</label>
          <input v-model="fields.geoLng" type="text" placeholder="104.9282" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono" />
        </div>
      </div>
    </template>

    <!-- 2FA -->
    <template v-else-if="activeType === 'otp'">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Issuer / App</label>
          <input v-model="fields.otpIssuer" type="text" placeholder="MyApp" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Account / Email</label>
          <input v-model="fields.otpAccount" type="text" placeholder="user@example.com" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
      </div>
      <div>
        <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Base32 Secret Key</label>
        <input v-model="fields.otpSecret" type="text" placeholder="JBSWY3DPEHPK3PXP" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono" />
      </div>
      <p class="text-[11px] text-amber-600 dark:text-amber-400">
        Security note: 2FA secrets are never saved to history and are generated 100% locally.
      </p>
    </template>

    <!-- Crypto -->
    <template v-else-if="activeType === 'crypto'">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Network</label>
          <select v-model="fields.cryptoCoin" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm">
            <option value="bitcoin">Bitcoin (BIP-21)</option>
            <option value="ethereum">Ethereum (EIP-681)</option>
          </select>
        </div>
        <div class="sm:col-span-2">
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Wallet Address</label>
          <input v-model="fields.cryptoAddress" type="text" placeholder="bc1q... or 0x..." class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono" />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Amount (optional)</label>
          <input v-model="fields.cryptoAmount" type="text" placeholder="0.01" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Label (optional)</label>
          <input v-model="fields.cryptoLabel" type="text" placeholder="Donation" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
      </div>
    </template>

    <!-- SEPA -->
    <template v-else-if="activeType === 'sepa'">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Beneficiary Name</label>
          <input v-model="fields.sepaName" type="text" placeholder="Acme GmbH" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">IBAN</label>
          <input v-model="fields.sepaIban" type="text" placeholder="DE89370400440532013000" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Amount (EUR, optional)</label>
          <input v-model="fields.sepaAmount" type="number" step="0.01" placeholder="49.90" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Reference (optional)</label>
          <input v-model="fields.sepaRef" type="text" placeholder="Invoice #1042" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        </div>
      </div>
    </template>

    <!-- GS1 -->
    <template v-else-if="activeType === 'gs1'">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Resolver Domain</label>
          <input v-model="fields.gs1Domain" type="url" placeholder="https://id.yourbrand.com" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">GTIN (01) — up to 14 digits</label>
          <input v-model="fields.gs1Gtin" type="text" placeholder="09520123456788" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Batch / Lot (10)</label>
          <input v-model="fields.gs1Lot" type="text" placeholder="ABC123" class="w-full px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Serial (21) & Expiry (17)</label>
          <div class="grid grid-cols-2 gap-1.5">
            <input v-model="fields.gs1Serial" type="text" placeholder="12345" class="w-full px-2 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono" />
            <input v-model="fields.gs1Expiry" type="date" class="w-full px-2 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs" />
          </div>
        </div>
      </div>
    </template>

    <!-- Offline Embedded Tiny Image -->
    <template v-else-if="activeType === 'image'">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium cursor-pointer transition-colors">
          <ImageIcon class="w-3.5 h-3.5" />
          <span>{{ embeddedImgMeta ? t("generator.form.changeImage") : t("generator.form.uploadImage") }}</span>
          <input type="file" accept="image/*" class="hidden" @change="$emit('upload-image', $event)" />
        </label>

        <div class="flex items-center gap-2">
          <select
            :value="embeddedMaxBytes"
            @change="$emit('update:embeddedMaxBytes', Number($event.target.value))"
            class="px-2 py-1 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
          >
            <option :value="550">Tiny / Easiest Scan (~550 B)</option>
            <option :value="750">Small / Fast Scan (~750 B)</option>
            <option :value="1100">Balanced (~1.1 KB)</option>
            <option :value="1600">High Detail (~1.6 KB)</option>
          </select>
          <label class="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer">
            <input
              :checked="embeddedGrayscale"
              type="checkbox"
              class="rounded accent-blue-600"
              @change="$emit('update:embeddedGrayscale', $event.target.checked)"
            />
            Grayscale
          </label>
        </div>
      </div>

      <div
        v-if="embeddedImgMeta"
        class="flex items-center gap-3 p-2.5 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
      >
        <img
          :src="embeddedImgMeta.dataUrl"
          alt="Compressed tiny image"
          class="w-16 h-16 rounded border border-zinc-200 dark:border-zinc-700 object-contain bg-zinc-100 dark:bg-zinc-950 shrink-0"
        />
        <div class="text-xs space-y-0.5 min-w-0 flex-1">
          <p class="font-medium text-zinc-800 dark:text-zinc-200">
            Compressed to {{ embeddedImgMeta.width }}×{{ embeddedImgMeta.height }}px
          </p>
          <p class="font-mono text-[11px] text-zinc-500">
            {{ embeddedImgMeta.bytes.toLocaleString() }} bytes ({{ embeddedImgMeta.mime.replace("image/", "").toUpperCase() }})
          </p>
          <a
            v-if="payload && payload.startsWith('http')"
            :href="payload"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-medium"
          >
            <span>{{ t("generator.form.testViewer") }}</span>
            <ExternalLink class="w-3 h-3" />
          </a>
        </div>
      </div>

      <div>
        <label class="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
          Viewer Base URL (must be reachable by your phone)
        </label>
        <input
          v-model="fields.imageBaseUrl"
          type="url"
          placeholder="https://your-site.com"
          class="w-full px-2.5 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono"
        />
        <p v-if="isLocalhostOrigin" class="mt-1 text-[11px] text-amber-600 dark:text-amber-400">
          Tip: Phones can't open <code>localhost</code>. Change this to your Wi-Fi IP (e.g. <code>http://192.168.1.18:5173</code>) or your deployed HTTPS domain before scanning on a phone!
        </p>
        <p v-else class="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">
          Zero-backend link: image bytes live in <code>#img=...</code> (never uploaded to any server) and open directly on iPhone &amp; Android cameras.
        </p>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { Image as ImageIcon, ExternalLink } from "lucide-vue-next";
import { useI18n } from "../../composables/useI18n";

const { t } = useI18n();

const props = defineProps({
  activeType: { type: String, required: true },
  fields: { type: Object, required: true },
  payload: { type: String, default: "" },
  embeddedImgMeta: { type: Object, default: null },
  embeddedMaxBytes: { type: Number, default: 750 },
  embeddedGrayscale: { type: Boolean, default: false },
});

defineEmits(["upload-image", "update:embeddedMaxBytes", "update:embeddedGrayscale"]);

const isLocalhostOrigin = computed(() =>
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test((props.fields.imageBaseUrl || "").trim())
);
</script>
