// stores/styleImageSlice.js
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    imageAutoList: [],
    imageManualList: [], // ✅ 수동 이미지 리스트 추가
};

const styleImageSlice = createSlice({
    name: "styleImage",
    initialState,
    reducers: {
        setStyleImageAutoList: (state, action) => {
            state.imageAutoList = action.payload;
        },
        setStyleImageManualList: (state, action) => {
            state.imageManualList = action.payload;
        },
    },
});

export const { setStyleImageAutoList, setStyleImageManualList } = styleImageSlice.actions;
export default styleImageSlice.reducer;
