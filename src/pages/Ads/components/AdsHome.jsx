import React, { useMemo, useState, useEffect, useRef } from "react"; // useEffect, useRef 추가
import "swiper/css";
import "swiper/css/pagination"; // pagination 스타일 추가
import "./../../../styles/swiper.css";
import "./../../../styles/drag.css";
import "../../../styles/templateFont.css"
import AdsMarketingMenu from './detailComponents/AdsMarketingMenu';
import AdsMainBottomSheet from './BottomSheet/AdsMainBottomSheet';
import AdsHeaderImage from "../../../assets/components/AdsHeaderImage"
import Marquee from "react-fast-marquee";
import { useNavigate } from "react-router-dom";
import PortalModal from "./detailComponents/PortalModal"
import { useUIState } from "../../../bridges/uiStateContext"; // 경로는 프로젝트에 맞춰 조정
import AdsRecords from "./detailComponents/AdsRecords";

const AdsHome = ({ appData, imageList, instaInfo, showSheet, setShowSheet, records, setRecords }) => {

    const navigate = useNavigate();
    const { registerModalCloser, registerPageBackHandler } = useUIState();

    const [popupImage, setPopupImage] = useState(null);

    // 등록 해제용 ref
    const unregisterModalCloserRef = useRef(null);
    const unregisterBackHandlerRef = useRef(null);

    const handleClickImage = (img) => {
        setPopupImage(img); // 클릭한 이미지 객체 저장 → 팝업 열림

        // ★ 모달 closer 등록 (스택 최상단에서 닫히도록)
        if (!unregisterModalCloserRef.current) {
            unregisterModalCloserRef.current = registerModalCloser(() => {
                setPopupImage(null);
            });
        }

        // ★ 뒤로가기 핸들러 등록: 뒤로가기 누르면 모달 닫기
        if (!unregisterBackHandlerRef.current) {
            unregisterBackHandlerRef.current = registerPageBackHandler(() => {
                setPopupImage(null);
            });
        }
    };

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
        // ★ 히스토리 조작 없이 등록만 해제 → 스플래시 없음
        cleanupModalRegs();
    };

    // 안전망: 모달이 사라지면 등록 해제
    useEffect(() => {
        if (!popupImage) {
            cleanupModalRegs();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [popupImage]);

    const navAutoPage = () => {
        if (!popupImage) return;
        const nextData = {
            ...appData, image_list: {
                path: popupImage.path,
                prompt: popupImage.prompt,
                design_id: popupImage.design_id,
            }
        };
        navigate(`/auto/marketing/prompt/loading`, { state: { data: nextData } });
    };

    const aiStyle = String(localStorage.getItem("aiStyle") ?? "");
    const styleImages = useMemo(() => {
        if (!Array.isArray(imageList)) return [];
        return imageList.filter((it) => {
            const m = it?.path?.match(/\/thumbnail\/(\d+)\/(\d+)\//);
            return m && m[2] === aiStyle; // 두 번째 캡처(스타일)가 aiStyle과 일치
        });
    }, [imageList, aiStyle]);

    const onCreate = () => {
        navigate(`/auto/marketing/prompt/loading`, {
            state: {
                data: appData,
            },
        });
    }

    return (
        <div className="flex h-full ">
            {appData && (
                <div className="bg-white  w-full overflow-y-auto overflow-x-visible" >
                    <div className=''>
                        <AdsHeaderImage
                            imageList={appData.image_list}
                            data={appData}
                        />

                        {/* <div className="pt-8 px-4">
                            {styleImages.length === 0 ? (
                                <p className="text-sm text-gray-500">해당 스타일의 이미지가 없습니다.</p>
                            ) : (
                                <div
                                    className="relative overflow-hidden rounded-xl"
                                    style={{
                                        WebkitMaskImage:
                                            "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, rgba(0,0,0,0) 100%)",
                                        maskImage:
                                            "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, rgba(0,0,0,0) 100%)",
                                    }}
                                >

                                    <div className="pointer-events-none absolute inset-y-0 left-0 w-2 z-20
                      bg-gradient-to-r from-white/70 via-white/30 to-transparent
                      backdrop-blur-[2px]" />
                                    <div className="pointer-events-none absolute inset-y-0 right-0 w-2 z-20
                      bg-gradient-to-l from-white/70 via-white/30 to-transparent
                      backdrop-blur-[2px]" />

                                    <Marquee key={popupImage ? "modal-open" : "modal-closed"} direction="left" speed={30} gradient={false} autoFill pauseOnHover>
                                        {styleImages.map((img, i) => (
                                            <img
                                                key={`m-${img.path}-${i}`}
                                                src={img.path}
                                                alt=""
                                                className="h-28 w-28 object-cover mx-1 cursor-pointer active:opacity-80"
                                                loading="lazy"
                                                onClick={() => handleClickImage(img)}
                                            />
                                        ))}
                                    </Marquee>
                                </div>
                            )}
                        </div> */}

                        {popupImage && (
                             <PortalModal>
                            <div className="fixed inset-0 flex items-center justify-center bg-black/50">
                                <div className="bg-white rounded-xl shadow-lg p-5 w-96 max-w-[92%]">
                                    <h2 className="text-lg font-semibold mb-3 text-center">광고 만들기</h2>

                                    {/* 확대 미리보기 */}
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

                                    {/* 버튼 */}
                                    <div className="mt-5 flex justify-center gap-3">
                                        <button
                                            onClick={closePopup}
                                            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300"
                                        >
                                            취소
                                        </button>
                                        <button
                                            onClick={navAutoPage}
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
                            <AdsMarketingMenu data={appData} />
                        </div>

                        {/* 최근 7일 업로드 이미지 */}
                        <div className="w-full py-4 px-2">
                            <AdsRecords records={records} onCreateClick = {onCreate}/>
                        </div>

                    </div>

                    <div className="z-50">
                        <AdsMainBottomSheet isOpen={showSheet} onClose={() => setShowSheet(false)} instaInfo={instaInfo}>

                        </AdsMainBottomSheet>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdsHome;
