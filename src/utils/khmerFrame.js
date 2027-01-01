/**
 * Traditional Khmer Ornamental Frame (ក្បាច់ខ្មែរ / Kbach Khmer)
 * Pure vector renderer for both HTML5 Canvas and SVG:
 * - Double stepped royal border
 * - 4 symmetrical Kbach lotus-scroll corner ornaments
 * - Centered Angkorian lotus crest (top & bottom accents)
 */

const f = (n) => Number(n.toFixed(2));

function drawCornerCanvas(ctx, cx, cy, size, rotRad, color, accent) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotRad);

  // Outer stepped L-bracket with Khmer flared tips
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, size * 0.075);
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.lineTo(0, size * 0.28);
  ctx.quadraticCurveTo(0, 0, size * 0.28, 0);
  ctx.lineTo(size, 0);
  ctx.stroke();

  // Inner curved lotus-leaf scroll (Kbach Phnhi Tes)
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(size * 0.14, size * 0.14);
  ctx.quadraticCurveTo(size * 0.56, size * 0.08, size * 0.82, size * 0.22);
  ctx.quadraticCurveTo(size * 0.48, size * 0.3, size * 0.34, size * 0.34);
  ctx.quadraticCurveTo(size * 0.3, size * 0.48, size * 0.22, size * 0.82);
  ctx.quadraticCurveTo(size * 0.08, size * 0.56, size * 0.14, size * 0.14);
  ctx.closePath();
  ctx.fill();

  // Center diamond jewel in corner
  ctx.fillStyle = accent;
  const d = size * 0.15;
  ctx.beginPath();
  ctx.moveTo(size * 0.28, size * 0.28 - d);
  ctx.lineTo(size * 0.28 + d, size * 0.28);
  ctx.lineTo(size * 0.28, size * 0.28 + d);
  ctx.lineTo(size * 0.28 - d, size * 0.28);
  ctx.closePath();
  ctx.fill();

  // Finial lotus buds at both ends
  ctx.fillStyle = color;
  for (const [bx, by] of [[size * 0.92, size * 0.08], [size * 0.08, size * 0.92]]) {
    ctx.beginPath();
    ctx.arc(bx, by, size * 0.075, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawLotusCrestCanvas(ctx, cx, cy, size, flipY, color, accent) {
  ctx.save();
  ctx.translate(cx, cy);
  if (flipY) ctx.scale(1, -1);

  // Center lotus flame (Kbach Kbanh)
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.62);
  ctx.quadraticCurveTo(size * 0.34, -size * 0.18, size * 0.24, size * 0.22);
  ctx.lineTo(0, size * 0.34);
  ctx.lineTo(-size * 0.24, size * 0.22);
  ctx.quadraticCurveTo(-size * 0.34, -size * 0.18, 0, -size * 0.62);
  ctx.closePath();
  ctx.fill();

  // Side petals
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * size * 0.26, size * 0.18);
    ctx.quadraticCurveTo(dir * size * 0.62, -size * 0.24, dir * size * 0.95, size * 0.06);
    ctx.quadraticCurveTo(dir * size * 0.58, size * 0.26, dir * size * 0.26, size * 0.18);
    ctx.closePath();
    ctx.fill();
  }

  // Inner gold diamond
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.24);
  ctx.lineTo(size * 0.12, 0);
  ctx.lineTo(0, size * 0.18);
  ctx.lineTo(-size * 0.12, 0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawKhmerFrameCanvas(ctx, totalWidth, totalHeight, qrSize, frameStyle, color) {
  const isGold = frameStyle === "khmer-gold";
  const primary = isGold ? "#9a6b12" : color;
  const accent = isGold ? "#e5b84b" : color;
  const pad = Math.max(8, Math.round(qrSize * 0.025));
  const innerPad = pad + Math.max(5, Math.round(qrSize * 0.016));
  const cornerSize = Math.max(26, Math.round(qrSize * 0.105));
  const crestSize = Math.max(18, Math.round(qrSize * 0.065));

  // Subtle warm gold frame wash for khmer-gold
  if (isGold) {
    ctx.save();
    ctx.strokeStyle = "rgba(212, 160, 23, 0.22)";
    ctx.lineWidth = innerPad - pad;
    ctx.strokeRect(
      pad + (innerPad - pad) / 2,
      pad + (innerPad - pad) / 2,
      totalWidth - pad * 2 - (innerPad - pad),
      totalHeight - pad * 2 - (innerPad - pad)
    );
    ctx.restore();
  }

  // Outer & Inner borders
  ctx.strokeStyle = primary;
  ctx.lineWidth = Math.max(2.2, qrSize * 0.0065);
  ctx.strokeRect(pad, pad, totalWidth - pad * 2, totalHeight - pad * 2);

  ctx.lineWidth = Math.max(1, qrSize * 0.003);
  ctx.strokeRect(innerPad, innerPad, totalWidth - innerPad * 2, totalHeight - innerPad * 2);

  // 4 Symmetrical Kbach corners
  drawCornerCanvas(ctx, innerPad + 2, innerPad + 2, cornerSize, 0, primary, accent);
  drawCornerCanvas(ctx, totalWidth - innerPad - 2, innerPad + 2, cornerSize, Math.PI / 2, primary, accent);
  drawCornerCanvas(ctx, totalWidth - innerPad - 2, totalHeight - innerPad - 2, cornerSize, Math.PI, primary, accent);
  drawCornerCanvas(ctx, innerPad + 2, totalHeight - innerPad - 2, cornerSize, -Math.PI / 2, primary, accent);

  // Top & Bottom Angkorian lotus crests
  drawLotusCrestCanvas(ctx, totalWidth / 2, pad + 3, crestSize, false, primary, accent);
  drawLotusCrestCanvas(ctx, totalWidth / 2, totalHeight - pad - 3, crestSize, true, primary, accent);
}

function svgCorner(cx, cy, s, rotDeg, color, accent) {
  const d = s * 0.15;
  return (
    `<g transform="translate(${f(cx)},${f(cy)}) rotate(${rotDeg})">` +
    `<path d="M0,${f(s)} V${f(s * 0.28)} Q0,0 ${f(s * 0.28)},0 H${f(s)}" fill="none" stroke="${color}" stroke-width="${f(Math.max(1.5, s * 0.075))}" stroke-linejoin="round"/>` +
    `<path d="M${f(s * 0.14)},${f(s * 0.14)} Q${f(s * 0.56)},${f(s * 0.08)} ${f(s * 0.82)},${f(s * 0.22)} Q${f(s * 0.48)},${f(s * 0.3)} ${f(s * 0.34)},${f(s * 0.34)} Q${f(s * 0.3)},${f(s * 0.48)} ${f(s * 0.22)},${f(s * 0.82)} Q${f(s * 0.08)},${f(s * 0.56)} ${f(s * 0.14)},${f(s * 0.14)}Z" fill="${color}"/>` +
    `<polygon points="${f(s * 0.28)},${f(s * 0.28 - d)} ${f(s * 0.28 + d)},${f(s * 0.28)} ${f(s * 0.28)},${f(s * 0.28 + d)} ${f(s * 0.28 - d)},${f(s * 0.28)}" fill="${accent}"/>` +
    `<circle cx="${f(s * 0.92)}" cy="${f(s * 0.08)}" r="${f(s * 0.075)}" fill="${color}"/>` +
    `<circle cx="${f(s * 0.08)}" cy="${f(s * 0.92)}" r="${f(s * 0.075)}" fill="${color}"/>` +
    `</g>`
  );
}

function svgLotusCrest(cx, cy, s, flipY, color, accent) {
  const sy = flipY ? -1 : 1;
  return (
    `<g transform="translate(${f(cx)},${f(cy)}) scale(1,${sy})">` +
    `<path d="M0,${f(-s * 0.62)} Q${f(s * 0.34)},${f(-s * 0.18)} ${f(s * 0.24)},${f(s * 0.22)} L0,${f(s * 0.34)} L${f(-s * 0.24)},${f(s * 0.22)} Q${f(-s * 0.34)},${f(-s * 0.18)} 0,${f(-s * 0.62)}Z" fill="${color}"/>` +
    `<path d="M${f(s * 0.26)},${f(s * 0.18)} Q${f(s * 0.62)},${f(-s * 0.24)} ${f(s * 0.95)},${f(s * 0.06)} Q${f(s * 0.58)},${f(s * 0.26)} ${f(s * 0.26)},${f(s * 0.18)}Z" fill="${color}"/>` +
    `<path d="M${f(-s * 0.26)},${f(s * 0.18)} Q${f(-s * 0.62)},${f(-s * 0.24)} ${f(-s * 0.95)},${f(s * 0.06)} Q${f(-s * 0.58)},${f(s * 0.26)} ${f(-s * 0.26)},${f(s * 0.18)}Z" fill="${color}"/>` +
    `<polygon points="0,${f(-s * 0.24)} ${f(s * 0.12)},0 0,${f(s * 0.18)} ${f(-s * 0.12)},0" fill="${accent}"/>` +
    `</g>`
  );
}

export function renderKhmerFrameSVG(totalWidth, totalHeight, qrSize, frameStyle, color) {
  const isGold = frameStyle === "khmer-gold";
  const primary = isGold ? "#9a6b12" : color;
  const accent = isGold ? "#e5b84b" : color;
  const pad = Math.max(8, Math.round(qrSize * 0.025));
  const innerPad = pad + Math.max(5, Math.round(qrSize * 0.016));
  const cornerSize = Math.max(26, Math.round(qrSize * 0.105));
  const crestSize = Math.max(18, Math.round(qrSize * 0.065));

  const out = [];
  if (isGold) {
    const bw = innerPad - pad;
    out.push(
      `<rect x="${f(pad + bw / 2)}" y="${f(pad + bw / 2)}" width="${f(totalWidth - pad * 2 - bw)}" height="${f(totalHeight - pad * 2 - bw)}" fill="none" stroke="rgba(212,160,23,0.22)" stroke-width="${f(bw)}"/>`
    );
  }
  out.push(
    `<rect x="${pad}" y="${pad}" width="${totalWidth - pad * 2}" height="${totalHeight - pad * 2}" fill="none" stroke="${primary}" stroke-width="${f(Math.max(2.2, qrSize * 0.0065))}"/>`
  );
  out.push(
    `<rect x="${innerPad}" y="${innerPad}" width="${totalWidth - innerPad * 2}" height="${totalHeight - innerPad * 2}" fill="none" stroke="${primary}" stroke-width="${f(Math.max(1, qrSize * 0.003))}"/>`
  );
  out.push(svgCorner(innerPad + 2, innerPad + 2, cornerSize, 0, primary, accent));
  out.push(svgCorner(totalWidth - innerPad - 2, innerPad + 2, cornerSize, 90, primary, accent));
  out.push(svgCorner(totalWidth - innerPad - 2, totalHeight - innerPad - 2, cornerSize, 180, primary, accent));
  out.push(svgCorner(innerPad + 2, totalHeight - innerPad - 2, cornerSize, -90, primary, accent));
  out.push(svgLotusCrest(totalWidth / 2, pad + 3, crestSize, false, primary, accent));
  out.push(svgLotusCrest(totalWidth / 2, totalHeight - pad - 3, crestSize, true, primary, accent));

  return out.join("");
}
