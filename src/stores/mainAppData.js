// useAppDataStore.js
import { create } from 'zustand';

const mainAppData = create((set, get) => ({
    appDataMap: {},

    getAppData: (storeBusinessNumber, date) => {
        return get().appDataMap?.[storeBusinessNumber]?.[date] || null;
    },

    setAppData: (storeBusinessNumber, date, data) => {
        set((state) => ({
            appDataMap: {
                ...state.appDataMap,
                [storeBusinessNumber]: {
                    ...(state.appDataMap[storeBusinessNumber] || {}),
                    [date]: data,
                },
            },
        }));
    },
}));

export default mainAppData;
