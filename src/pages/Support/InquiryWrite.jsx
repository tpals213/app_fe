// src/pages/AdsSupport/AdsInquiryWrite.jsx
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import SupportTabs from "../MyPage/components/SupportTabs";
import { SingleButton, BorderButton, FillButton } from "../../assets/components/ButtonGroup";
import { HeaderIconL } from "../../assets/components/HeaderGroup";
import left from "../../assets/icons/Arrow/left.svg";
import { useFixedLayout } from "../../hooks/useFixedLayout";
import { SelectBoxB } from "../../assets/components/SelectGroup";
import PlaceholderB from "../../assets/components/PlaceholderB";
import Placeholder from "../../assets/components/Placeholder";
import img_delete from "../../assets/icons/System/delete.svg";
import checkOn from "../../assets/icons/Select/check_checked.svg";
import checkOff from "../../assets/icons/Select/check_unchecked.svg";

const API = process.env.REACT_APP_FASTAPI_ADS_URL;

const INQUIRY_TYPES = [
  "결제 · 환불 문의",
  "요금제 · 구독(변경 · 해지) 문의",
  "회원 정보 문의 / 수정 요청",
  "서비스 불편 문의",
  "기타 문의",
];

const MAX_FILES = 3;

export default function AdsInquiryWrite() {
  const navigate = useNavigate();
  const { headerRef, headerSpace } = useFixedLayout();
  const user_id = localStorage.getItem("user_id");
  const store_business_number = localStorage.getItem("store_business_number");

  // 기본값은 로그인 정보/스토어 정보에서 가져오면 더 좋음
  const [name, ] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [inquiryType, setInquiryType] = useState("");
  const [isTypeSheetOpen, setIsTypeSheetOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [agree, setAgree] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const [files, setFiles] = useState([]); // File[]
  const fileInputRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);


  const handleFileButtonClick = () => {
    if (files.length >= MAX_FILES) {
      alert(`첨부 파일은 최대 ${MAX_FILES}개까지만 가능합니다.`);
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;
    const remain = MAX_FILES - files.length;
    const sliced = selected.slice(0, remain);
    setFiles((prev) => [...prev, ...sliced]);
    e.target.value = "";
  };

  const handleRemoveFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    if (!inquiryType) {
      alert("문의 종류를 선택해주세요.");
      return false;
    }
    if (!title.trim()) {
      alert("문의 제목을 입력해주세요.");
      return false;
    }
    if (!content.trim()) {
      alert("문의 내용을 입력해주세요.");
      return false;
    }
    if (!email.trim()) {
      alert("이메일을 입력해주세요.");
      return false;
    }
    if (!phone.trim()) {
      alert("휴대폰 번호를 입력해주세요.");
      return false;
    }
    if (!agree) {
      alert("개인정보 수집 및 이용에 동의해주세요.");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (submitting) return;
    if (!validate()) return;

    const fd = new FormData();

    // 선택 사항: 로그인된 유저 id가 있으면 같이 보내기
    if (user_id) {
      fd.append("user_id", user_id); // 백엔드: Optional[int] = Form(None)
    }
    
    fd.append("name", name.trim());
    fd.append("email", email.trim());
    fd.append("phone", phone.trim());
    fd.append("category", inquiryType);
    fd.append("title", title.trim());
    fd.append("content", content.trim());
    fd.append("consent_personal", agree ? "1" : "0");
    
    if (files[0]) fd.append("file1", files[0]);
    if (files[1]) fd.append("file2", files[1]);
    if (files[2]) fd.append("file3", files[2]);

    try {
      setSubmitting(true);
      const res = await axios.post(`${API}/help/`, fd, {
        // headers: { "Content-Type": "multipart/form-data" },
        timeout: 15000,
        validateStatus: () => true,
      });

      if (res.status >= 200 && res.status < 300) {
        alert("문의가 접수되었습니다. 빠른 시일 내에 답변드리겠습니다.");
        navigate(-1); // 뒤로가기 or 나의 문의 내역으로 변경 가능
      } else {
        const msg =
          res.data?.detail ||
          res.data?.message ||
          "문의 접수에 실패했습니다. 잠시 후 다시 시도해주세요.";
        alert(msg);
      }
    } catch (e) {
      alert("네트워크 오류로 문의를 접수하지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleHome = () => {
    navigate("/ads/main", { state: { tab: "mypage" }});
  }

  const goMyInquiry = () => {
    navigate("/ads/inquiry/history", { state: { user_id, store_business_number }});
  }

  return (
    <div className="flex flex-col h-dvh bg-surface-default">
      {/* 헤더 */}
      <div ref={headerRef} className="fixed top-0 left-0 right-0 z-10">
        <HeaderIconL
          icon={left}
          onIconClick={handleHome}
          title="고객지원"
        />
        <SupportTabs />
      </div>

      {/* 상단 탭 (자주묻는질문 / 1:1문의 / 고객센터) */}
      <div className="px-[16px]" style={{ paddingTop: headerSpace }}>        

        {/* 스크롤 영역 */}
        <div className="flex-1 overflow-y-auto px-[16px] pb-[120px]">
          <div className="flex items-center justify-between pt-[16px] pb-[24px]">
            <h2 className="text-t2 text-text-subtle">1:1 문의</h2>
            <button className="text-b2 text-text-subtle underline" onClick={goMyInquiry} >나의 문의 내역</button>
          </div>

          {/* 문의 종류 */}
          <div className="pb-[24px]">
            <p className="text-c2 text-text-subtle pb-[6px]">문의 종류</p>
            <SelectBoxB
              value={inquiryType}
              placeholder="문의 종류를 선택해주세요"
              isOpen={isTypeSheetOpen}
              onClick={() => setIsTypeSheetOpen(true)}
            />
          </div>
          {isTypeSheetOpen && (
            <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40">
              {/* 바깥 터치 시 닫기 */}
              <button
                type="button"
                className="flex-1 w-full"
                onClick={() => setIsTypeSheetOpen(false)}
              />

              <div className="bg-surface-light-white rounded-t-[30px] overflow-hidden px-[20px]">
                <div className="pt-[20px] pb-[24px]">
                  <p className="text-t2 text-text-default">문의 종류</p>
                </div>

                {/* 항목 리스트 */}
                <div className="space-y-[22px] pb-[8px]">
                  {INQUIRY_TYPES.map((item) => {
                    const selected = inquiryType === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setInquiryType(item);
                          setIsTypeSheetOpen(false);
                        }}
                        className={
                          "w-full text-left text-b1 " +
                          (selected
                            ? "text-primary-600"
                            : "text-text-default")
                        }
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 내용 */}
          <div className="">            
            <PlaceholderB
              label="제목"
              placeholder="텍스트를 입력해주세요"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              rightIconMode="static"
            />
            <Placeholder
              label=""
              size="large"
              placeholder="문의 내용에 이메일, 주소, 휴대폰 번호 등 개인정보가 노출되지 않도록 주의해주세요."
              maxLength={100}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          {/* 첨부 파일 */}
          <div className="py-[16px]">
            <div className="flex items-center justify-between pb-[24px]">
              <p className="text-t4 text-text-subtle">첨부 파일</p>
            </div>

            <BorderButton onClick={handleFileButtonClick}>
              첨부하기
            </BorderButton>

            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/jpeg,image/png"
              multiple
              onChange={handleFileChange}
            />

            {files.length > 0 && (
              <div className="flex gap-[8px] flex-wrap">
                {files.map((file, idx) => {
                  const url = URL.createObjectURL(file);
                  return (
                    <div
                      key={idx}
                      className="relative w-[101.3px] h-[101.3px] rounded-[12px] overflow-hidden border border-border-default"
                    >
                      <img
                        src={url}
                        alt={`첨부파일${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(idx)}
                        className="absolute top-[8px] right-[8px] rounded-full bg-surface-white-dimmed_80 flex items-center justify-center"
                      >
                        <img src={img_delete} alt="삭제" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-[24px] text-c2 text-text-subtler">
              최대 3개까지 추가 가능해요.<br />
              파일 형식은 jpg,jpeg,png만 가능해요.<br/>
              1개당 최대 3MB, 총 10MB 까지 등록이 가능해요.
            </div>
          </div>

          {/* 이메일 */}          
          <div className="mb-[16px]">
            <PlaceholderB
              label="이메일"
              required
              value={email}
              placeholder="wizMarket@wizmarket.com"
              rightIconMode="static"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* 휴대폰 번호 */}
          <div className="mb-[16px]">            
            <PlaceholderB
              label="휴대폰 번호"
              required
              value={phone}
              placeholder="010-0000-0000"
              rightIconMode="static"
              onChange={(e) => setPhone(e.target.value)}
            />            
            <p className="pt-[8px] text-c2 text-text-subtler">
              확인이 필요할 경우 연락드릴 번호가 필요합니다.
            </p>
          </div>

          {/* 개인정보 동의 */}
          <div className="flex items-center justify-between py-[12px]">
            <button
              type="button"
              onClick={() => setAgree((v) => !v)}
              className="flex items-center gap-[8px]"
            >
              <img
                src={agree ? checkOn : checkOff}
                alt="동의 여부"
              />
              <span className="text-b1 text-text-default">
                (필수) 개인정보 수집 및 이용 동의
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="text-c2 text-text-primary"
            >
              자세히
            </button>
          </div>

          <div className="rounded-[12px] bg-surface-light-subtle px-[16px] py-[12px]">
            <p className="text-c1 text-text-subtle">
              게시물 작성 시 유의사항
            </p>
            <p className="text-c2 text-text-subtler">
              산업안전보호법에 따른 고객 응대 근로자 보호조치에 의거하여 폭언, 욕설 등이 포함된 내용은 상담이 제한될 수 있습니다.
            </p>
          </div>
        </div>

        {showGuide && (
            <>
              <div
                className="fixed inset-0 z-20 bg-surface-dark-dimmed_60"
                onClick={() => setShowGuide(false)}
              />

              <div className="fixed left-0 right-0 bottom-0 z-50">
                <div className="bg-surface-light-white rounded-t-[30px] px-[20px] pt-[16px] pb-[20px] max-h-[80vh] flex flex-col">
                  <div ref={headerRef} className="flex items-center justify-between pb-[12px]">
                    <p className="text-t2 text-text-default">
                      개인정보 수집 및 이용 동의
                    </p>
                  </div>

                  {/* 스크롤 박스 (아래 버튼 높이만큼 여유) */}
                  <div className="flex-1 overflow-y-auto pb-[72px]">
                    <div className="text-b2 text-text-subtler">
                      <p>
                        개인정보 수집·이용 동의서<br />
                        제이예스 주식회사(이하 '회사'라 합니다)는 고객님의 개인정보를 중요시하며, 
                        "정보통신망 이용촉진 및 정보보호에 관한 법률","개인정보보호법" 등 관련 법규를 준수하고 있습니다.
                        <br />
                        <br />
                        1. 개인정보 수집 및 이용 목적<br />
                        - 고객 문의에 대한 답변 전달
                        <br />
                        <br />
                        2. 수집하는 개인정보 항목<br />
                        - 필수 항목 : 이름, 휴대폰번호, 이메일, 문의유형, 제목, 문의내용
                        <br />
                        <br />
                        3. 개인정보의 보유 및 이용기간<br />
                        이용자의 개인정보는 수집•이용에 대한 동의를 철회하거나 삭제를 요청할 경우 
                        또는 개인정보의 수집•이용 목적이 달성되면 지체없이 파기됩니다. 
                        다만, 회사는 관계법령의 규정에 의하여 보존할 필요가 있는 경우는 
                        해당 법령에서 정한 바에 의하여 개인정보를 보관할 수 있습니다.
                        <br />
                        - 보존 항목 : 이름, 휴대폰번호, 이메일<br />
                        - 보존 근거 : 전자상거래 등에서의 소비자보호에 관한 법률(소비자의 불만 또는 분쟁처리에 관한 기록)<br />
                        - 보존 기간 : 3년
                        <br />
                        <br />
                        4. 동의를 거부할 권리 및 동의 거부에 따른 불이익 <br/>
                        이용자는 본 서비스의 개인정보 수집•이용 등에 대한 동의를 거부할 수 있으나, 
                        필수항목 수집•이용에 대한 동의 거부 시 본 서비스를 이용할 수 없습니다.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="fixed bottom-0 left-0 right-0 z-[60] px-[20px]">
                <FillButton onClick={() => setShowGuide(false)}>
                  확인
                </FillButton>
              </div>
            </>
          )}
      
        {/* 하단 고정 버튼 */}
        <div className="fixed left-0 right-0 bottom-0">
          <SingleButton onClick={handleSubmit} disabled={submitting || !agree}>
            {submitting ? "접수 중..." : "등록하기"}
          </SingleButton>
        </div>
      </div>

      
    </div>
    
  );
}
