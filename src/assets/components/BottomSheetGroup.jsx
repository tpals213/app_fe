// src/.../BottomSheet.jsx

import React, { useLayoutEffect, useRef, useCallback } from "react";
import ReactDOM from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useUIState } from "../../bridges/uiStateContext";
import { SingleButton, TwinColumn, SplitRowHalf, SplitRowQuarter } from "./ButtonGroup";

const Backdrop = ({ onClick }) => (
  <motion.div
    className="fixed inset-0 bg-black bg-opacity-50 z-40"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={onClick}
  />
);

/**
 * 공통 Base BottomSheet
 * - 애니메이션 / 포털 / 뒤로가기 처리만 담당
 */
const BaseBottomSheet = ({
  isOpen,
  onClose,
  children,
  height = "h-[70%]",
}) => {
  const { registerBottomSheetCloser } = useUIState();
  const unregisterRef = useRef(null);

  const handleBackClose = useCallback(() => {
    onClose?.();
  }, [onClose]);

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
            <div className="p-6 h-full overflow-auto">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return ReactDOM.createPortal(sheet, document.body);
};

/**
 * 타입 1: 상단 디자인 (제목 + 콘텐츠 영역만)
 *  - 이미지 상단 예시
 */

// ButtonGroup 매핑
const BUTTON_COMPONENTS = {
  single: SingleButton,
  columm: TwinColumn,
  half: SplitRowHalf,
  quarter: SplitRowQuarter,
};


export const Bottom = ({
  isOpen,
  onClose,
  title = "제목을 입력해주세요",
  children, // 점선 박스 등 원하는 영역
  height,
}) => (
  <BaseBottomSheet isOpen={isOpen} onClose={onClose} height={height}>
    <div className="flex flex-col h-full">
      <h2 className="text-t2 font-semibold text-ink-default mb-4">
        {title}
      </h2>

      {/* 점선 영역 등을 children으로 */}
      <div className="flex-1">{children}</div>
    </div>
  </BaseBottomSheet>
);

/**
 * 타입 2: 하단 디자인 (제목 + 설명 텍스트 + 콘텐츠 + 하단 버튼)
 *  - 이미지 하단 예시
 */
export const BottomWithButton = ({
  isOpen,
  onClose,
  title = "제목을 입력해주세요",
  subtitle = "설명을 입력해주세요",
  children,
  buttonLabel = "버튼명",
  onSubmit,
  height,
  buttonDisabled = false,

  buttonVariant = "fill",
  renderButton, // (선택) 직접 버튼 컴포넌트 주입하고 싶을 때
}) => {
  const handleClick = () => {
    if (buttonDisabled) return;
    onSubmit?.();
  };

  // 1순위: renderButton
  if (renderButton) {
    return (
      <BaseBottomSheet isOpen={isOpen} onClose={onClose} height={height}>
        <div className="flex flex-col h-full">
          <div className="mb-3">
            <h2 className="text-t2 font-semibold text-ink-default">
              {title}
            </h2>
            <p className="mt-1 text-b3 text-ink-sub">{subtitle}</p>
          </div>

          <div className="flex-1 mt-4">{children}</div>

          <div className="mt-6">
            {renderButton({ onClick: handleClick, disabled: buttonDisabled })}
          </div>
        </div>
      </BaseBottomSheet>
    );
  }

  // 2순위: buttonVariant 기반 ButtonGroup 버튼 사용
  const ButtonComp = BUTTON_COMPONENTS[buttonVariant] || SingleButton;

  return (
    <BaseBottomSheet isOpen={isOpen} onClose={onClose} height={height}>
      <div className="flex flex-col h-full">
        <div className="mb-3">
          <h2 className="text-t2 font-semibold text-ink-default">
            {title}
          </h2>
          <p className="mt-1 text-b3 text-ink-sub">{subtitle}</p>
        </div>

        <div className="flex-1 mt-4">{children}</div>

        <div className="mt-6">
          <ButtonComp
            label={buttonLabel}
            onClick={handleClick}
            disabled={buttonDisabled}
            // 프로젝트에서 full-width prop 이름 다를 수 있으면 맞춰서 변경
            fullWidth
          />
        </div>
      </div>
    </BaseBottomSheet>
  );
};


export default BaseBottomSheet;
