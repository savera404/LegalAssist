import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "@/api/axios";

/* =========================
   Types
========================= */
export interface Lawyer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  city: string;
  phoneNumber: string;
  practiceArea: string;
  bio: string;
  profilePhoto: string;
}

interface LawyerState {
  lawyers: Lawyer[];
  loading: boolean;
  error: string | null;
}

interface ApiResponse {
  success: boolean;
  count: number;
  lawyers: Lawyer[];
}

/* =========================
   Initial State
========================= */
const initialState: LawyerState = {
  lawyers: [],
  loading: false,
  error: null,
};

/* =========================
   Async Thunk
========================= */
export const fetchVerifiedLawyers = createAsyncThunk<
  Lawyer[],
  void,
  { rejectValue: string }
>("lawyers/fetchVerifiedLawyers", async (_, thunkAPI) => {
  try {
    const response = await api.get<ApiResponse>(
      "/lawyer-profile/getVerifiedLawyers", 
    );
    console.log("Fetched lawyers:", response.data);
    return response.data.lawyers;
  } catch (error: any) {
    return thunkAPI.rejectWithValue(
      error.response?.data?.message || "Failed to fetch lawyers",
    );
  }
});

/* =========================
   Slice
========================= */
const lawyerSlice = createSlice({
  name: "lawyerProfiles",
  initialState,
  reducers: {
    clearLawyerError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVerifiedLawyers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchVerifiedLawyers.fulfilled,
        (state, action: PayloadAction<Lawyer[]>) => {
        //   state.loading = false;
        //   state.lawyers = action.payload;
        console.log("FULFILLED ACTION:", action.payload);
        console.log("STATE BEFORE:", state.lawyers);

        state.loading = false;
        state.lawyers = action.payload;

        console.log("STATE AFTER:", state.lawyers);
        },
      )
      .addCase(fetchVerifiedLawyers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong";
      });
  },
});

export const { clearLawyerError } = lawyerSlice.actions;
export default lawyerSlice.reducer;
