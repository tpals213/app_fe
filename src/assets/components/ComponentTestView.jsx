import React from "react";
import {
  ButtonBase, Button, FillButton, BorderButton, GrayButton,
  EmptyButton, ThinButton, TwinColumn, SplitRowHalf, SplitRowQuarter
} from "./ButtonGroup";
import band_mini from "../icons/Channel/band_mini.svg"

export default function ManualMarketingGallery() {


  return (
    <div className="p-4 space-y-3">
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
      <hr />
    </div>
  );
}
