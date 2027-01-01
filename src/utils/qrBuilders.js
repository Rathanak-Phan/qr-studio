/**
 * Structured QR payload builders and offline tiny-image encoder/compressor.
 */

const MIME_TO_CODE = {
  "image/webp": "w",
  "image/jpeg": "j",
  "image/png": "p",
  "image/gif": "g",
};

function escapeWifi(str = "") {
  const raw = String(str);
  const escaped = raw.replace(/([\\;,:"])/g, "\\$1");
  // ZXing / iOS / Android quirk: wrap values that look like hex strings in quotes
  if (/^[0-9a-fA-F]+$/.test(raw) && raw.length >= 4) {
    return `"${escaped}"`;
  }
  return escaped;
}

function formatIcsDate(localDateTime) {
  if (!localDateTime) return "";
  return localDateTime.replace(/[-:]/g, "") + "00";
}

export function encodeImageHashUrl(dataUrl, baseOrigin) {
  const m = dataUrl.match(/^data:(image\/[a-z]+);base64,([A-Za-z0-9+/=]+)$/i);
  if (!m) return dataUrl;
  const code = MIME_TO_CODE[m[1].toLowerCase()] || "w";
  const b64url = m[2].replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${baseOrigin.replace(/\/+$/, "")}/#img=${code}.${b64url}`;
}

export function buildPayload(type, fields) {
  switch (type) {
    case "url": {
      const raw = (fields.url || "").trim();
      if (!raw) return "";
      if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw)) return raw;
      return `https://${raw}`;
    }
    case "text":
      return (fields.text || "").trim();
    case "wifi": {
      const ssid = fields.ssid || "";
      if (!ssid.trim()) return "";
      const enc = fields.encryption || "WPA";
      const parts = [`T:${enc}`, `S:${escapeWifi(ssid)}`];
      if (enc !== "nopass" && fields.password) {
        parts.push(`P:${escapeWifi(fields.password)}`);
      }
      if (fields.hidden) {
        parts.push("H:true");
      }
      return `WIFI:${parts.join(";")};;`;
    }
    case "vcard": {
      const first = (fields.firstName || "").trim();
      const last = (fields.lastName || "").trim();
      const fullName = [first, last].filter(Boolean).join(" ");
      if (!fullName && !fields.phone && !fields.email) return "";
      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${last};${first};;;`,
        `FN:${fullName || fields.org || "Contact"}`,
      ];
      if (fields.org) lines.push(`ORG:${fields.org.trim()}`);
      if (fields.title) lines.push(`TITLE:${fields.title.trim()}`);
      if (fields.phone) lines.push(`TEL;TYPE=CELL:${fields.phone.trim()}`);
      if (fields.email) lines.push(`EMAIL:${fields.email.trim()}`);
      if (fields.website) lines.push(`URL:${fields.website.trim()}`);
      if (fields.address) lines.push(`ADR:;;${fields.address.trim()};;;;`);
      lines.push("END:VCARD");
      return lines.join("\n");
    }
    case "mecard": {
      const name = (fields.meName || "").trim();
      if (!name && !fields.mePhone && !fields.meEmail) return "";
      const parts = [];
      if (name) parts.push(`N:${name}`);
      if (fields.mePhone) parts.push(`TEL:${fields.mePhone.trim()}`);
      if (fields.meEmail) parts.push(`EMAIL:${fields.meEmail.trim()}`);
      if (fields.meUrl) parts.push(`URL:${fields.meUrl.trim()}`);
      return `MECARD:${parts.join(";")};;`;
    }
    case "event": {
      const summary = (fields.eventTitle || "").trim();
      if (!summary) return "";
      const lines = ["BEGIN:VEVENT", `SUMMARY:${summary}`];
      if (fields.eventStart) lines.push(`DTSTART:${formatIcsDate(fields.eventStart)}`);
      if (fields.eventEnd) lines.push(`DTEND:${formatIcsDate(fields.eventEnd)}`);
      if (fields.eventLocation) lines.push(`LOCATION:${fields.eventLocation.trim()}`);
      if (fields.eventDesc) lines.push(`DESCRIPTION:${fields.eventDesc.trim()}`);
      lines.push("END:VEVENT");
      return lines.join("\n");
    }
    case "email": {
      const to = (fields.emailTo || "").trim();
      if (!to) return "";
      const params = new URLSearchParams();
      if (fields.emailSubject) params.set("subject", fields.emailSubject);
      if (fields.emailBody) params.set("body", fields.emailBody);
      const q = params.toString();
      return `mailto:${to}${q ? `?${q}` : ""}`;
    }
    case "phone": {
      const num = (fields.phoneNum || "").trim();
      return num ? `tel:${num}` : "";
    }
    case "sms": {
      const num = (fields.smsNum || "").trim();
      if (!num) return "";
      const msg = (fields.smsBody || "").trim();
      return msg ? `SMSTO:${num}:${msg}` : `SMSTO:${num}`;
    }
    case "whatsapp": {
      const num = (fields.waNum || "").replace(/[^\d]/g, "");
      if (!num) return "";
      const msg = (fields.waMsg || "").trim();
      return `https://wa.me/${num}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`;
    }
    case "geo": {
      const lat = (fields.geoLat || "").trim();
      const lng = (fields.geoLng || "").trim();
      if (!lat || !lng) return "";
      return `geo:${lat},${lng}`;
    }
    case "otp": {
      const issuer = (fields.otpIssuer || "").trim();
      const account = (fields.otpAccount || "").trim();
      const secret = (fields.otpSecret || "").replace(/\s+/g, "").toUpperCase();
      if (!secret || (!issuer && !account)) return "";
      const label =
        issuer && account
          ? `${encodeURIComponent(issuer)}:${encodeURIComponent(account)}`
          : encodeURIComponent(account || issuer);
      const params = new URLSearchParams({ secret });
      if (issuer) params.set("issuer", issuer);
      return `otpauth://totp/${label}?${params.toString()}`;
    }
    case "crypto": {
      const addr = (fields.cryptoAddress || "").trim();
      if (!addr) return "";
      const scheme = fields.cryptoCoin || "bitcoin";
      const params = new URLSearchParams();
      if (fields.cryptoAmount) params.set(scheme === "ethereum" ? "value" : "amount", fields.cryptoAmount.trim());
      if (fields.cryptoLabel) params.set("label", fields.cryptoLabel.trim());
      const q = params.toString();
      return `${scheme}:${addr}${q ? `?${q}` : ""}`;
    }
    case "sepa": {
      const name = (fields.sepaName || "").trim();
      const iban = (fields.sepaIban || "").replace(/\s+/g, "").toUpperCase();
      if (!name || !iban) return "";
      const bic = (fields.sepaBic || "").trim().toUpperCase();
      const amount = fields.sepaAmount ? `EUR${Number(fields.sepaAmount).toFixed(2)}` : "";
      const ref = (fields.sepaRef || "").trim();
      return ["BCD", "002", "1", "SCT", bic, name, iban, amount, "", ref].join("\n");
    }
    case "gs1": {
      const domain = (fields.gs1Domain || "https://id.gs1.org").trim().replace(/\/+$/, "");
      const gtinRaw = (fields.gs1Gtin || "").replace(/\D/g, "");
      if (!gtinRaw) return "";
      const gtin = gtinRaw.padStart(14, "0").slice(0, 14);
      let url = `${/^https?:\/\//i.test(domain) ? domain : `https://${domain}`}/01/${gtin}`;
      if (fields.gs1Lot?.trim()) url += `/10/${encodeURIComponent(fields.gs1Lot.trim())}`;
      if (fields.gs1Serial?.trim()) url += `/21/${encodeURIComponent(fields.gs1Serial.trim())}`;
      if (fields.gs1Expiry?.trim()) {
        const yymmdd = fields.gs1Expiry.replace(/-/g, "").slice(2, 8);
        if (yymmdd.length === 6) url += `?17=${yymmdd}`;
      }
      return url;
    }
    case "image": {
      const dataUrl = (fields.imageDataUrl || "").trim();
      if (!dataUrl) return "";
      const base = (fields.imageBaseUrl || "").trim().replace(/\/+$/, "");
      if (base && /^https?:\/\//i.test(base)) {
        return encodeImageHashUrl(dataUrl, base);
      }
      return dataUrl;
    }
    default:
      return "";
  }
}

/**
 * Compress an uploaded image File into a tiny data:image/webp (or jpeg) base64 URI
 * that fits inside a single ISO/IEC 18004 QR code (100% offline).
 */
export async function compressImageForQR(file, { maxBytes = 750, grayscale = false } = {}) {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = bitmapUrl;
    });

    const aspect = img.width / img.height || 1;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = 2;
    canvas.height = 2;
    const supportsWebp = canvas.toDataURL("image/webp").startsWith("data:image/webp");
    const mime = supportsWebp ? "image/webp" : "image/jpeg";

    const maxDims = [64, 56, 48, 42, 36, 32, 28, 24, 20];
    const qualities = [0.65, 0.5, 0.38, 0.28, 0.2, 0.14, 0.1, 0.06];

    let best = null;

    for (const dim of maxDims) {
      const w = aspect >= 1 ? dim : Math.max(16, Math.round(dim * aspect));
      const h = aspect >= 1 ? Math.max(16, Math.round(dim / aspect)) : dim;
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      if (grayscale) {
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const gray = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
          d[i] = d[i + 1] = d[i + 2] = gray;
        }
        ctx.putImageData(imgData, 0, 0);
      }

      for (const q of qualities) {
        const dataUrl = canvas.toDataURL(mime, q);
        best = { dataUrl, width: w, height: h, bytes: dataUrl.length, mime };
        if (dataUrl.length <= maxBytes) return best;
      }
    }

    return best;
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
