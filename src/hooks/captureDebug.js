// src/utils/captureDebug.js
// 목적: iOS에서 템플릿+이미지 캡처 누락 원인을 '웹뷰 내부'에서 바로 확인하기
// RN과 통신하지 않음. (알럿 or 주입된 콜백으로만 표시)

let externalDebugHandler = null; // 옵션: 토스트/커스텀 UI 연결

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

export function emitDebug(message, where = "capture") {
  const text = `[${where}] ${String(message)}`;
  if (externalDebugHandler) {
    try { externalDebugHandler(text, where); return; } catch {}
  }
  try {
    const short = text.length > 1200 ? text.slice(0, 1200) + "..." : text;
    alert(short);
  } catch {}
}

/* -------------------- 검사/세이프모드 -------------------- */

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

/* -------------------- 캡처 실행기 -------------------- */

/**
 * html2canvas 단독 캡처 (원할 때 강제로 사용)
 * @param {HTMLElement} el
 * @param {object} opts  { scale=2, useCORS=true, backgroundColor=null }
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function captureWithHtml2Canvas(el, opts = {}) {
  const html2canvas = (await import("html2canvas")).default;
  const { scale = 2, useCORS = true, backgroundColor = null } = opts;
  // 렌더 안정화 (iOS에서 중요)
  await waitTwoFrames();
  return html2canvas(el, { useCORS, backgroundColor, scale });
}

/**
 * 캡처 가드: html-to-image 시도 → 실패/누락 시 html2canvas 폴백
 * @param {object} params
 * @param {string} params.templateId        캡처 대상 DOM id
 * @param {string} params.fallbackSrc       안전 이미지 소스(dataURL 등)
 * @param {function} params.captureFn       (el) => Promise<HTMLCanvasElement>  // 보통 toCanvas 호출
 * @param {boolean} params.useFallbackHtml2Canvas  실패 시 html2canvas 폴백 사용 (기본 true)
 * @param {boolean} params.preferHtml2CanvasOnIOS  iOS에서 처음부터 html2canvas 사용 (기본 false)
 * @param {string} params.debugLabel        디버그 라벨
 */
export async function withCaptureGuards({
  templateId,
  fallbackSrc,
  captureFn,
  useFallbackHtml2Canvas = true,
  preferHtml2CanvasOnIOS = false,
  debugLabel = "withCaptureGuards",
}) {
  const { ok, el, errors } = validateTemplateTarget(templateId);
  if (!el) throw new Error(errors.join("\n"));

  const needSafe = isIOSWebKit();
  const restore = needSafe ? enableCaptureSafeMode(el, fallbackSrc) : () => {};

  try {
    // iOS는 디코드 타이밍 보정
    if (needSafe) await waitTwoFrames();

    // 1) iOS에서 곧장 html2canvas를 쓰고 싶다면
    if (preferHtml2CanvasOnIOS && isIOSWebKit()) {
      emitDebug("iOS에서 html2canvas 우선 경로 사용", debugLabel);
      return await captureWithHtml2Canvas(el);
    }

    // 2) 기본 경로(html-to-image 등) 시도
    const canvas = await captureFn(el);
    return canvas;

  } catch (e) {
    emitDebug(`html-to-image 실패:\n${e?.message || e}`, debugLabel);

    // 3) 실패하면 iOS에서 html2canvas 폴백
    if (useFallbackHtml2Canvas && isIOSWebKit()) {
      try {
        const canvas = await captureWithHtml2Canvas(el);
        emitDebug("html2canvas 폴백 성공", debugLabel);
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
