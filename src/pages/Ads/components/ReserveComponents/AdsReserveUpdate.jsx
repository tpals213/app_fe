// src/pages/Ads/components/ReserveComponents/AdsReserveUpdate.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

import { HeaderIconL } from "../../../../assets/components/HeaderGroup";
import left from "../../../../assets/icons/Arrow/left.svg";
import { SplitRowHalf } from "../../../../assets/components/ButtonGroup";
import { useFixedLayout } from "../../../../hooks/useFixedLayout";

import Reserve1 from "./Reserve1";
import Reserve2 from "./Reserve2";
import Reserve3 from "./Reserve3";

// 공통 유틸
const formatDateLocal = (date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const koreanToEnglishDayMap = {
  월: "Mon",
  화: "Tue",
  수: "Wed",
  목: "Thu",
  금: "Fri",
  토: "Sat",
  일: "Sun",
};

const STRAIGHT_OPTIONS = [
  {
    key: "gallery",
    title: "내 사진으로 이미지 생성",
    desc: "내 사진을 업로드에서 이미지를 만드는 화면으로 이동",
  },
  {
    key: "ai_manual",
    title: "AI 마케팅 생성",
    desc: "AI가 만들어주는 마케팅 이미지를 생성하는 화면으로 이동",
  },
  {
    key: "ai_auto",
    title: "즉시 생성",
    desc: "추천 설정으로 이미지를 바로 생성하는 화면으로 이동",
  },
  {
    key: "none",
    title: "바로가기 없이 알림만 받기",
    desc: "",
  },
];

const AdsReserveUpdate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const initialData = location.state?.initialData ?? null;

  const { headerRef, footerRef, headerSpace, bottomSpace } = useFixedLayout();

  // initialData 없으면 안내 후 메인으로
  useEffect(() => {
    if (!initialData) {
      alert("잘못된 접근입니다.");
      navigate("/ads/main", { state: { tab: "reserve" } });
    }
  }, [initialData, navigate]);

  // ───────── state (항상 훅 먼저!) ─────────
  const [title, setTitle] = useState(() => initialData?.title ?? "");

  const [repeatCycle, setRepeatCycle] = useState(
    initialData?.repeat_type ?? ""
  );

  const [repeatCount, setRepeatCount] = useState(() => {
    if (initialData) return initialData.repeat_count ?? 0;
    return 0;
  });

  const [start, setStart] = useState(
    initialData?.start_date ? new Date(initialData.start_date) : null
  );
  const [end, setEnd] = useState(
    initialData?.end_date ? new Date(initialData.end_date) : null
  );

  const [selectedWeekdays, setSelectedWeekdays] = useState(() => {
    if (!initialData?.weekly_days) return [];
    const engToKo = {
      Mon: "월",
      Tue: "화",
      Wed: "수",
      Thu: "목",
      Fri: "금",
      Sat: "토",
      Sun: "일",
    };
    return initialData.weekly_days.map((eng) => engToKo[eng] || eng);
  });

  const [selectedDates, setSelectedDates] = useState(
    initialData?.monthly_days ?? []
  );

  const [timeSelections, setTimeSelections] = useState(() =>
    initialData?.repeat_type === "daily" ? initialData.upload_times ?? [] : []
  );
  const [repeatTime, setRepeatTime] = useState(() =>
    initialData?.repeat_type === "daily"
      ? ""
      : initialData?.upload_times?.[0] ?? ""
  );

  const [straightKey, setStraightKey] = useState(() => {
    if (!initialData?.straight) return null;
    const byKey = STRAIGHT_OPTIONS.find(
      (o) => o.key === initialData.straight
    );
    if (byKey) return byKey.key;
    const byTitle = STRAIGHT_OPTIONS.find(
      (o) => o.title === initialData.straight
    );
    return byTitle?.key ?? null;
  });

  const [openMonthlyCalendar, setOpenMonthlyCalendar] = useState(false);

  // daily일 때 timeSelections 길이 맞추기
  useEffect(() => {
    if (repeatCycle !== "daily") return;
    setTimeSelections((prev) => {
      const next = prev.slice(0, repeatCount);
      while (next.length < repeatCount) next.push("");
      return next;
    });
  }, [repeatCount, repeatCycle]);

  const getEffectiveRepeatCount = () => {
    if (repeatCycle === "daily") return repeatCount;
    if (repeatCycle === "weekly") return selectedWeekdays.length;
    if (repeatCycle === "monthly") return selectedDates.length;
    return 0;
  };

  // ───────── validation & payload ─────────
  const hasStep1 = () => title.trim().length > 0 && title.trim().length <= 20;

  const hasStep2 = () => {
    if (!start || !end) return false;
    if (!repeatCycle) return false;

    if (repeatCycle === "daily") {
      const rc = Number(repeatCount);
      if (!rc || rc < 1) return false;

      const arr = timeSelections.slice(0, rc);
      if (arr.length < rc) return false;
      if (arr.some((t) => !t)) return false;
      return true;
    }

    if (repeatCycle === "weekly") {
      if (selectedWeekdays.length < 1) return false;
      if (!repeatTime) return false;
      return true;
    }

    if (repeatCycle === "monthly") {
      if (selectedDates.length < 1) return false;
      if (!repeatTime) return false;
      return true;
    }

    return false;
  };

  const hasStep3 = () => !!straightKey;

  const buildUploadTimes = () => {
    if (repeatCycle === "daily") {
      return timeSelections.slice(0, repeatCount).filter(Boolean);
    }
    return [repeatTime];
  };

  const buildWeeklyDays = () => {
    if (repeatCycle !== "weekly") return null;
    return selectedWeekdays.map((day) => koreanToEnglishDayMap[day]);
  };

  const buildMonthlyDays = () => {
    if (repeatCycle !== "monthly") return null;
    return selectedDates;
  };

  // ───────── API ─────────
  const handleUpdate = async () => {
    if (!hasStep1() || !hasStep2() || !hasStep3()) {
      alert("모든 예약 정보를 입력해주세요.");
      return;
    }

    const payload = {
      reserve_id: initialData.reserve_id,
      user_id: localStorage.getItem("user_id"),
      title: title.trim(),
      start_date: formatDateLocal(start),
      end_date: formatDateLocal(end),
      repeat_type: repeatCycle,
      repeat_count: getEffectiveRepeatCount(),
      upload_times: buildUploadTimes(),
      weekly_days: buildWeeklyDays(),
      monthly_days: buildMonthlyDays(),
      straight: straightKey,
    };

    try {
      await axios.post(
        `${process.env.REACT_APP_FASTAPI_ADS_URL}/reserve/update`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );
      alert("예약이 수정되었습니다.");
      navigate("/ads/main", { state: { tab: "reserve" } });
    } catch (err) {
      console.error("예약 수정 실패:", err);
      alert("예약 수정에 실패했습니다.");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("해당 예약을 삭제하시겠습니까?")) return;

    try {
      await axios.post(
        `${process.env.REACT_APP_FASTAPI_ADS_URL}/reserve/delete`,
        { reserve_id: initialData.reserve_id },
        { headers: { "Content-Type": "application/json" } }
      );
      alert("예약이 삭제되었습니다.");
      navigate("/ads/main", { state: { tab: "reserve" } });
    } catch (err) {
      console.error("예약 삭제 실패:", err);
      alert("예약 삭제에 실패했습니다.");
    }
  };

  const handleBack = () => {
    navigate("/ads/main", { state: { tab: "reserve" } });
  };

  // initialData 없을 때 보여줄 최소 UI (훅 호출 후 분기라서 OK)
  if (!initialData) {
    return (
      <div className="min-h-screen flex flex-col">
        <div ref={headerRef} className="fixed top-0 left-0 right-0 z-10">
          <HeaderIconL
            icon={left}
            onIconClick={handleBack}
            title="예약 알림 설정"
          />
        </div>
        <div
          className="flex-1 flex items-center justify-center text-b1 text-text-subtler"
          style={{ paddingTop: headerSpace }}
        >
          예약 정보를 불러오고 있습니다…
        </div>
      </div>
    );
  }

  // ───────── 메인 렌더 ─────────
  return (
    <div className="min-h-screen flex flex-col">
      <div ref={headerRef} className="fixed top-0 left-0 right-0 z-10">
        <HeaderIconL
          icon={left}
          onIconClick={handleBack}
          title="예약 알림 설정"
        />
      </div>

      <div
        className="flex-1 overflow-auto"
        style={{ paddingTop: headerSpace, paddingBottom: bottomSpace }}
      >
        <Reserve1 title={title} setTitle={setTitle} hasStep1={hasStep1} />

        <div className="py-[16px]">
          <div className="bg-bg-white-subtle h-[16px]" />
        </div>

        <Reserve2
          repeatCycle={repeatCycle}
          setRepeatCycle={setRepeatCycle}
          repeatCount={repeatCount}
          setRepeatCount={setRepeatCount}
          start={start}
          end={end}
          setStart={setStart}
          setEnd={setEnd}
          selectedWeekdays={selectedWeekdays}
          setSelectedWeekdays={setSelectedWeekdays}
          selectedDates={selectedDates}
          setSelectedDates={setSelectedDates}
          timeSelections={timeSelections}
          setTimeSelections={setTimeSelections}
          repeatTime={repeatTime}
          setRepeatTime={setRepeatTime}
          openRepeatOptionSheet={false}
          setOpenRepeatOptionSheet={() => {}}
          openMonthlyCalendar={openMonthlyCalendar}
          setOpenMonthlyCalendar={setOpenMonthlyCalendar}
        />

        <div className="py-[16px]">
          <div className="bg-bg-white-subtle h-[16px]" />
        </div>

        <Reserve3 straightKey={straightKey} setStraightKey={setStraightKey} />
      </div>

      <div ref={footerRef} className="fixed left-0 right-0 bottom-0 bg-white">
        <SplitRowHalf
          leftText="삭제"
          leftType="border"
          onLeft={handleDelete}
          rightText="수정"
          onRight={handleUpdate}
          rightDisabled={!hasStep1() || !hasStep2() || !hasStep3()}
        />
      </div>
    </div>
  );
};

export default AdsReserveUpdate;
