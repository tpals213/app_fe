import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import axios from "axios";


const MyInfo = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const info = location.state;

  const [nickname, setNickname] = useState(info.nickname || "");
  const [phone, setPhone] = useState(info.phone?.trim() || "");
  const [gender, setGender] = useState(info.gender || "남");
  const [registerTag, setRegisterTag] = useState(info.register_tag || "");
  const [message, setMessage] = useState("")

  // 생년월일 포맷팅 함수
  // 입력값이 6자리 숫자 문자열로 가정하고, 2자리 연도, 2자리 월, 2자리 일을 추출하여 YYYY-MM-DD 형식으로 변환
  const formatBirth = (birthInput) => {
    const birthStr = birthInput?.toString().padStart(6, "0"); // 숫자든 문자든 안전하게 처리
    if (!birthStr || birthStr.length !== 6) return "";

    const year = parseInt(birthStr.slice(0, 2), 10);
    const month = birthStr.slice(2, 4);
    const day = birthStr.slice(4, 6);

    const fullYear = year <= 24 ? `20${birthStr.slice(0, 2)}` : `19${birthStr.slice(0, 2)}`;

    return `${fullYear}-${month}-${day}`;
  };



  const [birth, setBirth] = useState(formatBirth(info.birth_year));
  const [profile, setProfile] = useState(info.profile_image || "");


  // 업데이트 처리
  const handleSave = async () => {
    const formatBirthToSixDigits = (birthStr) => {
      if (!birthStr || birthStr.length !== 10) return 0;
      const year = birthStr.slice(2, 4);  // '95'
      const month = birthStr.slice(5, 7); // '03'
      const day = birthStr.slice(8, 10);  // '27'
      return Number(`${year}${month}${day}`); // 숫자 950327
    };

    const infoData = {
      user_id: localStorage.getItem("user_id"),
      nickname: nickname,
      phone: phone,
      gender: gender,
      birth_year: formatBirthToSixDigits(birth),
      profile_image: profile,
      register_tag: registerTag,
    }

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/update/user/info`,
        infoData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (response.data.success) {
        setMessage("수정 성공")
        // ✅ 로컬스토리지 동기화 (빈 값이면 제거)
        const tag = (registerTag ?? "").trim();
        if (tag) {
          localStorage.setItem("registerTag", tag);
        } else {
          localStorage.removeItem("registerTag");
        }
      }
    } catch (error) {
      console.error("요청 실패:", error);
      alert("저장 오류")
    }
    // alert("저장되었습니다.");
  };

  const goMypage = () => {
      navigate("/ads/main", { state: { tab: "mypage" } });
    };    

  return (
    <div className="min-h-screen bg-white px-3 pt-6">
      {/* 상단 헤더 */}
      <div className="flex items-center justify-start pb-6">
        <div className="pr-4">
          {/* <button onClick={() => navigate(-1)}> */}
          <button onClick={goMypage}>
            <FiArrowLeft className="text-xl text-black" />
          </button>
        </div>
        <h1 className="text-xl font-bold">내 정보 수정</h1>
      </div>

      {/* 본문 */}
      <div className="px-2">
        {/* 프로필 이미지 */}
        <div className="flex justify-center pb-6">
          <label htmlFor="profile-upload" className="cursor-pointer">
            <img
              src={profile || "/assets/profile/default_profile.png"}
              alt="프로필"
              className="w-24 h-24 rounded-full border object-cover"
            />
          </label>
          <input
            id="profile-upload"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) {
                const reader = new FileReader();
                reader.onloadend = () => {
                  setProfile(reader.result); // 이미지 미리보기
                };
                reader.readAsDataURL(file);
              }
            }}
            className="hidden"
          />
        </div>


        {/* 닉네임 */}
        <div className="pb-4">
          <label className="text-sm text-gray-600">닉네임</label>
          <input
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="w-full px-3 py-2 border rounded text-sm"
            placeholder="닉네임 입력"
          />
        </div>

        {/* 휴대폰 번호 */}
        <div className="pb-4">
          <label className="text-sm text-gray-600">휴대폰 번호</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3 py-2 border rounded text-sm"
            placeholder="010-0000-0000"
          />
        </div>

        {/* 성별 */}
        <div className="pb-4">
          <label className="text-sm text-gray-600">성별</label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="w-full px-3 py-2 border rounded text-sm"
          >
            <option value="남">남</option>
            <option value="여">여</option>
          </select>
        </div>

        {/* 생년월일 */}
        <div className="pb-6">
          <label className="text-sm text-gray-600">생년월일</label>
          <input
            type="date"
            value={birth}
            onChange={(e) => setBirth(e.target.value)}
            className="w-full px-3 py-2 border rounded text-sm"
          />
        </div>

        {/* 세부 업종 */}
        <div className="pb-4">
          <label className="text-sm text-gray-600">세부업종/주요 판매상품</label>
          <input
            value={registerTag}
            onChange={(e) => setRegisterTag(e.target.value)}
            className="w-full px-3 py-2 border rounded text-sm"
            placeholder="세부업종 입력"
          />
        </div>

        {message && (
          <div>
            <p className="text-blue-400">{message}</p>
          </div>
        )}

        {/* 저장 버튼 */}
        <button
          onClick={handleSave}
          className="w-full bg-[#654AEE] text-white py-3 rounded text-sm font-semibold"
        >
          저장하기
        </button>
      </div>

    </div>
  );
};

export default MyInfo;
