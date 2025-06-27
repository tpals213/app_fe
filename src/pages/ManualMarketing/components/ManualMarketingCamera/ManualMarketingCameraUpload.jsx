import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const ManualMarketingCameraUpload = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const {
        imageData,
        channel,
        title,
        age,
        style,
        data,
        instaText,
    } = location.state || {};

    const redirectNext = () => {
        // 실제 업로드 로직 필요 시 구현
        console.log("Redirecting with:", {
            imageData,
            channel,
            title,
            age,
            style,
            data,
            instaText,
        });

        // 예시: navigate("/your-next-step", { state: { ... } });
    };

    const returnHome = () => {
        console.log(1)
    }

    return (
        <div className="p-4 bg-white text-black min-h-screen">
            <div className="flex justify-between items-center pb-4">
                <button onClick={returnHome}>✕</button>
            </div>
            {/* 이미지 전체 화면 출력 */}
            <div className="">
                <img src={imageData} alt="홍보 이미지" className="w-full h-full object-cover border border-[#7864F9]" />
            </div>

            {/* 하단 버튼 */}
            <div className="pt-3">
                <button
                    onClick={redirectNext}
                    className="w-full py-3  bg-[#7864F9] text-white font-semibold text-lg"
                >
                    채널 업로드
                </button>
            </div>
        </div>
    );
};

export default ManualMarketingCameraUpload;
