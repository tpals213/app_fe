// src/utils/captureDebug.js
// 목적: iOS에서 템플릿+이미지 캡처 누락 원인을 '웹뷰 내부'에서 바로 확인하기
// RN과는 통신하지 않음. (알럿 or 주입된 콜백으로만 표시)

let externalDebugHandler = null; // 선택: 토스트/커스텀 UI를 연결하고 싶을 때 setCaptureDebugHandler로 주입

export function setCaptureDebugHandler(fn) {
  // fn: (message: string, where?: string) => void
  externalDebugHandler = typeof fn === "function" ? fn : null;
}

export const isIOSWebKit = () => {
  const ua = navigator.userAgent || "";
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && "ontouchend" in document);
};

export const waitTwoFrames = () =>
  new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

// ---- 메시지 노출: 우선 콜백 → 없으면 alert ----
export function emitDebug(message, where = "capture") {
  const text = `[${where}] ${String(message)}`;
  if (externalDebugHandler) {
    try { externalDebugHandler(text, where); return; } catch {}
  }
  try {
    // 너무 긴 문자열은 잘라서 표시(원하면 제거 가능)
    const short = text.length > 1200 ? text.slice(0, 1200) + "..." : text;
    alert(short);
  } catch {}
}

export function validateTemplateTarget(templateId) {
  const el = document.getElementById(templateId);
  const errors = [];
  if (!el) {
    errors.push(`❌ templateElement null. id="${templateId}" 가 DOM에 없음`);
    emitDebug(errors.join("\n"), "validateTemplateTarget");
    return { ok: false, el: null, errors };
  }
  // 1) photo-layer 존재 체크(최종 사진 래퍼)
  const layers = el.querySelectorAll(".photo-layer");
  if (!layers.length) {
    errors.push("❌ .photo-layer 요소 없음(사진 래퍼에 클래스 누락)");
  }
  // 2) 래퍼 안의 최종 이미지 src 확인
  const imgs = [...layers].map((l) => l.querySelector("img")).filter(Boolean);
  const hasDataUrl = imgs.some((img) =>
    (img?.currentSrc || img?.src || "").startsWith("data:image/")
  );
  if (!hasDataUrl) {
    errors.push("❌ photo-layer 내부 <img>가 data:image/... 아님(렌더/타이밍/CORS 문제)");
  }

  if (errors.length) emitDebug(errors.join("\n"), "validateTemplateTarget");
  return { ok: errors.length === 0, el, errors };
}

export function enableCaptureSafeMode(rootEl, fallbackSrc) {
  const injected = [];
  const mutated = [];
  const layers = rootEl.querySelectorAll(".photo-layer");
  layers.forEach((layer) => {
    const cs = getComputedStyle(layer);
    const childImg = layer.querySelector("img");
    const bgMatch = /url\(["']?(.*?)["']?\)/.exec(cs.backgroundImage || "");
    const src = (childImg?.currentSrc || childImg?.src) || bgMatch?.[1] || fallbackSrc;
    if (!src) return;

    if (cs.position === "static" && !layer.style.position) {
      mutated.push({ el: layer, prop: "position", prev: layer.style.position });
      layer.style.position = "relative";
    }
    if (childImg) {
      mutated.push({ el: childImg, prop: "visibility", prev: childImg.style.visibility });
      childImg.style.visibility = "hidden";
    }
    if (bgMatch) {
      mutated.push({ el: layer, prop: "backgroundImage", prev: layer.style.backgroundImage });
      layer.style.backgroundImage = "none";
    }

    const img = document.createElement("img");
    img.src = src;
    img.crossOrigin = "anonymous";
    img.style.position = "absolute";
    img.style.left = img.style.top = "0";
    img.style.width = img.style.height = "100%";
    img.style.objectFit = "cover";
    img.style.pointerEvents = "none";
    layer.appendChild(img);
    injected.push(img);
  });

  return () => {
    injected.forEach((i) => i.parentNode && i.parentNode.removeChild(i));
    mutated.forEach(({ el, prop, prev }) => (el.style[prop] = prev));
  };
}

/**
 * toCanvas(html-to-image) 시도 → 실패/누락 시 html2canvas 폴백(iOS에서 권장)
 * captureFn: (el: HTMLElement) => Promise<HTMLCanvasElement>
 */
export async function withCaptureGuards({
  templateId,
  fallbackSrc,
  captureFn,
  useFallbackHtml2Canvas = true,
  debugLabel = "withCaptureGuards",
}) {
  const { ok, el, errors } = validateTemplateTarget(templateId);
  if (!el) throw new Error(errors.join("\n"));

  const needSafe = isIOSWebKit();
  const restore = needSafe ? enableCaptureSafeMode(el, fallbackSrc) : () => {};
  try {
    if (needSafe) await waitTwoFrames();
    const canvas = await captureFn(el);
    return canvas;
  } catch (e) {
    emitDebug(`html-to-image 실패:\n${e?.message || e}`, debugLabel);
    // html-to-image 실패 시 iOS 폴백
    if (useFallbackHtml2Canvas && isIOSWebKit()) {
      try {
        const html2canvas = (await import("html2canvas")).default;
        const canvas = await html2canvas(el, {
          useCORS: true,
          backgroundColor: null,
          scale: 2,
        });
        emitDebug(`html2canvas 폴백 성공`, debugLabel);
        return canvas;
      } catch (fallbackErr) {
        emitDebug(`html2canvas 폴백도 실패:\n${fallbackErr?.message || fallbackErr}`, debugLabel);
        throw fallbackErr;
      }
    }
    throw e;
  } finally {
    restore();
  }
}
