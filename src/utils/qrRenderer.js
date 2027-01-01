import QRCode from "qrcode";
import { drawExtraFrameCanvas, renderExtraFrameSVG } from "./extraFrames.js";

function isSafeRasterDataUrl(url) {
  return typeof url === "string" && /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(url);
}

function safeColor(color, fallback = "#09090b") {
  return typeof color === "string" && /^#[0-9a-fA-F]{3,8}$/.test(color.trim()) ? color.trim() : fallback;
}

function isFinder(r, c, count) {
  return (
    (r < 7 && c < 7) ||
    (r < 7 && c >= count - 7) ||
    (r >= count - 7 && c < 7)
  );
}

function getLogoCutoutBounds(count, logoScale) {
  // Center cutout in module units
  const span = count * logoScale;
  const start = (count - span) / 2;
  const end = start + span;
  return { start, end };
}

function inLogoCutout(r, c, bounds) {
  return r + 0.5 >= bounds.start && r + 0.5 <= bounds.end && c + 0.5 >= bounds.start && c + 0.5 <= bounds.end;
}

function roundRectPath(ctx, x, y, w, h, radii) {
  const [tl, tr, br, bl] = Array.isArray(radii) ? radii : [radii, radii, radii, radii];
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
}

function svgRoundedRectPath(x, y, w, h, radii) {
  const [tl, tr, br, bl] = Array.isArray(radii) ? radii : [radii, radii, radii, radii];
  const f = (n) => Number(n.toFixed(2));
  return [
    `M${f(x + tl)},${f(y)}`,
    `H${f(x + w - tr)}`,
    `Q${f(x + w)},${f(y)} ${f(x + w)},${f(y + tr)}`,
    `V${f(y + h - br)}`,
    `Q${f(x + w)},${f(y + h)} ${f(x + w - br)},${f(y + h)}`,
    `H${f(x + bl)}`,
    `Q${f(x)},${f(y + h)} ${f(x)},${f(y + h - bl)}`,
    `V${f(y + tl)}`,
    `Q${f(x)},${f(y)} ${f(x + tl)},${f(y)}Z`,
  ].join("");
}

function getGradientCoords(angle, w, h) {
  if (angle === "horizontal") return [0, 0, w, 0];
  if (angle === "vertical") return [0, 0, 0, h];
  return [0, 0, w, h]; // diagonal
}

function getFinderOrigins(count) {
  return [
    [0, 0],
    [0, count - 7],
    [count - 7, 0],
  ];
}

function getLayout(opts) {
  const qrSize = opts.size || 384;
  const frameStyle = opts.frameStyle || "label";
  const topText = (opts.topText || "").trim();
  const captionText = (opts.caption || "").trim();
  const hasTop = Boolean(topText);
  const hasBottom = Boolean(captionText);
  const hasBox = frameStyle === "box";
  const isCustomFrame = [
    "khmer", "khmer-gold", "khmer-temple", "khmer-palace", "khmer-ribbon", "khmer-lotus",
    "khqr-card", "cyber-corners", "polaroid",
  ].includes(frameStyle);
  const framePad = frameStyle.startsWith("khmer")
    ? Math.round(qrSize * 0.1)
    : isCustomFrame
      ? Math.round(qrSize * 0.065)
      : hasBox
        ? Math.round(qrSize * 0.045)
        : 0;
  const headerHeight = hasTop || frameStyle === "khqr-card" ? Math.round(qrSize * 0.14) : 0;
  const footerHeight = hasBottom || frameStyle === "polaroid" ? Math.round(qrSize * 0.14) : 0;
  const totalWidth = qrSize + framePad * 2;
  const totalHeight = qrSize + framePad * 2 + headerHeight + footerHeight;
  return { qrSize, frameStyle, topText, captionText, hasTop, hasBottom, hasBox, isCustomFrame, framePad, headerHeight, footerHeight, totalWidth, totalHeight };
}

