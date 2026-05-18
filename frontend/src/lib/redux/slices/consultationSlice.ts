import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "@/api/axios";
import { Consultation } from "@/types/consultation";


interface ConsultationState {
  consultations: Consultation[];
  selectedConsultation: Consultation | null;
  loading: boolean;
  error: string | null;
}

const initialState: ConsultationState = {
  consultations: [],
  selectedConsultation: null,
   loading: false,
  error: null,
};

// GET Lawyer CONSULTATIONS
export const getLawyerConsultations = createAsyncThunk<
  Consultation[],
  void,
  { rejectValue: string }
>("consultations/getLawyerConsultations", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get(`/consultations/lawyer`);
    console.log(res)
    return res.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || "Something went wrong");
  }
});

// GET MY CONSULTATIONS  --> Client
export const getMyConsultations = createAsyncThunk<
  Consultation[],
  void,
  { rejectValue: string }
>("consultations/getMyConsultations", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get(`/consultations/client`);
    console.log(res)
    return res.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || "Something went wrong");
  }
});


// CREATE CONSULTATION REQUEST
export const requestConsultation = createAsyncThunk<
  Consultation,
  { lawyerId: string; subject: string; description: string },
  { rejectValue: string }
>("consultations/requestConsultation", async (data, { rejectWithValue }) => {
  try {
    console.log("Data: ", data)
    const res = await api.post(`/consultations/request`, data);
    console.log(res);
    return res.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message);
  }
});


// ACCEPT CONSULTATION
export const acceptConsultation = createAsyncThunk<
  Consultation,
  string,
  { rejectValue: string }
>("consultations/acceptConsultation", async (consultationId, { rejectWithValue }) => {
  try {
    const res = await api.patch(`/consultations/${consultationId}/accept`);
    console.log(res);
    return res.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message);
  }
});


// REJECT CONSULTATION
export const rejectConsultation = createAsyncThunk<
  Consultation,
  string,
  { rejectValue: string }
>("consultations/rejectConsultation", async (consultationId, { rejectWithValue }) => {
  try {
    const res = await api.patch(`/consultations/${consultationId}/reject`);
    console.log(res);
    return res.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message);
  }
});


// COMPLETE CONSULTATION
export const completeConsultation = createAsyncThunk<
  Consultation,
  string,
  { rejectValue: string }
>("consultations/completeConsultation", async (consultationId, { rejectWithValue }) => {
  try {
    const res = await api.patch(`/consultations/${consultationId}/complete`);
    return res.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message);
  }
});



const consultationSlice = createSlice({
  name: "consultations",
  initialState,
  reducers: {

    // SELECT CONSULTATION (for chat window)
    setSelectedConsultation: (state, action: PayloadAction<Consultation>) => {
      state.selectedConsultation = action.payload;
    },

    clearSelectedConsultation: (state) => {
      state.selectedConsultation = null;
    },
    moveConsultationToTop: (state, action: PayloadAction<string>) => {
      const consultationId = action.payload;
      const index = state.consultations.findIndex(c => c._id === consultationId);
      if (index !== -1) {
        const [consultation] = state.consultations.splice(index, 1);
        state.consultations.unshift(consultation);
      }
    },
    incrementClientMessageCount: (state, action: PayloadAction<string>) => {
      const consultationId = action.payload;
      if (state.selectedConsultation && state.selectedConsultation._id === consultationId) {
        state.selectedConsultation.messageCount = (state.selectedConsultation.messageCount || 0) + 1;
      }
      const consultation = state.consultations.find(c => c._id === consultationId);
      if (consultation) {
        consultation.messageCount = (consultation.messageCount || 0) + 1;
      }
    },
  },

  extraReducers: (builder) => {
    builder

        // GET CONSULTATIONS --> Client
        .addCase(getMyConsultations.pending, (state) => {
            state.loading = true;
        })

        .addCase(getMyConsultations.fulfilled, (state, action) => {
            state.loading = false;
            state.consultations = action.payload;
        })

        .addCase(getMyConsultations.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload || "Error fetching consultations";
        })

        // GET CONSULTATIONS --> Lawyer
        .addCase(getLawyerConsultations.pending, (state) => {
            state.loading = true;
        })

        .addCase(getLawyerConsultations.fulfilled, (state, action) => {
            state.loading = false;
            state.consultations = action.payload;
        })

        .addCase(getLawyerConsultations.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload || "Error fetching consultations";
        })


        // REQUEST CONSULTATION
        .addCase(requestConsultation.pending, (state, action) => {
            state.loading=true;
        })
        .addCase(requestConsultation.fulfilled, (state, action) => {
            state.loading=false;
            state.consultations.unshift(action.payload);
        })
        .addCase(requestConsultation.rejected, (state, action) => {
            state.loading=false;
            state.error = action.payload || "Error creating consultation";
        })

        // ACCEPT CONSULTATION
        .addCase(acceptConsultation.pending, (state, action) => {
            state.loading=true;
        })
        .addCase(acceptConsultation.fulfilled, (state, action) => {
            state.loading=false;
            const index = state.consultations.findIndex(
                (c) => c._id === action.payload._id
            );

            if (index !== -1) {
                state.consultations[index].status = action.payload.status;
            }
            if (state.selectedConsultation && state.selectedConsultation._id === action.payload._id) {
                state.selectedConsultation.status = action.payload.status;
            }
        })
        .addCase(acceptConsultation.rejected, (state, action) => {
            state.loading=false;
            state.error = action.payload || "Error accepting consultation";
        })
        


        // REJECT CONSULTATION
        .addCase(rejectConsultation.pending, (state, action) => {
            state.loading=true;
        })
        .addCase(rejectConsultation.fulfilled, (state, action) => {
            state.loading=false;
            const index = state.consultations.findIndex(
                (c) => c._id === action.payload._id
            );

            if (index !== -1) {
                state.consultations[index].status = action.payload.status;
            }
            if (state.selectedConsultation && state.selectedConsultation._id === action.payload._id) {
                state.selectedConsultation.status = action.payload.status;
            }
        })
        .addCase(rejectConsultation.rejected, (state, action) => {
            state.loading=false;
            state.error = action.payload || "Error accepting consultation";
        })


        // COMPLETE CONSULTATION
        .addCase(completeConsultation.pending, (state, action) => {
            state.loading=true;
        })
        .addCase(completeConsultation.fulfilled, (state, action) => {
            state.loading=false;
            const index = state.consultations.findIndex(
                (c) => c._id === action.payload._id
            );

            if (index !== -1) {
                state.consultations[index].status = action.payload.status;
            }
            if (state.selectedConsultation && state.selectedConsultation._id === action.payload._id) {
                state.selectedConsultation.status = action.payload.status;
            }
        })
        .addCase(completeConsultation.rejected, (state, action) => {
            state.loading=false;
            state.error = action.payload || "Error accepting consultation";
        });
  },
});

export const {
  setSelectedConsultation,
  clearSelectedConsultation,
  moveConsultationToTop,
  incrementClientMessageCount,
} = consultationSlice.actions;

export default consultationSlice.reducer;
