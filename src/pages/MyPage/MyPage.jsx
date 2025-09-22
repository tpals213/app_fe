import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiEdit2 } from "react-icons/fi";
import axios from "axios";
import { FiChevronRight } from "react-icons/fi";
import { postToApp } from "../../bridges/appBridge";

const MyPage = ({ data }) => {
    const navigate = useNavigate();
    const roadName = data?.road_name ?? "";
    const storeBusinessNumber = localStorage.getItem("store_business_number")
    const userId = localStorage.getItem("user_id")

    const [name, setName] = useState("기본 닉네임")
    // const [phone, setPhone] = useState("")
    // const [birth, setBirth] = useState("")
    // const [gender, setGender] = useState("")
    const [registerTag, setRegisterTag] = useState("")
    const [info, setInfo] = useState({})
    const [records, setRecords] = useState([]);
    const [ticketInfo, setTicketInfo] = useState([]);
    
    const [channelCounts, setChannelCounts] = useState({
        kakao: 0,
        instagram: 0,
        blog: 0,
        band: 0,
    });

    const CHANNEL_LABELS = {
        insta_account: "인스타그램",
        kakao_account: "카카오채널",
        blog_account: "네이버 블로그",
        band_account: "네이버 밴드",
        x_account: "X(트위터)",
    };

    const registeredChannels = Object.entries(CHANNEL_LABELS)
        .filter(([field]) => (info?.[field] ?? "").toString().trim() !== "")
        .map(([, label]) => label);

    useEffect(() => {
        const sendGenerateRequest = async () => {
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/user/info`,
                    { userId },
                    {
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                )
                if (response.data.info) {
                    setName(response.data.info.nickname);
                    // setPhone(response.data.info.phone);
                    // setBirth(response.data.info.birth_year);
                    // setGender(response.data.info.gender);
                    setRegisterTag(response.data.info.register_tag);
                    setInfo(response.data.info);
                    
                }
                // console.log(response.data)
                const { ticket_name, token_amount } = response.data.ticket_info;
                setTicketInfo({ ticket_name, token_amount });

                const rawRecords = response.data.record || [];
                const normalized = Array.isArray(rawRecords) ? rawRecords : [rawRecords];
                setRecords(normalized);

                const counts = { kakao: 0, instagram: 0, blog: 0, band: 0 };
                normalized.forEach((rec) => {
                    switch (rec.channel) {
                        case 1:
                            counts.kakao += 1;
                            break;
                        case 2:
                        case 3:
                            counts.instagram += 1;
                            break;
                        case 4:
                            counts.blog += 1;
                            break;
                        case 5:
                            counts.band += 1;
                            break;
                        default:
                            console.warn("알 수 없는 채널 값:", rec.channel);
                            break;
                    }
                });
                setChannelCounts(counts);
            } catch (error) {
                console.error("자동화 광고 생성 중 오류:", error);
                alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
            }
        };
        sendGenerateRequest();
    }, [userId]);

    const handleToNoticeList = () => {
        navigate('/ads/notice', { state: { storeBusinessNumber } });  // 목록 페이지로 이동
    };

    // const handleTokenUsage = () => navigate("/token/usage", { state: { storeBusinessNumber } });
    // const handleCustomerSupport = () => alert("고객센터 연결 예정");
    // const handleEmail = () => window.location.href = "mailto:support@example.com";
    const handleKakao = () => window.open("https://pf.kakao.com/_hAfxmn", "_blank");
    const handleFAQ = () => {
        navigate('/ads/faq', { state: { storeBusinessNumber } });  // 목록 페이지로 이동
    };
    // const handleSettings = () => navigate("/settings");
    const handleTerms = () => navigate("/ads/policy", { state: "terms" });
    const handlePrivacy = () => navigate("/ads/policy", { state: "privacy" });

    const menuItems = [
        // { label: "토큰 사용 기록", onClick: handleTokenUsage },
        // { label: "고객 센터", onClick: handleCustomerSupport },
        // { label: "이메일 문의", onClick: handleEmail },
        { label: "카카오톡 문의", onClick: handleKakao },
        { label: "자주 묻는 질문", onClick: handleFAQ },
        // { label: "wizMarket 홈페이지", onClick: () => window.open("https://wizmarket.com", "_blank") },
        // { label: "환경설정", onClick: handleSettings },
        { label: "공지사항", onClick: handleToNoticeList },
        { label: "서비스 이용약관", onClick: handleTerms },
        { label: "개인정보처리방침", onClick: handlePrivacy },
    ];




    const handleLogout = () => {
        // 1) (선택) 네이티브 구글 세션도 끊기 — 앱으로 비동기 통보만 하고 기다리진 않음
        try {
            postToApp({ type: "START_SIGNOUT" }); // RN에서 Firebase/Google signOut 처리
        } catch { }

        // 2) 웹 자동로그인 재료 싹 지우기
        try {
            // axios Authorization 헤더 제거
            if (axios?.defaults?.headers?.common?.Authorization) {
                delete axios.defaults.headers.common.Authorization;
            }
        } catch { }
        localStorage.removeItem("access_token");        // ✅ 자동로그인에 직접 쓰는 값
        localStorage.removeItem("refresh_token");       // (있다면) 재발급 키
        localStorage.removeItem("user_id");
        localStorage.removeItem("store_business_number");

        // (선택) 예전에 네이버 콜백에 쓴 값들이 남아있다면 같이 정리
        sessionStorage.removeItem("naver_oauth_state");
        sessionStorage.removeItem("naver_redirect_uri");

        // 3) 라우팅 복귀
        navigate("/ads/register", { replace: true });
    };

    // const moveTicket = () => {
    //     navigate("/myticket", { state: { storeBusinessNumber } });
    // };

    const moveMyInfo = () => {
        navigate("/myInfo", { state: { info, roadName } });
    };




    // const formatPhone = (rawPhone) => {
    //     if (!rawPhone) return "000-0000-0000";

    //     const digits = rawPhone.replace(/\D/g, "");

    //     if (digits.length === 11) {
    //         // 01012345678 -> 010-1234-5678
    //         return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
    //     } else if (digits.length === 10) {
    //         // 0212345678 -> 02-1234-5678 or 0311234567 -> 031-123-4567
    //         return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
    //     } else {
    //         return "000-0000-0000"; // fallback
    //     }
    // };

    // const formatBirth = (birth) => {
    //     const birthStr = String(birth);  // 숫자여도 문자열로 변환
    //     if (!birthStr || birthStr.length !== 6) return "";

    //     const yearPrefix = parseInt(birthStr.slice(0, 2), 10) <= 25 ? "20" : "19";
    //     const year = yearPrefix + birthStr.slice(0, 2);
    //     const month = birthStr.slice(2, 4);
    //     const day = birthStr.slice(4, 6);

    //     return `${year}년 ${month}월 ${day}일`;
    // };


    return (
        <div className=" bg-white px-3 pt-6 pb-2">

            {/* 매장 정보 */}
            <div className="border-b pb-4 ">
                <div className="flex justify-between items-center px-2">
                    <div>
                        <h2 className="text-2xl font-semibold pb-1">{data.store_name}</h2>
                        <p className="text-sm text-gray-600">⦁ {name}</p>
                        {/* <p className="text-sm text-gray-700">
                            {formatPhone(phone)}
                        </p> */}
                        {/* <p className="text-sm text-gray-700">{gender}</p> */}
                        {/* <p className="text-sm text-gray-700">{formatBirth(birth)}</p> */}
                        <p className="text-sm text-gray-700">⦁ 등록한 업종 : {registerTag}</p>
                        {/* <p className="text-sm text-gray-700">⦁ 등록한 채널 : 인스타그램, 블로그, 네이버밴드</p> */}
                        <p className="text-sm text-gray-700">⦁ 등록한 채널 : {registeredChannels.length > 0 ? registeredChannels.join(", ") : "없음"}</p>
                    </div>
                    <div className="pr-4" onClick={moveMyInfo}>
                        <FiEdit2 className="text-xl text-gray-500" />
                    </div>
                </div>

                {/* 채널별 숫자 */}
                <div className="flex justify-around pt-6 text-center text-sm text-gray-500">
                    <div
                        className="cursor-pointer"
                        onClick={() => navigate("/myrecord", {
                            state: { title: "인스타그램", recordList: records, channelType: "instagram" }
                        })}
                    >
                        <p className="text-xl font-semibold text-black">{channelCounts.instagram}</p>
                        인스타그램
                    </div>
                    {/* <div
                        className="cursor-pointer"
                        onClick={() => navigate("/myrecord", {
                            state: { title: "블로그", recordList: records, channelType: "blog" }
                        })}
                    >
                        <p className="text-xl font-semibold text-black">{channelCounts.blog}</p>
                        블로그
                    </div> */}
                    {/* <div
                        className="cursor-pointer"
                        onClick={() => navigate("/myrecord", {
                            state: { title: "밴드", recordList: records, channelType: "band" }
                        })}
                    >
                        <p className="text-xl font-semibold text-black">{channelCounts.band}</p>
                        밴드
                    </div> */}
                    <div
                        className="cursor-pointer"
                        onClick={() => navigate("/myrecord", {
                            state: { title: "카카오톡", recordList: records, channelType: "kakao" }
                        })}
                    >
                        <p className="text-xl font-semibold text-black">{channelCounts.kakao}</p>
                        카카오톡
                    </div>
                </div>
            </div>
            <div className="flex-1 bg-gray-100 py-2 px-6"></div>
            {/* 이용권 정보 */}
            <div className="py-4 px-2 border-b border-gray-200">
                <div className="flex justify-between items-center">
                    <div>
                        <p className="text-sm text-gray-500 pb-4">이용권 정보</p>
                        {/* {ticketInfo.ticket_name ? (
                            <div>
                                <p className="text-2xl font-bold text-[#0095FE] ">{ticketInfo.ticket_name}</p>
                                <p className="text-lg">
                                    사용 중입니다.</p>
                            </div>
                        ) : (
                            <p className="text-lg">
                                구독 중인<br />
                                <span className="text-[#0095FE] text-xl font-semibold">이용권</span> 이 없습니다.
                            </p>
                        )} */}
                        {ticketInfo.token_amount === undefined ? (
                            // 아직 API 응답 오기 전
                            <p className="text-lg text-gray-400">로딩 중...</p>
                        ) : ticketInfo.token_amount > 0 ? (
                            <p className="text-lg">
                                토큰이<br />
                                <span className="text-[#0095FE] text-xl font-semibold">{ticketInfo.token_amount}</span> 개 남았어요! 😊
                            </p>
                        ) : (
                            <p className="text-lg">잔여 토큰이 없습니다.</p>
                        )}
                    </div>
                    {/* <div className="pt-8">
                        <button onClick={moveTicket} className="text-sm px-3 py-1 bg-[#E6F4FF] text-[#0095FE] rounded-md">
                            이용권 구매
                        </button>
                    </div> */}
                </div>
            </div>

            {/* 토큰 정보 */}
            {/* <div className="py-4 px-2 border-b border-gray-200">
                <div className="flex justify-between items-center">
                    <div>
                        <p className="text-sm text-gray-500 pb-4">토큰 정보</p>
                        {ticketInfo.token_amount === undefined ? (
                            // 아직 API 응답 오기 전
                            <p className="text-lg text-gray-400">로딩 중...</p>
                        ) : ticketInfo.token_amount > 0 ? (
                            <p className="text-lg">
                                토큰이<br />
                                <span className="text-[#0095FE] text-xl font-semibold">{ticketInfo.token_amount}</span> 개 남았어요! 😊
                            </p>
                        ) : (
                            <p className="text-lg">잔여 토큰이 없습니다.</p>
                        )}
                    </div>
                    <div className="pt-8">
                        <button onClick={moveTicket} className="text-sm px-3 py-1 bg-[#E6F4FF] text-[#0095FE] rounded-md">
                            토큰 구매
                        </button>
                    </div>
                </div>
            </div> */}

            {/* 메뉴 리스트 */}
            <ul className="text-sm text-gray-700">
                <div className="flex-1 bg-gray-100 py-2 px-6"></div>
                {/* <div className="w-full flex justify-between items-center px-2 py-3">고객 센터</div> */}
                {menuItems.map((item, index, array) => {
                    const isFirst = index === 0;
                    const isLast = index === array.length - 1;
                    const isSettings = item.label === "환경설정";

                    return (
                        <li
                            key={index}
                            className={`${!isFirst ? "border-t" : ""
                                } ${!isLast ? "border-b" : ""} border-gray-100`}
                        >
                            {/* 환경설정 위에 구분용 여백 */}
                            {isSettings && <div className="h-4" />}
                            <button
                                onClick={item.onClick}
                                className="w-full flex justify-between items-center hover:bg-gray-100 px-2 py-3"
                            >
                                <span>{item.label}</span>
                                <FiChevronRight className="text-lg text-black" />
                            </button>
                        </li>
                    );
                })}

                {/* 버전 정보 */}
                <li className="border-t border-gray-200">
                    <div className="w-full flex justify-between items-center px-2 py-3">
                        <span className="text-sm text-gray-700">버전 정보</span>
                        <span className="text-sm font-bold text-[#0095FE]">v0.00.00</span>
                    </div>
                </li>
            </ul>




            {/* 로그아웃 */}
            <div className="flex-1 bg-gray-100 py-2 px-6"></div>
            <div className="pt-2">
                <button
                    onClick={handleLogout}
                    className="w-full flex justify-between items-center text-sm text-black px-2 py-2"
                >
                    <span>로그아웃</span>
                    <FiChevronRight className="text-lg text-black" />
                </button>
            </div>
            <div className="flex-1 bg-gray-100 py-2 px-6"></div>

        </div>
    );
};

export default MyPage;