function drawCanvasLabel(ctx, text, yTop, bandH, qrSize, framePad, totalWidth, frameStyle, fColor) {
  const fontSize = Math.max(14, Math.round(qrSize * 0.052));
  ctx.font = `600 ${fontSize}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (frameStyle === "banner") {
    const bx = framePad + Math.round(qrSize * 0.08);
    const bw = qrSize - Math.round(qrSize * 0.16);
    const bh = Math.round(bandH * 0.72);
    const by = yTop + Math.round((bandH - bh) / 2);
    ctx.fillStyle = fColor;
    roundRectPath(ctx, bx, by, bw, bh, 6);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(text, totalWidth / 2, by + bh / 2, bw - 16);
  } else {
    ctx.fillStyle = fColor;
    ctx.fillText(text, totalWidth / 2, yTop + bandH / 2, qrSize - 24);
  }
}

function svgLabelMarkup(text, yTop, bandH, qrSize, framePad, totalWidth, frameStyle, fColor) {
  const fontSize = Math.max(14, Math.round(qrSize * 0.052));
  const esc = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  if (frameStyle === "banner") {
    const bx = framePad + Math.round(qrSize * 0.08);
    const bw = qrSize - Math.round(qrSize * 0.16);
    const bh = Math.round(bandH * 0.72);
    const by = yTop + Math.round((bandH - bh) / 2);
    return (
      `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6" fill="${fColor}"/>` +
      `<text x="${totalWidth / 2}" y="${by + bh / 2}" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="${fontSize}">${esc}</text>`
    );
  }
  return `<text x="${totalWidth / 2}" y="${yTop + bandH / 2}" text-anchor="middle" dominant-baseline="central" fill="${fColor}" font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="${fontSize}">${esc}</text>`;
}

/**
 * Render a fully styled QR code onto an HTMLCanvasElement.
 */
