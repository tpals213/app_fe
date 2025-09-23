import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { useUIState } from "../../../bridges/uiStateContext";

const Step2 = ({ data, updateData, aiAge, onNext, onBack, onHome }) => {    
    // 하드웨어 뒤로키를 페이지 단위로 onBack에 연결
    const { registerPageBackHandler } = useUIState();
    useEffect(() => {
        const unregister = registerPageBackHandler(() => onBack?.());
        return () => unregister();
    }, [onBack, registerPageBackHandler]);

    const options = ["10대", "20대", "30대", "40대", "50대", "60대이상"];

    const [attempted, setAttempted] = useState(false);
    const isValid = !!data.age;

    const ageCodeMap = {
        "1": "10대",
        "2": "20대",
        "3": "30대",
        "4": "40대",
        "5": "50대",
        "6": "60대이상",
    };

    const normalizedAge = ageCodeMap[aiAge];

    // AI 추천에 따라 자동 선택
    useEffect(() => {
      if (!data.age && normalizedAge) {
          updateData({ age: normalizedAge });
      }
  }, [normalizedAge, data.age, updateData]);


    return (
        <div className="min-h-screen px-6">
            <div className="flex shrink-0 pt-6 pb-4">
              <button onClick={onHome}><X className="w-6 h-6 text-gray-600" /></button>
            </div>
            <div className="pb-2">
              <h2 className="text-2xl font-bold pb-2">
                  어떤 <span className="text-[#654AEE] text-2xl">고객</span>에게 홍보를 하고싶나요?
              </h2>
          </div>
          {attempted && !isValid && (
              <p className="text-lg text-red-500 pt-2">연령을 선택해주세요.</p>
          )}

          <div className="grid grid-cols-3 gap-x-3 gap-y-6 py-6 pb-16">
              {options.map((age) => {
                  const isSelected = data.age === age;
                  const isRecommended = normalizedAge === age;

            return (
              <div key={age} className="relative">
                  {isRecommended && (
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-10">
                          <div className="bg-[#7864F9] text-white text-[10px] font-bold px-3 py-0.5 rounded-full relative whitespace-nowrap">
                              AI추천
                              <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 
                      border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
                          </div>
                      </div>
                  )}
                  <button
                      onClick={() => updateData({ age })}
                      className={`border rounded-xl px-3 py-4 text-lg w-full ${isSelected ? "bg-[#654AEE] text-white" : "bg-white text-gray-300"
                          }`}
                  >
                        {age}
                    </button>
                </div>
            );
        })}
          </div>

          <div className="fixed bottom-0 left-0 w-full px-6 flex gap-4 bg-white py-2">
              <button className="w-24 py-4 rounded-lg bg-gray-400 text-white" onClick={onBack}>
                  이전
              </button>
              <button
                  className="flex-1 py-4 rounded-lg bg-[#654AEE] text-white"
                  onClick={() => {
                      setAttempted(true);
                      if (!isValid) return;
                      onNext();
                  }}
              >
                  다음
              </button>
          </div>
      </div>
  );
};

export default Step2;