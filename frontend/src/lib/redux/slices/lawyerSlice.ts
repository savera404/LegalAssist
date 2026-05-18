import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "@/api/axios";

// 👉 Define Lawyer Type (adjust if you already have one)
export interface Lawyer {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  city: string;
  cnicNumber: string;
  licenseNumber: string;
  experience: string;
  practiceArea: string;
  cnicPicture: string;
  licensePicture: string;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  terms: boolean;

}

// 👉 State Interface
interface LawyerState {
  lawyers: Lawyer[];
  selectedLawyer: Lawyer | null;
  loading: boolean;
  error: string | null;
}

// 👉 Initial State
const initialState: LawyerState = {
  lawyers: [],
  selectedLawyer: null,
  loading: false,
  error: null,
};


// ==============================
// ✅ GET ALL LAWYERS (ADMIN)
// ==============================
export const getAllLawyers = createAsyncThunk<
  Lawyer[],
  void,
  { rejectValue: string }
>("lawyers/getAllLawyers", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get(`/admin/lawyers`);
    console.log(res);
    return res.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || "Something went wrong");
  }
});


// ==============================
// ✅ GET LAWYER BY ID
// ==============================
export const getLawyerById = createAsyncThunk<
  Lawyer,
  string,
  { rejectValue: string }
>("lawyers/getLawyerById", async (id, { rejectWithValue }) => {
  try {
    const res = await api.get(`/admin/lawyers/${id}`);
    console.log(res);
    return res.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || "Something went wrong");
  }
});


// ==============================
// ✅ VERIFY LAWYER
// ==============================
export const verifyLawyer = createAsyncThunk<
  Lawyer,
  string,
  { rejectValue: string }
>("lawyers/verifyLawyer", async (id, { rejectWithValue }) => {
  try {
    const res = await api.patch(`/admin/lawyers/${id}/verify`);
    console.log(res);
    return res.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || "Something went wrong");
  }
});


// ==============================
// ✅ SLICE
// ==============================
const lawyerSlice = createSlice({
  name: "lawyers",
  initialState,
  reducers: {

    // 👉 SELECT LAWYER (for detail page)
    setSelectedLawyer: (state, action: PayloadAction<Lawyer>) => {
      state.selectedLawyer = action.payload;
    },

    clearSelectedLawyer: (state) => {
      state.selectedLawyer = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // ==============================
      // GET ALL LAWYERS
      // ==============================
      .addCase(getAllLawyers.pending, (state) => {
        state.loading = true;
      })
      .addCase(getAllLawyers.fulfilled, (state, action) => {
        state.loading = false;
        state.lawyers = action.payload;
      })
      .addCase(getAllLawyers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error fetching lawyers";
      })


      // ==============================
      // GET LAWYER BY ID
      // ==============================
      .addCase(getLawyerById.pending, (state) => {
        state.loading = true;
      })
      .addCase(getLawyerById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedLawyer = action.payload;
      })
      .addCase(getLawyerById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error fetching lawyer";
      })


      // ==============================
      // VERIFY LAWYER
      // ==============================
      .addCase(verifyLawyer.pending, (state) => {
        state.loading = true;
      })
      .addCase(verifyLawyer.fulfilled, (state, action) => {
        state.loading = false;

        // 👉 Update in list
        const index = state.lawyers.findIndex(
          (l) => l._id === action.payload._id
        );

        if (index !== -1) {
          state.lawyers[index].isVerified = true;
        }

        // 👉 Update selected lawyer
        if (state.selectedLawyer?._id === action.payload._id) {
          state.selectedLawyer.isVerified = true;
        }
      })
      .addCase(verifyLawyer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error verifying lawyer";
      });
  },
});


// ==============================
// ✅ EXPORTS
// ==============================
export const {
  setSelectedLawyer,
  clearSelectedLawyer,
} = lawyerSlice.actions;

export default lawyerSlice.reducer;