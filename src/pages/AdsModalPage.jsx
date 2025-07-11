// AdsModalPage.jsx
import React from "react";
import { useParams } from "react-router-dom";

import Admin from "./Admin/Admin"

import Fee from "./Fee/Fee";
import AdsLogin from "./AdsLogin/AdsLogin";
import AdsRegister from "./AdsLogin/AdsRegister";
import AdsMain from "./Ads/components/AdsMain";
import AdsNotice from "./Notice/AdsNotice";
import AdsNoticeCreate from "./Notice/components/AdsNoticeCreate";
import AdsNoticeDetail from "./Notice/components/AdsNoticeDetail";

import AutoMarketingPromptLoading from "./AutoMarketing/components/AutoMarketingPromptLoading";
import AutoMarketing from "./AutoMarketing/AutoMarketing";
import AutoMarketingLoading from "./AutoMarketing/components/AutoMarketingLoading";
import AutoMarketingResult from "./AutoMarketing/components/AutoMarketingResult";
import AutoMarketingRegenLoading from "./AutoMarketing/components/detailComponents/AutoMarketingRegenLoading";
import AutoMarketingFinal from "./AutoMarketing/components/AutoMarketingFinal";
import AutoMarketingUpdate from "./AutoMarketing/components/AutoMarketingUpdate";

import ManualMarketing from "./ManualMarketing/ManualMarketing";
import ManualMarketingAI from "./ManualMarketing/components/ManualMarketingAI/ManualMarketingAI";
import ManualMarketingAILoading from "./ManualMarketing/components/ManualMarketingAI/ManualMarketingAILoading";
import ManualMarketingAIResult from "./ManualMarketing/components/ManualMarketingAI/ManualMarketingAIResult";

import ManualMarketingCamera from "./ManualMarketing/components/ManualMarketingCamera/ManualMarketingCamera";
import ManualMarketingCameraLoading from "./ManualMarketing/components/ManualMarketingCamera/ManualMarketingCameraLoading";
import ManualMarketingCameraResult from "./ManualMarketing/components/ManualMarketingCamera/ManualMarketingCameraResult";
import ManualMarketingCameraRegenLoading from "./ManualMarketing/components/ManualMarketingCamera/ManualMarketingCameraRegenLoading";
import ManualMarketingCameraUpload from "./ManualMarketing/components/ManualMarketingCamera/ManualMarketingCameraUpload";
import ManualMarketingCameraFinal from "./ManualMarketing/components/ManualMarketingCamera/ManualMarketingCameraFinal";
import ManualMarketingGallery from "./ManualMarketing/components/ManualMarketingGallery/ManualMarketingGallery";

import MyPage from "./MyPage/MyPage";
import MyRecord from "./MyPage/components/MyRecord";
import MyTicket from "./MyPage/components/MyTicket";
import MyCalendar from "./MyPage/components/MyCalendar";
import MyInfo from "./MyPage/components/MyInfo";
import MyUsage from "./MyPage/components/MyUsage";

const AdsModalPage = ({ type }) => {
  const { storeBusinessNumber, notice_no } = useParams();

  const handleClose = () => window.close();

  const ComponentMap = {
    admin: <Admin />,
    fee : <Fee />,

    login: <AdsLogin isOpen={true} onClose={handleClose} storeBusinessNumber={storeBusinessNumber} />,
    register: <AdsRegister />,
    main: <AdsMain isOpen={true} onClose={handleClose} storeBusinessNumber={storeBusinessNumber} />,
    notice: <AdsNotice />,
    create: <AdsNoticeCreate />,
    detail: <AdsNoticeDetail notice_no={notice_no} />,
    
    autoPrompt: <AutoMarketingPromptLoading storeBusinessNumber={storeBusinessNumber} />,
    auto: <AutoMarketing storeBusinessNumber={storeBusinessNumber} />,
    autoLoading: <AutoMarketingLoading storeBusinessNumber={storeBusinessNumber} />,
    autoResult: <AutoMarketingResult storeBusinessNumber={storeBusinessNumber} />,
    autoRegenLoading: <AutoMarketingRegenLoading storeBusinessNumber={storeBusinessNumber} />,
    autoUpdate: <AutoMarketingUpdate storeBusinessNumber={storeBusinessNumber} />,
    autoFinal : <AutoMarketingFinal storeBusinessNumber={storeBusinessNumber} />,

    manual: <ManualMarketing storeBusinessNumber={storeBusinessNumber} />,
    manualAI: <ManualMarketingAI storeBusinessNumber={storeBusinessNumber} />,
    manualAILoading: <ManualMarketingAILoading storeBusinessNumber={storeBusinessNumber} />,
    manualAIResult: <ManualMarketingAIResult storeBusinessNumber={storeBusinessNumber} />,
    camera: <ManualMarketingCamera storeBusinessNumber={storeBusinessNumber} />,
    cameraLoading: <ManualMarketingCameraLoading/>,
    cameraResult : <ManualMarketingCameraResult />,
    cameraRegenLoading: <ManualMarketingCameraRegenLoading/>,
    cameraUpload : <ManualMarketingCameraUpload />,
    cameraFinal : <ManualMarketingCameraFinal/>,
    gallery :  <ManualMarketingGallery storeBusinessNumber={storeBusinessNumber} />,

    mypage: <MyPage storeBusinessNumber={storeBusinessNumber}/>,
    myrecord: <MyRecord storeBusinessNumber={storeBusinessNumber}/>,
    myticket: <MyTicket storeBusinessNumber={storeBusinessNumber}/>,
    mycalendar: <MyCalendar storeBusinessNumber={storeBusinessNumber}/>,
    myinfo: <MyInfo storeBusinessNumber={storeBusinessNumber} />,
    myusage: <MyUsage />
  };

  return ComponentMap[type] ?? null;  // 없으면 null 반환
};

export default AdsModalPage;
