import React, { createContext, useContext, useMemo, useRef, useState, useCallback } from "react";

const UIStateContext = createContext(null);

// 공용 스택 컨트롤러 (바텀시트/모달 둘 다 이걸로 관리)
function useStackController() {
  const stackRef = useRef([]);
  const [open, setOpen] = useState(false);

  const register = useCallback((fn) => {
    // closersRef.current.add(fn);
    // setOpen(closersRef.current.size > 0);
    // 같은 함수여도 '독립 엔트리'로 push
    stackRef.current.push(fn);
    setOpen(stackRef.current.length > 0);
    return () => {
      const arr = stackRef.current;
      for (let i = arr.length - 1; i >= 0; i--) {
        if (arr[i] === fn) {
          arr.splice(i, 1); // 한 개만 제거
          break;
        }
      }
      setOpen(stackRef.current.length > 0);
    };
  }, []);

  const closeTop = useCallback(() => {
    const arr = stackRef.current;
    if (arr.length === 0) return false;

    // 🚩 먼저 pop으로 스택에서 제거(애니메이션/언마운트 레이스 방지)
    const top = arr.pop();
    setOpen(arr.length > 0);

    try { top(); } catch (_) {}
    return true;
  }, []);

  return { open, register, closeTop };
}

export function UIStateProvider({ children }) {
  // 바텀시트/모달 공용 컨트롤
  const bottom = useStackController();
  const modal = useStackController();

  // 뒤로가기/차단 상태
  const [needsConfirm, setNeedsConfirm] = useState(false);

  // 페이지 뒤로가기 핸들러
  const pageBackHandlersRef = useRef(new Set());
  const registerPageBackHandler = useCallback((fn) => {
    pageBackHandlersRef.current.add(fn);
    return () => pageBackHandlersRef.current.delete(fn);
  }, []);
  const triggerPageBackHandler = useCallback(() => {
    const arr = Array.from(pageBackHandlersRef.current);
    if (arr.length === 0) return false;
    const top = arr[arr.length - 1];
    try { top(); } catch (_) {}
    return true;
  }, []);

  const value = useMemo(() => ({
    // 상태
    bottomSheetOpen: bottom.open,
    modalOpen: modal.open,
    needsConfirm,

    // 제어
    setNeedsConfirm,

    // 등록/해제 API
    registerBottomSheetCloser: bottom.register,
    registerModalCloser: modal.register,

    // 닫기 트리거 (원래 이름 유지)
    closeTopBottomSheet: bottom.closeTop,
    closeTopModal: modal.closeTop,

    // 편의 alias (기존 코드 호환)
    closeBottomSheet: bottom.closeTop,
    closeModal: modal.closeTop,

    // 페이지 뒤로 핸들러
    registerPageBackHandler,
    triggerPageBackHandler,

    // 편의 플래그
    hasBlockingUI: bottom.open || modal.open || needsConfirm,
  }), [bottom.open, modal.open, needsConfirm, bottom.register, modal.register, bottom.closeTop, modal.closeTop, registerPageBackHandler, triggerPageBackHandler]);

  return <UIStateContext.Provider value={value}>{children}</UIStateContext.Provider>;
}

export function useUIState() {
  const ctx = useContext(UIStateContext);
  if (!ctx) throw new Error("useUIState must be used within UIStateProvider");
  return ctx;
}
