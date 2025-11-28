import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FiChevronRight } from "react-icons/fi";
import { postToApp } from "../../bridges/appBridge";
import Popup from "../../assets/components/PopupGroup";
import { EmptyButton, TwinColumn } from "../../assets/components/ButtonGroup";
import right from "../../assets/icons/Chevron/right_black.svg";
import VersionInfo from "./components/VersionComponents/VersionInfo";

const MyPage = ({ data }) => {
    const navigate = useNavigate();
    const roadName = data?.road_name ?? "";
    const storeBusinessNumber = localStorage.getItem("store_business_number")
    const userId = localStorage.getItem("user_id")
    const login_provider = localStorage.getItem("login_provider")

    const tab = "mypage"
    const from = "direct"

    const loginLabel = ({
        local: "로컬",
        apple: "애플",
        kakao: "카카오",
        google: "구글",
    })[login_provider];

    const [name, setName] = useState("")
    const [registerTag, setRegisterTag] = useState("")
    const [info, setInfo] = useState({})
    const [records, setRecords] = useState([]);
    const [ticketInfo, setTicketInfo] = useState([]);
    const [isDeleting, setIsDeleting] = useState(false);
    const [logoutOpen, setLogoutOpen] = useState(false);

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

    const cycleLabel = (() => {
        const c = Number(ticketInfo?.billing_cycle);
        if (c === 0) return "단건";
        if (c === 1) return "월간";
        if (c === 12) return "연간";
        return "";
    })();

    const hasName = !!(name && String(name).trim());
    const tagText = (registerTag && String(registerTag).trim()) || "";

    useEffect(() => {
        const sendGenerateRequest = async () => {
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/verification/list`,
                    { userId },
                    {
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                )
            } catch (error) {
                console.error("정보 가져오기 실패:", error);
                alert("사업자등록증을 가져오지 못했습니다.");
            }
        };
    }, [userId]);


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
                const { ticket_name, token_amount, billing_cycle } = response.data.ticket_info;
                setTicketInfo({ ticket_name, token_amount, billing_cycle });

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
                        case 6:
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
        navigate('/ads/notice', { state: { storeBusinessNumber, fromTab: 'mypage' } });  // 목록 페이지로 이동
    };

    // const handleTokenUsage = () => navigate("/token/usage", { state: { storeBusinessNumber } });
    // const handleCustomerSupport = () => alert("고객센터 연결 예정");
    // const handleEmail = () => window.location.href = "mailto:support@example.com";
    const handleKakao = () => window.open("https://pf.kakao.com/_hAfxmn", "_blank");
    const handleFAQ = () => {
        navigate('/ads/faq', { state: { storeBusinessNumber } });  // 목록 페이지로 이동
    };
    const handleInquiry = () => {
        navigate('/ads/inquiry', { state: { storeBusinessNumber } });  // 목록 페이지로 이동
    };
    const handleCallcenter = () => {
        navigate('/ads/callcenter', { state: { storeBusinessNumber } });  // 목록 페이지로 이동
    };

    // const handleSettings = () => navigate("/settings");
    const handleTerms = () => navigate("/ads/policy", { state: { type: "terms" } });
    const handlePrivacy = () =>navigate("/ads/policy", { state: { type: "privacy" } });
    const handlePermission = () => navigate("/ads/policy", { state: { type: "permission" } });

    // const menuItems = [
    //     // { label: "토큰 사용 기록", onClick: handleTokenUsage },
    //     // { label: "고객 센터", onClick: handleCustomerSupport },
    //     // { label: "이메일 문의", onClick: handleEmail },
    //     { label: "카카오톡 문의", onClick: handleKakao },
    //     { label: "자주 묻는 질문", onClick: handleFAQ },
    //     // { label: "wizMarket 홈페이지", onClick: () => window.open("https://wizmarket.com", "_blank") },
    //     // { label: "환경설정", onClick: handleSettings },
    //     { label: "공지사항", onClick: handleToNoticeList },
    //     { label: "서비스 이용약관", onClick: handleTerms },
    //     { label: "개인정보처리방침", onClick: handlePrivacy },
    // ];

    const supportItems = [
        { label: "자주 묻는 질문", onClick: handleFAQ },
        { label: "1:1 문의", onClick: handleInquiry },   // 필요 시 추가
        { label: "고객센터", onClick: handleCallcenter },
    ];

    const termsItems = [
        { label: "서비스 이용약관", onClick: handleTerms },
        { label: "개인정보처리방침", onClick: handlePrivacy },
        { label: "접근 권한", onClick: handlePermission }, // 필요 없으면 제거
    ];

    const helpItems = [
        { label: "공지사항", onClick: handleToNoticeList },
        // { label: "환경설정", onClick: handleSettings },   // 필요 시
    ];

    const Section = ({ title, items }) => (
        <div className="pb-[16px]">
            {/* 섹션 제목 */}
            <div className="w-full text-t4 p-[16px] border-t">
                {title}
            </div>

            {/* 섹션 안 리스트 */}
            <ul className="text-b1 text-text-subtle">
                {items.map((item, idx) => (
                    <li key={idx}>
                        <button
                            onClick={item.onClick}
                            className="w-full flex justify-between items-center px-4 py-3"
                        >
                            <span>{item.label}</span>
                            <img src={right} alt="" />
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );


    // 공통: 세션/스토리지 초기화 유틸(파일 상단 가까운 곳에 한 번 정의하고 두 군데서 호출)
    function resetClientSessionForRegister() {
        try {
            // axios 헤더 제거
            if (axios?.defaults?.headers?.common?.Authorization) {
                delete axios.defaults.headers.common.Authorization;
            }
        } catch { }

        // 자동 로그인/상태류
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user_id");
        localStorage.removeItem("store_business_number");

        // KCB/PASS 흐름 재개 방지 플래그
        sessionStorage.removeItem("kcb_starting");
        sessionStorage.removeItem("kcb_done");
        sessionStorage.removeItem("kcb_enc");

        // 예전 네이버 콜백 값 정리
        sessionStorage.removeItem("naver_oauth_state");
        sessionStorage.removeItem("naver_redirect_uri");
    }



    const handleLogout = async () => {
        // if (!window.confirm("정말 로그아웃하시겠습니까? ")) return;

        const payload = { user_id: userId };

        try {

            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/user/logout`,
                payload,
                { headers: { "Content-Type": "application/json" } }
            );

            const ok = response?.data?.success === true;


            if (ok) {
                // RN에서 Firebase/Google signOut 처리}
                try { postToApp({ type: "START_SIGNOUT" }) } catch { }
                resetClientSessionForRegister();


                // 3) 라우팅 복귀
                navigate("/ads/social/login", { replace: true });
            }
            else {
                const msg = response?.data?.message || "로그아웃 처리에 실패했습니다. 잠시 후 다시 시도해주세요.";
                alert(msg);
            }
        }
        catch (error) {
            // 서버가 200 외 상태코드를 준 경우
            if (error?.response) {
                const apiMsg =
                    error.response?.data?.detail ||
                    error.response?.data?.message ||
                    "서버 오류가 발생했습니다.";
                alert(apiMsg + ` (코드: ${error.response.status})`);
            }
            // 요청은 갔지만 응답이 없는 경우(네트워크/타임아웃)
            else if (error?.request) {
                alert("네트워크 오류로 탈퇴 요청에 실패했습니다. 인터넷 연결을 확인한 후 다시 시도해주세요.");
            }
            // 그 외 런타임 에러
            else {
                alert("알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
                console.error("탈퇴 처리 중 오류:", error);
            }
        }
    };

    const moveTicket = () => {
        navigate("/myticket", { state: { storeBusinessNumber } });
    };

    const movePlan = () => {
        navigate("/myplan", { state: { storeBusinessNumber } });
    };

    const moveMyInfo = () => {
        navigate("/myInfo", { state: { info, roadName } });
    };

    const moveCancelUser = () => {
        navigate("/cancel/user", { state: { storeBusinessNumber, ticketInfo } });
    };

    // 회원탈퇴
    const handleDeleteUser = async () => {
        if (isDeleting) return;
        if (!window.confirm("정말 탈퇴하시겠습니까? 탈퇴 후 복구할 수 없습니다.")) return;

        setIsDeleting(true);

        const payload = { user_id: userId };

        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/user/delete`,
                payload,
                { headers: { "Content-Type": "application/json" } }
            );

            const ok = response?.data?.success === true;

            if (ok) {
                // 1) 네이티브 세션 종료(베스트 에포트)
                try { postToApp({ type: "START_SIGNOUT" }); } catch { }

                // 2) 웹 자동로그인 전부 제거
                resetClientSessionForRegister();

                alert("탈퇴가 완료되었습니다. 모든 기기에서 로그아웃됩니다.");
                // 3) 라우팅
                navigate("/ads/register?step=0", { replace: true });
            } else {
                const msg = response?.data?.message || "탈퇴 처리에 실패했습니다. 잠시 후 다시 시도해주세요.";
                alert(msg);
            }
        } catch (error) {
            // 서버가 200 외 상태코드를 준 경우
            if (error?.response) {
                const apiMsg =
                    error.response?.data?.detail ||
                    error.response?.data?.message ||
                    "서버 오류가 발생했습니다.";
                alert(apiMsg + ` (코드: ${error.response.status})`);
            }
            // 요청은 갔지만 응답이 없는 경우(네트워크/타임아웃)
            else if (error?.request) {
                alert("네트워크 오류로 탈퇴 요청에 실패했습니다. 인터넷 연결을 확인한 후 다시 시도해주세요.");
            }
            // 그 외 런타임 에러
            else {
                alert("알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
                console.error("탈퇴 처리 중 오류:", error);
            }
        } finally {
            setIsDeleting(false);
        }
    };

    const infoRows = [
        { label: "가게 이름", value: data.store_name || "" },
        { label: "가게 주소", value: roadName || "" },
        { label: "대표자 이름", value: info.nickname || "" },
        { label: "세부 업종", value: tagText || "없음" },
    ];


    return (
        <div className=" bg-white px-3 pt-6 pb-2">
            {/* 매장 정보 */}
            <div className="border-b pb-[16px]">
                <div className="flex justify-between">
                    <div className="text-t2">{info.nickname} 님</div>
                    <button className="underline text-b2 text-text-subtler" onClick={moveMyInfo}>내 정보 수정</button>
                </div>
                <div className="text-c2 text-text-subtler pt-[16px]">{loginLabel}으로 로그인</div>
            </div>

            <div className="border-b pb-4 pt-[16px]">
                <h2 className="text-t4 text-text-subtle pb-[16px]">내 가게 정보</h2>
                <div className="w-full max-w-md rounded-[16px] border border-gray-200 bg-white px-[12px]">
                    {infoRows.map((item, idx) => (
                        <div
                            key={item.label}
                            className={`flex py-3 ${idx !== infoRows.length - 1 ? "border-b border-gray-200" : ""
                                }`}
                        >
                            {/* 왼쪽 라벨 */}
                            <div className="w-28 shrink-0 text-sm text-gray-500">
                                {item.label}
                            </div>

                            {/* 오른쪽 값 (줄바꿈 허용) */}
                            <div className="flex-1 text-sm text-gray-900 leading-relaxed">
                                {item.value}
                            </div>
                        </div>
                    ))}
                </div>
                {/* <div className="flex justify-between items-center px-2">
                    <div>
                        <h2 className="text-2xl font-semibold pb-1">{data.store_name}</h2>
                        <p className="text-sm text-gray-700">⦁ {loginLabel} 로그인</p>
                        {hasName && <p className="text-sm text-gray-600">⦁ {name}</p>}

                        <p className="text-sm text-gray-700">
                            ⦁ 등록한 업종 : {tagText || "없음"}
                        </p>
                        <p className="text-sm text-gray-700">⦁ 등록한 채널 : {registeredChannels.length > 0 ? registeredChannels.join(", ") : "없음"}</p>
                    </div>
                    <div className="pr-4" onClick={moveMyInfo}>
                        <FiEdit2 className="text-xl text-gray-500" />
                    </div>
                </div> */}

                {/* 채널별 숫자 */}
                <div className="flex justify-around pt-6 text-center text-sm text-gray-500">
                    <div
                        className="cursor-pointer"
                        onClick={() => navigate("/myrecord", {
                            state: { title: "인스타그램", recordList: records, channelType: "instagram", tab: tab, from: from }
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
                    <div
                        className="cursor-pointer"
                        onClick={() => navigate("/myrecord", {
                            state: { title: "밴드", recordList: records, channelType: "band", tab: tab, from: from }
                        })}
                    >
                        <p className="text-xl font-semibold text-black">{channelCounts.band}</p>
                        밴드
                    </div>
                    <div
                        className="cursor-pointer"
                        onClick={() => navigate("/myrecord", {
                            state: { title: "카카오톡", recordList: records, channelType: "kakao", tab: tab, from: from }
                        })}
                    >
                        <p className="text-xl font-semibold text-black">{channelCounts.kakao}</p>
                        카카오톡
                    </div>
                </div>
            </div>
            <div className="flex-1 bg-gray-100 py-1 px-6"></div>
            {/* 이용권 정보 */}
            <div className="py-4 px-2 border-b border-gray-200">
                <div className="flex justify-between items-center">
                    <div>
                        <p className="text-sm text-gray-500 pb-4">플랜 정보</p>
                        {ticketInfo.ticket_name ? (
                            ticketInfo?.billing_cycle === 0 ? (
                                <div>
                                    <div className="flex items-baseline gap-1">
                                        <p className="text-2xl font-bold text-[#0095FE]">{ticketInfo.ticket_name}</p>
                                        <span className="text-lg">을</span>
                                    </div>
                                    <p className="text-lg">사용 중입니다.</p>
                                </div>
                            ) : (
                                <div>
                                    <div className="flex items-baseline gap-1">
                                        <p className="text-2xl font-bold text-[#0095FE]">
                                            {ticketInfo.ticket_name}{cycleLabel ? `(${cycleLabel})` : ""}
                                        </p>
                                        <span className="text-lg">을</span>
                                    </div>
                                    <p className="text-lg">구독 중입니다.</p>
                                </div>
                            )
                        ) : (
                            <p className="text-lg">
                                구독 중인<br />
                                <span className="text-[#0095FE] text-xl font-semibold">플랜</span> 이 없습니다.
                            </p>
                        )}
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

                </div>
            </div>

            <div className="text-black pb-4">
                <ul>
                    <li className="border-b border-gray-100">
                        <button onClick={moveTicket} className="w-full flex justify-between items-center hover:bg-gray-100 px-2 py-3">
                            <span className="text-sm text-gray-700">플랜 상품</span>
                            <FiChevronRight className="text-lg text-black" />
                        </button>
                    </li>
                    <li className="border-b border-gray-100">
                        <button onClick={movePlan} className="w-full flex justify-between items-center hover:bg-gray-100 px-2 py-3">
                            <span className="text-sm text-gray-700">플랜 관리</span>
                            <FiChevronRight className="text-lg text-black" />
                        </button>
                    </li>
                </ul>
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
            {/* <ul className="text-sm text-black">

                <div className="w-full flex justify-between items-center text-gray-500 px-2 py-3">고객 센터</div>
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
                            {/* 환경설정 위에 구분용 여백 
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
            </ul> */}

            <div className="w-full">
                <Section title="고객지원" items={supportItems} />
                <Section title="서비스 이용약관/동의" items={termsItems} />
                <Section title="도움말" items={helpItems} />
            </div>
            {/* 버전 정보 */}
            <VersionInfo currentVersion="v0.10.03" latestVersion="v0.11.00" />
            {/* <li className="border-t border-gray-200">
                <div className="w-full flex justify-between items-center px-2 py-3">
                    <span className="text-sm text-gray-700">버전 정보</span>
                    <span className="text-sm font-bold text-[#0095FE]">v0.00.00</span>
                </div>
            </li> */}


            <div className="flex-1 bg-gray-100 py-1 px-6"></div>
            <div className="flex justify-center items-center text-b1 text-text-subtler">
                <EmptyButton
                    onClick={() => setLogoutOpen(true)}
                >
                    <span >로그아웃</span>
                </EmptyButton>
                <span>・</span>
                <EmptyButton
                    onClick={moveCancelUser}
                >
                    회원 탈퇴
                </EmptyButton>
                <Popup
                    isOpen={logoutOpen}
                    onClose={() => setLogoutOpen(false)}
                    title="로그아웃하시겠습니까?"
                    subtitle={
                        "서비스 첫 화면으로 이동합니다."
                    }

                    renderButtons={
                        <>
                            <TwinColumn
                                topType={"fill"}
                                topText={"네"}
                                onTop={handleLogout}
                                bottomType={"border"}
                                bottomText={"아니요"}
                                onBottom={() => setLogoutOpen(false)}
                            />
                        </>
                    }
                />
            </div>

            {/* 로그아웃 */}
            {/* <div className="flex-1 bg-gray-100 py-1 px-6"></div>
            <div className="pt-2">
                <button
                    onClick={handleLogout}
                    className="w-full flex justify-between items-center text-sm text-black px-2 py-2"
                >
                    <span>로그아웃</span>
                    <FiChevronRight className="text-lg text-black" />
                </button>
            </div>


            <div className="flex-1 bg-gray-100 py-1 px-6"></div>
            <div className="pt-2">
                <button
                    onClick={handleDeleteUser}
                    className="w-full flex justify-between items-center text-sm text-black px-2 py-2"
                >
                    <span>회원탈퇴</span>
                    <FiChevronRight className="text-lg text-black" />
                </button>
            </div> */}


        </div>
    );
};

export default MyPage;
