import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface WalletState {
  address: string | null;
  isConnected: boolean;
  chainId?: number | null;
}

const initialState: WalletState = {
  address: null,
  isConnected: false,
  chainId: null,
};

const walletSlice = createSlice({
  name: "wallet",
  initialState,
  reducers: {
    setWallet(
      state,
      action: PayloadAction<{ address: string; chainId?: number }>
    ) {
      state.address = action.payload.address;
      state.isConnected = true;
      state.chainId = action.payload.chainId ?? null;
    },
    clearWallet(state) {
      state.address = null;
      state.isConnected = false;
      state.chainId = null;
    },
  },
});

export const { setWallet, clearWallet } = walletSlice.actions;
export default walletSlice.reducer;
