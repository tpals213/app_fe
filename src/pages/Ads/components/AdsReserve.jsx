import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // ✅ import!
// import Back from "../../assets/login/back_icon.png";
import Next from "../../../assets/main/next.png";
import axios from "axios";
import "../../../styles/scroll.css"; // 오타 없이 정확하게!
import BottomSheet from "../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet"
import AdsReserveContent from "./detailComponents/AdsReserveContent"

const channelMap = {
    1: "카카오톡",
    2: "인스타스토리",
    3: "인스타포스팅",
};

const titleMap = {
    1: "매장 홍보",
    2: "상품 소개",
    3: "이벤트",
};

const styleMap = {
    1: "3D감성",
    2: "포토실사",
    3: "캐릭터/만화",
    4: "레트로",
    5: "AI모델",
    6: "예술",
};

const AdsReserve = (data) => {

    const navigate = useNavigate();
    const [marketingList, setMarketingList] = useState([]);
    const userId = localStorage.getItem("user_id");

    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const openSheet = () => setIsSheetOpen(true);
    const closeSheet = () => setIsSheetOpen(false);

    // 목록 가져오기 (활성화 된)
    useEffect(() => {
        const sendGenerateRequest = async () => {
            const recentData = {
                user_id: userId,
                type: "auto",
            };
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/user/recent/record/auto`,
                    recentData,
                    {
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                );
                const sortedList = response.data.reco_list
                    .sort(
                        (a, b) =>
                            new Date(b.start_date) - new Date(a.start_date)
                    ) // 최신 날짜 우선
                    .map((item, index) => ({
                        src: item.image_path,
                        id: item.user_record_id,
                        prompt: `${channelMap[item.channel]} / ${titleMap[item.title]
                            }`,
                        uploadTime: item.upload_time,
                        alertCheck: item.alert_check,
                        tags: [
                            channelMap[item.channel],
                            titleMap[item.title],
                            `${item.age}대`,
                            styleMap[item.style],
                            `${item.start_date}~${item.end_date}`,
                            item.repeat_time
                                ? `${item.repeat_time} 포스팅`
                                : "",
                        ].filter(Boolean),
                    }));

                setMarketingList(sortedList);
            } catch (error) {
                console.error("자동화 광고 생성 중 오류:", error);
                // alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
            }
        };

        sendGenerateRequest();
    }, [userId]);



    const moveUpdate = (item, data) => {
        navigate(`/auto/marketing/update`, {
            state: { item, data },
        });
    };

    return (
        <div className="bg-gray-100 flex  h-full ">
            <div className="bg-white shadow-lg w-full overflow-auto">
                {/* 로딩 화면 */}
                <div className='min-h-[90vh]'>
                    <div className="p-4">
                        <div className="pb-6">
                            <h1 className="text-2xl font-bold pb-2">
                                마케팅 자동화 모드입니다.
                            </h1>
                            <p className="text-gray-500 break-keep">
                                언제 소셜 채널이나 블로그에 콘텐츠를 업데이트할지 고민하지 마세요.
                            </p>
                            <p className="text-gray-500 break-keep">
                                AI가 지금 상황에 최적화된 마케팅 광고를 선정합니다. 광고예약을 설정하시면 광고 업로드를 AI가 자동으로 수행하며 고객님은 그때그때 확인만 해주세요.
                            </p>
                        </div>
                        <div className="w-full items-center justify-center text-center px-2 ">
                            <button className="py-3 px-1 text-white bg-[#7864F9] w-full rounded-lg" onClick={openSheet}>
                                AI 광고 예약 만들기 +
                            </button>
                        </div>
                        <h2 className="font-bold py-6">AI 광고예약 목록</h2>
                        <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar max-h-[50vh] border border-gray-300 p-4 rounded-lg">
                            <div className="space-y-4">
                                {marketingList.length === 0 ? (
                                    <div className="text-gray-500 text-sm">
                                        자동화 마케팅 목록이 없습니다
                                    </div>
                                ) : (
                                    marketingList.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex border rounded-2xl items-start space-x-4 shadow-sm"
                                        >
                                            <img
                                                src={item.src}
                                                alt="예시 이미지"
                                                className="w-20 aspect-square object-cover rounded-md"
                                            />

                                            {/* 상세내용 */}
                                            <div className="">
                                                <p className="py-1 text-sm font-semibold">
                                                    Prompt : {item.prompt}
                                                </p>
                                                <div className="flex flex-row">
                                                    <div className="flex flex-wrap gap-2">
                                                        {item.tags.map((tag, idx) => (
                                                            <span
                                                                key={idx}
                                                                className="bg-blue-100 text-blue-600 rounded-lg px-1 py-1 text-2xs"
                                                            >
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                    <div className="p-2">
                                                        <img
                                                            src={Next}
                                                            alt="다음"
                                                            className="w-6 h-4"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="py-2">
                                                    <button
                                                        className="py-1 px-4 border border-[#7864F9] text-black rounded-md text-sm"
                                                        onClick={() =>
                                                            moveUpdate(item, data)
                                                        }
                                                    >
                                                        수정하기
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>


                        {/* 바텀시트 */}
                        <BottomSheet isOpen={isSheetOpen} onClose={closeSheet} height="h-[70%]">
                            <AdsReserveContent onClose={closeSheet} />
                        </BottomSheet>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdsReserve;
