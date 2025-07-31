import React, { useEffect, useRef, useState } from "react";
import "./AdsMainBottomSheet.css";

const AdsMainBottomSheet = ({ isOpen, onClose, children, instaInfo }) => {
  console.log(instaInfo)
  const [translateY, setTranslateY] = useState(100);
  const startY = useRef(null);

  const defaultY = 70; // 기본 위치 (20% 보임)
  const openY = 10;    // 확장 위치 (90% 보임)
  const closedY = 100; // 닫힘 (원할 경우 추가)

  useEffect(() => {
    if (isOpen) {
      setTranslateY(defaultY);
    } else {
      setTranslateY(closedY);
    }
  }, [isOpen]);

  const handleMouseDown = (e) => {
    startY.current = e.clientY;

    window.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseUp = (e) => {
    const endY = e.clientY;
    const delta = endY - startY.current;

    // 위로 드래그 → 확장
    if (delta < -10) {
      setTranslateY(openY);
    }
    // 아래로 드래그 → 축소
    else if (delta > 10) {
      setTranslateY(defaultY);
    }

    startY.current = null;
    window.removeEventListener("mouseup", handleMouseUp);
  };

  if (!isOpen) return null;

  return (
    <div className="bottom-sheet-backdrop" onClick={onClose}>
      <div
        className="bottom-sheet"
        style={{
          transform: `translateY(${translateY}%)`,
          transition: "transform 0.3s ease",
        }}
        onClick={(e) => e.stopPropagation()}
      >

        <div className="content" onMouseDown={handleMouseDown}>
          <div className="p-6">
            <div className="pt-4">
              <p className="font-bold text-xl">광고 분석 통계</p>
            </div>
            <div className="pt-4">
              <p>최근 광고 효과 총점</p>
              {instaInfo && (
                <>
                  <p>포스팅 수 : {instaInfo.posts}</p>
                  <p>팔로워 수 : {instaInfo.followers}</p>
                  <p>팔로잉 수 : {instaInfo.following}</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdsMainBottomSheet;
