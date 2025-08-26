import React, { useState, useRef, useEffect } from "react";
import CategorySelect from "../../../assets/components/CategorySelect";
import CitySelect from "../../../assets/components/CitySelect"
import { useCities } from "../../../hooks/useCities";
import { useCategories } from "../../../hooks/useCategories";
import axios from 'axios';

const AdsRegistStepTemp = ({ onNext, setStoreInfo, registerTag, setRegisterTag }) => {

    const [isPostcodeOpen, setIsPostcodeOpen] = useState(false);
    const postcodeRef = useRef(null);

    useEffect(() => {
        if (isPostcodeOpen && postcodeRef.current) {
            new window.daum.Postcode({
                oncomplete: function (data) {
                    const fullRoadAddr = data.roadAddress || data.jibunAddress;
                    setRoadName(fullRoadAddr);
                    setIsPostcodeOpen(false);
                },
            }).embed(postcodeRef.current);
        }
    }, [isPostcodeOpen]);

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

        // ✅ 1. 필수 항목 체크
        if (
            !city || !district || !subDistrict || !reference ||
            !mainCategory || !subCategory || !detailCategory ||
            !storeName || !roadName
        ) {
            alert("반드시 모든 항목을 입력해주세요.");
            setLoading(false);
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
            // ✅ 2. 매장 검색
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_BASE_URL}/loc/store/search`,
                payload,
                { headers: { 'Content-Type': 'application/json' } }
            );

            const result = response.data;

            if (result === null) {
                // ✅ 3. 검색 실패 → 등록 시도
                try {
                    const addResponse = await axios.post(
                        `${process.env.REACT_APP_FASTAPI_BASE_URL}/loc/store/add`,
                        payload,
                        { headers: { 'Content-Type': 'application/json' } }
                    );

                    const { success, message, number } = addResponse.data;

                    if (!success) {
                        alert(message || "매장 등록 실패");
                        return;
                    }

                    // ✅ 4. 등록 성공 후 copy
                    try {
                        const copyResponse = await axios.post(
                            `${process.env.REACT_APP_FASTAPI_BASE_URL}/loc/store/copy`,
                            { store_business_number: number },
                            { headers: { 'Content-Type': 'application/json' } }
                        );

                        setStoreInfo(copyResponse.data);
                        localStorage.setItem("store_business_number", copyResponse.data[0])

                    } catch (copyErr) {
                        console.error("Copy 에러:", copyErr);
                        alert(`매장 정보 복사 중 오류:\n${copyErr.response?.data?.detail || copyErr.message}`);
                        return;
                    }

                } catch (addErr) {
                    console.error("Add 에러:", addErr);
                    alert(`매장 등록 중 오류:\n${addErr.response?.data?.message || addErr.message}`);
                    return;
                }

            } else {
                // ✅ 검색 성공
                setStoreInfo(result);
            }

            // ✅ 5. 다음 단계로 이동
            onNext();

        } catch (searchErr) {
            console.error("Search 에러:", searchErr);
            alert(`매장 검색 중 오류:\n${searchErr.response?.data?.detail || searchErr.message}`);
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">
                <h2 className="text- font-bold pb-4">매장 이름과 주소, 세부업종을 입력해주세요.</h2>
                {/* 여기에 매장 정보 입력 폼 구성 */}
                <div className="pb-4 ">
                    <fieldset className="border border-[#7864F9] px-2 pt-2 pb-4 w-full">
                        <legend className="text-xs text-[#7864F9] px-1">
                            매장이름
                        </legend>
                        <input
                            className="w-full text-black outline-none"
                            placeholder="예) 숙성 고기"
                            value={storeName}
                            onChange={(e) => setStoreName(e.target.value)}
                        />
                    </fieldset>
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
                        className="border p-2 w-full text-sm bg-white cursor-pointer"
                        placeholder="도로명주소"
                        value={roadName}
                        readOnly
                        onClick={() => setIsPostcodeOpen(true)}  // ✅ 모달 열기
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
                <fieldset className="border border-[#7864F9] px-2 pt-2 pb-4 w-full">
                    <legend className="text-xs text-[#7864F9] px-1">
                        세부업종/주요 판매상품
                    </legend>
                    <input
                        className="w-full text-black outline-none"
                        placeholder="예) 숙성 고기"
                        value={registerTag}
                        onChange={(e) => setRegisterTag(e.target.value)}
                    />
                </fieldset>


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
            {isPostcodeOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white w-full h-[60vh] rounded-lg shadow-lg relative px-0 overflow-visible">
                        <button
                            onClick={() => setIsPostcodeOpen(false)}
                            className="absolute top-2 right-2 text-gray-500 hover:text-black"
                        >
                            닫기 ✕
                        </button>
                        <div ref={postcodeRef} className="w-[80vh] h-full pt-10" />
                    </div>
                </div>
            )}


        </div>
    );
};

export default AdsRegistStepTemp;
