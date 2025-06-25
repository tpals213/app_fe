// components/CameraChannelOptionSheet.jsx
import React from "react";


const titleOptions = ["매장소개", "상품홍보", "이벤트", "명함", "감사인사"];

const CameraTitleOptionSheet = ({ onSelect }) => {
    return (
        <div className="">
            <h2 className="text-xl font-bold ">맞춤 주제 선택</h2>
            <p className="text-sm text-gray-600 pb-6">무엇을 홍보할지 결정해주세요. 사용하고 싶으신 문구가 있다면 작성해주세요.</p>
            <div className="flex flex-wrap gap-2">
                {titleOptions.map((age) => (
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


export default CameraTitleOptionSheet;
