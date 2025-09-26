// src/hooks/useSafeDomCapture.js
import html2canvas from "html2canvas";

const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent);

async function fetchToObjectURL(url) {
  const res = await fetch(url, { mode: "cors", cache: "reload" });
  if (!res.ok) throw new Error(`fetch ${url}: ${res.status}`);
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

function collectBgUrls(root) {
  const urls = [];
  root.querySelectorAll("*").forEach((n) => {
    const bg = getComputedStyle(n).backgroundImage;
    const m = bg && bg.match(/url\((?:'|")?([^"')]+)(?:'|")?\)/);
    if (m && m[1] && !m[1].startsWith("data:")) urls.push({ node: n, url: m[1] });
  });
  return urls;
}

async function cloneWithLocalizedAssets(root) {
  // 오프스크린 샌드박스
  let box = document.getElementById("capture-sandbox");
  if (!box) {
    box = document.createElement("div");
    box.id = "capture-sandbox";
    Object.assign(box.style, {
      position: "fixed", left: "-99999px", top: 0, width: 0, height: 0, overflow: "hidden",
    });
    document.body.appendChild(box);
  }
  const clone = root.cloneNode(true);
  box.appendChild(clone);

  const revoke = [];

  // <img> 치환 + crossorigin
  const imgs = clone.querySelectorAll("img");
  await Promise.all([...imgs].map(async (img) => {
    const src = img.getAttribute("src") || "";
    if (!src || src.startsWith("data:")) return;
    img.setAttribute("crossorigin", "anonymous");
    const obj = await fetchToObjectURL(src);
    revoke.push(obj);
    img.src = obj;
  }));

  // background-image 치환
  const bgs = collectBgUrls(clone);
  await Promise.all(bgs.map(async ({ node, url }) => {
    const obj = await fetchToObjectURL(url);
    revoke.push(obj);
    node.style.backgroundImage = `url("${obj}")`;
  }));

  // 폰트/이미지 로드 대기
  try { await document.fonts?.ready; } catch {}
  await Promise.all([...clone.querySelectorAll("img")].map(i => i.decode?.().catch(()=>{})));

  const cleanup = () => {
    revoke.forEach(u => URL.revokeObjectURL(u));
    if (clone.parentNode) clone.parentNode.removeChild(clone);
  };

  return { el: clone, cleanup };
}

/** 공개 API: 주어진 element를 캔버스로 캡처하여 dataURL(jpeg) 반환 */
export default function useSafeDomCapture() {
  async function captureAsJpeg(el, { width, height, scale = 1.5, quality = 0.9 } = {}) {
    if (!el) throw new Error("capture target missing");

    // iOS는 로컬화된 클론 + html2canvas(foreignObject off)
    if (isIOS) {
      const { el: target, cleanup } = await cloneWithLocalizedAssets(el);
      try {
        const canvas = await html2canvas(target, {
          useCORS: true,
          allowTaint: false,
          backgroundColor: "#ffffff",      // 투명 → 검은 JPG 방지
          foreignObjectRendering: false,   // iOS 안정화 핵심
          scale: Math.min(window.devicePixelRatio || 1, scale),
          width, height,
        });

        // 흰 배경 보장하여 JPEG로
        const out = document.createElement("canvas");
        out.width = canvas.width; out.height = canvas.height;
        const ctx = out.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0,0,out.width,out.height);
        ctx.drawImage(canvas, 0, 0);
        return out.toDataURL("image/jpeg", quality);
      } finally {
        cleanup();
      }
    }

    // Android/브라우저: 원본 DOM 그대로, 폰트/이미지 보장만
    try { await document.fonts?.ready; } catch {}
    await Promise.all([...el.querySelectorAll("img")].map(i => {
      i.setAttribute("crossorigin","anonymous");
      return i.decode?.().catch(()=>{});
    }));
    const canvas = await html2canvas(el, {
      useCORS: true, allowTaint: false, backgroundColor: "#ffffff",
      scale: Math.min(window.devicePixelRatio || 1, 2),
      width, height,
    });
    return canvas.toDataURL("image/jpeg", quality);
  }

  return { captureAsJpeg };
}
