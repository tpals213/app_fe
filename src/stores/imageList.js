// useImageListStore.js
import { create } from 'zustand';

const imageList = create((set, get) => ({
    imageListMap: {},

    // 이미지 리스트 조회
    getImageList: (storeBusinessNumber) => {
        return get().imageListMap?.[storeBusinessNumber] || null;
    },

    // 이미지 리스트 저장
    setImageList: (storeBusinessNumber, images) => {
        set((state) => ({
            imageListMap: {
                ...state.imageListMap,
                [storeBusinessNumber]: images,
            },
        }));
    },

    // 선택적으로 전체 초기화 함수도 가능
    clearImageList: () => {
        set({ imageListMap: {} });
    },
}));

export default imageList;
