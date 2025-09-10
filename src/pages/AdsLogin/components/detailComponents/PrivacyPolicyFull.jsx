// src/pages/Ads/components/PrivacyPolicyFull.jsx
import React from "react";

export default function PrivacyPolicyFull() {
  return (
    <article className="prose prose-sm max-w-none">
      <header className="mb-4">
        <h2 className="text-lg font-bold">WizMarket 개인정보처리방침 (최종안 v1)</h2>
        <p className="text-xs text-gray-500">본 개인정보처리방침은 제이예스 주식회사(이하 “회사”)가 제공하는 WizMarket(이하 “서비스”)에 적용됩니다.</p>
      </header>

      <section>
        <h3 className="font-semibold">1. 총칙</h3>
        <p>
          회사는 회원의 개인정보를 소중히 보호하며, 수집·이용 목적과 보유 기간, 제3자 제공 및 위탁, 이용자의 권리 행사 방법 등을 본 방침에 명확히 안내합니다.
          회사는 서비스 제공에 필요한 최소한의 개인정보만을 처리합니다.
        </p>
      </section>

      <section>
        <h3 className="font-semibold py-2">2. 처리하는 개인정보의 항목 및 수집 방법</h3>
        <h4 className="font-medium mt-2">2-1. 수집 항목(필수/선택)</h4>
        <ul className="list-disc pl-5">
          <li>
            회원가입/로그인(간편가입·OAuth)
            <ul className="list-[circle] pl-5">
              <li>(필수) 외부 인증 제공자 식별자(예: sub/subject), 연동 계정 식별 정보(이메일/프로필 등 제공 동의 시), 휴대전화 본인인증 결과(CI/DI, 인증 시각, 통신사) — 간편가입 제공자: Google, Apple, Kakao, Naver</li>
              <li>(선택) 이름/닉네임, 프로필 이미지, 사업자등록정보(상호, 대표자명, 사업자번호, 주소)</li>
              <li>회사는 별도의 ID/비밀번호를 발급·저장하지 않으며, 외부 인증(OAuth/OIDC) 및 KCB 본인인증을 사용합니다.</li>
            </ul>
          </li>
          <li>
            결제/정산
            <ul className="list-[circle] pl-5">
              <li>결제 수단 식별 정보(카드사/간편결제 식별자, 거래승인번호, 결제계정 ID 등), 청구/환불 이력, 세금계산서 정보(사업자명, 번호, 주소)</li>
              <li>※ 결제는 PG사를 통해 처리되며, 카드번호 등 민감 정보는 회사가 직접 보관하지 않습니다.</li>
            </ul>
          </li>
          <li>
            서비스 이용
            <ul className="list-[circle] pl-5">
              <li>접속 일시, IP, 기기/브라우저 정보, 쿠키·유사 식별자, 토큰 부여·차감 이력, 생성/업로드 파일 메타데이터(파일명/포맷/용량/해시), 채널 연동 정보(채널 계정 식별자, 액세스/갱신 토큰—암호화 저장), 오류/크래시 로그</li>
            </ul>
          </li>
          <li>고객센터/권리침해 신고: 문의·신고 내용, 연락처, 증빙자료(권리 증명서류, 위임장 등)</li>
          <li>이벤트/프로모션(선택): 참여 내역, 배송지(경품), 수령자 정보</li>
          <li>법령상 보관: 전자상거래 등 소비자보호 관련 기록(계약·결제·민원 등)</li>
        </ul>

        <h4 className="font-medium mt-2">2-2. 수집 방법</h4>
        <ul className="list-disc pl-5">
          <li>회원가입/로그인 시 외부 인증 제공자(OAuth/OIDC: Google, Apple, Kakao, Naver) 동의 화면을 통해 필요한 범위의 정보에 접근합니다. 액세스/갱신 토큰은 암호화 저장합니다.</li>
          <li>휴대전화 본인인증(KCB 연동): KCB 화면/SDK로 전환되어 진행되며, 회사는 인증 결과값(CI/DI 등)만 수신·보관합니다.</li>
          <li>서비스 이용 과정의 자동 수집(쿠키/로그), 고객센터 접수, 제휴 채널 연동 등으로 수집합니다.</li>
        </ul>

        <h4 className="font-medium mt-2">2-3. 외부 인증 제공자 연동 안내</h4>
        <p>회사는 외부 인증 제공자에 회원 개인정보를 별도 제공하지 않으며, 간편가입·로그인에 필요한 범위에서만 처리합니다. 각 제공자의 방침은 해당 사업자 기준을 따릅니다.</p>
        <p>회원은 설정 &gt; 계정에서 연동된 인증 제공자를 확인·추가·해제할 수 있으며, 계정 유지에는 최소 1개의 인증 수단이 필요합니다.</p>

        <h4 className="font-medium mt-2">2-4. 주민등록번호 처리 제한</h4>
        <p>회사는 주민등록번호 전체를 수집·저장·처리하지 않습니다. 본인확인은 KCB에서 직접 수집·처리하며, 회사는 결과값(CI/DI 등)만 처리합니다.</p>
      </section>

      <section>
        <h3 className="font-semibold py-2">3. 개인정보의 처리 목적</h3>
        <ul className="list-disc pl-5">
          <li>회원 식별 및 계약 체결·이행, 유료 서비스 제공, 토큰 관리(부여·차감·정산)</li>
          <li>결제/환불 및 회계 처리, 부정 사용 방지, 보안·안정성 확보, 오류 대응</li>
          <li>외부 채널(인스타그램·카카오톡 등) 연동 제공 및 유지</li>
          <li>고객센터 응대, 권리침해 신고 처리, 분쟁 대응</li>
          <li>서비스 품질/이용성 개선을 위한 통계·분석(익명/가명), 신규 기능 개발</li>
          <li>법령 준수 및 관계기관 요청 이행</li>
        </ul>
      </section>

      <section>
        <h3 className="font-semibold py-2">4. 보유 및 이용 기간</h3>
        <ul className="list-disc pl-5">
          <li>회원계정 정보: 탈퇴 시까지(휴면전환 시 분리 보관, 분쟁 대비 최대 3년 추가 보관 가능)</li>
          <li>계약/청약철회/결제/정산: 5년(전자상거래법)</li>
          <li>소비자 불만·분쟁처리: 3년(전자상거래법)</li>
          <li>표시/광고: 6개월(전자상거래법)</li>
          <li>접속 로그(IP 포함): 3개월(통신비밀보호법)</li>
          <li>권리침해 신고/처리 기록: 최대 1년(운영정책)</li>
          <li>채널·인증 연동 정보: 연동 종료 시 즉시 파기</li>
        </ul>
      </section>

      <section>
        <h3 className="font-semibold py-2">5. 개인정보의 제3자 제공</h3>
        <p>원칙적으로 제3자 제공을 하지 않습니다. 다만 (1) 회원 동의 (2) 법령 근거 또는 수사·감독기관의 적법한 요구가 있는 경우 예외적으로 제공할 수 있습니다.</p>
      </section>

      <section>
        <h3 className="font-semibold py-2">6. 개인정보 처리의 위탁</h3>

        {/* 표 스타일을 위해 테일윈드 유틸리티 사용 */}
        <div className="overflow-auto border rounded-md my-2">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold border-b">수탁자</th>
                <th className="px-3 py-2 text-left font-semibold border-b">위탁업무</th>
                <th className="px-3 py-2 text-left font-semibold border-b">보유·이용기간</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="px-3 py-2">나이스페이먼츠(주)</td>
                <td className="px-3 py-2">결제 처리, 환불/정산</td>
                <td className="px-3 py-2">법정 보관기간 후 파기</td>
              </tr>
              <tr className="border-b">
                <td className="px-3 py-2">Alibaba Cloud</td>
                <td className="px-3 py-2">인프라 제공 및 데이터 저장(국내 리전 기준)</td>
                <td className="px-3 py-2">회원 탈퇴·계약 종료 시 또는 위탁계약 종료 시</td>
              </tr>
              <tr className="border-b">
                <td className="px-3 py-2">[로그/모니터링 사업자(수정 필요)]</td>
                <td className="px-3 py-2">로그 수집·분석, 장애 대응</td>
                <td className="px-3 py-2">목적 달성 시</td>
              </tr>
              <tr>
                <td className="px-3 py-2">코리아크레딧뷰로(KCB)</td>
                <td className="px-3 py-2">본인확인(CI/DI 발급·검증), 연령/실명 확인</td>
                <td className="px-3 py-2">법정 보관기간 후 파기</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs text-gray-500 mt-2">
          ※ 실제 사용 중인 수탁자 명칭·연락처·국가(국외 이전 시)는 확정되는 즉시 반영합니다.
        </p>
      </section>

      <section>
        <h3 className="font-semibold py-2">7. 국외 이전에 관한 사항</h3>
        <p>
          현행 운영 기준으로 회사는 국내 리전에서만 개인정보를 처리합니다(Alibaba Cloud 국내 리전).
          향후 국외 리전 사용, 해외 인력의 원격 접근, 해외 분석·발송 도구 도입 등 국외 이전이 필요한 변경 시에는
          수령자·국가·이전 항목·목적·보유기간·동의 철회 방법 등을 사전 고지하고 동의를 받아 진행합니다.
        </p>
        <ul className="list-disc pl-5">
          <li>이전받는 자(수탁자): Alibaba Cloud (Singapore) Pte. Ltd. / Alibaba Cloud Computing Ltd.</li>
          <li>이전 국가: 해당 리전 국가(예: 싱가포르/일본/홍콩 등)</li>
          <li>이전 일시·방법: 서비스 이용 시 네트워크 전송(상시), 백업·DR 시 주기 전송</li>
          <li>이전 항목: 계정 식별자, CI/DI, 접속 로그/IP/디바이스, 토큰 이력, 업로드 메타데이터, 채널 연동 정보(암호화 저장), 오류/크래시 로그 등 최소 항목</li>
          <li>보유·이용기간: 위탁(계약) 기간 내 또는 목적 달성 시까지, 법정 보관기간 경과 후 파기</li>
          <li>동의 철회/국외 이전 중단 요청 가능(필수 인프라 변경 시 서비스 제공 제한 가능)</li>
        </ul>
      </section>

      <section>
        <h3 className="font-semibold  py-2">8. 쿠키 및 유사 기술의 이용</h3>
        <p>로그인 유지, 설정 저장, 이용 통계 분석 및 맞춤형 기능 제공을 위해 쿠키를 사용할 수 있습니다. 브라우저에서 쿠키 거부/삭제가 가능하나 일부 기능이 제한될 수 있습니다.</p>
      </section>

      <section>
        <h3 className="font-semibold  py-2">9. 개인정보의 파기 절차 및 방법</h3>
        <ul className="list-disc pl-5">
          <li>전자적 파일: 복구·재생 불가능한 방법으로 영구 삭제</li>
          <li>종이 문서: 분쇄 또는 소각</li>
          <li>법령상 보관 의무가 있는 정보는 별도 저장 후 기간 경과 시 파기</li>
        </ul>

        <h4 className="font-medium mt-2">9-1. 회원 탈퇴(계정 삭제) 시 처리</h4>
        <p>
          탈퇴 요청 시 지체 없이 파기하거나, 법령상 보관 필요 정보는 분리 보관 후 보관기간 경과 시 파기합니다.
          예: 계정 식별 정보, 프로필·연락처, OAuth/OIDC 연동 정보, 채널 연동 정보, 결제 이력 및 영수증/세금계산서 정보, 고객센터/권리침해 신고 기록, 서비스 이용 로그 등.
        </p>
        <p>
          백업 특성상 일부 정보가 일정 기간 잔존할 수 있으나, 업무상 접근이 제한되고 순환 백업·만료 정책에 따라 복구 불가 상태로 영구 삭제됩니다.
        </p>
      </section>

      <section>
        <h3 className="font-semibold  py-2">10. 이용자 및 법정대리인의 권리와 행사 방법</h3>
        <p>이용자는 개인정보에 대해 열람·정정·삭제·처리정지를 요구할 수 있습니다(신분 확인 필요). 앱/웹 설정 또는 고객센터를 통해 신청할 수 있으며, 지체 없이 조치합니다.</p>
        <p>만 14세 미만 아동은 원칙적으로 가입을 허용하지 않습니다. 불가피한 처리 시 법정대리인 동의를 받습니다.</p>
      </section>

      <section>
        <h3 className="font-semibold  py-2">11. 자동화된 처리 및 프로파일링</h3>
        <p>이미지 생성·보정 등 자동화 처리가 포함되나, 개인의 법적 권리 또는 중대한 영향을 미치는 자동 의사결정을 단독으로 수행하지 않습니다. 맞춤 기능은 통계·가명 처리된 정보를 활용합니다.</p>
      </section>

      <section>
        <h3 className="font-semibold  py-2">12. 개인정보의 안전성 확보 조치</h3>
        <ul className="list-disc pl-5">
          <li>내부관리계획 수립·시행, 최소 권한 부여, 정기 보안 교육</li>
          <li>전송구간 암호화(HTTPS/TLS), 저장 시 암호화(중요 정보), 비밀번호 일방향 해시</li>
          <li>접속기록 위·변조 방지 및 보관, 이상 징후 모니터링</li>
          <li>물리적 접근 통제(데이터센터/IaaS IAM), 백업·복구 체계</li>
          <li>수탁자 관리·감독 및 정기 점검</li>
        </ul>
      </section>

      <section>
        <h3 className="font-semibold  py-2">13. 데이터 학습 및 품질 고도화 특칙</h3>
        <p>회사는 회원의 원본 콘텐츠를 기본적으로 AI 모델 학습(재학습) 목적으로 사용하지 않습니다. 회원이 명시적으로 동의(Opt-in)한 경우에 한하여 학습 데이터로 활용하며, 언제든지 철회할 수 있습니다.</p>
      </section>

      <section>
        <h3 className="font-semibold  py-2">14. 개인정보 보호책임자(CPO) 및 담당 부서</h3>
        <ul className="list-disc pl-5">
          <li>개인정보 보호책임자(CPO): 정광재 / 실장 / slaggy@jyes.co.kr / 02-2655-9603</li>
          <li>개인정보 민원 처리 담당부서: CS / slaggy@jyes.co.kr / 02-2655-9603</li>
        </ul>
      </section>

      <section>
        <h3 className="font-semibold  py-2">15. 권리침해 구제 방법</h3>
        <ul className="list-disc pl-5">
          <li>개인정보침해신고센터(한국인터넷진흥원) 국번없이 118</li>
          <li>개인정보분쟁조정위원회</li>
          <li>대검찰청 사이버수사과</li>
          <li>경찰청 사이버범죄 신고시스템</li>
        </ul>
      </section>

      <section>
        <h3 className="font-semibold  py-2">16. 방침의 변경 및 고지</h3>
        <p>본 방침은 시행일로부터 적용됩니다. 중요 변경 시 최소 7일 전(회원에게 중대한 변경은 30일 전) 사전 고지합니다.</p>
        <p>시행일: <span className="text-gray-500">2025-09-22</span></p>
      </section>

      <section>
        <h3 className="font-semibold  py-2">17. 개인정보의 유효기간 제도(휴면계정)</h3>
        <p>12개월 이상 로그인 등 이용이 없는 회원의 개인정보를 분리 보관하며, 분리 보관 예정 30일 전에 이메일 등으로 통지합니다. 휴면 해제는 재로그인 또는 고객센터 요청으로 가능합니다.</p>
      </section>
    </article>
  );
}
