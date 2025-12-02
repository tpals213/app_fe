import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import { HeaderIconL } from "../../assets/components/HeaderGroup";
import left from "../../assets/icons/Arrow/left.svg";
import chevronUp from "../../assets/icons/Chevron/up_black.svg";
import chevronDown from "../../assets/icons/Chevron/down_black.svg";
import { useFixedLayout } from "../../hooks/useFixedLayout";
import { SelectBoxB } from "./SelectGroup";
import up_tri from "../icons/Arrow/up_tri.svg"
import down_tri from "../icons/Arrow/down_tri.svg"

const TokenBizInfoPage = () => {
  const navigate = useNavigate();
  const fixed = useFixedLayout();

  const [openTokenInfo, setOpenTokenInfo] = useState(true);
  const [openBizInfo, setOpenBizInfo] = useState(false);

  return (
    <div
      ref={fixed.containerRef}
      className="min-h-screen bg-surface-light-white"
    >

      <main className="px-[16px] pt-[40px]">
        {/* 1) 토큰 · 결제 유의사항 */}
        <section>
          <div className="pb-[12px]">            
            <SelectBoxB
              title="토큰 ∙ 결제 유의사항"
              isOpen={openTokenInfo}
              useToggleIcon
              titleClassName="text-t4"
              onClick={() => setOpenTokenInfo((prev) => !prev)}
            >
              {/* 👇 아래 박스 안 내용 자유 영역 */}
              <div className="p-[16px] space-y-[16px] text-b2 text-text-subtle">
                {/* 구매 안내 */}
                <div className="">
                  <p className="text-c1 text-text-subtle">구매 안내</p>
                  <ul className="text-c2 text-text-subtler pl-[4px]">
                    <li className="flex items-start gap-[6px]">
                      <span className="pt-[2px] leading-[1]">•</span>
                      <span>표시된 금액은 부가가치세(VAT)가 포함된 최종 결제 금액입니다.</span>
                    </li>
                    <li className="flex items-start gap-[6px]">
                      <span className="pt-[2px] leading-[1]">•</span>
                      <span>결제가 정상적으로 완료되면 선택하신 수량의 토큰이 즉시 계정에 충전됩니다.</span>
                    </li>
                    <li className="flex items-start gap-[6px]">
                      <span className="pt-[2px] leading-[1]">•</span>
                      <span>토큰은 회원님의 계정에만 연결되며, 타인에게 양도·판매하거나 현금으로 교환할 수 없습니다.</span>
                    </li>
                    <li className="flex items-start gap-[6px]">
                      <span className="pt-[2px] leading-[1]">•</span>
                      <span>토큰은 이미지 생성 등 서비스의 유료 기능 이용 시 차감되며, 사용된 토큰은 다시 복구할 수 없습니다.</span>
                    </li>
                    <li className="flex items-start gap-[6px]">
                      <span className="pt-[2px] leading-[1]">•</span>
                      <span>토큰은 별도 안내가 없는 한 사용 기한이 없습니다. 다만 서비스 종료 또는 정책 변경이 필요한 경우, 사전 안내 후 적용됩니다.</span>
                    </li>
                    <li className="flex items-start gap-[6px]">
                      <span className="pt-[2px] leading-[1]">•</span>
                      <span>가격, 판매 구성, 프로모션은 사전 안내 후 변경될 수 있으며, 변경된 내용은 변경 이후 구매·충전분부터 적용됩니다.</span>
                    </li>
                  </ul>
                </div>

                {/* 환불 안내 */}
                <div className="">
                  <p className="text-c1 text-text-subtle">환불 안내</p>
                  <ul className="text-c2 text-text-subtler pl-[4px]">
                    <li className="flex items-start gap-[6px]">
                      <span className="pt-[2px] leading-[1]">•</span>
                      <span>환불은 이미지 생성을 하지 않은 경우 7일 이내 가능합니다.</span>
                    </li>
                    <li className="flex items-start gap-[6px]">
                      <span className="pt-[2px] leading-[1]">•</span>
                      <span>구독 갱신을 중단하면, 구독 종료 하루 전까지만 해지 처리가 가능합니다.</span>
                    </li>
                    <li className="flex items-start gap-[6px]">
                      <span className="pt-[2px] leading-[1]">•</span>
                      <span>
                        환불 규정은 플랫폼(스토어)의 정책을 따릅니다. 일부 국가/상품은 부분 환불이 불가할 수 있습니다.
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </SelectBoxB>
            </div>
        </section>

        {/* 2) 제이에스(주) 사업자 정보 */}
        <section>
          <SelectBoxB
              title="제이에스(주) 사업자 정보 보기"
              isOpen={openBizInfo}
              useToggleIcon
              titleClassName="text-t4"
              onClick={() => setOpenBizInfo((prev) => !prev)}
            >
            <div className="px-[16px] py-[12px] text-c2">
              <div className="flex pb-[16px]">
                <div className="w-[92px] text-text-subtler shrink-0">상호명</div>
                <div className="text-text-subtle">제이에스 주식회사</div>
              </div>

              <div className="flex pb-[16px]">
                <div className="w-[92px] text-text-subtler shrink-0">대표이사</div>
                <div className="text-text-subtle">정용관</div>
              </div>

              <div className="flex pb-[16px]">
                <div className="w-[92px] text-text-subtler shrink-0">사업자등록번호</div>
                <div className="text-text-subtle">113-86-30615</div>
              </div>

              <div className="flex pb-[16px]">
                <div className="w-[92px] text-text-subtler shrink-0">법인번호</div>
                <div className="text-text-subtle">110111-4121143</div>
              </div>
              <div className="flex pb-[16px]">
                <div className="w-[92px] text-text-subtler shrink-0">주소</div>
                <div className="text-text-subtle">
                  서울시 영등포구 영등포동8가 92 knk 디지털타워 606호
                </div>
              </div>

              <div className="flex">
                <div className="w-[92px] text-text-subtler shrink-0">문의전화</div>
                <div className="text-text-subtle">
                  010-5756-9604 (평일 : 10:00 ~ 17:00)
                </div>
              </div>
            </div>
          </SelectBoxB>
        </section>
      </main>
    </div>
  );
};

export default TokenBizInfoPage;
