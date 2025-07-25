import React, { useState } from "react";
import CategorySelect from "../../../assets/components/CategorySelect";
import CitySelect from "../../../assets/components/CitySelect"
import { useCities } from "../../../hooks/useCities";
import { useCategories } from "../../../hooks/useCategories";
import axios from 'axios';

const AdsRegistStep2 = ({ onNext, setStoreInfo }) => {

    const {
        cities,
        districts,
        subDistricts,
        city,
        district,
        subDistrict,
        setCity,
        setDistrict,
        setSubDistrict
    } = useCities();

    const {
        reference,
        mainCategory, setMainCategory, mainCategories,
        subCategory, setSubCategory, subCategories,
        detailCategory, setDetailCategory, detailCategories
    } = useCategories();

    const [storeName, setStoreName] = useState("")
    const [roadName, setRoadName] = useState("")
    const [loading, setLoading] = useState(false);


    const searchStore = async () => {
        setLoading(true);
        if (
            !city || !district || !subDistrict || !reference ||
            !mainCategory || !subCategory || !detailCategory ||
            !storeName || !roadName
        ) {
            alert("반드시 모든 항목을 입력해주세요.");
            return;
        }

        const payload = {
            city_id: Number(city),
            district_id: Number(district),
            sub_district_id: Number(subDistrict),
            reference_id: reference,
            large_category_code: mainCategory,
            medium_category_code: subCategory,
            small_category_code: detailCategory,
            store_name: storeName,
            road_name: roadName,
        };

        try {

            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_BASE_URL}/loc/store/search`,
                payload,
                { headers: { 'Content-Type': 'application/json' } }
            );

            const result = response.data;
            if (result === null) {
                // ✅ 검색 실패 → add + copy
                const addResponse = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_BASE_URL}/loc/store/add`,
                    payload,
                    { headers: { 'Content-Type': 'application/json' } }
                );

                const storeNum = addResponse.data.number;

                const copyResponse = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_BASE_URL}/loc/store/copy`,
                    { store_business_number: storeNum },
                    { headers: { 'Content-Type': 'application/json' } }
                );

                setStoreInfo(copyResponse.data); // ✅ { store_business_number: ... }
            } else {
                // ✅ 검색 성공
                setStoreInfo(result);
            }

            onNext(); // ✅ step3 이동

        } catch (err) {
            console.error("Store search/add error:", err);
            alert("매장 처리 중 오류가 발생했습니다.");
            setLoading(false);
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[70vh]">
                <h2 className="text- font-bold pb-4">매장 이름과 주소, 세부업종을 입력해주세요.</h2>
                {/* 여기에 매장 정보 입력 폼 구성 */}
                <div className="pb-4 ">
                    <input
                        className="border border-[#7864F9] p-2 w-full"
                        placeholder="매장이름"
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                    />
                </div>
                <div className="pb-4">
                    <p className="text-gray-400">주소입력</p>
                </div>
                <div className="w-full flex gap-4 pb-4">
                    <CitySelect
                        reference={reference}
                        city={city}
                        district={district}
                        subDistrict={subDistrict}
                        cities={cities}
                        districts={districts}
                        subDistricts={subDistricts}
                        setCity={setCity}
                        setDistrict={setDistrict}
                        setSubDistrict={setSubDistrict}
                    />
                </div>
                <div className="pb-4">
                    <input
                        className="border p-2 w-full text-sm"
                        placeholder="도로명주소"
                        value={roadName}
                        onChange={(e) => setRoadName(e.target.value)}
                    />
                </div>
                <div className="pb-4">
                    <p className="text-gray-400">업종입력</p>
                </div>
                <div className="w-full flex gap-4 pb-4">
                    <CategorySelect
                        mainCategory={mainCategory}
                        setMainCategory={setMainCategory}
                        mainCategories={mainCategories}
                        subCategory={subCategory}
                        setSubCategory={setSubCategory}
                        subCategories={subCategories}
                        detailCategory={detailCategory}
                        setDetailCategory={setDetailCategory}
                        detailCategories={detailCategories}
                    />
                </div>
            </div>

            <div className="pt-8">
                <button
                    onClick={searchStore}
                    className="w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white"
                    disabled={loading}
                >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <>
                            다음 <span className="text-lg">→</span>
                        </>
                    )}
                </button>
            </div>

        </div>
    );
};

export default AdsRegistStep2;
