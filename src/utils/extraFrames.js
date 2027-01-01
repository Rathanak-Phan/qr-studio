/**
 * Additional vector QR frames (Canvas + SVG):
 * - khmer-temple : Royal Emerald & Gold Angkorian Khmer frame
 * - khqr-card    : KHQR-inspired payment stand card
 * - cyber-corners: Modern tech viewfinder corner brackets
 * - polaroid     : Clean gallery / signature card frame
 */

import { drawKhmerFrameCanvas, renderKhmerFrameSVG } from "./khmerFrame.js";
import { drawKhmerOrnamentCanvas, renderKhmerOrnamentSVG } from "./khmerOrnamentFrames.js";

const f = (n) => Number(n.toFixed(2));

function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawExtraFrameCanvas(ctx, w, h, qrSize, frameStyle, color, headerH, footerH) {
  if (frameStyle === "khmer" || frameStyle === "khmer-gold") {
    drawKhmerFrameCanvas(ctx, w, h, qrSize, frameStyle, color);
    return;
  }
  if (frameStyle === "khmer-palace" || frameStyle === "khmer-ribbon" || frameStyle === "khmer-lotus") {
    drawKhmerOrnamentCanvas(ctx, w, h, qrSize, frameStyle, color, headerH, footerH);
    return;
  }

  if (frameStyle === "khmer-temple") {
    const pad = Math.max(8, Math.round(qrSize * 0.024));
    // Emerald border wash + gold Khmer filigree
    ctx.save();
    ctx.strokeStyle = "#065f46";
    ctx.lineWidth = Math.max(10, Math.round(qrSize * 0.032));
    ctx.strokeRect(pad + 4, pad + 4, w - (pad + 4) * 2, h - (pad + 4) * 2);
    ctx.restore();
    drawKhmerFrameCanvas(ctx, w, h, qrSize, "khmer-gold", "#d4a017");
    return;
  }

  if (frameStyle === "khqr-card") {
    const accent = color || "#dc2626";
    const topBarH = Math.max(headerH + 14, Math.round(qrSize * 0.14));
    ctx.save();
    ctx.fillStyle = accent;
    drawRoundRect(ctx, 4, 4, w - 8, topBarH, 10);
    ctx.fill();
    // Square off bottom of top bar
    ctx.fillRect(4, 4 + topBarH - 12, w - 8, 12);
    // Outer card border
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(2.5, Math.round(qrSize * 0.008));
    drawRoundRect(ctx, 4, 4, w - 8, h - 8, 10);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (frameStyle === "cyber-corners") {
    const pad = Math.max(10, Math.round(qrSize * 0.03));
    const arm = Math.max(22, Math.round(qrSize * 0.095));
    const lw = Math.max(3, Math.round(qrSize * 0.012));
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = "square";
    const corners = [
      [pad, pad + arm, pad, pad, pad + arm, pad],
      [w - pad - arm, pad, w - pad, pad, w - pad, pad + arm],
      [w - pad, h - pad - arm, w - pad, h - pad, w - pad - arm, h - pad],
      [pad + arm, h - pad, pad, h - pad, pad, h - pad - arm],
    ];
    for (const [x1, y1, x2, y2, x3, y3] of corners) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (frameStyle === "polaroid") {
    ctx.save();
    ctx.strokeStyle = "#d4d4d8";
    ctx.lineWidth = Math.max(2, Math.round(qrSize * 0.006));
    drawRoundRect(ctx, 4, 4, w - 8, h - 8, 8);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    drawRoundRect(ctx, 12, 12, w - 24, h - 24, 5);
    ctx.stroke();
    ctx.restore();
  }
}

export function renderExtraFrameSVG(w, h, qrSize, frameStyle, color, headerH, footerH) {
  if (frameStyle === "khmer" || frameStyle === "khmer-gold") {
    return renderKhmerFrameSVG(w, h, qrSize, frameStyle, color);
  }
  if (frameStyle === "khmer-palace" || frameStyle === "khmer-ribbon" || frameStyle === "khmer-lotus") {
    return renderKhmerOrnamentSVG(w, h, qrSize, frameStyle, color, headerH, footerH);
  }

  if (frameStyle === "khmer-temple") {
    const pad = Math.max(8, Math.round(qrSize * 0.024));
    const sw = Math.max(10, Math.round(qrSize * 0.032));
    return (
      `<rect x="${pad + 4}" y="${pad + 4}" width="${w - (pad + 4) * 2}" height="${h - (pad + 4) * 2}" fill="none" stroke="#065f46" stroke-width="${sw}"/>` +
      renderKhmerFrameSVG(w, h, qrSize, "khmer-gold", "#d4a017")
    );
  }

  if (frameStyle === "khqr-card") {
    const accent = color || "#dc2626";
    const topBarH = Math.max(headerH + 14, Math.round(qrSize * 0.14));
    const sw = f(Math.max(2.5, qrSize * 0.008));
    return (
      `<rect x="4" y="4" width="${w - 8}" height="${topBarH}" rx="10" fill="${accent}"/>` +
      `<rect x="4" y="${topBarH - 8}" width="${w - 8}" height="12" fill="${accent}"/>` +
      `<rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="10" fill="none" stroke="${accent}" stroke-width="${sw}"/>`
    );
  }

  if (frameStyle === "cyber-corners") {
    const pad = Math.max(10, Math.round(qrSize * 0.03));
    const arm = Math.max(22, Math.round(qrSize * 0.095));
    const lw = Math.max(3, Math.round(qrSize * 0.012));
    const d = [
      `M${pad},${pad + arm} V${pad} H${pad + arm}`,
      `M${w - pad - arm},${pad} H${w - pad} V${pad + arm}`,
      `M${w - pad},${h - pad - arm} V${h - pad} H${w - pad - arm}`,
      `M${pad + arm},${h - pad} H${pad} V${h - pad - arm}`,
    ].join(" ");
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${lw}" stroke-linecap="square"/>`;
  }

  if (frameStyle === "polaroid") {
    const sw = Math.max(2, Math.round(qrSize * 0.006));
    return (
      `<rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="8" fill="none" stroke="#d4d4d8" stroke-width="${sw}"/>` +
      `<rect x="12" y="12" width="${w - 24}" height="${h - 24}" rx="5" fill="none" stroke="${color}" stroke-opacity="0.25" stroke-width="1"/>`
    );
  }

  return "";
}
