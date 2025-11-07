import React from "react";
import {
  ButtonBase, Button, FillButton, BorderButton, GrayButton,
  EmptyButton, ThinButton, TwinColumn, SplitRowHalf, SplitRowQuarter
} from "./ButtonGroup";
import {
  HeaderIconLR,
  HeaderIconL,
  HeaderIconLActionR,
  HeaderIconLIconsR,
  HeaderLeftTitleSubtitle,
} from "./HeaderGroup";
import band_mini from "../icons/Channel/band_mini.svg"

export default function ManualMarketingGallery() {
  return (
    <div className="p-4 space-y-3">
      {/* 색상 사용 예시 */}
      <div className="space-y-1 p-3 border border-spacing-2 border-[#5950FF] rounded-2xl">
        <h2 className="text-t2">Color Manual</h2>
        <hr />
        <h3 className="text-t3">텍스트</h3>
        <p className="text-default">기본 (text-default)</p>
        <p className="text-ink-subtle">보조 (text-ink-subtle)</p>
        <p className="text-ink-subtler">힌트 (text-ink-subtler)</p>
        <p className="text-primary">강조 (text-primary)</p>
        <p className="text-danger">에러 (text-danger)</p>
        <p className="text-ink-disabled">비활성 (text-ink-disabled)</p>
        <p className="bg-primary text-white px-2 rounded inline-block">반전 텍스트 (bg-primary text-white px-2 rounded)</p>

        <hr />
        <h3 className="text-t3">배경 / Surface</h3>
        <div className="bg-white text-ink p-2 rounded">화이트 베이스 (bg-white text-ink p-2 rounded)</div>
        <div className="bg-bg-subtle text-ink-subtle p-2 rounded">서브 섹션 (bg-bg-subtle text-ink-subtle p-2 rounded)</div>
        <div className="bg-white text-ink border border-border-default p-2 rounded">카드 기본 (bg-white text-ink border border-border-default p-2 rounded)</div>
        <div className="bg-muted text-ink-subtle border border-line-subtle p-2 rounded">Subtle 카드 (bg-muted text-ink-subtle border border-line-subtle p-2 rounded)</div>
        <div className="bg-primary-soft text-primary p-2 rounded">Soft 강조 (bg-primary-soft text-primary p-2 rounded)</div>
        <div className="bg-primary text-white p-2 rounded">Primary 블록 (bg-primary text-white p-2 rounded)</div>

        <hr />
        <h3 className="text-t3">Dim / Dark</h3>
        <div className="bg-dark-dim-60 text-white p-2 rounded">Dark Dim 60 (bg-dark-dim-60 text-white p-2 rounded)</div>
        <div className="bg-dark-dim-80 text-white p-2 rounded">Dark Dim 80 (bg-dark-dim-80 text-white p-2 rounded)</div>
        <div className="bg-primary-dim-60 text-white p-2 rounded">Primary Dim 60 (bg-primary-dim-60 text-white p-2 rounded)</div>
        <div className="bg-white-dim-80 text-ink p-2 rounded">White Dim 80 (bg-white-dim-80 text-ink p-2 rounded)</div>

        <hr />
        <h3 className="text-t3">버튼</h3>
        <button className="bg-btn-primary text-white px-4 py-2 rounded-lg">Primary (bg-btn-primary text-white px-4 py-2 rounded-lg)</button>
        <button className="bg-btn-secondary text-primary border border-btn-outline px-4 py-2 rounded-lg">Secondary (bg-btn-secondary text-primary border border-btn-outline px-4 py-2 rounded-lg)</button>
        <button className="border border-btn-outline text-primary px-4 py-2 rounded-lg bg-transparent">Outline (border border-btn-outline text-primary px-4 py-2 rounded-lg bg-transparent)</button>
        <button className="bg-btn-disabled text-ink-subtler px-4 py-2 rounded-lg" disabled>Disabled (bg-btn-disabled text-ink-subtler px-4 py-2 rounded-lg)</button>

        <hr />
        <h3 className="text-t3">아이콘</h3>
        <div className="space-x-3 text-b2">
          <span className="text-icon-default">● (text-icon-default)</span>
          <span className="text-icon-primary">● (text-icon-primary)</span>
          <span className="text-icon-subtle">● (text-icon-subtle)</span>
          <span className="text-icon-disabled">● (text-icon-disabled)</span>
          <span className="text-icon-danger">! (text-icon-danger)</span>
        </div>

        <hr />
        <h3 className="text-t3">보더</h3>
        <div className="border p-2 rounded">기본 (border p-2 rounded)</div>
        <div className="border border-line-subtle p-2 rounded">옅은 (border border-line-subtle p-2 rounded)</div>
        <div className="border border-line-primary p-2 rounded">Primary (border border-line-primary p-2 rounded)</div>
        <div className="border border-line-strong p-2 rounded">Strong (border border-line-strong p-2 rounded)</div>
        <div className="border border-line-white bg-dark-dim-60 text-white p-2 rounded">Dark 위 White (border border-line-white bg-dark-dim-60 text-white p-2 rounded)</div>
      </div>

      {/* 헤더 예시 */}
      <div className="space-y-1 p-3 border border-spacing-2 border-[#5950FF] rounded-2xl">
        <h2 className="text-t2">Header Group</h2>
        <HeaderIconLR title="제목 영역" leftIcon={band_mini} rightIcon={band_mini} />
        <hr />
        <HeaderIconL title="제목 영역" icon={band_mini} />
        <hr />
        <HeaderIconLActionR title="제목 영역" icon={band_mini} actionText="초기화" onAction={() => console.log("입력 클릭")} />
        <hr />
        <HeaderIconLIconsR
          title="제목 영역"
          leftIcon={band_mini}
          rightIcons={[band_mini, band_mini, band_mini]}
        />
        <hr />
        <HeaderLeftTitleSubtitle
          title="매장명을 입력해주세요"
          subtitle="주소를 입력해주세요"
          rightIcons={[<div className="w-[24px] h-[24px] rounded bg-[var(--blue-500)]" />, band_mini]}
        />
      </div>

      {/* 버튼 예시 */}
      <div className="space-y-1 p-3 border border-spacing-2 border-[#5950FF] rounded-2xl">
        <h2 className="text-t2">Button Group</h2>
        <hr />
        <ButtonBase>ButtonBase</ButtonBase>
        <hr />
        <Button
          left={band_mini}
        // right={band_mini}
        >Button (type: fill, border, gray, empty)</Button>
        <hr />
        <FillButton>FillButton / Button type="fill"</FillButton>
        <hr />
        <BorderButton>BorderButton / Button type="border"</BorderButton>
        <hr />
        <GrayButton>GrayButton / Button type="gray"</GrayButton>
        <hr />
        <EmptyButton>
          EmptyButton <span className="text-red-600">hi</span>
          / Button type="empty"
        </EmptyButton>
        <hr />
        <ThinButton>ThinButton (type: fill, border, gray, empty)</ThinButton>
        <hr />
        <TwinColumn
          topType="fill"
          topText="up"
          topLeftIcon={band_mini}
          bottomType="border"
          bottomText="down"
          bottomLeftIcon={band_mini}
        />
        <hr />
        <SplitRowHalf leftText="HalfSplit" rightText="otherHalf" />
        <hr />
        <SplitRowQuarter
          leftType="empty"
          leftText="1/4버튼"
          leftLeftIcon={band_mini}
          rightType="fill"
          rightText="SplitRowQuarter"
          rightRightIcon={band_mini}
        />
      </div>

      <hr />
    </div>
  );
}
