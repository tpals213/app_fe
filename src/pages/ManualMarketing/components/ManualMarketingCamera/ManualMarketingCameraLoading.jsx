import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import useTokenInfo from "../../../../hooks/useTokenInfo";
import FlipNumbers from "react-flip-numbers";
// import { loadKakaoSdk } from "../../../../hooks/loadKakaoSdk";
import useStrictBackBlock from "../../../../bridges/useStrictBackBlock";

// const NEED_TOKEN_STYLES = ["배경 AI변경", "배경 AI 변경", "이미지 필터", "필터"];

const ManualMarketingCameraLoading = () => {
  const location = useLocation();
  const data = location.state;
  const navigate = useNavigate();
  const storeBusinessNumber = data.data.store_business_number
  const [stepStates, setStepStates] = useState(["idle", "idle", "idle"]);
  const style = data.style
  // const [isTokenLoading, setIsTokenLoading] = useState(style !== "배경 AI변경");

  const {
    tokenInfo,
    fetchTokenInfo,
    deductToken,
  } = useTokenInfo();

  useEffect(() => {
    if (data.custom_menu) {
      localStorage.setItem("customMenu", data.custom_menu);
    }
    const timers = [];

    const fetchData = async (timers, token) => {
      setStepStates(["loading", "idle", "idle"]);
      timers.push(setTimeout(() => setStepStates(["done", "loading", "idle"]), 1200));
      timers.push(setTimeout(() => setStepStates(["done", "done", "loading"]), 2200));

      const formData = new FormData();

      if (data.imageFile) {
        formData.append("image", data.imageFile);
      } else {
        alert("이미지 정보가 없습니다.");
        navigate(-1);
        return;
      }

      formData.append("channel", data.channel);
      formData.append("title", data.title);
      formData.append("age", data.age);
      formData.append("style", style);
      formData.append("bg_prompt", data.bg_prompt || ""); // 프롬프트가 있을 경우 저장
      formData.append("filter", data.filter || "") // 필터 index
      formData.append("category", data.category);
      formData.append("custom_menu", data.custom_menu);
      formData.append("register_tag", localStorage.getItem("registerTag"))
      formData.append("store_name", data.store_name);
      formData.append("road_name", data.road_name);
      formData.append("district_name", data.district_name);
      formData.append("main", data.main);
      formData.append("temp", data.temp);

      const userCopy = typeof data.customText === "string" ? data.customText : "";
      formData.append("custom_text", userCopy);

      try {
        const start = Date.now();
        const response = await axios.post(
          `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/manual/app/camera`,
          formData,
          // { headers: { "Content-Type": "multipart/form-data" } }
        );
        const end = Date.now();

        const elapsed = end - start;
        const MIN_DISPLAY_TIME = 3000;
        const remaining = elapsed < MIN_DISPLAY_TIME ? MIN_DISPLAY_TIME - elapsed : 0;

        // if (NEED_TOKEN_STYLES.includes(style) && response.status === 200) {
        try {
          await deductToken(token);
        } catch (err) {
          console.error("토큰 차감 실패: ", err);
        }
        // }

        // ✅ 스타일 완료 표시
        timers.push(setTimeout(() => {
          setStepStates(["done", "done", "done"]);
        }, remaining));
        // ✅ 결과 페이지로 이동
        const res = response?.data || {};
        if (res?.title === "이벤트" && !(data.customText && String(data.customText).trim()) && res?.event_title) {
          res.copyright = `제목 : ${res.event_title ?? ""} 내용 : ${res.copyright ?? ""}`;
        }
        timers.push(setTimeout(() => {
          navigate("/manual/marketing/gallery/result", {
            state: {
              state: res,
              data: data.data,
              origin: data.imageFile,
              userCopy,
            },
          });
        }, remaining + 800)); // 0.8초 보여주고 이동

      } catch (error) {
        console.error("요청 실패 (raw):", error);
        console.log("config:", error.config);
        console.log("response:", error.response);
        console.log("code:", error.code);

        const isAxios = !!error.isAxiosError;

        let detail = "";

        if (isAxios) {
          const status = error.response?.status;
          const url = error.config?.url;
          const method = error.config?.method?.toUpperCase();
          const backendDetail =
            error.response?.data?.detail ||
            error.response?.data?.message ||
            error.response?.data?.error;

          detail = [
            status ? `status: ${status}` : null,
            method && url ? `request: ${method} ${url}` : url ? `url: ${url}` : null,
            backendDetail ? `backend: ${backendDetail}` : null,
            error.code ? `code: ${error.code}` : null,
          ]
            .filter(Boolean)
            .join("\n");
        }

        const fallback =
          error?.message ||
          JSON.stringify(error.toJSON?.() || error, null, 2);

        const msg = detail || fallback;

        alert(`요청 실패\n\n${msg}`);
        navigate(-1);
      }


    };

    const tokenRun = async () => {
      // if (NEED_TOKEN_STYLES.includes(style)) {
      try {
        const total = await fetchTokenInfo();
        if (!Number.isFinite(total) || total <= 0) {
          alert("이용 가능한 토큰이 없습니다. 결제 페이지로 이동합니다.");
          return navigate("/myticket", { state: { storeBusinessNumber } });
        }

        await fetchData(timers, total);
      } catch (err) {
        console.error("토큰 검사 중 오류:", err);
        alert("토큰 정보를 불러오는 중 오류가 발생했습니다.");
        navigate("/myticket", { state: { storeBusinessNumber } });
      }
      // } else {
      //   // setIsTokenLoading(true);
      //   fetchTokenInfo()
      //     .catch(() => { })     // 실패해도 UI는 유지
      //   // .finally(() => setIsTokenLoading(false));

      //   await fetchData(timers, null);
      // }
    };

    void tokenRun()

    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //   fetchData();
  //   return () => timers.forEach(clearTimeout);
  // }, [data, navigate]);



  // ✅ JSX 밖에 renderStep 함수 선언
  const renderStep = (status, label) => {
    if (status === "loading") {
      return (
        <div className="flex items-center space-x-2 text-gray-400 text-sm">
          <div className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-purple-500 animate-spin"></div>
          <span>{label} 분석 중이에요</span>
        </div>
      );
    } else if (status === "done") {
      return (
        <div className="flex items-center space-x-2 text-purple-600 text-sm font-semibold">
          <div className="w-4 h-4 rounded-full bg-purple-500" />
          <span>{label} 분석 완료했어요!</span>
        </div>
      );
    }
    return null;
  };

  useStrictBackBlock(true);

  // 정상적인 return JSX
  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col justify-center items-center">
      <div className="text-5xl text-purple-500 pb-8 animate-bounce">
        <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0z" />
        </svg>
      </div>
      {/* {NEED_TOKEN_STYLES.includes(style) ? ( */}
      <p className="text-center font-bold text-lg pb-2">토큰 1개가 소모됩니다.</p>
      {/* ) : (
        <p className="text-center font-bold text-lg pb-2">{style}에는 토큰이 소모되지 않습니다.</p>

      )} */}
      <div className="text-center text-sm text-gray-500 pb-4">
        {/* {NEED_TOKEN_STYLES.includes(style) && (
          <> */}
        잔여 토큰
        <div className="pt-2">
          <FlipNumbers
            height={16}
            width={12}
            color="#6B21A8"
            background="transparent"
            numbers={String(tokenInfo.total)}
            play
            duration={1.3}
            perspective={80}
          />
        </div>
        {/* </>
        )} */}
      </div>
      <p className="text-center font-semibold pb-4">조금만 기다려주세요...</p>
      <p className="text-center font-bold text-lg pb-2">내 가게에 딱! 맞는</p>

      <div className="text-center font-bold text-lg space-y-1">
        {renderStep(stepStates[0], "홍보메뉴")}
        {renderStep(stepStates[1], "맞춤광고")}
        {renderStep(stepStates[2], "스타일")}
      </div>
    </div>
  );
};

export default ManualMarketingCameraLoading;
