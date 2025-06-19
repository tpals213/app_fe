import React, {useState, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import { FiEdit2 } from "react-icons/fi";
import { useLocation } from "react-router-dom";
import axios from "axios";

const MyPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const data = location.state; // 여기서 data 꺼내기!

    const userId = localStorage.getItem("user_id")

    const handleLogout = () => {
        // 로그아웃 로직
        navigate("/login");
    };

    useEffect(() => {
        const sendGenerateRequest = async () => {
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/user/info`,
                    userId, // 넘어온 data 사용
                    {
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                );
                
                
            } catch (error) {
                console.error("자동화 광고 생성 중 오류:", error);
                alert("광고 생성에 실패했습니다. 다시 시도해주세요.");

            }
        };
        sendGenerateRequest();
    }, []);






    return (
        <div className="min-h-screen bg-white px-4 pt-12">
            {/* 상단 헤더 */}
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-xl font-bold">마이 페이지</h1>
            </div>

            {/* 매장 정보 */}
            <div className="border-b pb-4 mb-4">
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-lg font-semibold">{data.store_name}</h2>
                        <p className="text-sm text-gray-500">홍길동</p>
                        <p className="text-sm text-gray-500">010-2222-1111</p>
                        <p className="text-sm text-gray-500">{data.detail_category_name}</p>
                    </div>
                    <FiEdit2 className="text-xl text-gray-500" />
                </div>

                {/* 채널별 숫자 */}
                <div className="flex justify-around mt-6 text-center text-sm text-gray-500">
                    <div>
                        <p className="text-xl font-semibold text-black">23</p>
                        인스타그램
                    </div>
                    <div>
                        <p className="text-xl font-semibold text-black">11</p>
                        블로그
                    </div>
                    <div>
                        <p className="text-xl font-semibold text-black">8</p>
                        밴드
                    </div>
                    <div>
                        <p className="text-xl font-semibold text-black">56</p>
                        카카오톡
                    </div>
                </div>
            </div>

            {/* 이용권 정보 */}
            <div className="border-t border-b py-4 mb-6">
                <div className="flex justify-between items-center">
                    <div>
                        <p className="text-sm text-gray-500">이용권 정보</p>
                        <p className="text-base font-bold text-blue-500">12개월 이용권</p>
                        <p className="text-sm">
                            이용 기간이{" "}
                            <span className="text-blue-500 font-semibold">78</span>일 남았어요! 😊
                        </p>
                    </div>
                    <button className="text-sm px-3 py-1 bg-blue-100 text-blue-600 rounded-md">
                        이용권 관리
                    </button>
                </div>
            </div>

            {/* 메뉴 리스트 */}
            <ul className="space-y-3 text-sm text-gray-700">
                <li className="cursor-pointer">이메일 문의</li>
                <li className="cursor-pointer">카카오톡 문의</li>
                <li className="cursor-pointer">자주 묻는 질문</li>
                <li className="cursor-pointer">wizMarket 홈페이지</li>
                <li className="cursor-pointer">환경설정</li>
                <li className="cursor-pointer">공지사항</li>
                <li className="cursor-pointer">서비스 이용약관</li>
                <li className="cursor-pointer">개인정보처리방침</li>
                <li className="text-right text-xs text-gray-400">v0.00.00</li>
            </ul>

            {/* 로그아웃 */}
            <div className="mt-6 border-t pt-4">
                <button
                    onClick={handleLogout}
                    className="w-full text-left text-sm text-black"
                >
                    로그아웃
                </button>
            </div>
        </div>
    );
};

export default MyPage;
