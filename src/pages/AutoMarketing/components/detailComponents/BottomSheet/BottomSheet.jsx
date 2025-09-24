// BottomSheet.jsx
import React, { useLayoutEffect, useRef, useCallback } from "react";
import ReactDOM from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useUIState } from "../../../../../bridges/uiStateContext";

const Backdrop = ({ onClick }) => (
  <motion.div
    className="fixed inset-0 bg-black bg-opacity-50 z-40"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={onClick}
  />
);

const BottomSheet = ({ isOpen, onClose, children, height = "h-[70%]" }) => {
  const { registerBottomSheetCloser } = useUIState();
  const unregisterRef = useRef(null);

  const handleBackClose = useCallback(() => {
    onClose?.(); // 뒤로가기 → 시트 닫기
  }, [onClose]);

  // 페인트 전에 closer 등록하여 뒤로가기 레이스 방지
  useLayoutEffect(() => {
    if (!isOpen) return;
    const unregister = registerBottomSheetCloser(handleBackClose);
    unregisterRef.current = unregister;
    return () => unregisterRef.current?.();
  }, [isOpen, registerBottomSheetCloser, handleBackClose]);

  const sheet = (
    <AnimatePresence>
      {isOpen && (
        <>
          <Backdrop onClick={onClose} />
          <motion.div
            className={`fixed bottom-0 left-0 right-0 bg-white z-50 rounded-t-2xl shadow-lg ${height}`}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.3 }}
          >
            <div className="p-6 overflow-auto h-full">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return ReactDOM.createPortal(sheet, document.body);
};

export default BottomSheet;
