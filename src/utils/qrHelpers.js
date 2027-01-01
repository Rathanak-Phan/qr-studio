/**
 * Color contrast, CSV sanitization, and file download helpers.
 */

function getLuminance(hex) {
  const clean = String(hex || "#000000").replace("#", "");
  const full = clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean;
  const num = parseInt(full, 16);
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  const toLin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

/** Compute WCAG contrast ratio between two hex colors (#rrggbb). */
export function getContrastRatio(hex1, hex2) {
  const l1 = getLuminance(hex1);
  const l2 = getLuminance(hex2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/** Returns true if foreground is lighter than background (inverted QR). */
export function isInvertedColors(fgHex, bgHex) {
  return getLuminance(fgHex) > getLuminance(bgHex);
}

/** Neutralize CSV formula injection (=, +, -, @, tab, CR) and quote safely. */
export function safeCsvCell(val) {
  let s = String(val ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function downloadVCard(vcardText, filename = "contact.vcf") {
  const blob = new Blob([vcardText], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadICS(eventText, filename = "event.ics") {
  const content = /BEGIN:VCALENDAR/i.test(eventText)
    ? eventText
    : `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//QR Studio//EN\n${eventText}\nEND:VCALENDAR`;
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
