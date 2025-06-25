import React from "react";

const ageOptions = ["10대", "20대", "30대", "40대", "50대", "60대 이상"];

const UpdateAgeOptionSheet = ({ selected, onSelect }) => {
    return (
        <div className="p-4">
            <h2 className="text-xl font-bold pb-4">연령대 선택</h2>
            <div className="flex flex-wrap gap-2">
                {ageOptions.map((age) => (
                    <button
                        key={age}
                        onClick={() => onSelect(age)}
                        className={`px-4 py-2 rounded-md border ${
                            selected === age
                                ? "bg-[#7864F9] text-white"
                                : "bg-gray-100 text-gray-700"
                        }`}
                    >
                        {age}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default UpdateAgeOptionSheet;
