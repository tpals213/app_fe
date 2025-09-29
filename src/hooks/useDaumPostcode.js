import { useEffect, useState } from "react";

export default function useDaumPostcode() {
  const [ready, setReady] = useState(!!(window.daum && window.daum.Postcode));
  useEffect(() => {
    if (window.daum?.Postcode) return setReady(true);
    const s = document.createElement("script");
    s.src = "//t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
    s.onload = () => setReady(true);
    s.onerror = () => setReady(false);
    document.body.appendChild(s);
  }, []);
  return ready;
}
