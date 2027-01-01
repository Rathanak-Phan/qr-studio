/**
 * Smart QR payload parsers: EMVCo QRCPS v1.1 (KHQR/PromptPay/VietQR/Pix/UPI + CRC-16),
 * GS1 Digital Link, Quishing Shield URL safety analyzer, and everyday URI/text formats.
 */

const CODE_TO_MIME = { w: "image/webp", j: "image/jpeg", p: "image/png", g: "image/gif" };

const ISO_CURRENCIES = {
  "116": "KHR", "840": "USD", "764": "THB", "704": "VND", "360": "IDR",
  "458": "MYR", "702": "SGD", "986": "BRL", "356": "INR", "978": "EUR",
  "826": "GBP", "392": "JPY", "156": "CNY",
};

const SHORTENER_HOSTS = new Set([
  "bit.ly", "tinyurl.com", "t.co", "ow.ly", "is.gd", "buff.ly",
  "rebrand.ly", "cutt.ly", "rb.gy", "shorturl.at", "qrco.de", "qr.ae", "goo.gl", "tiny.cc",
]);

function unescapeWifi(str = "") {
  let s = String(str);
  if (s.startsWith('"') && s.endsWith('"') && s.length >= 2) s = s.slice(1, -1);
  return s.replace(/\\([\\;,:"])/g, "$1");
}

export function decodeImageHash(hashOrUrl) {
  const str = String(hashOrUrl || "").trim();
  const idx = str.indexOf("#img=");
  if (idx === -1) return null;
  const fragment = str.slice(idx + 5).split("&")[0];
  const m = fragment.match(/^([wjpg])\.([A-Za-z0-9\-_]+)$/i);
  if (!m) return null;
  const mime = CODE_TO_MIME[m[1].toLowerCase()];
  if (!mime) return null;
  let b64 = m[2].replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  const dataUrl = `data:${mime};base64,${b64}`;
  const ext = mime.split("/")[1] || "webp";
  return { dataUrl, mime, ext, bytes: dataUrl.length };
}

/** CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF). Check vector: "123456789" -> "29B1". */
export function crc16CcittFalse(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function parseTLV(str) {
  const tags = {};
  let i = 0;
  while (i + 4 <= str.length) {
    const tag = str.slice(i, i + 2);
    const lenStr = str.slice(i + 2, i + 4);
    if (!/^\d{2}$/.test(tag) || !/^\d{2}$/.test(lenStr)) return null;
    const len = parseInt(lenStr, 10);
    const val = str.slice(i + 4, i + 4 + len);
    if (val.length !== len) return null;
    tags[tag] = val;
    i += 4 + len;
  }
  return i === str.length ? tags : null;
}

function detectPaymentScheme(tags, raw) {
  const u = raw.toUpperCase();
  if (u.includes("KH.GOV.NBC") || u.includes("BAKONG") || tags["58"] === "KH") return "KHQR (Cambodia)";
  if (u.includes("A000000677010111") || tags["58"] === "TH") return "PromptPay (Thailand)";
  if (u.includes("A000000727") || tags["58"] === "VN") return "VietQR (Vietnam)";
  if (u.includes("ID.CO.QRIS") || tags["58"] === "ID") return "QRIS (Indonesia)";
  if (u.includes("A000000615") || tags["58"] === "MY") return "DuitNow QR (Malaysia)";
  if (u.includes("SG.PAYNOW") || tags["58"] === "SG") return "SGQR / PayNow (Singapore)";
  if (u.includes("BR.GOV.BCB.PIX") || tags["58"] === "BR") return "Pix (Brazil)";
  if (u.includes("UPI") || tags["58"] === "IN") return "UPI (India)";
  return "EMVCo Payment QR";
}

export function parseEMVCo(raw) {
  if (!raw.startsWith("000201") || raw.length < 20) return null;
  const tags = parseTLV(raw);
  if (!tags || tags["00"] !== "01" || !tags["63"]) return null;

  const crcIdx = raw.lastIndexOf("6304");
  const expectedCrc = crcIdx !== -1 ? crc16CcittFalse(raw.slice(0, crcIdx + 4)) : "";
  const actualCrc = tags["63"].toUpperCase();
  const crcValid = Boolean(expectedCrc && expectedCrc === actualCrc);

  const poi = tags["01"] === "12" ? "Dynamic (Single-Use)" : tags["01"] === "11" ? "Static" : "Unspecified";
  const currencyCode = tags["53"] || "";
  const currency = ISO_CURRENCIES[currencyCode] || currencyCode || "—";
  const amount = tags["54"] || "";
  const country = tags["58"] || "";
  const merchantName = tags["59"] || "Unknown Merchant";
  const merchantCity = tags["60"] || "";
  const scheme = detectPaymentScheme(tags, raw);

  let additional = {};
  if (tags["62"]) {
    const sub = parseTLV(tags["62"]);
    if (sub) {
      additional = {
        billNumber: sub["01"] || "",
        mobile: sub["02"] || "",
        storeLabel: sub["03"] || "",
        reference: sub["05"] || "",
        terminal: sub["07"] || "",
      };
    }
  }

  let accountInfo = "";
  for (let t = 26; t <= 51; t++) {
    const key = String(t);
    if (tags[key]) {
      const sub = parseTLV(tags[key]);
      accountInfo = sub ? sub["01"] || sub["02"] || sub["00"] || "" : tags[key];
      break;
    }
  }

  return {
    type: "emvco",
    label: scheme,
    raw,
    summary: `${merchantName}${amount ? ` · ${amount} ${currency}` : ""}`,
    details: {
      scheme, poi, merchantName, merchantCity, country,
      amount, currency, currencyCode, accountInfo, additional,
      crcValid, actualCrc, expectedCrc,
    },
  };
}

export function analyzeUrlSafety(urlObj) {
  const warnings = [];
  const host = urlObj.hostname.toLowerCase();

  if (urlObj.protocol !== "https:") warnings.push("Unencrypted HTTP link (traffic is not encrypted)");
  if (SHORTENER_HOSTS.has(host) || [...SHORTENER_HOSTS].some((d) => host.endsWith(`.${d}`))) {
    warnings.push("URL shortener / redirector hides the final destination");
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith("[")) {
    warnings.push("Direct IP address URL (common in phishing/quishing)");
  }
  if (host.includes("xn--")) warnings.push("Punycode internationalized domain (verify for lookalike spoofing)");
  if (urlObj.username || urlObj.password) warnings.push("Contains embedded credentials (@) which can spoof domains");
  if (host.split(".").length > 4) warnings.push("Unusually deep subdomain structure");

  const level =
    warnings.length >= 2 || host.includes("xn--") || /^\d{1,3}(\.\d{1,3}){3}$/.test(host)
      ? "high"
      : warnings.length === 1
        ? "caution"
        : "safe";

  return { level, warnings };
}

export function parseGS1DigitalLink(urlObj, raw) {
  const m = urlObj.pathname.match(/\/01\/(\d{8,14})(?:\/|$)/);
  if (!m) return null;
  const gtin = m[1];
  const getSeg = (ai) => {
    const sm = urlObj.pathname.match(new RegExp(`/${ai}/([^/?#]+)`));
    return sm ? decodeURIComponent(sm[1]) : "";
  };
  const variant = getSeg("22");
  const lot = getSeg("10");
  const serial = getSeg("21");
  const expRaw = urlObj.searchParams.get("17") || "";
  const expiry = /^\d{6}$/.test(expRaw)
    ? `20${expRaw.slice(0, 2)}-${expRaw.slice(2, 4)}-${expRaw.slice(4, 6)}`
    : expRaw;

  return {
    type: "gs1",
    label: "GS1 Digital Link",
    raw,
    summary: `GTIN ${gtin}${lot ? ` · Lot ${lot}` : ""}`,
    details: { href: urlObj.href, host: urlObj.hostname, gtin, variant, lot, serial, expiry, safety: analyzeUrlSafety(urlObj) },
  };
}

export function parsePayload(raw) {
  const text = (raw || "").trim();
  if (!text) return { type: "text", label: "Empty", raw: "", details: {} };

  const hashImg = decodeImageHash(text);
  if (hashImg) {
    return {
      type: "embedded-image",
      label: "Image Link QR",
      raw: text,
      summary: `Embedded ${hashImg.ext.toUpperCase()} (${hashImg.bytes.toLocaleString()} bytes)`,
      details: { ...hashImg, href: /^https?:\/\//i.test(text) ? text : "" },
    };
  }

  if (/^data:image\/(webp|jpeg|jpg|png|gif);base64,[A-Za-z0-9+/=]+$/i.test(text)) {
    const mimeMatch = text.match(/^data:(image\/[a-z]+);base64,/i);
    const mime = mimeMatch ? mimeMatch[1] : "image/webp";
    const ext = mime.split("/")[1] || "webp";
    return {
      type: "embedded-image",
      label: "Offline Image QR",
      raw: text,
      summary: `Embedded ${ext.toUpperCase()} (${text.length.toLocaleString()} bytes)`,
      details: { dataUrl: text, mime, ext, bytes: text.length },
    };
  }

  if (/^(javascript|data|vbscript):/i.test(text)) {
    return {
      type: "danger",
      label: "Potentially Unsafe Scheme",
      raw: text,
      summary: text.slice(0, 60),
      details: { warning: "This QR contains an executable or data URI scheme. Do not open or execute it." },
    };
  }

  const emv = parseEMVCo(text);
  if (emv) return emv;

  if (/^WIFI:/i.test(text)) {
    const getField = (key) => {
      const m = text.match(new RegExp(`${key}:((?:\\\\.|[^;])*)`, "i"));
      return m ? unescapeWifi(m[1]) : "";
    };
    const ssid = getField("S");
    const password = getField("P");
    const encryption = getField("T") || "WPA";
    const hidden = getField("H").toLowerCase() === "true";
    return { type: "wifi", label: "Wi-Fi Network", raw: text, summary: ssid || "Wi-Fi", details: { ssid, password, encryption, hidden } };
  }

  if (/^BEGIN:VCARD/i.test(text)) {
    const getLine = (p) => {
      const m = text.match(new RegExp(`^${p}[^:]*:(.*)$`, "im"));
      return m ? m[1].trim() : "";
    };
    const name = getLine("FN") || getLine("N").replace(/;/g, " ").trim();
    const phone = getLine("TEL");
    const email = getLine("EMAIL");
    const org = getLine("ORG");
    const url = getLine("URL");
    return { type: "vcard", label: "Contact (vCard)", raw: text, summary: name || org || phone || "Contact", details: { name, phone, email, org, url } };
  }

  if (/^MECARD:/i.test(text)) {
    const body = text.replace(/^MECARD:/i, "").replace(/;;$/, "");
    const getM = (k) => {
      const m = body.match(new RegExp(`(?:^|;)${k}:([^;]*)`, "i"));
      return m ? m[1].trim() : "";
    };
    const name = getM("N").replace(/,/g, " ").trim();
    const phone = getM("TEL");
    const email = getM("EMAIL");
    const url = getM("URL");
    const vcardDownload = ["BEGIN:VCARD", "VERSION:3.0", `FN:${name || "Contact"}`, phone ? `TEL:${phone}` : "", email ? `EMAIL:${email}` : "", url ? `URL:${url}` : "", "END:VCARD"].filter(Boolean).join("\n");
    return { type: "vcard", label: "Contact (MECARD)", raw: text, summary: name || phone || email || "Contact", details: { name, phone, email, org: "", url, vcardDownload } };
  }

  if (/BEGIN:VEVENT/i.test(text)) {
    const getLine = (p) => {
      const m = text.match(new RegExp(`^${p}[^:]*:(.*)$`, "im"));
      return m ? m[1].trim() : "";
    };
    const summary = getLine("SUMMARY") || "Calendar Event";
    return {
      type: "event",
      label: "Calendar Event",
      raw: text,
      summary,
      details: { summary, start: getLine("DTSTART"), end: getLine("DTEND"), location: getLine("LOCATION"), description: getLine("DESCRIPTION") },
    };
  }

  if (/^otpauth:\/\//i.test(text)) {
    try {
      const u = new URL(text);
      const label = decodeURIComponent(u.pathname.replace(/^\//, ""));
      const issuer = u.searchParams.get("issuer") || label.split(":")[0] || "";
      const secret = u.searchParams.get("secret") || "";
      return { type: "otp", label: "2FA Authenticator", raw: text, summary: label || issuer || "2FA Key", details: { kind: u.hostname.toUpperCase(), label, issuer, secret } };
    } catch { /* fall through */ }
  }

  if (/^BCD\r?\n00[12]\r?\n/i.test(text)) {
    const lines = text.split(/\r?\n/);
    const name = lines[5] || "";
    const amount = lines[7] || "";
    return {
      type: "sepa",
      label: "SEPA Bank Transfer",
      raw: text,
      summary: `${name}${amount ? ` · ${amount}` : ""}`,
      details: { bic: lines[4] || "", name, iban: lines[6] || "", amount, reference: lines[9] || lines[10] || "" },
    };
  }

  if (/^(bitcoin|ethereum):/i.test(text)) {
    const [scheme, rest] = text.split(/:(.+)/);
    const [address, queryStr] = (rest || "").split("?");
    const params = new URLSearchParams(queryStr || "");
    const amount = params.get("amount") || params.get("value") || "";
    const label = params.get("label") || "";
    return { type: "crypto", label: `${scheme.charAt(0).toUpperCase() + scheme.slice(1).toLowerCase()} Payment`, raw: text, summary: address, details: { scheme: scheme.toLowerCase(), address, amount, label } };
  }

  if (/^mailto:/i.test(text)) {
    try {
      const u = new URL(text);
      const to = decodeURIComponent(u.pathname);
      return { type: "email", label: "Email", raw: text, summary: to, details: { to, subject: u.searchParams.get("subject") || "", body: u.searchParams.get("body") || "" } };
    } catch {
      const to = text.replace(/^mailto:/i, "");
      return { type: "email", label: "Email", raw: text, summary: to, details: { to } };
    }
  }

  if (/^tel:/i.test(text)) {
    const number = text.replace(/^tel:/i, "");
    return { type: "phone", label: "Phone", raw: text, summary: number, details: { number } };
  }

  if (/^(smsto|sms):/i.test(text)) {
    const stripped = text.replace(/^(smsto|sms):/i, "");
    const [number, ...rest] = stripped.split(":");
    const body = rest.join(":");
    return { type: "sms", label: "SMS", raw: text, summary: number, details: { number, body, href: `sms:${number}${body ? `?body=${encodeURIComponent(body)}` : ""}` } };
  }

  if (/^geo:/i.test(text)) {
    const [lat, lng] = text.replace(/^geo:/i, "").split("?")[0].split(",");
    return { type: "geo", label: "Location", raw: text, summary: `${lat}, ${lng}`, details: { lat, lng, mapsUrl: `https://www.google.com/maps?q=${lat},${lng}` } };
  }

  if (/^https?:\/\//i.test(text)) {
    try {
      const u = new URL(text);
      const gs1 = parseGS1DigitalLink(u, text);
      if (gs1) return gs1;
      return {
        type: "url",
        label: "URL",
        raw: text,
        summary: u.hostname + (u.pathname !== "/" ? u.pathname : ""),
        details: { href: u.href, host: u.hostname, protocol: u.protocol, isHttps: u.protocol === "https:", safety: analyzeUrlSafety(u) },
      };
    } catch { /* fall through */ }
  }

  return { type: "text", label: "Text", raw: text, summary: text.length > 60 ? text.slice(0, 60) + "…" : text, details: { text } };
}
