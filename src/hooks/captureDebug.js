// src/utils/captureDebug.js
// 목적: iOS에서 템플릿+이미지 캡처 누락 원인을 '웹뷰 내부'에서 바로 확인
// RN 통신하지 않음(알럿/주입 콜백으로만 표시). 실패 시 html2canvas 폴백 지원.

let externalDebugHandler = null; // 선택: 토스트/커스텀 UI 연결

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
    try { externalDebugHandler(text, where); return; } catch { }
  }
  try {
    const short = text.length > 1200 ? text.slice(0, 1200) + "..." : text;
    alert(short);
  } catch { }
}

/* -------------------- 기본 점검/세이프모드 -------------------- */

export function validateTemplateTarget(templateId) {
  const errors = [];

  // 안전 이스케이프
  const esc = (s) => (window.CSS?.escape ? CSS.escape(s) : String(s).replace(/(["\\.#:[\]()])/g, "\\$1"));

  // 동일 id 복제본까지 모두 수집
  const all = Array.from(document.querySelectorAll(`#${esc(templateId)}`));
  if (all.length === 0) {
    errors.push(`❌ templateElement null. id="${templateId}" 가 DOM에 없음`);
    return { ok: false, el: null, errors };
  }

  // 1) data-capture-root="1" 우선
  let cand = all.filter((el) => el.getAttribute("data-capture-root") === "1");
  if (cand.length === 0) cand = all.slice();

  // 2) "보이는" 것 우선
  let vis = cand.filter((el) => el.offsetParent !== null);
  if (vis.length === 0) vis = cand.slice();

  // 3) 활성 슬라이드에 속한 것 우선
  const activeSel = ".swiper-slide-duplicate-active, .swiper-slide-active";
  let act = vis.filter((el) => el.closest(activeSel));
  if (act.length === 0) act = vis.slice();

  // 4) 화면 중앙과의 거리로 1개 확정
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  const scored = act
    .map((el) => {
      const r = el.getBoundingClientRect();
      const mx = r.left + r.width / 2;
      const my = r.top + r.height / 2;
      const d2 = (mx - cx) ** 2 + (my - cy) ** 2;
      return { el, d2 };
    })
    .sort((a, b) => a.d2 - b.d2);

  const el = scored[0].el;

  // ===== 추가 진단: photo-layer / data:image 여부 =====
  const layers = el.querySelectorAll(".photo-layer");
  if (!layers.length) {
    errors.push("❌ .photo-layer 요소 없음(사진 래퍼에 클래스 누락)");
  }
  const imgs = [...layers].map((l) => l.querySelector("img")).filter(Boolean);
  const hasDataUrl = imgs.some((img) => (img?.currentSrc || img?.src || "").startsWith("data:image/"));
  if (!hasDataUrl) {
    errors.push("❌ photo-layer 내부 <img>가 data:image/... 아님(렌더/타이밍/CORS 문제)");
  }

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

/* -------------------- 진단 프로브 -------------------- */

// A) 직렬화 검사: html-to-image가 만들 SVG 문자열에 data:image가 포함되는지
export async function probeSerialization(el, expectedDataPrefix = "data:image", label = "probeSerialization") {
  try {
    const { toSvg } = await import("html-to-image");
    const svg = await toSvg(el, { cacheBust: true, useCORS: true });
    const hasImage = svg.includes(expectedDataPrefix);
    emitDebug(`SVG length=${svg.length}\ncontains '${expectedDataPrefix}'? ${hasImage}`, label);
    return hasImage;
  } catch (e) {
    emitDebug(`toSvg 실패: ${e?.message || e}`, label);
    return false;
  }
}

// B) 픽셀 검사: 캔버스에서 photo-layer 중심부 픽셀이 비어있는지/단색인지 확인
export function probePixels(canvas, el, selector = ".photo-layer", label = "probePixels") {
  const layer = el.querySelector(selector);
  if (!layer) {
    emitDebug(`no ${selector} found`, label);
    return { ok: false };
  }

  const elRect = el.getBoundingClientRect();
  const lr = layer.getBoundingClientRect();

  const scaleX = canvas.width / elRect.width;
  const scaleY = canvas.height / elRect.height;

  const cx = ((lr.left - elRect.left) + lr.width / 2) * scaleX;
  const cy = ((lr.top - elRect.top) + lr.height / 2) * scaleY;
  const w = Math.max(4, Math.floor(lr.width * 0.1 * scaleX));
  const h = Math.max(4, Math.floor(lr.height * 0.1 * scaleY));
  const x = Math.max(0, Math.floor(cx - w / 2));
  const y = Math.max(0, Math.floor(cy - h / 2));

  const ctx = canvas.getContext("2d");
  let imgData;
  try {
    imgData = ctx.getImageData(x, y, w, h);
  } catch (e) {
    emitDebug(`getImageData 실패(tainted?): ${e?.message || e}`, label);
    return { ok: false, tainted: true };
  }

  const data = imgData.data;
  let sumA = 0, sumVar = 0, sumLuma = 0;
  const N = w * h;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
    sumA += a;
    sumLuma += (0.2126 * r + 0.7152 * g + 0.0722 * b);
  }
  const meanA = sumA / N;

  // 분산(단색 판정)
  const meanL = sumLuma / N;
  for (let i = 0; i < data.length; i += 4) {
    const l = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    const d = l - meanL;
    sumVar += d * d;
  }
  const varL = sumVar / N;

  const likelyMissing = (meanA < 5) || (varL < 5);
  emitDebug(`meanAlpha=${meanA.toFixed(1)} (0~255)\nlumaVar=${varL.toFixed(1)}\nlikelyMissing=${likelyMissing}`, label);

  return { ok: !likelyMissing, meanA, varL };
}

/* -------------------- 캡처 실행기 -------------------- */

/**
 * html2canvas 단독 캡처 (원할 때 강제 사용)
 */
export async function captureWithHtml2Canvas(el, opts = {}) {
  const html2canvas = (await import("html2canvas")).default;
  const { scale = 2, useCORS = true, backgroundColor = null } = opts;
  await waitTwoFrames(); // iOS 타이밍 보정
  return html2canvas(el, { useCORS, backgroundColor, scale });
}

/* -------------------- html2canvas 보완 -------------------- */
// 폰트/이미지 준비 + 고립된 클론으로 html2canvas 캡처
export async function captureIsolatedWithHtml2Canvas(
  el,
  { width, height, scale = 2 } = {}
) {
  // 1) 폰트 로딩 대기
  try { if (document.fonts?.ready) await document.fonts.ready; } catch { }

  // 2) 고립 컨테이너 생성
  const holder = document.createElement("div");
  holder.style.position = "fixed";
  holder.style.inset = "0";
  holder.style.zIndex = "999999";
  holder.style.pointerEvents = "none";
  holder.style.background = "transparent";
  holder.style.overflow = "visible";
  holder.style.visibility = "hidden"; // 렌더는 하되 사용자에게 보이지 않음
  document.body.appendChild(holder);

  // 3) 템플릿 클론
  const clone = el.cloneNode(true);
  if (width) clone.style.width = `${width}px`;
  if (height) clone.style.height = `${height}px`;
  clone.style.transform = "none";
  clone.style.willChange = "auto";
  holder.appendChild(clone);

  await Promise.all(
    [...clone.querySelectorAll('img')].map(img => {
      img.setAttribute('crossorigin', 'anonymous');
      if (img.complete && img.naturalWidth) return;
      return img.decode?.().catch(() => { });
    })
  );

  // 4) 한두 프레임 대기(웹폰트/이미지 디코드 안정화)
  await new Promise((r) =>
    requestAnimationFrame(() => requestAnimationFrame(r))
  );

  // 5) html2canvas
  const html2canvas = (await import("html2canvas")).default;
  const rect = clone.getBoundingClientRect();
  const canvas = await html2canvas(clone, {
    useCORS: true,
    allowTaint: false,
    foreignObjectRendering: false,       // ★ iOS 핵심
    backgroundColor: '#ffffff',          // 투명→검은 JPG 방지
    scale: Math.min(scale, 1.5),         // WKWebView 안정화
    width: width || rect.width,
    height: height || rect.height,
    removeContainer: true,
  });

  // 6) 정리
  holder.remove();
  return canvas;
}

/**
 * 가드 + 진단 + 폴백:
 *  1) (선택) 직렬화/픽셀 진단
 *  2) html-to-image 시도 (captureFn)
 *  3) 실패 or 픽셀 누락 의심 → html2canvas(격리 클론) 폴백
 */
export async function withCaptureGuards({
  templateId,
  fallbackSrc,
  captureFn,                        // (el) => Promise<HTMLCanvasElement>
  useFallbackHtml2Canvas = true,    // 실패 시에만 폴백
  preferHtml2CanvasOnIOS = true,   // iOS에서 처음부터 html2canvas 사용
  debugLabel = "withCaptureGuards",
  runSerializationProbe = true,     // 진단: toSvg 검사
  runPixelProbe = true,             // 진단: 픽셀 검사
  targetWidth,                      // ← 추가: 격리 캡처 크기(예: 1024)
  targetHeight,                     // ← 추가: 격리 캡처 크기(예: 1024)
  scale = 2,                        // ← 추가: 격리 캡처 스케일
}) {
  const { el, errors } = validateTemplateTarget(templateId);
  if (!el) {
    emitDebug(errors.join("\n"), "validateTemplateTarget");
    throw new Error(errors.join("\n"));
  }

  const needSafe = isIOSWebKit();
  const restore = needSafe ? enableCaptureSafeMode(el, fallbackSrc) : () => { };

  try {
    if (needSafe) await waitTwoFrames();

    // A) 직렬화 진단(선택)
    if (runSerializationProbe) {
      await probeSerialization(el, "data:image", `${debugLabel}:serialize`);
    }

    // B) iOS에서 곧장 html2canvas(격리)로 가고 싶으면
    if (preferHtml2CanvasOnIOS && isIOSWebKit()) {
      emitDebug("iOS에서 html2canvas(격리) 우선 경로 사용", debugLabel);
      const canvas = await captureIsolatedWithHtml2Canvas(el, {
        width: targetWidth,
        height: targetHeight,
        scale,
      });
      if (runPixelProbe)
        probePixels(canvas, el, ".photo-layer", `${debugLabel}:pixels(html2canvas)`);
      return canvas;
    }

    // C) 기본 경로(html-to-image 등) 시도
    const canvas = await captureFn(el);
    if (runPixelProbe) {
      const px = probePixels(canvas, el, ".photo-layer", `${debugLabel}:pixels(html-to-image)`);
      // 픽셀 누락 의심이면 폴백 실행
      if (!px.ok && useFallbackHtml2Canvas && isIOSWebKit()) {
        emitDebug("픽셀 누락 의심 → html2canvas(격리) 폴백", debugLabel);
        const fb = await captureIsolatedWithHtml2Canvas(el, {
          width: targetWidth,
          height: targetHeight,
          scale,
        });
        if (runPixelProbe)
          probePixels(fb, el, ".photo-layer", `${debugLabel}:pixels(fallback)`);
        return fb;
      }
    }
    return canvas;

  } catch (e) {
    emitDebug(`html-to-image 실패: ${e?.message || e}`, debugLabel);

    if (useFallbackHtml2Canvas && isIOSWebKit()) {
      try {
        const fb = await captureIsolatedWithHtml2Canvas(el, {
          width: targetWidth,
          height: targetHeight,
          scale,
        });
        if (runPixelProbe)
          probePixels(fb, el, ".photo-layer", `${debugLabel}:pixels(fallback-on-error)`);
        emitDebug("html2canvas(격리) 폴백 성공", debugLabel);
        return fb;
      } catch (fallbackErr) {
        emitDebug(`html2canvas(격리) 폴백도 실패: ${fallbackErr?.message || fallbackErr}`, debugLabel);
        throw fallbackErr;
      }
    }
    throw e;
  } finally {
    restore();
  }
}


/* -------------------- 이미지 비율 적용 -------------------- */
export function getCapturePreset(useOptionPath) {
  // iOS 메모리 고려해서 적당한 기본값
  // 필요하면 1080x1920 → 720x1280 등으로 낮춰도 OK
  if (useOptionPath === "4to7") {
    return { width: 1024, height: 1792 }; // 9:16(스토리/카톡)
  }
  if (useOptionPath === "1to1") {
    return { width: 1024, height: 1024 }; // 1:1(피드)
  }
  // 그 외 템플릿이 생기면 여기에 추가
  return { width: undefined, height: undefined }; // DOM 실제 크기 사용
}

// 스케일은 기기 DPR을 상한 2로 클램프
export function getCaptureScale() {
  const dpr = (window.devicePixelRatio || 1);
  return Math.min(2, Math.max(1, dpr));
}