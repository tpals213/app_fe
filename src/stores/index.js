import { configureStore } from '@reduxjs/toolkit';
import addressReducer from './addressSlice';
import styleImageReducer from './styleImageSlice'

const store = configureStore({
  reducer: {
    address: addressReducer,
    styleImage: styleImageReducer,
  },
});

export default store;