export async function renderStyledCanvas(canvas, payload, opts) {
  const model = QRCode.create(payload, { errorCorrectionLevel: opts.ecc || "M" });
  const count = model.modules.size;
  const margin = opts.quietZone ?? 4;
  const totalModules = count + margin * 2;

  // Ensure every QR module is at least 6 integer pixels wide so dense QR codes never blur
  const minPxPerModule = Math.max(6, Math.ceil((opts.size || 384) / totalModules));
  const effectiveSize = Math.max(opts.size || 384, totalModules * minPxPerModule);
  const layout = getLayout({ ...opts, size: effectiveSize });
  const { qrSize, frameStyle, topText, captionText, hasTop, hasBottom, hasBox, isCustomFrame, framePad, headerHeight, footerHeight, totalWidth, totalHeight } = layout;

  canvas.width = totalWidth;
  canvas.height = totalHeight;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, totalWidth, totalHeight);

  if (!opts.transparentBg) {
    ctx.fillStyle = opts.bgColor || "#ffffff";
    ctx.fillRect(0, 0, totalWidth, totalHeight);
  }

  if (isCustomFrame) {
    drawExtraFrameCanvas(ctx, totalWidth, totalHeight, qrSize, frameStyle, opts.frameColor || opts.fgColor || "#9a6b12", headerHeight, footerHeight);
  } else if (hasBox) {
    ctx.strokeStyle = opts.frameColor || opts.fgColor || "#09090b";
    ctx.lineWidth = Math.max(3, Math.round(qrSize * 0.012));
    roundRectPath(ctx, 4, 4, totalWidth - 8, totalHeight - 8, 10);
    ctx.stroke();
  }

  const cell = qrSize / totalModules;
  const offsetX = framePad + margin * cell;
  const offsetY = framePad + headerHeight + margin * cell;

  let fgFill = opts.fgColor || "#09090b";
  if (opts.useGradient) {
    const [x1, y1, x2, y2] = getGradientCoords(opts.gradientDir || "diagonal", qrSize, qrSize);
    const grad = ctx.createLinearGradient(framePad + x1, framePad + headerHeight + y1, framePad + x2, framePad + headerHeight + y2);
    grad.addColorStop(0, opts.fgColor || "#09090b");
    grad.addColorStop(1, opts.fgColor2 || "#2563eb");
    fgFill = grad;
  }

  const eyeFill = opts.customEyeColor ? opts.eyeColor || "#09090b" : fgFill;
  const hasLogo = Boolean(opts.logoDataUrl);
  const logoRatio = opts.logoScale || 0.21;
  const cutout = hasLogo ? getLogoCutoutBounds(count, logoRatio + 0.04) : null;

  // 1. Draw Data Modules
  ctx.fillStyle = fgFill;
  const dotStyle = opts.dotStyle || "square";

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!model.modules.get(r, c)) continue;
      if (isFinder(r, c, count)) continue;
      if (cutout && inLogoCutout(r, c, cutout)) continue;

      const x = offsetX + c * cell;
      const y = offsetY + r * cell;

      if (dotStyle === "dots") {
        ctx.beginPath();
        ctx.arc(x + cell / 2, y + cell / 2, cell * 0.44, 0, Math.PI * 2);
        ctx.fill();
      } else if (dotStyle === "rounded") {
        const pad = cell * 0.06;
        roundRectPath(ctx, x + pad, y + pad, cell - pad * 2, cell - pad * 2, cell * 0.34);
        ctx.fill();
      } else if (dotStyle === "classy") {
        const pad = cell * 0.04;
        const rad = cell * 0.44;
        roundRectPath(ctx, x + pad, y + pad, cell - pad * 2, cell - pad * 2, [rad, 0, rad, 0]);
        ctx.fill();
      } else if (dotStyle === "diamond") {
        ctx.beginPath();
        ctx.moveTo(x + cell / 2, y + cell * 0.04);
        ctx.lineTo(x + cell * 0.96, y + cell / 2);
        ctx.lineTo(x + cell / 2, y + cell * 0.96);
        ctx.lineTo(x + cell * 0.04, y + cell / 2);
        ctx.closePath();
        ctx.fill();
      } else {
        // square — snap to integer pixel grid for razor-sharp scanning
        const rx = Math.round(x);
        const ry = Math.round(y);
        const rw = Math.round(x + cell) - rx;
        const rh = Math.round(y + cell) - ry;
        ctx.fillRect(rx, ry, rw, rh);
      }
    }
  }

  // 2. Draw 3 Finder Eyes (Outer 7x7 + Inner 3x3)
  const eyeOuter = opts.eyeOuterStyle || "square";
  const eyeInner = opts.eyeInnerStyle || "square";

  for (const [fr, fc] of getFinderOrigins(count)) {
    const ex = offsetX + fc * cell;
    const ey = offsetY + fr * cell;
    const outerW = 7 * cell;
    const strokeW = cell;

    // Outer ring
    ctx.strokeStyle = eyeFill;
    ctx.lineWidth = strokeW;
    if (eyeOuter === "circle") {
      ctx.beginPath();
      ctx.arc(ex + outerW / 2, ey + outerW / 2, outerW / 2 - strokeW / 2, 0, Math.PI * 2);
      ctx.stroke();
    } else if (eyeOuter === "rounded") {
      roundRectPath(ctx, ex + strokeW / 2, ey + strokeW / 2, outerW - strokeW, outerW - strokeW, cell * 1.4);
      ctx.stroke();
    } else {
      ctx.strokeRect(ex + strokeW / 2, ey + strokeW / 2, outerW - strokeW, outerW - strokeW);
    }

    // Inner 3x3 dot
    const ix = ex + 2 * cell;
    const iy = ey + 2 * cell;
    const innerW = 3 * cell;
    ctx.fillStyle = eyeFill;
    if (eyeInner === "dot") {
      ctx.beginPath();
      ctx.arc(ix + innerW / 2, iy + innerW / 2, innerW / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (eyeInner === "rounded") {
      roundRectPath(ctx, ix, iy, innerW, innerW, cell * 0.75);
      ctx.fill();
    } else {
      ctx.fillRect(ix, iy, innerW, innerW);
    }
  }

  // 3. Draw Center Logo
  if (hasLogo) {
    await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const logoPx = count * cell * logoRatio;
        const cx = framePad + qrSize / 2;
        const cy = framePad + headerHeight + qrSize / 2;
        const lx = cx - logoPx / 2;
        const ly = cy - logoPx / 2;
        const pad = Math.max(4, Math.round(logoPx * 0.08));
        const logoShape = opts.logoShape || "circle";

        ctx.save();
        if (!opts.transparentBg) {
          ctx.fillStyle = opts.bgColor || "#ffffff";
          if (logoShape === "circle") {
            ctx.beginPath();
            ctx.arc(cx, cy, logoPx / 2 + pad, 0, Math.PI * 2);
            ctx.fill();
          } else if (logoShape === "rounded") {
            roundRectPath(ctx, lx - pad, ly - pad, logoPx + pad * 2, logoPx + pad * 2, Math.round(logoPx * 0.22));
            ctx.fill();
          } else {
            ctx.fillRect(lx - pad, ly - pad, logoPx + pad * 2, logoPx + pad * 2);
          }
        }

        if (logoShape === "circle") {
          ctx.beginPath();
          ctx.arc(cx, cy, logoPx / 2, 0, Math.PI * 2);
          ctx.clip();
        } else if (logoShape === "rounded") {
          roundRectPath(ctx, lx, ly, logoPx, logoPx, Math.round(logoPx * 0.18));
          ctx.clip();
        }
        ctx.drawImage(img, lx, ly, logoPx, logoPx);
        ctx.restore();
        resolve();
      };
      img.onerror = resolve;
      img.src = opts.logoDataUrl;
    });
  }

  // 4. Draw Top & Bottom Labels
  const fColor = opts.frameColor || opts.fgColor || "#09090b";
  if (hasTop) {
    const isWhiteTop = frameStyle === "khqr-card" || frameStyle === "khmer-ribbon";
    const topY = frameStyle === "khqr-card" ? 6 : frameStyle === "khmer-ribbon" ? Math.max(10, Math.round(qrSize * 0.03)) + 4 : framePad;
    drawCanvasLabel(ctx, topText, topY, headerHeight, qrSize, framePad, totalWidth, isWhiteTop ? "label" : frameStyle, isWhiteTop ? "#ffffff" : fColor);
  }
  if (hasBottom) {
    const isWhiteBot = frameStyle === "khmer-ribbon";
    const botY = isWhiteBot ? totalHeight - Math.max(10, Math.round(qrSize * 0.03)) - footerHeight - 4 : framePad + headerHeight + qrSize;
    drawCanvasLabel(ctx, captionText, botY, footerHeight, qrSize, framePad, totalWidth, isWhiteBot ? "label" : frameStyle, isWhiteBot ? "#ffffff" : fColor);
  }

  return { version: model.version, modules: count };
}

