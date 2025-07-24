import React, { useState, useEffect } from "react";
import axios from 'axios';
import { FiCheckCircle, FiCircle } from "react-icons/fi";


const AdsRegistStep3 = ({ storeInfo, onNext }) => {

    const [storeName, setStoreName] = useState("");
    const [roadName, setRoadName] = useState("");
    const [isConfirmed, setIsConfirmed] = useState(false);
    const toggleConfirm = () => setIsConfirmed(prev => !prev);

    useEffect(() => {
        const fetchStoreInfo = async () => {
            const payload = {
                store_business_number: storeInfo.store_business_number,
            };
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/loc/store/info`,
                    payload,
                    { headers: { 'Content-Type': 'application/json' } }
                );
                console.log(response.data);
                setStoreName(response.data.store_info.STORE_NAME || "");
                setRoadName(response.data.store_info.ROAD_NAME || "");
            } catch (error) {
                console.error("Error saving store info:", error);
                alert("매장 정보 저장 중 오류가 발생했습니다.");
            }
        };

        if (storeInfo?.store_business_number) {
            fetchStoreInfo(); // ✅ 조건부 호출 (storeInfo가 있을 때만)
        }
    }, [storeInfo]);


    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[70vh]">
                <h2 className="text-xl pb-4">내 매장 확인을 해주세요</h2>
                <h2 className="text-base font-bold">등록된 가게글 선택해주세요.</h2>
                <h2 className="text-sm text-gray-400 pb-4">본인과 관계 없는 사업장을 등록하는 경우 이용이 제한될 수 있습니다.</h2>
                {storeInfo ? (
                    <div className="w-full">
                        <div
                            onClick={toggleConfirm}
                            className={`flex items-center gap-3 cursor-pointer rounded-xl p-4 transition-all w-full 
            ${isConfirmed ? "bg-[#654AEE1F]" : "bg-white"}
        `}
                        >
                            <div className="pt-0.5">
                                {isConfirmed ? (
                                    <FiCheckCircle className="w-5 h-5 text-[#654AEE]" />
                                ) : (
                                    <FiCircle className="w-5 h-5 text-gray-400" />
                                )}
                            </div>
                            <div className="text-sm text-black">
                                <p className="font-bold">{storeName}</p>
                                <p className="mt-1 whitespace-pre-line">{roadName}</p>
                            </div>
                        </div>
                    </div>

                ) : (
                    <p className="text-gray-400">이전 단계에서 매장 검색을 진행해주세요.</p>
                )}
            </div>


            <div className="pt-8">
                <button
                    onClick={onNext}
                    className={`w-full py-4 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white`}
                >
                    다음 <span className="text-lg">→</span>
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStep3;
