import React, {useState} from "react";
import Back from "../../../../assets/login/back_icon.png"

const Step2 = ({ data, updateData, onNext, onBack }) => {
  
  const options = ["20대", "30대", "40대", "50대", "60대이상"];
  const [attempted, setAttempted] = useState(false);
  const isValid = !!data.age 

  return (
    <div className="p-6">
      <div className="absolute left-8 top-10"
        onClick={onBack}
      >
        <img
          src={Back}
          alt="뒤로 가기"
        />
      </div>
      <div className="pt-24 pb-16">
        <h2 className="text-2xl font-bold pb-2">
          어떤 <span className="text-[#654AEE] text-2xl">고객</span>에게 홍보를 하고싶나요?
        </h2>
      </div>
      {attempted && !isValid && (
        <p className="text-lg text-red-500 mt-2">
          연령을 선택해주세요.
        </p>
      )}

      <div className="grid grid-cols-3 gap-3 py-6">
        {options.map((age) => (
          <button
            key={age}
            onClick={() => updateData({ age })}
            className={`border rounded-xl px-3 py-4 text-lg ${data.age === age ? "bg-[#654AEE] text-white" : "bg-white text-gray-300"
              }`}
          >
            {age}
          </button>
        ))}
      </div>

      <div className="fixed bottom-6 left-0 w-full px-6 flex gap-4">
        {/* 취소 버튼 - 작게 */}
        <button
          className="w-24 py-4 rounded-lg bg-gray-400 text-white"
          onClick={onBack}
        >
          취소
        </button>

        {/* 다음 버튼 - 크게 */}
        <button
          className="flex-1 py-4 rounded-lg bg-[#654AEE] text-white"
          onClick={() => {
            setAttempted(true); // 버튼 눌렀다는 기록
            if (!isValid) return;
            onNext();
          }}
        >
          저장하고 다음으로
        </button>
      </div>
    </div>
  );
};

export default Step2;
