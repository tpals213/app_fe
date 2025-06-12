import React from "react";
import { useNavigate } from "react-router-dom"; // ✅ import!
import Back from "../../assets/login/back_icon.png"
import { useLocation } from "react-router-dom";
import Next from "../../assets/main/next.png"
import Ex1 from "../../assets/auto/ex_marketing_list_1.png"
import Ex2 from "../../assets/auto/ex_marketing_list_2.png"
import Ex3 from "../../assets/auto/ex_marketing_list_3.png"

const AutoMarketing = ({ storeBusinessNumber }) => {

    const location = useLocation();
    const data = location.state; // 여기서 data 꺼내기!
    const navigate = useNavigate();

    // 샘플 데이터
    const marketingList = [
        {
            src: Ex1,
            id: 1,
            prompt: "날씨와 매장위치 고려한 이미지 생성",
            tags: ["인스타스토리", "상품소개", "50대", "실사음식사진", "2025-05-01~2025-05-31", "하루 5개 포스팅"],
        },
        {
            src: Ex2,
            id: 2,
            prompt: "최신유행 애니메이션 적용",
            tags: ["인스타포스팅", "제품소개", "20대", "지브리스타일", "2025-05-01~계속", "2일에 1개 포스팅"],
        },
        {
            src: Ex3,
            id: 3,
            prompt: "키치한 3D 스타일",
            tags: ["인스타포스팅", "제품소개", "20대", "지브리스타일", "2025-05-01~계속", "2일에 1개 포스팅"],
        },
    ];

    const handleNewAdCreation = () => {
        navigate(`/auto/marketing/loading/${storeBusinessNumber}`, { state: data });
    };

    const moveBack = () => {
        navigate(`/ads/temp2/${storeBusinessNumber}`);
    };


    return (
        <div className="p-8">
            {/* 로딩 화면 */}

            <button
                onClick={moveBack}
                className="pb-10"
            >
                <img
                    src={Back}
                    alt="아이콘"
                    className="rounded-full object-cover"
                />
            </button>
            <div className="pb-10">
                <h1 className="text-2xl font-bold mb-2">마케팅 자동화 모드입니다.</h1>
                <p className="font-semibold">자동목록을 선택하시거나 자동화 광고만들기</p>
                <p className="font-semibold">버튼을 눌러주세요.</p>
            </div>

            <div>
                <h2 className="text-xl font-bold pb-8">마케팅중인 자동화 목록</h2>
                <div className="space-y-4">
                    {marketingList.map((item) => (
                        <div
                            key={item.id}
                            className="flex border rounded-2xl items-start space-x-4 shadow-sm"
                        >
                            
                            <img src={item.src} alt="예시 이미지" className="rounded-md h-full"/>
                            

                            {/* 상세내용 */}
                            <div className="">
                                <p className="py-1 text-sm font-semibold">Prompt : {item.prompt}</p>
                                <div className="flex flex-row">
                                    <div className="flex flex-wrap gap-2">
                                        {item.tags.map((tag, idx) => (
                                            <span
                                                key={idx}
                                                className="bg-blue-100 text-blue-600 rounded-lg px-1 py-1 text-xs"
                                            >
                                                {tag}
                                            </span>
                                        ))}

                                    </div>
                                    <div className="p-4">
                                        <img src={Next} alt='다음' className='w-6 h-4' />
                                    </div>
                                </div>

                                <div className="py-2">
                                    <button className="py-1 px-4 border border-[#7864F9] text-black rounded-md text-sm">
                                        수정하기
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 하단 버튼 */}
            <div className="pt-12 flex justify-between p-4 bg-white">
                <button onClick={moveBack} className="bg-gray-400 text-white rounded-xl px-8 py-4">
                    <p className="text-base">취소</p>
                </button>
                <button
                    onClick={handleNewAdCreation}
                    className="bg-[#7864F9] text-white rounded-xl px-8 py-4 flex items-center space-x-2"
                >
                    <span className="text-base">새로운 자동화 광고 만들기</span>
                    <span className="text-base pl-2">+</span>
                </button>
            </div>
        </div>
    );
};

export default AutoMarketing;
