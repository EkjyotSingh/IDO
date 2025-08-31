import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface TokenListing {
  address: string;
  name: string;
  symbol: string;
  priceWei: string; // raw wei string
}

interface IdoState {
  listings: TokenListing[];
  loading: boolean;
}

const initialState: IdoState = {
  listings: [],
  loading: false,
};

const idoSlice = createSlice({
  name: "ido",
  initialState,
  reducers: {
    setListings(state, action: PayloadAction<TokenListing[]>) {
      state.listings = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
  },
});

export const { setListings, setLoading } = idoSlice.actions;
export default idoSlice.reducer;
