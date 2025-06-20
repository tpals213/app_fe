import React, { useState } from "react";
import Back from "../../../../assets/login/back_icon.png";
import { useNavigate } from "react-router-dom";

const menuList = [
  "삼겹살", "목살", "항정살", "가브리살", "오겹살",
  "대패삼겹살", "돼지갈비", "불고기", "껍데기", "돼지막창", "돼지곱창"
];

const Step1 = ({ data, exData, updateData, onNext }) => {
  const navigate = useNavigate();
  const [attempted, setAttempted] = useState(false);
  const isValid = !!data.category || !!data.customMenu?.trim();

  const storeBusinessNumber = exData.store_business_number;

  const onBack = () => {
    navigate(`/manual/marketing/${storeBusinessNumber}`, { state: exData });
  };

  const handleCategoryClick = (item) => {
    updateData({
      category: item,
      customMenu: "", // 입력 값 초기화
    });
  };

  const handleCustomInput = (e) => {
    updateData({
      customMenu: e.target.value,
      category: "", // 버튼 선택값 초기화
    });
  };

  return (
    <div className="p-6">
      <div className="absolute left-8 top-10" onClick={onBack}>
        <img src={Back} alt="뒤로 가기" />
      </div>

      <div className="pt-24 pb-2">
        <h2 className="text-2xl font-bold">홍보하고 싶은 업종은 무엇인가요?</h2>
      </div>

      <div className="pb-20">
        <p className="text-gray-500">광고 이미지에 생성될 메뉴예요!</p>
        <p className="text-gray-500">
          <span className="text-[#654AEE] font-semibold">한 가지</span>를 선택해주세요
        </p>
      </div>

      {attempted && !isValid && (
        <p className="text-lg text-red-500 pt-2">
          메뉴를 선택하거나 입력해주세요.
        </p>
      )}

      <div className="grid grid-cols-3 gap-3 pb-4">
        {menuList.map((item) => (
          <button
            key={item}
            onClick={() => handleCategoryClick(item)}
            className={`border rounded-xl px-3 py-4 text-lg ${
              data.category === item ? "bg-[#654AEE] text-white" : "text-gray-300"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="pt-6 pb-2">
        <p className="text-xl pb-1">(선택사항) 메뉴 수동입력</p>
        <p className="text-lg">광고에 사용하고 싶은 메뉴가 있나요?</p>
      </div>

      <div>
        <input
          type="text"
          placeholder="예시) 숙성돼지고기"
          maxLength={20}
          value={data.customMenu || ""}
          onChange={handleCustomInput}
          className="w-full border border-[#654AEE] px-3 py-4 rounded-xl"
        />
      </div>

      <div className="text-right text-sm pt-1 text-gray-400">
        {(data.customMenu || "").length} / 20자 이내
      </div>

      <div className="fixed bottom-6 left-0 w-full px-6 flex gap-4">
        <button
          className="w-24 py-4 rounded-lg bg-gray-400 text-white"
          onClick={onBack}
        >
          취소
        </button>

        <button
          className="flex-1 py-4 rounded-lg bg-[#654AEE] text-white"
          onClick={() => {
            setAttempted(true);
            if (!isValid) return;

            const refined = {
              ...data,
              category: data.category || "",
              customMenu: data.customMenu || "",
            };

            // 둘 중 하나만 값 유지
            if (refined.category) refined.customMenu = "";
            if (refined.customMenu) refined.category = "";

            updateData(refined);
            onNext();
          }}
        >
          저장하고 다음으로
        </button>
      </div>
    </div>
  );
};

export default Step1;
