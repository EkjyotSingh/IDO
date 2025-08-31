import { configureStore } from "@reduxjs/toolkit";
import walletReducer from "../features/wallet/walletSlice";
import idoReducer from "../features/wallet/idoSlice";

export const store = configureStore({
  reducer: {
    wallet: walletReducer,
    ido: idoReducer,
  },
});

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