/**
 * Generate a matching Vector SVG string with all custom styles preserved.
 */
export function renderStyledSVG(payload, opts) {
  const model = QRCode.create(payload, { errorCorrectionLevel: opts.ecc || "M" });
  const count = model.modules.size;
  const margin = opts.quietZone ?? 4;
  const { qrSize, frameStyle, topText, captionText, hasTop, hasBottom, hasBox, isCustomFrame, framePad, headerHeight, footerHeight, totalWidth, totalHeight } = getLayout(opts);

  const totalModules = count + margin * 2;
  const cell = qrSize / totalModules;
  const offsetX = framePad + margin * cell;
  const offsetY = framePad + headerHeight + margin * cell;

  const fgColor = safeColor(opts.fgColor, "#09090b");
  const fgColor2 = safeColor(opts.fgColor2, "#2563eb");
  const bgColor = safeColor(opts.bgColor, "#ffffff");
  const eyeColor = safeColor(opts.eyeColor, "#09090b");
  const frameColor = safeColor(opts.frameColor, fgColor);

  const fgFill = opts.useGradient ? "url(#qrGrad)" : fgColor;
  const eyeFill = opts.customEyeColor ? eyeColor : fgFill;
  const hasLogo = isSafeRasterDataUrl(opts.logoDataUrl);
  const logoRatio = opts.logoScale || 0.21;
  const cutout = hasLogo ? getLogoCutoutBounds(count, logoRatio + 0.04) : null;

  const f = (n) => Number(n.toFixed(2));
  const parts = [];

  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}">`
  );

  // Defs (gradient & logo clip)
  const defs = [];
  if (opts.useGradient) {
    const dir = opts.gradientDir || "diagonal";
    const x2 = dir === "vertical" ? "0%" : "100%";
    const y2 = dir === "horizontal" ? "0%" : "100%";
    defs.push(
      `<linearGradient id="qrGrad" x1="0%" y1="0%" x2="${x2}" y2="${y2}">` +
        `<stop offset="0%" stop-color="${fgColor}"/>` +
        `<stop offset="100%" stop-color="${fgColor2}"/>` +
      `</linearGradient>`
    );
  }
  if (hasLogo) {
    const logoPx = count * cell * logoRatio;
    const cx = framePad + qrSize / 2;
    const cy = framePad + headerHeight + qrSize / 2;
    const lx = cx - logoPx / 2;
    const ly = cy - logoPx / 2;
    const logoShape = opts.logoShape || "circle";
    if (logoShape === "circle") {
      defs.push(`<clipPath id="logoClip"><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(logoPx / 2)}"/></clipPath>`);
    } else if (logoShape === "rounded") {
      defs.push(`<clipPath id="logoClip"><rect x="${f(lx)}" y="${f(ly)}" width="${f(logoPx)}" height="${f(logoPx)}" rx="${f(logoPx * 0.18)}"/></clipPath>`);
    } else {
      defs.push(`<clipPath id="logoClip"><rect x="${f(lx)}" y="${f(ly)}" width="${f(logoPx)}" height="${f(logoPx)}"/></clipPath>`);
    }
  }
  if (defs.length) parts.push(`<defs>${defs.join("")}</defs>`);

  // Background
  if (!opts.transparentBg) {
    parts.push(`<rect width="${totalWidth}" height="${totalHeight}" fill="${bgColor}"/>`);
  }

  if (isCustomFrame) {
    parts.push(renderExtraFrameSVG(totalWidth, totalHeight, qrSize, frameStyle, frameColor, headerHeight, footerHeight));
  } else if (hasBox) {
    const sw = Math.max(3, Math.round(qrSize * 0.012));
    parts.push(
      `<rect x="4" y="4" width="${totalWidth - 8}" height="${totalHeight - 8}" rx="10" fill="none" stroke="${frameColor}" stroke-width="${sw}"/>`
    );
  }

  // Data modules
  const dotStyle = opts.dotStyle || "square";
  const dotPaths = [];
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!model.modules.get(r, c)) continue;
      if (isFinder(r, c, count)) continue;
      if (cutout && inLogoCutout(r, c, cutout)) continue;

      const x = offsetX + c * cell;
      const y = offsetY + r * cell;

      if (dotStyle === "dots") {
        dotPaths.push(`<circle cx="${f(x + cell / 2)}" cy="${f(y + cell / 2)}" r="${f(cell * 0.44)}"/>`);
      } else if (dotStyle === "rounded") {
        const pad = cell * 0.06;
        dotPaths.push(`<rect x="${f(x + pad)}" y="${f(y + pad)}" width="${f(cell - pad * 2)}" height="${f(cell - pad * 2)}" rx="${f(cell * 0.34)}"/>`);
      } else if (dotStyle === "classy") {
        const pad = cell * 0.04;
        const rad = cell * 0.44;
        dotPaths.push(`<path d="${svgRoundedRectPath(x + pad, y + pad, cell - pad * 2, cell - pad * 2, [rad, 0, rad, 0])}"/>`);
      } else if (dotStyle === "diamond") {
        dotPaths.push(
          `<polygon points="${f(x + cell / 2)},${f(y + cell * 0.04)} ${f(x + cell * 0.96)},${f(y + cell / 2)} ${f(x + cell / 2)},${f(y + cell * 0.96)} ${f(x + cell * 0.04)},${f(y + cell / 2)}"/>`
        );
      } else {
        dotPaths.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(cell + 0.2)}" height="${f(cell + 0.2)}"/>`);
      }
    }
  }
  parts.push(`<g fill="${fgFill}">${dotPaths.join("")}</g>`);

  // Finder eyes
  const eyeOuter = opts.eyeOuterStyle || "square";
  const eyeInner = opts.eyeInnerStyle || "square";
  for (const [fr, fc] of getFinderOrigins(count)) {
    const ex = offsetX + fc * cell;
    const ey = offsetY + fr * cell;
    const outerW = 7 * cell;
    const strokeW = cell;

    if (eyeOuter === "circle") {
      parts.push(
        `<circle cx="${f(ex + outerW / 2)}" cy="${f(ey + outerW / 2)}" r="${f(outerW / 2 - strokeW / 2)}" fill="none" stroke="${eyeFill}" stroke-width="${f(strokeW)}"/>`
      );
    } else if (eyeOuter === "rounded") {
      parts.push(
        `<rect x="${f(ex + strokeW / 2)}" y="${f(ey + strokeW / 2)}" width="${f(outerW - strokeW)}" height="${f(outerW - strokeW)}" rx="${f(cell * 1.4)}" fill="none" stroke="${eyeFill}" stroke-width="${f(strokeW)}"/>`
      );
    } else {
      parts.push(
        `<rect x="${f(ex + strokeW / 2)}" y="${f(ey + strokeW / 2)}" width="${f(outerW - strokeW)}" height="${f(outerW - strokeW)}" fill="none" stroke="${eyeFill}" stroke-width="${f(strokeW)}"/>`
      );
    }

    const ix = ex + 2 * cell;
    const iy = ey + 2 * cell;
    const innerW = 3 * cell;
    if (eyeInner === "dot") {
      parts.push(`<circle cx="${f(ix + innerW / 2)}" cy="${f(iy + innerW / 2)}" r="${f(innerW / 2)}" fill="${eyeFill}"/>`);
    } else if (eyeInner === "rounded") {
      parts.push(`<rect x="${f(ix)}" y="${f(iy)}" width="${f(innerW)}" height="${f(innerW)}" rx="${f(cell * 0.75)}" fill="${eyeFill}"/>`);
    } else {
      parts.push(`<rect x="${f(ix)}" y="${f(iy)}" width="${f(innerW)}" height="${f(innerW)}" fill="${eyeFill}"/>`);
    }
  }

  if (hasLogo) {
    const logoPx = count * cell * logoRatio;
    const cx = framePad + qrSize / 2;
    const cy = framePad + headerHeight + qrSize / 2;
    const lx = cx - logoPx / 2;
    const ly = cy - logoPx / 2;
    const pad = Math.max(4, Math.round(logoPx * 0.08));
    const logoShape = opts.logoShape || "circle";

    if (!opts.transparentBg) {
      const bg = bgColor;
      if (logoShape === "circle") {
        parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(logoPx / 2 + pad)}" fill="${bg}"/>`);
      } else if (logoShape === "rounded") {
        parts.push(`<rect x="${f(lx - pad)}" y="${f(ly - pad)}" width="${f(logoPx + pad * 2)}" height="${f(logoPx + pad * 2)}" rx="${f(logoPx * 0.22)}" fill="${bg}"/>`);
      } else {
        parts.push(`<rect x="${f(lx - pad)}" y="${f(ly - pad)}" width="${f(logoPx + pad * 2)}" height="${f(logoPx + pad * 2)}" fill="${bg}"/>`);
      }
    }
    parts.push(
      `<image href="${opts.logoDataUrl}" x="${f(lx)}" y="${f(ly)}" width="${f(logoPx)}" height="${f(logoPx)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#logoClip)"/>`
    );
  }

  if (hasTop) {
    const isWhiteTop = frameStyle === "khqr-card" || frameStyle === "khmer-ribbon";
    const topY = frameStyle === "khqr-card" ? 6 : frameStyle === "khmer-ribbon" ? Math.max(10, Math.round(qrSize * 0.03)) + 4 : framePad;
    parts.push(svgLabelMarkup(topText, topY, headerHeight, qrSize, framePad, totalWidth, isWhiteTop ? "label" : frameStyle, isWhiteTop ? "#ffffff" : frameColor));
  }
  if (hasBottom) {
    const isWhiteBot = frameStyle === "khmer-ribbon";
    const botY = isWhiteBot ? totalHeight - Math.max(10, Math.round(qrSize * 0.03)) - footerHeight - 4 : framePad + headerHeight + qrSize;
    parts.push(svgLabelMarkup(captionText, botY, footerHeight, qrSize, framePad, totalWidth, isWhiteBot ? "label" : frameStyle, isWhiteBot ? "#ffffff" : frameColor));
  }

  parts.push("</svg>");
  return parts.join("");
}
