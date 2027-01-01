/**
 * Additional traditional Khmer ornamental vector frames (Canvas + SVG):
 * - khmer-palace : Royal Palace spire arch (កំពូលប្រាសាទ) + notched golden border
 * - khmer-ribbon : Pointed Khmer ribbon cartouche top/bottom + midpoint jewels
 * - khmer-lotus  : Repeating Khmer lotus-petal lace border + sweeping corner scrolls
 */

const f = (n) => Number(n.toFixed(2));

function drawSpireCanvas(ctx, cx, yBase, w, h, color) {
  ctx.save();
  ctx.translate(cx, yBase);
  ctx.fillStyle = color;
  // Multi-tiered Angkorian / Royal Palace spire silhouette
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, 0);
  ctx.quadraticCurveTo(-w * 0.34, -h * 0.16, -w * 0.28, -h * 0.36);
  ctx.lineTo(-w * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(-w * 0.14, -h * 0.65, -w * 0.08, -h * 0.72);
  ctx.lineTo(0, -h);
  ctx.lineTo(w * 0.08, -h * 0.72);
  ctx.quadraticCurveTo(w * 0.14, -h * 0.65, w * 0.18, -h * 0.42);
  ctx.lineTo(w * 0.28, -h * 0.36);
  ctx.quadraticCurveTo(w * 0.34, -h * 0.16, w * 0.5, 0);
  ctx.closePath();
  ctx.fill();

  // Inner bright diamond jewel
  ctx.fillStyle = "#ffffff";
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.58);
  ctx.lineTo(w * 0.06, -h * 0.36);
  ctx.lineTo(0, -h * 0.16);
  ctx.lineTo(-w * 0.06, -h * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function svgSpire(cx, yBase, w, h, color) {
  const d = [
    `M${f(-w * 0.5)},0`,
    `Q${f(-w * 0.34)},${f(-h * 0.16)} ${f(-w * 0.28)},${f(-h * 0.36)}`,
    `L${f(-w * 0.18)},${f(-h * 0.42)}`,
    `Q${f(-w * 0.14)},${f(-h * 0.65)} ${f(-w * 0.08)},${f(-h * 0.72)}`,
    `L0,${f(-h)}`,
    `L${f(w * 0.08)},${f(-h * 0.72)}`,
    `Q${f(w * 0.14)},${f(-h * 0.65)} ${f(w * 0.18)},${f(-h * 0.42)}`,
    `L${f(w * 0.28)},${f(-h * 0.36)}`,
    `Q${f(w * 0.34)},${f(-h * 0.16)} ${f(w * 0.5)},0 Z`,
  ].join(" ");
  const gem = `0,${f(-h * 0.58)} ${f(w * 0.06)},${f(-h * 0.36)} 0,${f(-h * 0.16)} ${f(-w * 0.06)},${f(-h * 0.36)}`;
  return (
    `<g transform="translate(${f(cx)},${f(yBase)})">` +
    `<path d="${d}" fill="${color}"/>` +
    `<polygon points="${gem}" fill="#ffffff" fill-opacity="0.85"/>` +
    `</g>`
  );
}

function drawNotchedRectCanvas(ctx, x, y, w, h, notch) {
  ctx.beginPath();
  ctx.moveTo(x + notch, y);
  ctx.lineTo(x + w - notch, y);
  ctx.lineTo(x + w - notch, y + notch);
  ctx.lineTo(x + w, y + notch);
  ctx.lineTo(x + w, y + h - notch);
  ctx.lineTo(x + w - notch, y + h - notch);
  ctx.lineTo(x + w - notch, y + h);
  ctx.lineTo(x + notch, y + h);
  ctx.lineTo(x + notch, y + h - notch);
  ctx.lineTo(x, y + h - notch);
  ctx.lineTo(x, y + notch);
  ctx.lineTo(x + notch, y + notch);
  ctx.closePath();
}

function svgNotchedRectPath(x, y, w, h, n) {
  return [
    `M${f(x + n)},${f(y)} H${f(x + w - n)} V${f(y + n)} H${f(x + w)}`,
    `V${f(y + h - n)} H${f(x + w - n)} V${f(y + h)} H${f(x + n)}`,
    `V${f(y + h - n)} H${f(x)} V${f(y + n)} H${f(x + n)} Z`,
  ].join(" ");
}

function drawRibbonBarCanvas(ctx, cx, cy, w, h, color) {
  const halfW = w / 2;
  const halfH = h / 2;
  const tip = Math.min(h * 0.65, 18);
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, cy);
  ctx.lineTo(cx - halfW + tip, cy - halfH);
  ctx.lineTo(cx + halfW - tip, cy - halfH);
  ctx.lineTo(cx + halfW, cy);
  ctx.lineTo(cx + halfW - tip, cy + halfH);
  ctx.lineTo(cx - halfW + tip, cy + halfH);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function svgRibbonBar(cx, cy, w, h, color) {
  const hw = w / 2;
  const hh = h / 2;
  const tip = Math.min(h * 0.65, 18);
  const pts = [
    `${f(cx - hw)},${f(cy)}`,
    `${f(cx - hw + tip)},${f(cy - hh)}`,
    `${f(cx + hw - tip)},${f(cy - hh)}`,
    `${f(cx + hw)},${f(cy)}`,
    `${f(cx + hw - tip)},${f(cy + hh)}`,
    `${f(cx - hw + tip)},${f(cy + hh)}`,
  ].join(" ");
  return `<polygon points="${pts}" fill="${color}"/>`;
}

export function drawKhmerOrnamentCanvas(ctx, w, h, qrSize, frameStyle, color, headerH, footerH) {
  const c = color || "#b45309";

  if (frameStyle === "khmer-palace") {
    const pad = Math.max(12, Math.round(qrSize * 0.035));
    const topOff = Math.max(24, Math.round(qrSize * 0.065));
    const notch = Math.max(12, Math.round(qrSize * 0.035));

    ctx.save();
    ctx.strokeStyle = c;
    ctx.lineWidth = Math.max(2.5, qrSize * 0.007);
    drawNotchedRectCanvas(ctx, pad, topOff, w - pad * 2, h - topOff - pad, notch);
    ctx.stroke();

    ctx.lineWidth = Math.max(1, qrSize * 0.003);
    drawNotchedRectCanvas(ctx, pad + 6, topOff + 6, w - (pad + 6) * 2, h - topOff - pad - 12, Math.max(8, notch - 3));
    ctx.stroke();

    // Crown palace spire on top & small lotus jewel at bottom
    drawSpireCanvas(ctx, w / 2, topOff + 2, Math.round(qrSize * 0.28), topOff - 4, c);
    // Corner diamond beads
    ctx.fillStyle = c;
    const r = Math.max(3, qrSize * 0.009);
    for (const [bx, by] of [
      [pad + notch / 2, topOff + notch / 2],
      [w - pad - notch / 2, topOff + notch / 2],
      [pad + notch / 2, h - pad - notch / 2],
      [w - pad - notch / 2, h - pad - notch / 2],
    ]) {
      ctx.beginPath();
      ctx.moveTo(bx, by - r);
      ctx.lineTo(bx + r, by);
      ctx.lineTo(bx, by + r);
      ctx.lineTo(bx - r, by);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (frameStyle === "khmer-ribbon") {
    const pad = Math.max(10, Math.round(qrSize * 0.03));
    const notch = Math.max(10, Math.round(qrSize * 0.03));
    ctx.save();
    ctx.strokeStyle = c;
    ctx.lineWidth = Math.max(2, qrSize * 0.006);
    drawNotchedRectCanvas(ctx, pad, pad, w - pad * 2, h - pad * 2, notch);
    ctx.stroke();

    // Pointed Khmer ribbons behind top/bottom text bands
    if (headerH > 0) drawRibbonBarCanvas(ctx, w / 2, pad + headerH / 2 + 4, w - pad * 3.2, Math.round(headerH * 0.68), c);
    if (footerH > 0) drawRibbonBarCanvas(ctx, w / 2, h - pad - footerH / 2 - 4, w - pad * 3.2, Math.round(footerH * 0.68), c);

    // Side midpoint diamond jewels
    ctx.fillStyle = c;
    const d = Math.max(5, qrSize * 0.014);
    for (const sx of [pad, w - pad]) {
      ctx.beginPath();
      ctx.moveTo(sx, h / 2 - d);
      ctx.lineTo(sx + d * 0.7, h / 2);
      ctx.lineTo(sx, h / 2 + d);
      ctx.lineTo(sx - d * 0.7, h / 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (frameStyle === "khmer-lotus") {
    const pad = Math.max(10, Math.round(qrSize * 0.028));
    const inner = pad + Math.max(10, Math.round(qrSize * 0.028));
    ctx.save();
    ctx.strokeStyle = c;
    ctx.lineWidth = Math.max(2, qrSize * 0.0055);
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    ctx.lineWidth = Math.max(1.2, qrSize * 0.003);
    ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);

    // Repeating Khmer lotus-diamond lace between outer and inner borders
    ctx.fillStyle = c;
    const step = Math.max(14, Math.round(qrSize * 0.042));
    const r = Math.max(3, (inner - pad) * 0.34);
    const midBand = (pad + inner) / 2;
    for (let x = inner; x <= w - inner; x += step) {
      for (const y of [midBand, h - midBand]) {
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r, y);
        ctx.lineTo(x, y + r);
        ctx.lineTo(x - r, y);
        ctx.closePath();
        ctx.fill();
      }
    }
    for (let y = inner; y <= h - inner; y += step) {
      for (const x of [midBand, w - midBand]) {
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r, y);
        ctx.lineTo(x, y + r);
        ctx.lineTo(x - r, y);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

export function renderKhmerOrnamentSVG(w, h, qrSize, frameStyle, color, headerH, footerH) {
  const c = color || "#b45309";
  const out = [];

  if (frameStyle === "khmer-palace") {
    const pad = Math.max(12, Math.round(qrSize * 0.035));
    const topOff = Math.max(24, Math.round(qrSize * 0.065));
    const notch = Math.max(12, Math.round(qrSize * 0.035));
    out.push(`<path d="${svgNotchedRectPath(pad, topOff, w - pad * 2, h - topOff - pad, notch)}" fill="none" stroke="${c}" stroke-width="${f(Math.max(2.5, qrSize * 0.007))}"/>`);
    out.push(`<path d="${svgNotchedRectPath(pad + 6, topOff + 6, w - (pad + 6) * 2, h - topOff - pad - 12, Math.max(8, notch - 3))}" fill="none" stroke="${c}" stroke-width="${f(Math.max(1, qrSize * 0.003))}"/>`);
    out.push(svgSpire(w / 2, topOff + 2, Math.round(qrSize * 0.28), topOff - 4, c));
    const r = Math.max(3, qrSize * 0.009);
    for (const [bx, by] of [
      [pad + notch / 2, topOff + notch / 2],
      [w - pad - notch / 2, topOff + notch / 2],
      [pad + notch / 2, h - pad - notch / 2],
      [w - pad - notch / 2, h - pad - notch / 2],
    ]) {
      out.push(`<polygon points="${f(bx)},${f(by - r)} ${f(bx + r)},${f(by)} ${f(bx)},${f(by + r)} ${f(bx - r)},${f(by)}" fill="${c}"/>`);
    }
    return out.join("");
  }

  if (frameStyle === "khmer-ribbon") {
    const pad = Math.max(10, Math.round(qrSize * 0.03));
    const notch = Math.max(10, Math.round(qrSize * 0.03));
    out.push(`<path d="${svgNotchedRectPath(pad, pad, w - pad * 2, h - pad * 2, notch)}" fill="none" stroke="${c}" stroke-width="${f(Math.max(2, qrSize * 0.006))}"/>`);
    if (headerH > 0) out.push(svgRibbonBar(w / 2, pad + headerH / 2 + 4, w - pad * 3.2, Math.round(headerH * 0.68), c));
    if (footerH > 0) out.push(svgRibbonBar(w / 2, h - pad - footerH / 2 - 4, w - pad * 3.2, Math.round(footerH * 0.68), c));
    const d = Math.max(5, qrSize * 0.014);
    for (const sx of [pad, w - pad]) {
      out.push(`<polygon points="${f(sx)},${f(h / 2 - d)} ${f(sx + d * 0.7)},${f(h / 2)} ${f(sx)},${f(h / 2 + d)} ${f(sx - d * 0.7)},${f(h / 2)}" fill="${c}"/>`);
    }
    return out.join("");
  }

  if (frameStyle === "khmer-lotus") {
    const pad = Math.max(10, Math.round(qrSize * 0.028));
    const inner = pad + Math.max(10, Math.round(qrSize * 0.028));
    out.push(`<rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="${c}" stroke-width="${f(Math.max(2, qrSize * 0.0055))}"/>`);
    out.push(`<rect x="${inner}" y="${inner}" width="${w - inner * 2}" height="${h - inner * 2}" fill="none" stroke="${c}" stroke-width="${f(Math.max(1.2, qrSize * 0.003))}"/>`);
    const step = Math.max(14, Math.round(qrSize * 0.042));
    const r = Math.max(3, (inner - pad) * 0.34);
    const midBand = (pad + inner) / 2;
    for (let x = inner; x <= w - inner; x += step) {
      for (const y of [midBand, h - midBand]) {
        out.push(`<polygon points="${f(x)},${f(y - r)} ${f(x + r)},${f(y)} ${f(x)},${f(y + r)} ${f(x - r)},${f(y)}" fill="${c}"/>`);
      }
    }
    for (let y = inner; y <= h - inner; y += step) {
      for (const x of [midBand, w - midBand]) {
        out.push(`<polygon points="${f(x)},${f(y - r)} ${f(x + r)},${f(y)} ${f(x)},${f(y + r)} ${f(x - r)},${f(y)}" fill="${c}"/>`);
      }
    }
    return out.join("");
  }

  return "";
}
