import React, { useMemo, useState } from "react"; // 이미 있다면 건너뜀
import "swiper/css";
import "swiper/css/pagination"; // pagination 스타일 추가
import "./../../../styles/swiper.css";
import "./../../../styles/drag.css";
import "../../../styles/templateFont.css"
// import InstaIcon from "../../../assets/image/sns/insta.png";
// import Arrow from "../../../assets/image/main/arrow_icon.png";
import AdsScrollMenu from './detailComponents/AdsScrollMenu';
// import Insta from "../../../assets/image/main/insta.png"
// import Blog from "../../../assets/image/main/blog.png"
// import Band from "../../../assets/image/main/band.png"

import AdsMainBottomSheet from './BottomSheet/AdsMainBottomSheet';
// import { FiChevronRight } from "react-icons/fi";
import AdsHeaderImage from "../../../assets/components/AdsHeaderImage"
import Marquee from "react-fast-marquee";
import { useNavigate } from "react-router-dom";

const AdsHome = ({ appData, imageList, instaInfo, showSheet, setShowSheet }) => {

    const navigate = useNavigate();
    const [popupImage, setPopupImage] = useState(null);


    console.log(appData)

    const handleClickImage = (img) => {
        setPopupImage(img); // 클릭한 이미지 객체 저장 → 팝업 열림
    };

    const closePopup = () => setPopupImage(null);

    const navAutoPage = () => {
        if (!popupImage) return;
        // appData.image_list를 클릭한 이미지로 교체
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

    return (
        <div className="flex h-full ">
            {appData && (
                <div className="bg-white  w-full overflow-auto" >
                    <div className=''>
                        <AdsHeaderImage
                            imageList={appData.image_list}
                            data={appData}
                        />

                        <div className="pt-8 px-4">
                            {styleImages.length === 0 ? (
                                <p className="text-sm text-gray-500">해당 스타일의 이미지가 없습니다.</p>
                            ) : (
                                // ✅ 컨테이너 자체에 페이드 마스크 적용 (가장자리 투명)
                                <div
                                    className="relative overflow-hidden rounded-xl"
                                    style={{
                                        WebkitMaskImage:
                                            "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, rgba(0,0,0,0) 100%)",
                                        maskImage:
                                            "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, rgba(0,0,0,0) 100%)",
                                    }}
                                >
                                    {/* ✅ 좌/우 “빛” 오버레이 (blur + 밝기) */}
                                    <div className="pointer-events-none absolute inset-y-0 left-0 w-2 z-20
                      bg-gradient-to-r from-white/70 via-white/30 to-transparent
                      backdrop-blur-[2px]" />
                                    <div className="pointer-events-none absolute inset-y-0 right-0 w-2 z-20
                      bg-gradient-to-l from-white/70 via-white/30 to-transparent
                      backdrop-blur-[2px]" />

                                    {(() => {
                                        const row1 = styleImages.filter((_, i) => i % 2 === 0);
                                        const row2 = styleImages.filter((_, i) => i % 2 === 1);
                                        return (
                                            <div className="flex flex-col gap-2">
                                                {/* 1행 */}
                                                <Marquee direction="left" speed={30} gradient={false} autoFill pauseOnHover>
                                                    {row1.map((img, i) => (
                                                        <img
                                                            key={`r1-${img.path}-${i}`}
                                                            src={img.path}
                                                            alt=""
                                                            className="h-28 w-28 object-cover px-1 cursor-pointer active:opacity-80"
                                                            loading="lazy"
                                                            onClick={() => handleClickImage(img)}
                                                        />
                                                    ))}
                                                </Marquee>

                                                {/* 2행 (살짝 다른 속도) */}
                                                <Marquee direction="left" speed={26} gradient={false} autoFill pauseOnHover>
                                                    {row2.map((img, i) => (
                                                        <img
                                                            key={`r2-${img.path}-${i}`}
                                                            src={img.path}
                                                            alt=""
                                                            className="h-28 w-28 object-cover px-1 cursor-pointer active:opacity-80"
                                                            loading="lazy"
                                                            onClick={() => handleClickImage(img)}
                                                        />
                                                    ))}
                                                </Marquee>
                                            </div>
                                        );
                                    })()}
                                </div>
                            )}
                        </div>

                        {popupImage && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                                <div className="bg-white rounded-xl shadow-lg p-5 w-96 max-w-[92%]">
                                    <h2 className="text-lg font-semibold mb-3 text-center">광고 만들기</h2>

                                    {/* 확대 미리보기 */}
                                    <div className="w-full flex justify-center mb-4">
                                        <img
                                            src={popupImage.path}
                                            alt=""
                                            className="max-h-72 w-auto rounded-lg object-contain shadow-sm"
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
                        )}


                        <div className="w-full overflow-x-auto">
                            <div className='p-4'>
                                <AdsScrollMenu data={appData} />
                            </div>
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
