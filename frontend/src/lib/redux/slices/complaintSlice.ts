import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "@/api/axios";
import { Complaint } from "@/types/complaint";

interface ComplaintState {
  complaints: Complaint[];

  loading: boolean;
  createLoading: boolean;
  updateLoading: boolean;

  success: boolean;
  error: string | null;

  total: number;
}

/* INITIAL STATE*/

const initialState: ComplaintState = {
  complaints: [],

  loading: false,
  createLoading: false,
  updateLoading: false,
  success: false,
  error: null,

  total: 0,
};

/* CREATE COMPLAINT*/

export const createComplaint = createAsyncThunk(
  "complaints/create",
  async (formData: FormData, thunkAPI) => {
    for (const pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }
    try {
      const res = await api.post("/complaints", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Complaint created successfully:", res);

      return res.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to create complaint",
      );
    }
  },
);

/* GET MY COMPLAINTS */

export const getMyComplaints = createAsyncThunk(
  "complaints/my",
  async (_, thunkAPI) => {
    try {
      const res = await api.get("/complaints/my");
      console.log("Fetched my complaints:", res);
      return res.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch complaints",
      );
    }
  },
);

/* GET ALL COMPLAINTS (ADMIN)*/

export const getAllComplaints = createAsyncThunk(
  "complaints/all",
  async (_, thunkAPI) => {
    try {
      const res = await api.get("/complaints");
      console.log("Fetched all complaints:", res);
      return res.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch all complaints",
      );
    }
  },
);

export const updateComplaintStatus = createAsyncThunk(
  "complaints/updateStatus",
  async (
    {
      complaintId,
      status,
      adminNotes,
    }: {
      complaintId: string;
      status: string;
      adminNotes?: string;
    },
    thunkAPI,
  ) => {
    console.log(complaintId, status, adminNotes);
    try {
      const res = await api.patch(`/complaints/${complaintId}/status`, {
        status,
        adminNotes,
      });
      console.log(res);

      return res.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to update complaint",
      );
    }
  },
);

const complaintSlice = createSlice({
  name: "complaints",
  initialState,
  reducers: {
    clearComplaintError: (state) => {
      state.error = null;
    },

    clearComplaintSuccess: (state) => {
      state.success = false;
    },

    resetComplaintState: () => initialState,
  },

  extraReducers: (builder) => {
    /* CREATE */

    builder.addCase(createComplaint.pending, (state) => {
      state.createLoading = true;
      state.error = null;
      state.success = false;
    });

    builder.addCase(createComplaint.fulfilled, (state, action) => {
      state.createLoading = false;
      state.success = true;

      state.complaints.unshift(action.payload.complaint);
    });

    builder.addCase(createComplaint.rejected, (state, action: any) => {
      state.createLoading = false;
      state.error = action.payload;
    });

    /* MY COMPLAINTS */

    builder.addCase(getMyComplaints.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(getMyComplaints.fulfilled, (state, action) => {
      state.loading = false;
      state.complaints = action.payload.complaints;
      state.total = action.payload.total;
    });

    builder.addCase(getMyComplaints.rejected, (state, action: any) => {
      state.loading = false;
      state.error = action.payload;
    });

    /* ALL COMPLAINTS */

    builder.addCase(getAllComplaints.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(getAllComplaints.fulfilled, (state, action) => {
      state.loading = false;
      state.complaints = action.payload.complaints;
      state.total = action.payload.total;
    });

    builder.addCase(getAllComplaints.rejected, (state, action: any) => {
      state.loading = false;
      state.error = action.payload;
    });

    /* UPDATE STATUS */

    builder.addCase(updateComplaintStatus.pending, (state) => {
      state.updateLoading = true;
      state.error = null;
    });

    builder.addCase(updateComplaintStatus.fulfilled, (state, action) => {
      state.updateLoading = false;
      state.success = true;

      const updatedComplaint = action.payload.complaint;

      const index = state.complaints.findIndex(
        (item) => item._id === updatedComplaint._id,
      );

      if (index !== -1) {
        state.complaints[index] = updatedComplaint;
      }
    });

    builder.addCase(updateComplaintStatus.rejected, (state, action: any) => {
      state.updateLoading = false;
      state.error = action.payload;
    });
  },
});

export const {
  clearComplaintError,
  clearComplaintSuccess,
  resetComplaintState,
} = complaintSlice.actions;

export default complaintSlice.reducer;
