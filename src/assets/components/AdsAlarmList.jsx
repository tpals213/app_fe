import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import danger from "../icons/warning/danger.svg";
// import right from "../icons/Chevron/right_black.svg"
import home from "../icons/System/close.svg"
import error from "../icons/System/error.svg"
import { HeaderIconL } from "./HeaderGroup";
import { useFixedLayout } from "../../hooks/useFixedLayout";
import { formatRelativeTime } from "../../utils/formatTime";
import ListNoti from "./ListNoti";



const AdsAlarmList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { storeBusinessNumber, fromTab } = location.state || {};

  const { headerRef, headerSpace } = useFixedLayout();
  const [eventNotices, setEventNotices] = useState([]);
  const [normalNotices, setNormalNotices] = useState([]);
  const [unreadNoticeNos, setUnreadNoticeNos] = useState([]);
  const [loading, setLoading] = useState(true);

  // 탭 상태: "event" / "normal"
  const [activeTab, setActiveTab] = useState("event");

  // 30일 이내
  const isWithin30Days = (dateStr) => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;

  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const DAY = 24 * 60 * 60 * 1000;

  // 미래 시간 제외 + 30일 이내만
  return diffMs >= 0 && diffMs < 31 * DAY;
};

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const userId = localStorage.getItem("user_id");

        const [noticeRes, readRes] = await Promise.all([
          axios.get(
            `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/notice`,
            { params: {} }
          ),
          axios.get(
            `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/notice/check/read`,
            { params: { user_id: userId } }
          ),
        ]);

        const list = noticeRes.data || [];

        const events = [];
        const normals = [];

        list.forEach((n) => {
          const rawType = (n.notice_type || "").toString().trim();
          const type = rawType === "이벤트" ? "이벤트" : "일반";

          const createdAt = n.created_at; // 날짜 컬럼

          if (type === "이벤트") {
            if (isWithin30Days(createdAt)) {
              events.push(n);
            }
          } else {
            normals.push(n);
          }
        });

        // 🔹 이벤트: created_at 기준 최신순 정렬 후 상위 2개
        const sortedEvents = [...events].sort((a, b) => {
          const da = new Date(a.created_at).getTime() || 0;
          const db = new Date(b.created_at).getTime() || 0;
          return db - da; // 최신 먼저
        });

        // 🔹 공지사항: created_at 기준 최신순 정렬 후 상위 3개만
        const sortedNormals = [...normals].sort((a, b) => {
          const da = new Date(a.created_at).getTime() || 0;
          const db = new Date(b.created_at).getTime() || 0;
          return db - da; // 최신 먼저
        });

        setEventNotices(sortedEvents.slice(0, 2));   // ✅ 최근 30일 + 최신 2
        setNormalNotices(sortedNormals.slice(0, 3)); // 최신 3개만
        // setEventNotices(events);
        // setNormalNotices(normals);

        // 읽지 않은 notice 번호들
        const unreadIds = (readRes.data?.unread_notices ?? []).map((n) =>
          Number(n.notice_no ?? n)
        );
        setUnreadNoticeNos(unreadIds);
      } catch (e) {
        console.error("알림 목록 로딩 실패:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchNotices();
  }, []);

  const handleClickNotice = async (notice) => {
    const userId = localStorage.getItem("user_id");

    // 🔹 로컬 상태에서 읽지 않은 목록에서 제거
    setUnreadNoticeNos((prev) =>
      prev.filter((id) => id !== Number(notice.notice_no))
    );

    // 🔹 서버에도 읽음 처리
    try {
      await axios.post(
        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/notice/read`,
        {
          user_id: userId,
          notice_no: notice.notice_no,
        }
      );
    } catch (e) {
      console.error("읽음 처리 실패:", e);
    }

    navigate(`/ads/notice/${notice.notice_no}`, {
      state: { notice, storeBusinessNumber, fromTab, source: "alarm" },
    });
  };
  
  const returnHome = () => {
    navigate("/ads/main", { state: { storeBusinessNumber } });
  }

  const goEventList = () => {
    navigate("/ads/notice", {
      state: { storeBusinessNumber, fromTab, noticeFilter: "event", },
    });
  };

  const goNoticeList = () => {
    navigate("/ads/notice", {
      state: { storeBusinessNumber, fromTab, noticeFilter: "normal" },
    });
  };

  // 안 읽은 것 있는지 체크
  const hasUnreadEvent = eventNotices.some((n) =>
    unreadNoticeNos.includes(Number(n.notice_no))
  );
  const hasUnreadNormal = normalNotices.some((n) =>
    unreadNoticeNos.includes(Number(n.notice_no))
  );

  // 탭 버튼 컴포넌트
  const TabButton = ({ tabKey, label, hasUnread }) => {
    const isActive = activeTab === tabKey;
    return (
      <button
        type="button"
        onClick={() => setActiveTab(tabKey)}
        className={`flex-1 py-3 text-center text-[15px] font-medium border-b-2 ${
          isActive
            ? "border-border-primary text-text-primary"
            : "border-border-subtle text-text-subtle"
        }`}
      >
        <span className="inline-flex items-center justify-center gap-[5px]">
          {label}
          {hasUnread && (
            <img
              src={danger}
              alt="새 알림"
              className="w-[5px] h-[5px] relative -top-[6px]"
            />
          )}
        </span>
      </button>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col h-dvh bg-bg-white">
        <div
          ref={headerRef}
          className="fixed top-0 left-0 right-0 z-10"
        >
          <HeaderIconL className=""
            title="알림"
            icon={home}
            onIconClick={returnHome}
          />
          <div className="flex border-b border-border-subtle px-[16px]">
            <TabButton tabKey="event" label="이벤트" hasUnread={hasUnreadEvent} />
            <TabButton tabKey="normal" label="공지사항" hasUnread={hasUnreadNormal} />
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center text-c2 text-text-subtle">
          불러오는 중...
        </div>
      </div>
    );
  }

  const isEventTab = activeTab === "event";
  const currentList = isEventTab ? eventNotices : normalNotices;

  return (
    <div className="flex flex-col h-dvh bg-white">
      {/* 상단 헤더 */}
      <div
        ref={headerRef}
        className="fixed top-0 left-0 right-0 z-10"
      >
        <HeaderIconL className=""
          title="알림"
          icon={home}
          onIconClick={returnHome}
        />
        <div className="flex border-b border-border-subtle px-[16px]">
          <TabButton tabKey="event" label="이벤트" hasUnread={hasUnreadEvent} />
          <TabButton tabKey="normal" label="공지사항" hasUnread={hasUnreadNormal} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto" style={{ paddingTop: headerSpace }}>
        {/* --- 이벤트 섹션 --- */}
        {/* <section className="px-[16px] pt-[16px]">
          <div className="flex items-center justify-between pb-[8px]">
            <span className="text-t3">
              이벤트 알림
            </span>
            <div className="flex items-end text-b1 text-text-subtle cursor-pointer" onClick={goEventList}>
              전체 보기
              <img src={right} alt="오른쪽" />
            </div>
          </div> */}
        {isEventTab ? (
          <>
          {eventNotices.length > 0 ? (
            <ul className="space-y-[8px] pt-[24px] pb-[32px]">
              {eventNotices.map((notice) => {
                const isUnread = unreadNoticeNos.includes(Number(notice.notice_no)); //읽음 여부
                return (
                  <ListNoti
                    key={notice.notice_no}
                    notice={notice}
                    isUnread={isUnread}
                    onClick={handleClickNotice}
                    formatRelativeTime={formatRelativeTime}
                  />
                );
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center justify-center pt-[220px]">
              <img src={error} alt="error" />
              <p className="text-b2 text-text-subtler text-center pt-[16px]">
                최근 30일동안 받은 알림이 없어요
              </p>
            </div>
          )}
        {/* </section>

        <div className="border-border-subtle bg-surface-light-subtle h-[12px]"></div> */}

        {/* --- 공지사항 섹션 --- */}
        {/* <section className="px-[16px] pt-[16px]">
          <div className="flex items-center justify-between pb-[8px]">
            <span className="text-t3">
              공지사항
            </span>
            <div className="flex items-end text-b1 text-text-subtle cursor-pointer" onClick={goNoticeList}>
              전체 보기
              <img src={right} alt="오른쪽" />
            </div>
          </div> */}
        </>
        ) : (
        <>
          {normalNotices.length > 0 ? (
            <ul className="space-y-[8px] pt-[24px]">
              {normalNotices.map((notice) => {
                const isUnread = unreadNoticeNos.includes(Number(notice.notice_no)); //읽음 여부
                return (
                  <ListNoti
                    key={notice.notice_no}
                    notice={notice}
                    isUnread={isUnread}
                    onClick={handleClickNotice}
                    formatRelativeTime={formatRelativeTime}
                  />
                );
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center justify-center pt-[220px]">
              <img src={error} alt="error" />
              <p className="text-b2 text-text-subtler text-center pt-[16px]">
                등록된 공지사항이 없습니다.
              </p>
            </div>
          )}
        {/* </section> */}
      {/* </div> */}
      </>
      )}
      </div>
    </div>
  );
};

export default AdsAlarmList;
