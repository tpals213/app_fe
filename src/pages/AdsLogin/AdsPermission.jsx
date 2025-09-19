import React from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
// import Icon from "../../assets/image/icon/wizMarket_icon.png";
import IcContacts from "../../assets/image/permissions/ic_contacts.png";
import IcStorage from "../../assets/image/permissions/ic_storage.png";
import IcCamera from "../../assets/image/permissions/ic_camera.png";
import Icnotifications from "../../assets/image/permissions/ic_notifications.png";


const AdsPermission = ( ) => {
    const navigate = useNavigate();
    const userId = localStorage.getItem("user_id");
    const storeBusinessNumber = localStorage.getItem("store_business_number");

    const onConfirm = async () => {
        try {
            await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/login/permission/confirm`,
                {},
                { params: { user_id: userId }, headers: { "Content-Type": "application/json" } }
            );
            navigate("/ads/main", { replace: true, state: { storeBusinessNumber } });
        } catch (e) {
            console.error("permission 업데이트 실패", e);
            alert("처리 중 오류가 발생했습니다. 다시 시도해 주세요.");
        }
    };


    return (
        <div className="p-8">
            <div className="w-full bg-white ">
                {/* <div className="py-6">
                    <img
                        src={Icon}
                        alt="아이콘"
                        className=""
                    />
                </div> */}
                <div className="pb-12">
                    <h1 className="text-3xl font-bold pb-8">앱 접근 권한 안내</h1>
                    <h1 className="text-gray-400">wizMarket 서비스를 이용하기 위해서는 아래 접근 권한에 대해 허용해 주셔야 합니다.</h1>
                </div>

                <div className="space-y-4 text-sm">
                    <div className="flex items-start gap-3">
                        <img src={IcContacts} alt="연락처" />
                        <div className="font-semibold">연락처</div>
                        <div className="text-gray-600">1:1 문의 및 사용자 확인</div>
                    </div>
                    <div className="flex items-start gap-3">
                        <img src={IcStorage} alt="저장공간" />
                        <div className="font-semibold">저장공간</div>
                        <div className="text-gray-600">이미지 저장/불러오기</div>
                    </div>
                    <div className="flex items-start gap-3">
                        <img src={IcCamera} alt="카메라" />
                        <div className="font-semibold">카메라</div>
                        <div className="text-gray-600">촬영/등록</div>
                    </div>
                    <div className="flex items-start gap-3">
                        <img src={Icnotifications} alt="알림" />
                        <div className="font-semibold">알림</div>
                        <div className="text-gray-600">이벤트/시스템 알림 수신</div>
                    </div>

                    <div className="flex items-center justify-center pb-8">
                        <button
                            type="submit"
                            onClick={onConfirm}
                            id="auto-permission-btn"
                            className="w-1/2 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            확인
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdsPermission;
