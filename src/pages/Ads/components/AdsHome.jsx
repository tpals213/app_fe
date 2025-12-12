// src/pages/Ads/components/AdsHome.jsx (지금 네가 보여준 파일)

import React, { useState, useEffect, useRef } from "react";
import "swiper/css";
import "swiper/css/pagination";
import "./../../../styles/swiper.css";
import "./../../../styles/drag.css";
import "../../../styles/templateFont.css";
import AdsMarketingMenu from './detailComponents/AdsMarketingMenu';
import AdsHeaderImage from "../../../assets/components/AdsHeaderImage";
import { useNavigate } from "react-router-dom";
import PortalModal from "./detailComponents/PortalModal";
import AdsRecords from "./detailComponents/AdsRecords";

const AdsHome = ({ appData, instaInfo, tokenAll, showSheet, setShowSheet }) => {
    const navigate = useNavigate();
    const [popupImage, setPopupImage] = useState(null);

    // ✅ 헤더용 ref 추가
    const headerRef = useRef(null);

    // 등록 해제용 ref
    const unregisterModalCloserRef = useRef(null);
    const unregisterBackHandlerRef = useRef(null);

    const cleanupModalRegs = () => {
        if (unregisterModalCloserRef.current) {
            unregisterModalCloserRef.current();
            unregisterModalCloserRef.current = null;
        }
        if (unregisterBackHandlerRef.current) {
            unregisterBackHandlerRef.current();
            unregisterBackHandlerRef.current = null;
        }
    };

    const closePopup = () => {
        setPopupImage(null);
        cleanupModalRegs();
    };

    useEffect(() => {
        if (!popupImage) {
            cleanupModalRegs();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [popupImage]);

    const navAutoPageFromPopup = () => {
        if (!popupImage) return;
        const nextData = {
            ...appData,
            image_list: {
                path: popupImage.path,
                prompt: popupImage.prompt,
                design_id: popupImage.design_id,
            },
        };
        navigate(`/auto/marketing/prompt/loading`, { state: { data: nextData } });
    };

    const onCreate = () => {
        navigate(`/manual/marketing/ai`, {
            state: appData,
        });
    };

    // =====================================
    // ✅ 푸시로 들어왔을 때 자동으로 헤더 navAutoPage 실행 준비
    // =====================================

    const autoStartedRef = useRef(false);

    useEffect(() => {
        if (!appData) return;          // 데이터 아직 없음
        if (autoStartedRef.current) return; // 한 번만 실행

        // 👉 일단 웹 쪽에서는 "플래그가 true면 실행"만 만들어 둘게
        //    나중에 RN에서 WebView에 이 값을 심어주면 됨.
        const shouldAutoStart = window.__WM_HEADER_AUTO_FROM_PUSH__ === true;

        if (!shouldAutoStart) return;

        autoStartedRef.current = true;
        window.__WM_HEADER_AUTO_FROM_PUSH__ = false; // 재사용 방지

        // headerRef가 살아있다면, 헤더에서 쓰던 navAutoPage를 대신 호출
        headerRef.current?.startAutoFromHeader();
    }, [appData]);
    // appData까지 준비된 이후에 한 번만 체크

    return (
        <div className="flex h-full ">
            {appData && (
                <div className="bg-white  w-full overflow-y-auto overflow-x-visible">
                    <div className="">
                        {/* ✅ ref 연결 */}
                        <AdsHeaderImage
                            ref={headerRef}
                            imageList={appData.image_list}
                            data={appData}
                            tokenAll={tokenAll}
                        />

                        {popupImage && (
                            <PortalModal>
                                <div className="fixed inset-0 flex items-center justify-center bg-black/50">
                                    <div className="bg-white rounded-xl shadow-lg p-5 w-96 max-w-[92%]">
                                        <h2 className="text-lg font-semibold mb-3 text-center">
                                            광고 만들기
                                        </h2>

                                        <div className="w-full flex justify-center mb-4">
                                            <img
                                                src={popupImage.path}
                                                alt=""
                                                className="max-h-72 w-auto rounded-lg object-contain shadow-sm"
                                                draggable={false}
                                            />
                                        </div>

                                        <p className="pt-4 text-sm text-gray-700 text-center">
                                            해당 이미지를 토대로 생성하시겠습니까?
                                        </p>
                                        <p className="text-sm text-gray-700 text-center">
                                            생성 시 토큰이 차감됩니다.
                                        </p>

                                        <div className="mt-5 flex justify-center gap-3">
                                            <button
                                                onClick={closePopup}
                                                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300"
                                            >
                                                취소
                                            </button>
                                            <button
                                                onClick={navAutoPageFromPopup}
                                                className="px-4 py-2 rounded-lg bg-[#7864F9] text-white hover:bg-[#6750e0]"
                                            >
                                                확인
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </PortalModal>
                        )}

                        <div className="w-full p-2">
                            <AdsMarketingMenu data={appData} tokenAll={tokenAll} />
                        </div>

                        <div className="w-full pt-[48px] p-[16px]">
                            <AdsRecords onCreateClick={onCreate} tokenAll={tokenAll} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdsHome;
