// utils/captureTemplateComposite.js

const isIOSDevice = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

function getSafeScale(w, h, maxSide = 4096, maxPixels = 16_000_000) {
  const sideLimit = Math.min(maxSide / w, maxSide / h, 1);
  const pixelLimit = Math.min(Math.sqrt(maxPixels / (w * h)), 1);
  return Math.min(sideLimit, pixelLimit);
}

function dataUrlBytes(dataUrl) {
  const base64 = dataUrl.split(",")[1] || "";
  return Math.floor(base64.length * 0.75);
}

function downscaleCanvas(canvas, targetW, targetH) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.floor(targetW));
  c.height = Math.max(1, Math.floor(targetH));
  const ctx = c.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(canvas, 0, 0, c.width, c.height);
  return c;
}

function toSafeJpeg(canvas, { maxBytes = 7_000_000, minQuality = 0.6, startQuality = 0.85 } = {}) {
  let quality = startQuality;
  let current = canvas;
  for (let i = 0; i < 6; i++) {
    const dataUrl = current.toDataURL("image/jpeg", quality);
    if (dataUrlBytes(dataUrl) <= maxBytes || quality <= minQuality) return dataUrl;
    quality = Math.max(minQuality, quality - 0.1);
    if (quality <= minQuality) {
      current = downscaleCanvas(current, current.width * 0.85, current.height * 0.85);
    }
  }
  return current.toDataURL("image/jpeg", minQuality);
}

function beforeCapture(root) {
  root.classList.add("capture-slim");

  root.querySelectorAll(".blinking-cursor").forEach((el) => {
    el.classList.add("no-blinking");
  });

  root.querySelectorAll(".editable-text").forEach((el) => {
    el.setAttribute("data-prev-border", el.style.border || "");
    el.style.border = "none";
  });

  root.querySelectorAll("[data-html2canvas-ignore]").forEach((el) => {
    el.setAttribute("data-prev-ignore", el.getAttribute("data-html2canvas-ignore"));
    el.setAttribute("data-html2canvas-ignore", "false");
  });
}

function afterCapture(root) {
  root.classList.remove("capture-slim");

  root.querySelectorAll(".blinking-cursor").forEach((el) => {
    el.classList.remove("no-blinking");
  });

  root.querySelectorAll(".editable-text").forEach((el) => {
    el.style.border = el.getAttribute("data-prev-border") || "";
    el.removeAttribute("data-prev-border");
  });

  root.querySelectorAll("[data-prev-ignore]").forEach((el) => {
    const v = el.getAttribute("data-prev-ignore");
    if (v == null) el.removeAttribute("data-html2canvas-ignore");
    else el.setAttribute("data-html2canvas-ignore", v);
    el.removeAttribute("data-prev-ignore");
  });
}

function q(selOrEl) {
  return typeof selOrEl === "string" ? document.querySelector(selOrEl) : selOrEl;
}

function getLayers(root) {
  return Array.from(root.querySelectorAll("[data-capture-layer]"))
    .map((el) => ({ el, z: Number(el.getAttribute("data-z") || "0") }))
    .sort((a, b) => a.z - b.z);
}

/**
 * @param {string|HTMLElement} rootSelectorOrEl - data-capture-root가 설정된 루트
 * @param {(el:HTMLElement, opts:any)=>Promise<HTMLCanvasElement>} toCanvas - html-to-image 나 dom-to-image의 toCanvas
 * @returns {Promise<string>} dataURL (JPEG / iOS는 7MB 이하로 자동 조절)
 */
export async function captureTemplateComposite(rootSelectorOrEl, toCanvas) {
  const root = q(rootSelectorOrEl);
  if (!root) throw new Error("Capture root not found");

  const rr = root.getBoundingClientRect();
  const ios = isIOSDevice();
  const scale = ios ? getSafeScale(rr.width, rr.height) : 2;

  beforeCapture(root);
  try {
    const out = document.createElement("canvas");
    out.width = Math.floor(rr.width * scale);
    out.height = Math.floor(rr.height * scale);
    const ctx = out.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, out.width, out.height);

    const layers = getLayers(root);
    for (const { el } of layers) {
      const rect = el.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * scale));
      const h = Math.max(1, Math.floor(rect.height * scale));

      const canvas = await toCanvas(el, {
        width: w,
        height: h,
        style: { transform: `scale(${scale})`, transformOrigin: "top left" },
        cacheBust: true,
      });

      const x = Math.floor((rect.left - rr.left) * scale);
      const y = Math.floor((rect.top - rr.top) * scale);
      ctx.drawImage(canvas, x, y);
    }

    return ios ? toSafeJpeg(out, { maxBytes: 7_000_000 }) : out.toDataURL("image/jpeg", 0.9);
  } finally {
    afterCapture(root);
  }
}

export const isIOS = isIOSDevice;
