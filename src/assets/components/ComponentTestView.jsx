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
