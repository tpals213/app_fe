import React, { useEffect, useState } from "react";
import axios from 'axios';
import { FiCheckCircle, FiCircle } from "react-icons/fi";

const AdsRegistStep3 = ({ storeInfo, setStoreInfo, onNext}) => {
    const [selectedStore, setSelectedStore] = useState(null);
    const [storeName, setStoreName] = useState("");
    const [roadName, setRoadName] = useState("");
    const [storeBusinessNumber, setStoreBusinessNumber] = useState("")
    console.log(storeInfo)

    // ✅ storeInfo가 1개일 경우 자동 선택 및 상세정보 불러오기
    useEffect(() => {
        if (Array.isArray(storeInfo) && storeInfo.length === 1) {
            const store = storeInfo[0];
            setSelectedStore(store);

            const fetchStoreInfo = async () => {
                try {
                    const payload = { store_business_number: store };
                    const response = await axios.post(
                        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/loc/store/info`,
                        payload,
                        { headers: { 'Content-Type': 'application/json' } }
                    );
                    setStoreName(response.data.store_info.STORE_NAME || "");
                    setRoadName(response.data.store_info.ROAD_NAME || "");

                } catch (error) {
                    console.error("Error loading store info:", error);
                    alert("매장 정보 로딩 중 오류가 발생했습니다.");
                }
            };

            fetchStoreInfo();
        }
    }, [storeInfo]);

    const handleSelect = (store) => {
        setSelectedStore(store);
        setStoreName(store.STORE_NAME);
        setRoadName(store.ROAD_NAME_ADDRESS);
        setStoreBusinessNumber(store.STORE_BUSINESS_NUMBER)
    };

    const handleNext = () => {
        if (!selectedStore) {
            alert("매장을 선택해주세요.");
            return;
        }
        setStoreInfo(selectedStore);
        onNext();
    };

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[70vh]">
                <h2 className="text-xl pb-4">내 매장 확인을 해주세요</h2>
                <h2 className="text-base font-bold">등록된 가게글을 선택해주세요.</h2>
                <h2 className="text-sm text-gray-400 pb-4">
                    본인과 관계 없는 사업장을 등록하는 경우 이용이 제한될 수 있습니다.
                </h2>

                <div
                    className="space-y-3 max-h-[50vh] overflow-y-auto scrollbar-hide pr-1"
                >
                    {storeInfo.map((store) => {
                        const isSelected = selectedStore?.STORE_BUSINESS_NUMBER === store.STORE_BUSINESS_NUMBER;
                        const displayName = store.STORE_NAME || storeName;
                        const displayAddress = store.ROAD_NAME_ADDRESS || roadName;

                        return (
                            <div
                                key={store.STORE_BUSINESS_NUMBER}
                                onClick={() => handleSelect(store)}
                                className={`flex items-center gap-3 cursor-pointer rounded-xl p-4 transition-all w-full border
          ${isSelected ? "bg-[#654AEE1F] border-[#654AEE]" : "bg-white border-gray-200"}
        `}
                            >
                                <div className="pt-0.5">
                                    {isSelected ? (
                                        <FiCheckCircle className="w-5 h-5 text-[#654AEE]" />
                                    ) : (
                                        <FiCircle className="w-5 h-5 text-gray-400" />
                                    )}
                                </div>
                                <div className="text-sm text-black">
                                    <p className="font-bold">{displayName}</p>
                                    <p className="pt-1 whitespace-pre-line">{displayAddress}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>


            </div>

            <div className="pt-8">
                <button
                    onClick={handleNext}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white`}
                >
                    다음 <span className="text-lg">→</span>
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStep3;
