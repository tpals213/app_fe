import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import danger from "../icons/warning/danger.svg";
import right from "../icons/Chevron/right_black.svg"
import home from "../icons/System/close.svg"
import error from "../icons/System/error.svg"
import { HeaderIconL } from "./HeaderGroup";
import { useFixedLayout } from "../../hooks/useFixedLayout";


const toKST = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;

  const KST_OFFSET = 9 * 60 * 60 * 1000; // 9시간(ms)
  return new Date(d.getTime() + KST_OFFSET);
};

const formatRelativeTime = (dateStr) => {
  const d = toKST(dateStr);       // UTC + 9시간
  if (!d) return "";

  const now = new Date();
  const diffMs = now.getTime() - d.getTime();

  const MINUTE = 60 * 1000;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;

  // 1분 미만
  if (diffMs < MINUTE) return "지금";

  // 1 ~ 59분
  if (diffMs < HOUR) {
    const mins = Math.floor(diffMs / MINUTE) || 1;
    return `${mins}분 전`;
  }

  // 1 ~ 23시간
  if (diffMs < 24 * HOUR) {
    const hours = Math.floor(diffMs / HOUR);
    return `${hours}시간 전`;
  }

  // 1 ~ 30일
  if (diffMs < 31 * DAY) {
    const days = Math.floor(diffMs / DAY);
    return `${days}일 전`;
  }

  // 30일 초과 → YYYY.MM.DD
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
};

const AdsAlarmList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { storeBusinessNumber, fromTab } = location.state || {};

  const { headerRef, headerSpace } = useFixedLayout();
  const [eventNotices, setEventNotices] = useState([]);
  const [normalNotices, setNormalNotices] = useState([]);
  const [unreadNoticeNos, setUnreadNoticeNos] = useState([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return (
      <div className="flex flex-col h-dvh bg-white">
        <div
          ref={headerRef}
          className="fixed top-0 left-0 right-0 z-10"
        >
          <HeaderIconL className=""
            title="알림"
            icon={home}
            onIconClick={returnHome}
          />
        </div>
        <div className="flex-1 flex items-center justify-center text-c2 text-text-subtle">
          불러오는 중...
        </div>
      </div>
    );
  }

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
    </div>

      <div className="flex-1 overflow-y-auto" style={{ paddingTop: headerSpace }}>
        {/* --- 이벤트 섹션 --- */}
        <section className="px-[16px] pt-[16px]">
          <div className="flex items-center justify-between pb-[8px]">
            <span className="text-t3">
              이벤트 알림
            </span>
            <div className="flex items-end text-b1 text-text-subtle" onClick={goEventList}>
              전체 보기
              <img src={right} alt="오른쪽" />
            </div>
          </div>

          {eventNotices.length > 0 ? (
            <ul className="space-y-[8px] pt-[24px]">
              {eventNotices.map((notice) => {
                const createdAt = notice.created_at;
                const isUnread = unreadNoticeNos.includes(Number(notice.notice_no)); //읽음 여부
                return (
                  <li
                    key={notice.notice_no}
                    className={`py-[12px] rounded-[12px] active:bg-surface-strong/5 cursor-pointer ${
                      isUnread ? "bg-surface-light-subtle" : "bg-surface-subtle"}`}
                    onClick={() => handleClickNotice(notice)}
                  >
                    <p className="text-b1 text-text-subtle line-clamp-2">
                      {notice.notice_title}
                    </p>
                    {/* <p className="mt-[4px] text-c2 text-text-subtle line-clamp-2">
                      {notice.notice_content}
                    </p> */}
                    <p className="pt-[8px] text-c2 text-text-subtler flex items-center gap-[4px]">
                      {formatRelativeTime(createdAt)}
                      {isUnread && (
                        <img src={danger} alt="읽지 않은 알림" />
                      )}
                    </p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center justify-center">
              <img src={error} alt="error" />
              <p className="text-b2 text-text-subtler text-center pt-[16px]">
                최근 30일동안 <br />받은 알림이 없어요
              </p>
            </div>
          )}
        </section>

        <div className="border-border-subtle bg-surface-light-subtle h-[12px]"></div>

        {/* --- 공지사항 섹션 --- */}
        <section className="px-[16px] pt-[16px]">
          <div className="flex items-center justify-between pb-[8px]">
            <span className="text-t3">
              공지사항
            </span>
            <div className="flex items-end text-b1 text-text-subtle" onClick={goNoticeList}>
              전체 보기
              <img src={right} alt="오른쪽" />
            </div>
          </div>

          {normalNotices.length > 0 ? (
            <ul className="space-y-[8px] pt-[24px]">
              {normalNotices.map((notice) => {
                const createdAt = notice.created_at; // 날짜 컬럼
                const isUnread = unreadNoticeNos.includes(Number(notice.notice_no)); //읽음 여부
                return (
                  <li
                    key={notice.notice_no}
                    className={`py-[12px] rounded-[12px] active:bg-surface-strong/5 cursor-pointer ${
                      isUnread ? "bg-surface-light-subtle" : "bg-surface-subtle"}`}
                    onClick={() => handleClickNotice(notice)}
                  >
                    <p className="text-b1 text-text-subtle line-clamp-2">
                      {notice.notice_title}
                    </p>
                    {/* <p className="mt-[4px] text-c2 text-text-subtle line-clamp-2">
                      {notice.notice_content}
                    </p> */}
                    <p className="pt-[8px] text-c3 text-text-subtler  flex items-center gap-[4px]">
                      {formatRelativeTime(createdAt)}
                      {isUnread && (
                        <img src={danger} alt="읽지 않은 알림" />
                      )}
                    </p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-[16px] text-c2 text-text-subtle">
              등록된 공지사항이 없습니다.
            </p>
          )}
        </section>
      </div>
    </div>
  );
};

export default AdsAlarmList;
