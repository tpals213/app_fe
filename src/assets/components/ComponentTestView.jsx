import React from "react";
import {
  SingleButton, Button, FillButton, BorderButton, GrayButton,
  EmptyButton, ThinButton, TwinColumn, SplitRowHalf, SplitRowQuarter
} from "./ButtonGroup";
import {
  HeaderIconLR,
  HeaderIconL,
  HeaderIconLActionR,
  HeaderIconLIconsR,
  HeaderLeftTitleSubtitle,
} from "./HeaderGroup";
import { Chip } from "./Chip"
import Placeholder from "./Placeholder";
import { SelectCard, SelectCardWithSub } from "./SelectGroup";
import band_mini from "../icons/Channel/band_mini.svg"
import arrowleft from "../icons/Arrow/left.svg"

export default function ManualMarketingGallery() {
  return (
    <div className="p-4 space-y-3">
      {/* Select 예시 */}
      <div className="space-y-1 p-3 border border-spacing-2 border-[#5950FF] rounded-2xl bg-black">
        <h2 className="text-t3 font-bold text-white">Select 예시</h2>
        <SelectCard
          label="타이틀"
          value={"selection1"}
          onClick={() => console.log("true")}
        />

        <SelectCardWithSub
          label="타이틀"
          subLabel="서브타이틀을 입력하세요"
          value={"selection2"}
          onClick={() => console.log("true")}
        />
      </div>

      <div className="space-y-1 p-3 border border-spacing-2 border-[#5950FF] rounded-2xl">
        <h1 className="text-xl font-bold">Placeholder Test</h1>
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">placeholder 테스트</h2>
          <Placeholder
            label="타이틀"
            placeholder="텍스트를 입력해주세요"
            maxLength={20}
          />
        </section>
      </div>

      {/* Chip: 상태 필터 */}
      <div className="space-y-1 p-3 border border-spacing-2 border-[#5950FF] rounded-2xl">
        <h2 className="text-t3 font-bold">Chip 상태 샘플</h2>
        <Chip chip="a" status="selected" badgeLabel="AI 추천" label="a (status = selected, badgeLabel=AI 추천)" />
        <Chip chip="a" status="disabled" badgeLabel="AI 추천" label="a (status = disabled, badgeLabel=AI 추천)" />
        <Chip chip="d" status="selected" label="d (status = selected)" />
        <Chip chip="d" status="disabled" label="d (status = disabled)" />
      </div>

      {/* 색상 사용 예시 */}
      <div className="space-y-1 p-3 border border-spacing-2 border-[#5950FF] rounded-2xl">
        <h2 className="text-t2">Color Manual</h2>
        <hr />
        <h3 className="text-t3">텍스트</h3>
        <p className="text-text-default">기본 · text-text-default</p>
        <p className="text-text-subtle">보조 · text-text-subtle</p>
        <p className="text-text-primary">강조 · text-text-primary</p>
        <p className="text-text-danger">에러 · text-text-danger</p>
        <p className="text-text-disabled">비활성 · text-text-disabled</p>

        <hr />
        {/* Surface / Card */}
        <p className="text-t3 mt-4">Surface / Card</p>
        <div className="bg-bg-white text-text-default border border-border-default p-2 rounded">
          기본 카드 · bg-bg-white + border-border-default + text-text-default
        </div>
        <div className="bg-bg-white-subtle text-text-subtle p-2 rounded">
          서브 섹션 · bg-bg-white-subtle + text-text-subtle
        </div>
        <div className="bg-surface-light-primary-light text-text-primary p-2 rounded">
          Soft 강조 · bg-surface-light-primary-light + text-text-primary
        </div>

        <hr />
        {/* Dim / Overlay */}
        <p className="text-t3 mt-4">Dim / Overlay</p>
        <div className="bg-surface-dark-absolute-dimmed_60 text-text-white-absolute p-2 rounded">
          모달 딤 · bg-surface-dark-absolute-dimmed_60 + text-text-white-absolute
        </div>

        <hr />
        {/* Button */}
        <p className="text-t3">Button</p>
        <button className="bg-btn-primary-fill text-text-white-absolute px-3 py-1.5 rounded-lg">
          Primary · bg-btn-primary-fill + text-text-white-absolute
        </button>
        <button className="bg-btn-secondary-fill text-text-primary border border-btn-secondary-border px-3 py-1.5 rounded-lg">
          Secondary · bg-btn-secondary-fill + border-btn-secondary-border + text-text-primary
        </button>
        <button className="bg-btn-disabled-fill text-text-disabled px-3 py-1.5 rounded-lg" disabled>
          Disabled · bg-btn-disabled-fill + text-text-disabled
        </button>

        <hr />
        {/* Border */}
        <p className="text-t3 mt-4">Border</p>
        <div className="flex flex-wrap gap-2 text-b2">
          <div className="border border-border-subtle px-2 py-1 rounded">Subtle · border-border-subtle</div>
          <div className="border border-border-default px-2 py-1 rounded">Default · border-border-default</div>
          <div className="border border-border-primary px-2 py-1 rounded">Primary · border-border-primary</div>
          <div className="border border-border-darker px-2 py-1 rounded">Strong · border-border-darker</div>
          <div className="border border-border-white-absolute bg-surface-dark-absolute-dimmed_60 text-text-white-absolute px-2 py-1 rounded">
            Dark+White · border-border-white-absolute
          </div>
        </div>
      </div>

      {/* 헤더 예시 */}
      <div className="space-y-1 p-3 border border-spacing-2 border-[#5950FF] rounded-2xl">
        <h2 className="text-t2">Header Group</h2>
        <HeaderIconLR
          title="제목 영역"
          leftIcon={arrowleft}
          onLeftClick={() => alert("back")}
          rightIcon={band_mini}
          onRightClick={() => alert("right")}
        />
        <hr />
        <HeaderIconL
          title="제목 영역"
          icon={arrowleft}
          onIconClick={() => alert("action")}
        />
        <hr />
        <HeaderIconLActionR title="제목 영역" icon={band_mini} actionText="초기화" onAction={() => console.log("입력 클릭")} />
        <hr />
        <HeaderIconLIconsR
          title="제목 영역"
          leftIcon={band_mini}
          onLeftClick={() => alert("back")}
          rightIcons={[
            { icon: band_mini, onClick: () => console.log("첫번째") },
            { icon: band_mini, onClick: () => console.log("두번째") },
            { icon: band_mini, onClick: () => console.log("3") },
          ]}
        />
        <hr />
        <HeaderLeftTitleSubtitle
          title="매장명을 입력해주세요"
          subtitle="주소를 입력해주세요"
          rightIcons={[
            { icon: <div className="w-[24px] h-[24px] rounded bg-[var(--blue-500)]" />, onClick: () => console.log("옵션1") },
            { icon: band_mini, onClick: () => console.log("옵션2") },
          ]}
        />
      </div>

      {/* 버튼 예시 */}
      <div className="space-y-1 p-3 border border-spacing-2 border-[#5950FF] rounded-2xl">
        <h2 className="text-t2">Button Group</h2>
        <Button
          type="fill"
          left={band_mini}
        // right={band_mini}
        >Button (no padding box) </Button>
        <hr />
        <SingleButton
          type="border"
          onClick={() => alert("true")}
        >
          SingleButton (type: fill, border, gray, empty)
        </SingleButton>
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
          onTop={() => alert("true")}
          bottomType="border"
          bottomText="down"
          bottomLeftIcon={band_mini}
        />
        <hr />
        <SplitRowHalf
          leftText="HalfSplit"
          onLeft={() => { alert("false") }}
          rightText="otherHalf" />
        <hr />
        <SplitRowQuarter
          leftType="border"
          leftText="1/4버튼"
          leftLeftIcon={band_mini}
          onLeft={() => { alert("false") }}
          rightType="fill"
          rightText="SplitRowQuarter"
          rightRightIcon={band_mini}
        />
      </div>

      <hr />
    </div>
  );
}
