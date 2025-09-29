import React, { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import useDaumPostcode from "../../../../hooks/useDaumPostcode"

export default function PostcodePage() {
  const ready = useDaumPostcode();
  const boxRef = useRef(null);
  const [params] = useSearchParams();

  useEffect(() => {
    if (!ready || !boxRef.current || !window.daum?.Postcode) return;

    const pc = new window.daum.Postcode({
      oncomplete: (data) => {
        const road = data.roadAddress || data.jibunAddress || "";
        const zip  = data.zonecode || "";
        // return 파라미터 읽고, 해시에 주소 실어 복귀
        let targetBase = params.get("return") || document.referrer || "/";
        try {
          const r = new URL(targetBase, window.location.href);
          targetBase = r.origin + r.pathname + r.search; // 해시는 여기서 제외
        } catch {}
        const target = `${targetBase}#road=${encodeURIComponent(road)}&zip=${encodeURIComponent(zip)}`;
        // iOS에서 기록 남지 않게 replace 권장
        setTimeout(() => window.location.replace(target), 0);
      },
      width: "100%",
      height: "100%",
    });

    pc.embed(boxRef.current);
  }, [ready, params]);

  return (
    <div style={{position:"fixed", inset:0}}>
      <div ref={boxRef} style={{width:"100%", height:"100%"}} />
    </div>
  );
}
