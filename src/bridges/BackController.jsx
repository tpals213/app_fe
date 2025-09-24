// src/bridges/BackController.jsx
import { useEffect, useRef } from "react";
import { useLocation, useNavigationType, useNavigate } from "react-router-dom";
import { addAppMessageListener, notifyNavState, postToApp } from "../bridges/appBridge";
import { useUIState } from "./uiStateContext";

export default function BackController({ rootPath = "/ads/main" }) {
    const location = useLocation();
    const navType = useNavigationType(); // 'POP' | 'PUSH' | 'REPLACE'
    const navigate = useNavigate();

    // UI 상태 (바텀시트, 모달, 폼 차단 등)
    const { bottomSheetOpen, modalOpen, needsConfirm, hasBlockingUI, closeBottomSheet, closeModal, setNeedsConfirm, triggerPageBackHandler } = useUIState();

    // MemoryRouter는 window.history를 안 쓰므로, 우리만의 "스택 깊이"를 관리
    const depthRef = useRef(0);
    const lastSentRef = useRef(""); // NAV_STATE 중복 송신 방지용

    // BackController 내부
    const normalize = (p) => (p || "/").replace(/\/+$/, "");
    // 결과창, 로딩창 뒤로가기 막기
    const ALWAYS_BLOCK_PATHS = ["/ads/loading", "/ads/auto/loading"];
    const isAlwaysBlock = (pathname) =>
        ALWAYS_BLOCK_PATHS.some((p) => normalize(pathname).startsWith(normalize(p)));
    // 로그인도 '루트처럼' 취급
    // const isRoot = (pathname) => normalize(pathname) === normalize(rootPath); // rootPath="/ads/main"
    const extraRootPrefixes = ["/ads/login"]; // 필요시 더 추가
    const isRoot = (pathname) => {
        const p = normalize(pathname);
        if (p === normalize(rootPath)) return true; // 메인
        // "/ads/login" 본문 + 하위 경로까지 포함하려면 startsWith
        return extraRootPrefixes.some((prefix) => {
            const n = normalize(prefix);
            return p === n || p.startsWith(n + "/");
        });
    };


    const buildNavState = (atRoot) => {
        const hint =
            (bottomSheetOpen || modalOpen) ? "modal" :
            atRoot ? "home" :
            "page";

        return {
            isRoot: atRoot,
            canGoBackInWeb: depthRef.current > 0,
            hasBlockingUI,
            needsConfirm,
            hint,
        };
    };

    // 앱 시작 직후 1회 NAV_STATE 송신
    useEffect(() => {
        const atRoot = isRoot(location.pathname);
        const payload = buildNavState(atRoot);
        notifyNavState(payload);
        lastSentRef.current = JSON.stringify(payload);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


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

        const payload = buildNavState(atRoot);
        // const payload = {
        //     isRoot: isRoot(location.pathname),
        //     canGoBackInWeb: depthRef.current > 0,
        //     hasBlockingUI: false,
        //     needsConfirm: false,
        //     hint: isRoot(location.pathname) ? "HOME" : "PAGE",
        //     context: { path: location.pathname },
        // };

        const key = JSON.stringify(payload);
        if (lastSentRef.current !== key) {
            notifyNavState(payload);
            lastSentRef.current = key;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.key, location.pathname, navType, bottomSheetOpen, modalOpen, hasBlockingUI, needsConfirm]);

    // BACK_REQUEST 수신 → 일반 뒤로가기 처리
    useEffect(() => {

        return addAppMessageListener((msg) => {
            if (msg?.type !== "BACK_REQUEST") return;

            if (isAlwaysBlock(location.pathname)) {
                postToApp({ type: "BACK_HANDLED", by: "always-block" });
                return;
            }

            // 1) 바텀시트 닫기 (플래그 무시하고 스택 직접 시도)
            {
                const didClose = closeBottomSheet?.(); // 등록된 closer가 있으면 true
                if (didClose) {
                    postToApp({ type: "BACK_HANDLED", by: "bottomSheet" });
                    return;
                }
            }

            // 2) 모달 닫기
            if (modalOpen) {
                closeModal();
                postToApp({ type: "BACK_HANDLED", by: "modal" });
                return;
            }

            // 3) 페이지 전용 뒤로 핸들러 (예: Step2에서는 onBack)
            if (triggerPageBackHandler()) {
                postToApp({ type: "BACK_HANDLED", by: "page-handler" });
                return;
            }

            // 4) 폼 변경 확인
            if (needsConfirm) {
                const ok = window.confirm("변경사항이 저장되지 않을 수 있습니다. 그래도 이동하시겠습니까?");
                if (ok) {
                    postToApp({ type: "BACK_HANDLED", by: "confirm-ok" });
                    setNeedsConfirm(false); // 해제
                    if (depthRef.current > 0) {
                        navigate(-1);
                    } else if (!isRoot(location.pathname)) {
                        navigate(rootPath, { replace: true });
                        depthRef.current = 0;
                    } else {
                        postToApp({ type: "EXIT_APP" });
                    }
                } else {
                    postToApp({ type: "BACK_HANDLED", by: "confirm-cancel" });
                }
                return;
            }
            
            
            if (!isRoot(location.pathname) && depthRef.current > 0) {
                navigate(-1);
                postToApp({ type: "BACK_HANDLED", by: "history" });
                return;
            }

            // 스택이 0인 상태
            if (isRoot(location.pathname)) {
                const ok = window.confirm("앱을 종료하시겠습니까?");
                if (ok) {
                    postToApp({ type: "EXIT_APP" });
                }
                else postToApp({ type: "BACK_HANDLED", by: "stay-on-root" });
                return;
            }

            // 모달/폼 같은 특별 케이스는 나중에 붙이고,
            // 지금은 "일반 뒤로": 스택>0 이면 이전 화면, 아니면 루트 처리
            // if (depthRef.current > 0) {
            //     navigate(-1);
            //     return;
            // }

            // 딥링크 등으로 스택이 0인데 루트가 아니면 루트로 이동
            navigate(rootPath, { replace: true });
            depthRef.current = 0;
            postToApp({ type: "BACK_HANDLED", by: "go-root"});
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.pathname, navigate, bottomSheetOpen, modalOpen, needsConfirm, closeBottomSheet, closeModal, setNeedsConfirm, triggerPageBackHandler]);

    return null;
}
