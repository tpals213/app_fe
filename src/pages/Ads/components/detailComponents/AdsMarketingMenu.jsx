// src/.../AdsScrollMenu.jsx
import React, { useMemo } from "react";
import AI from "../../../../assets/icons/HomeTab/auto_marketing.svg";
import Camera from "../../../../assets/icons/HomeTab/camera_marketing.svg";
import Event from "../../../../assets/icons/HomeTab/event_marketing.svg";
import { useNavigate } from "react-router-dom";
import { addAppMessageListener, postToApp } from "../../../../bridges/appBridge";

const cards = [
  { id: 1, title: "즉시 생성", desc: "AI 마케팅 이미지 생성", icon: AI },
  { id: 2, title: "내 사진 사용", desc: "원하는 이미지로 한 번에", icon: Camera },
  { id: 3, title: "이벤트 마케팅", desc: "특별한 날에 이벤트", icon: Event },
];

export default function AdsMarketingMenu({ data }) {
  const navigate = useNavigate();

  // ▷ 환경 감지
  const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
  const isAndroid = useMemo(() => /Android/i.test(ua), [ua]);
  const isRN = typeof window !== "undefined" && !!window.ReactNativeWebView;
  const isAndroidRN = isAndroid && isRN;

  // ▷ RN 픽커 → Promise
  const pickImageViaRN = () =>
    new Promise((resolve, reject) => {
      let off;
      const timeout = setTimeout(() => {
        try { off?.(); } catch {}
        reject(new Error("이미지 선택 응답 타임아웃"));
      }, 15000);

      off = addAppMessageListener((msg) => {
        const t = msg?.type;
        const p = msg?.payload || {};
        if (t === "PICK_IMAGE_RESULT") {
          clearTimeout(timeout);
          try { off?.(); } catch {}
          if (p?.dataUrl) return resolve({ dataUrl: p.dataUrl });
          if (p?.uri) return resolve({ uri: p.uri });
          return reject(new Error("이미지 결과가 비어 있음"));
        }
        if (t === "PICK_IMAGE_CANCEL" || t === "PICK_IMAGE_ERROR") {
          clearTimeout(timeout);
          try { off?.(); } catch {}
          reject(new Error(p?.message || (t === "PICK_IMAGE_CANCEL" ? "사용자 취소" : "이미지 선택 오류")));
        }
      });

      try {
        postToApp({ type: "OPEN_IMAGE_PICKER", payload: { at: Date.now(), reason: "from_menu" } });
      } catch (e) {
        clearTimeout(timeout);
        try { off?.(); } catch {}
        reject(e);
      }
    });

  // ▷ 웹 파일 선택 → Promise (사용자 클릭 제스처 내에서 input.click())
  const pickImageViaWeb = () =>
    new Promise((resolve, reject) => {
      try {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.style.position = "fixed";
        input.style.left = "-9999px";
        document.body.appendChild(input);

        const cleanup = () => {
          input.onchange = null;
          input.onclick = null;
          if (input.parentNode) input.parentNode.removeChild(input);
        };

        input.onchange = () => {
          const file = input.files?.[0];
          if (!file) { cleanup(); return reject(new Error("사용자 취소")); }
          const reader = new FileReader();
          reader.onload = () => {
            const dataUrl = reader.result;
            cleanup();
            resolve({ dataUrl, fileName: file.name, mime: file.type });
          };
          reader.onerror = () => { cleanup(); reject(new Error("파일 읽기 실패")); };
          reader.readAsDataURL(file);
        };

        // 클릭은 반드시 동기적으로 호출되어야 함(사용자 제스처 컨텍스트)
        input.click();
      } catch (e) {
        reject(e);
      }
    });

  const go = async (id) => {
    if (id === 1) {
      return navigate(`/auto/marketing/prompt/loading`, { state: { data } });
    }

    if (id === 2) {
      // RN: 네이티브 픽커 먼저
      if (isAndroidRN) {
        try {
          const res = await pickImageViaRN();
          return navigate(`/manual/marketing/gallery`, {
            state: { ...data, __initialImageFromMenu: res },
          });
        } catch {
          // 취소/오류 → 빈 상태로 진입
          return navigate(`/manual/marketing/gallery`, { state: data });
        }
      }

      // Web: 파일 선택 후 결과를 들고 이동
      try {
        const res = await pickImageViaWeb(); // { dataUrl, fileName?, mime? }
        return navigate(`/manual/marketing/gallery`, {
          state: { ...data, __initialImageFromMenu: res },
        });
      } catch {
        // 취소 시 그냥 진입(갤러리에서 다시 선택 가능하도록)
        return navigate(`/manual/marketing/gallery`, { state: data });
      }
    }

    if (id === 3) {
      return navigate(`/event/marketing`, { state: data });
    }
  };

  return (
    <div className="w-full pt-8" style={{ WebkitTextSizeAdjust: "100%", textSizeAdjust: "100%" }}>
      <h3 className="px-4 pb-3 font-extrabold text-[#0F172A]" style={{ fontSize: 18, lineHeight: "22px" }}>
        나만의 홍보물 만들기
      </h3>

      <div className="px-4 grid gap-3 grid-cols-2 grid-rows-2">
        <button
          onClick={() => go(cards[0].id)}
          className="row-span-2 w-full rounded-2xl bg-[#F5F6F9] text-left transition-shadow p-5 flex flex-col justify-between min-h-[240px]"
        >
          <div>
            <div className="font-extrabold text-lg">{cards[0].title}</div>
            <div className="pt-1 text-[#475569] text-xs">{cards[0].desc}</div>
          </div>
          <img src={cards[0].icon} alt="" className="object-contain self-start" />
        </button>

        <button
          onClick={() => go(cards[1].id)}
          className="w-full rounded-2xl bg-[#F5F6F9] text-left transition-shadow p-2 flex flex-col items-start gap-2"
        >
          <img src={cards[1].icon} alt="" className="object-contain" />
          <div className="min-w-0">
            <div className="font-bold text-lg">{cards[1].title}</div>
            <div className="text-[#64748B] text-xs">{cards[1].desc}</div>
          </div>
        </button>

        <button
          onClick={() => go(cards[2].id)}
          className="w-full rounded-2xl bg-[#F5F6F9] text-left transition-shadow p-2 flex flex-col items-start gap-2"
        >
          <img src={cards[2].icon} alt="" className="object-contain" />
          <div className="min-w-0">
            <div className="font-bold text-lg">{cards[2].title}</div>
            <div className="text-[#64748B] text-xs">{cards[2].desc}</div>
          </div>
        </button>
      </div>
    </div>
  );
}
