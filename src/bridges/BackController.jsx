// src/bridges/BackController.jsx
import React, { useEffect, useRef } from "react";
import { useLocation, useNavigationType, useNavigate } from "react-router-dom";
import { addAppMessageListener, notifyNavState, postToApp } from "../bridges/appBridge";

export default function BackController({ rootPath = "/ads/main" }) {
    const location = useLocation();
    const navType = useNavigationType(); // 'POP' | 'PUSH' | 'REPLACE'
    const navigate = useNavigate();

    // MemoryRouter는 window.history를 안 쓰므로, 우리만의 "스택 깊이"를 관리
    const depthRef = useRef(0);
    const lastSentRef = useRef(""); // NAV_STATE 중복 송신 방지용

    // BackController 내부
    const normalize = (p) => (p || "/").replace(/\/+$/, "");
    const isRoot = (pathname) => normalize(pathname) === normalize(rootPath); // rootPath="/ads/main"




    // 라우트 변화마다: 깊이 갱신 + NAV_STATE 송신
    useEffect(() => {
        const atRoot = isRoot(location.pathname);
        if (atRoot) {
            depthRef.current = 0;         // 메인은 기준점(앵커)
        } else {
            if (navType === "PUSH") depthRef.current += 1;
            else if (navType === "POP") depthRef.current = Math.max(0, depthRef.current - 1);
            // REPLACE는 변화 없음
        }

        const payload = {
            isRoot: isRoot(location.pathname),
            canGoBackInWeb: depthRef.current > 0,
            hasBlockingUI: false,
            needsConfirm: false,
            hint: isRoot(location.pathname) ? "HOME" : "PAGE",
            context: { path: location.pathname },
        };

        const key = JSON.stringify(payload);
        if (lastSentRef.current !== key) {
            notifyNavState(payload);
            lastSentRef.current = key;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.key, location.pathname, navType]);

    // BACK_REQUEST 수신 → 일반 뒤로가기 처리
    useEffect(() => {

        return addAppMessageListener((msg) => {
            if (msg?.type !== "BACK_REQUEST") return;

            // 스택이 0인 상태
            if (isRoot(location.pathname)) {
                const ok = window.confirm("앱을 종료하시겠습니까?");
                if (ok) {
                    postToApp({ type: "EXIT_APP" });
                }
                return;
            }

            // 모달/폼 같은 특별 케이스는 나중에 붙이고,
            // 지금은 "일반 뒤로": 스택>0 이면 이전 화면, 아니면 루트 처리
            if (depthRef.current > 0) {
                navigate(-1);
                return;
            }

            // 딥링크 등으로 스택이 0인데 루트가 아니면 루트로 이동
            navigate(rootPath, { replace: true });
            depthRef.current = 0;
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.pathname, navigate]);

    return null;
}
