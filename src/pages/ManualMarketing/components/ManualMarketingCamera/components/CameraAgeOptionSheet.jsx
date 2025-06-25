// components/CameraChannelOptionSheet.jsx
import React from "react";


const ageOptions = ["20대", "30대", "40대", "50대", "60대 이상"];

const CameraAgeOptionSheet = ({ onSelect }) => {
    return (
        <div className="">
            <h2 className="text-xl font-bold ">대상고객 선택</h2>
            <p className="text-sm text-gray-600 pb-6">누구에게 홍보할지 선택해주세요. 연령대를 선택하시면 선택하신 연령대가 가장 선호하는 홍보문구와 이미지 스타일로 정해드립니다.</p>
            <div className="flex flex-wrap gap-2">
                {ageOptions.map((age) => (
                    <button
                        key={age}
                        onClick={() => onSelect(age)}
                        className="bg-[#55555580] text-sm px-4 py-2 rounded-lg text-white"
                    >
                        {age}
                    </button>
                ))}
            </div>
        </div>
    );
};


export default CameraAgeOptionSheet;
