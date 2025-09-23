import React, { createContext, useContext, useMemo, useRef, useState, useCallback } from "react";

const UIStateContext = createContext(null);

export function UIStateProvider({ children }) {
    // 바텀시트 닫기 핸들러 스택 (최상단 시트 우선)
    const bottomSheetClosersRef = useRef(new Set());
    const [bottomSheetOpen, setBottomSheetOpen] = useState(false);

    // 모달도 같은 패턴으로 확장 가능
    const modalClosersRef = useRef(new Set());
    const [modalOpen, setModalOpen] = useState(false);

    const [needsConfirm, setNeedsConfirm] = useState(false);

    const pageBackHandlersRef = useRef(new Set());

    // 등록/해제: 바텀시트
    const registerBottomSheetCloser = useCallback((fn) => {
        bottomSheetClosersRef.current.add(fn);
        setBottomSheetOpen(bottomSheetClosersRef.current.size > 0);
        return () => {
            bottomSheetClosersRef.current.delete(fn);
            setBottomSheetOpen(bottomSheetClosersRef.current.size > 0);
        };
    }, []);

    // 닫기 트리거: 바텀시트 (맨 마지막 등록된 것 우선 시도)
    const closeTopBottomSheet = useCallback(() => {
        const arr = Array.from(bottomSheetClosersRef.current);
        if (arr.length === 0) return false;
        const top = arr[arr.length - 1];
        try { top(); } catch (_) {}
        // top() 호출 후 해당 컴포넌트에서 unregister가 실행되면서 open 상태 갱신
        return true;
    }, []);

    // 등록/해제: 모달
    const registerModalCloser = useCallback((fn) => {
        modalClosersRef.current.add(fn);
        setModalOpen(modalClosersRef.current.size > 0);
        return () => {
            modalClosersRef.current.delete(fn);
            setModalOpen(modalClosersRef.current.size > 0);
        };
    }, []);

    const closeTopModal = useCallback(() => {
        const arr = Array.from(modalClosersRef.current);
        if (arr.length === 0) return false;
        const top = arr[arr.length - 1];
        try { top(); } catch (_) {}
        return true;
    }, []);

    const value = useMemo(() => ({
        // 상태
        bottomSheetOpen,
        modalOpen,
        needsConfirm,

        // 제어
        setNeedsConfirm,

        // 등록/해제용 API
        registerBottomSheetCloser,
        registerModalCloser,

        // 닫기 트리거
        closeTopBottomSheet,
        closeTopModal,

        closeBottomSheet: closeTopBottomSheet,
        closeModal: closeTopModal,

        // 페이지 뒤로 핸들러 등록/트리거
        registerPageBackHandler: (fn) => {
            pageBackHandlersRef.current.add(fn);
            return () => pageBackHandlersRef.current.delete(fn);
        },
        triggerPageBackHandler: () => {
            const arr = Array.from(pageBackHandlersRef.current);
            if (arr.length === 0) return false;
            const top = arr[arr.length - 1];
            try { top(); } catch (_) {}
            return true;
        },

        // 편의 플래그
        hasBlockingUI: bottomSheetOpen || modalOpen || needsConfirm,
    }), [
        bottomSheetOpen,
        modalOpen,
        needsConfirm,
        registerBottomSheetCloser,
        registerModalCloser,
        closeTopBottomSheet,
        closeTopModal,
    ]);

    return <UIStateContext.Provider value={value}>{children}</UIStateContext.Provider>;
}

export function useUIState() {
    const ctx = useContext(UIStateContext);
    if (!ctx) throw new Error("useUIState must be used within UIStateProvider");
    return ctx;
}
