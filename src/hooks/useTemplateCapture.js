// src/hooks/useTemplateCapture.js
import { useCallback } from "react";
import { toCanvas } from "html-to-image";

export function loadReadyImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (img.decode) {
        img.decode().then(() => resolve(img)).catch(() => resolve(img));
      } else {
        resolve(img);
      }
    };
    img.onerror = reject;
    img.src = src;
  });
}

export function nextFrame() {
  return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}

export default function useTemplateCapture({ checked = false, couponImg } = {}) {
  return useCallback(async (index, titlePath, useOptionPath) => {
    const el = document.getElementById(`template_${titlePath}_${useOptionPath}_${index}`);
    if (!el) return null;

    const cursorEls = el.querySelectorAll(".blinking-cursor");
    const editableEls = el.querySelectorAll(".editable-text");
    let couponEl = null;

    // 표시 제거
    cursorEls.forEach(n => { n.classList.remove("blinking-cursor"); n.classList.add("no-blinking"); });
    editableEls.forEach(n => { n.setAttribute("data-prev-border", n.style.border || ""); n.style.border = "none"; });

    try {
      if (checked && couponImg) {
        await loadReadyImage(couponImg);
        couponEl = document.createElement("img");
        couponEl.src = couponImg;
        couponEl.alt = "쿠폰";
        couponEl.className = "w-16 h-16 object-contain";
        Object.assign(couponEl.style, { position: "absolute", bottom: "28px", right: "20px", zIndex: "99" });
        if (getComputedStyle(el).position === "static") el.style.position = "relative";
        el.appendChild(couponEl);
        await nextFrame?.();
      }
      const canvas = await toCanvas(el, { cacheBust: true });
      return canvas.toDataURL("image/png", 1.0);
    } catch (e) {
      console.error("[captureImageFromTemplate] fail:", e);
      return null;
    } finally {
      if (couponEl?.parentNode) el.removeChild(couponEl);
      cursorEls.forEach(n => { n.classList.remove("no-blinking"); n.classList.add("blinking-cursor"); });
      editableEls.forEach(n => { n.style.border = n.getAttribute("data-prev-border") || ""; n.removeAttribute("data-prev-border"); });
    }
  }, [checked, couponImg]);
}
