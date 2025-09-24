// src/hooks/useCaptureSafe.js
export default function useCaptureSafe(options = { onlyIOS: true }) {
  const isIOSWebKit = () => {
    if (options.onlyIOS === false) return true; // 강제 사용
    const ua = navigator.userAgent || "";
    return /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && "ontouchend" in document);
  };

  // 내부: 실제 평면화/원복
  const enableCaptureSafe = (rootEl, fallbackSrc) => {
    if (!rootEl) return () => {};
    if (options.onlyIOS && !isIOSWebKit()) return () => {}; // iOS에서만 켜기

    const injected = [];
    const mutated = [];

    const layers = rootEl.querySelectorAll(".photo-layer");
    layers.forEach((layer) => {
      const cs = getComputedStyle(layer);
      const childImg = layer.querySelector("img");
      const bgMatch = /url\(["']?(.*?)["']?\)/.exec(cs.backgroundImage || "");
      const src =
        (childImg?.currentSrc || childImg?.src) ||
        bgMatch?.[1] ||
        fallbackSrc;

      if (!src) return;

      // 위치 기준 확보
      if (cs.position === "static" && !layer.style.position) {
        mutated.push({ el: layer, prop: "position", prev: layer.style.position });
        layer.style.position = "relative";
      }

      // 기존 자식 img는 숨김
      if (childImg) {
        mutated.push({ el: childImg, prop: "visibility", prev: childImg.style.visibility });
        childImg.style.visibility = "hidden";
      }

      // background-image 사용 시 잠시 제거
      if (bgMatch) {
        mutated.push({ el: layer, prop: "backgroundImage", prev: layer.style.backgroundImage });
        layer.style.backgroundImage = "none";
      }

      // 안전한 대체 <img> 삽입
      const img = document.createElement("img");
      img.src = src;
      img.crossOrigin = "anonymous";
      img.style.position = "absolute";
      img.style.left = "0";
      img.style.top = "0";
      img.style.width = "100%";
      img.style.height = "100%";
      img.style.objectFit = "cover";
      img.style.pointerEvents = "none";
      layer.appendChild(img);
      injected.push(img);
    });

    // 원복 함수
    return () => {
      injected.forEach((img) => img.parentNode && img.parentNode.removeChild(img));
      mutated.forEach(({ el, prop, prev }) => (el.style[prop] = prev));
    };
  };

  // 편의: 캡처 함수를 감싸 실행
  const withCaptureSafe = async (rootEl, fallbackSrc, captureFn) => {
    const restore = enableCaptureSafe(rootEl, fallbackSrc);
    try {
      return await captureFn();
    } finally {
      restore();
    }
  };

  return { enableCaptureSafe, withCaptureSafe, isIOSWebKit };
}
