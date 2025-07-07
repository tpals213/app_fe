import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
// import Main from "./pages/Main/Main";
import AdsModalPage from "./pages/AdsModalPage";

const Router = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/ads/admin" element={<AdsModalPage type="admin" />} />
        <Route path="/ads/fee" element={<AdsModalPage type="fee" />} />

        <Route path="/ads/login/:storeBusinessNumber" element={<AdsModalPage type="login" />} />
        <Route path="/ads/register/:storeBusinessNumber" element={<AdsModalPage type="register" />} />
        <Route path="/ads/notice" element={<AdsModalPage type="notice" />} />
        <Route path="/ads/notice/:notice_no" element={<AdsModalPage type="detail" />} />
        <Route path="/ads/notice/create" element={<AdsModalPage type="create" />} />



        <Route path="/ads/temp2/:storeBusinessNumber" element={<AdsModalPage type="temp2" />} />
        <Route path="/ads/promote/:uniqueId" element={<AdsModalPage type="promote" />} />
        <Route path="/ads/detail/insta" element={<AdsModalPage type="insta" />} />

        <Route path="/auto/marketing/prompt/loading/:storeBusinessNumber" element={<AdsModalPage type="autoPrompt" />}/>
        <Route path="/auto/marketing/:storeBusinessNumber" element={<AdsModalPage type="auto" />}/>
        <Route path="/auto/marketing/loading/:storeBusinessNumber" element={<AdsModalPage type="autoLoading" />}/>
        <Route path="/auto/marketing/result/:storeBusinessNumber" element={<AdsModalPage type="autoResult" />}/>
        <Route path="/auto/marketing/regen/loading/:storeBusinessNumber" element={<AdsModalPage type="autoRegenLoading" />}/>
        <Route path="/auto/marketing/final/:storeBusinessNumber" element={<AdsModalPage type="autoFinal" />}/>
        <Route path="/auto/marketing/update/:storeBusinessNumber" element={<AdsModalPage type="autoUpdate" />} />


        <Route path="/manual/marketing/:storeBusinessNumber" element={<AdsModalPage type="manual" />}/>
        <Route path="/manual/marketing/ai/:storeBusinessNumber" element={<AdsModalPage type="manualAI" />}/>
        <Route path="/manual/marketing/ai/loading/:storeBusinessNumber" element={<AdsModalPage type="manualAILoading" />}/>
        <Route path="/manual/marketing/ai/result/:storeBusinessNumber" element={<AdsModalPage type="manualAIResult" />}/>
        <Route path="/manual/marketing/camera/:storeBusinessNumber" element={<AdsModalPage type="camera" />}/>
        <Route path="/manual/marketing/camera/loading" element={<AdsModalPage type="cameraLoading" />}/>
        <Route path="/manual/marketing/camera/result" element={<AdsModalPage type="cameraResult" />}/>
        <Route path="/manual/marketing/camera/regen/loading" element={<AdsModalPage type="cameraRegenLoading" />}/>
        <Route path="/manual/marketing/camera/upload" element={<AdsModalPage type="cameraUpload" />}/>
        <Route path="/manual/marketing/camera/final" element={<AdsModalPage type="cameraFinal" />}/>
        <Route path="/manual/marketing/gallery/:storeBusinessNumber" element={<AdsModalPage type="gallery" />}/>

        <Route path="/mypage/:storeBusinessNumber" element={<AdsModalPage type="mypage" />} />
        <Route path="/myrecord" element={<AdsModalPage type="myrecord" />} />
        <Route path="/myticket" element={<AdsModalPage type="myticket" />} />
        <Route path="/myinfo/:storeBusinessNumber" element={<AdsModalPage type="myinfo" />} />
        <Route path="/myhistory/:storeBusinessNumber" element={<AdsModalPage type="mycalendar" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default Router;
