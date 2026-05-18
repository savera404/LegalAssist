import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "@/api/axios";
import { ISubClause, Law } from "@/types/law";

interface LawState {
  lawsBySubCategory: Record<string, Law[]>;
  selectedSubCategoryId: string | null;
  loading: boolean;
  error: string | null;
  lastFetched: Record<string, number>; // Track timestamp of last fetch for each subcategory
}

const initialState: LawState = {
  lawsBySubCategory: {},
  selectedSubCategoryId: null,
  loading: false,
  error: null,
  lastFetched: {},
};

const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes cache duration

export const addLawToSubCategory = createAsyncThunk<
  { subCategoryId: string; law: Law },
  { subCategoryId: string; lawData: Partial<Law> },
  { rejectValue: string }
>(
  "laws/addLaw",
  async ({ subCategoryId, lawData }, { rejectWithValue }) => {
    try {
      const res = await api.post(
        "http://localhost:5000/api/laws",
        {
          ...lawData,
          subCategory: subCategoryId,
        }
      );

      return {
        subCategoryId,
        law: res.data.law,
      };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create law"
      );
    }
  }
);

//UPDATE LAW
export const updateLaw = createAsyncThunk<
  Law,
  {
    lawId: string;
    updatedFields: Partial<Law>;
  },
  { rejectValue: string }
>(
  "laws/updateLaw",
  async ({ lawId,updatedFields }, { rejectWithValue }) => {
    console.log(lawId, updatedFields)
    try {
      const res = await api.patch(
        `/laws/${lawId}`,
        {
          ...updatedFields,
        }
      );
      console.log(res)

      return res.data.law as Law;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update law"
      );
    }
  }
);

//delete Law / clause
export const deleteLaw = createAsyncThunk<
  string,
  { lawId: string; },
  { rejectValue: string }
>(
  "laws/deleteLaw",
  async ({ lawId }, { rejectWithValue }) => {
    console.log(lawId)
    try {
      await api.delete(
        `/laws/${lawId}`
      );

      return lawId;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete law"
      );
    }
  }
);



export const addSubClauseToLaw = createAsyncThunk<
   Law ,
  { lawId: string; subClauseData: Partial<ISubClause> },
  { rejectValue: string }
>(
  "laws/addSubClause",
  async ({ lawId, subClauseData }, { rejectWithValue }) => {
    try {
      console.log(lawId, subClauseData)
      // POST to law-specific subclauses route
      const res = await api.post(`/laws/${lawId}/subclauses`, subClauseData);
      console.log(res)
      // Backend should return the updated law object
      return res.data.law as Law;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to add sub-clause"
      );
    }
  }
);

//update SubClause of a clause
export const updateSubClause = createAsyncThunk<
  Law,
  {
    lawId: string;
    subClauseId: string | undefined;
    updatedFields: Partial<ISubClause>;
  },
  { rejectValue: string }
>(
  "laws/updateSubClause",
  async ({ lawId, subClauseId, updatedFields }, { rejectWithValue }) => {
    console.log(lawId, subClauseId, updatedFields)
    try {
      const res = await api.patch(
        `/laws/${lawId}/subclauses`,
        {
          subClauseId,
          ...updatedFields,
        }
      );
      console.log(res)

      return res.data.law as Law;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update sub-clause"
      );
    }
  }
);

//delete subClause
export const deleteSubClause = createAsyncThunk<
  Law,
  { lawId: string; subClauseId: string },
  { rejectValue: string }
>(
  "laws/deleteSubClause",
  async ({ lawId, subClauseId }, { rejectWithValue }) => {
    console.log(lawId, subClauseId)
    try {
      const res = await api.delete(
        `/laws/${lawId}/subclauses`,
        {
          data: { subClauseId }, // important for DELETE body
        }
      );

      return res.data.law as Law;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete sub-clause"
      );
    }
  }
);

export const fetchLawsBySubCategory = createAsyncThunk<
  { subCategoryId: string; laws: Law[] },
  string,
  { state: any }
>(
  "laws/fetchBySubCategory",
  async (subCategoryId, { getState, rejectWithValue }) => {
    console.log(
      "fetchLawsBySubCategory called with subCategoryId:",
      subCategoryId,
    );

    const { lawsBySubCategory, lastFetched } = getState().laws;

    // 🧠 CACHE CHECK - Return cached data if available and not expired
    if (lawsBySubCategory[subCategoryId]) {
      const fetchTime = lastFetched[subCategoryId] || 0;
      const now = Date.now();

      if (now - fetchTime < CACHE_DURATION) {
        console.log("Using cached laws for subCategory:", subCategoryId);
        return {
          subCategoryId,
          laws: lawsBySubCategory[subCategoryId],
        };
      }
    }

    try {
      console.log("Fetching laws from API for subCategory:", subCategoryId);
      const res = await api.get(
        `/laws/subCategories/${subCategoryId}`,
      );
      console.log("Fetched laws:", res.data);
      return {
        subCategoryId,
        laws: res.data.laws,
      };
    } catch (error) {
      return rejectWithValue("Failed to fetch laws");
    }
  },
);



const lawSlice = createSlice({
  name: "laws",
  initialState,
  reducers: {
    clearLawsCache: (state) => {
      state.lawsBySubCategory = {};
      state.lastFetched = {};
      state.error = null;
    },
    clearSubCategoryLawsCache: (state, action) => {
      const subCategoryId = action.payload;
      delete state.lawsBySubCategory[subCategoryId];
      delete state.lastFetched[subCategoryId];
    },
    resetSelectedSubCategoryId: (state) => {
      state.selectedSubCategoryId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLawsBySubCategory.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchLawsBySubCategory.fulfilled, (state, action) => {
        const { subCategoryId, laws } = action.payload;
        console.log("subCategoryId:", subCategoryId, "laws:", laws);

        state.lawsBySubCategory[subCategoryId] = laws;
        state.selectedSubCategoryId = subCategoryId;
        state.lastFetched[subCategoryId] = Date.now();
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchLawsBySubCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(addLawToSubCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateLaw.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(updateLaw.fulfilled, (state, action) => {
        state.loading = false;

        const updatedLaw = action.payload;
        const subCategoryId = updatedLaw.subCategory;

        if (!state.lawsBySubCategory[subCategoryId]) return;

        const index = state.lawsBySubCategory[subCategoryId].findIndex(
          (law) => law._id === updatedLaw._id
        );

        if (index !== -1) {
          state.lawsBySubCategory[subCategoryId][index] = updatedLaw;
        }
      })
      .addCase(updateLaw.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update law";
      })
      .addCase(deleteLaw.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteLaw.fulfilled, (state, action) => {
        state.loading = false;
        const lawId = action.payload;
        const subCategoryId = state.selectedSubCategoryId;
        if (!subCategoryId || !state.lawsBySubCategory[subCategoryId]) return;

        state.lawsBySubCategory[subCategoryId] =
          state.lawsBySubCategory[subCategoryId].filter(
            (law) => law._id !== lawId
          );
      })

      .addCase(deleteLaw.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to delete law";
      })

      .addCase(addLawToSubCategory.fulfilled, (state, action) => {
        const { subCategoryId, law } = action.payload;

        // Ensure array exists
        if (!state.lawsBySubCategory[subCategoryId]) {
          state.lawsBySubCategory[subCategoryId] = [];
        }

        // Add new law
        state.lawsBySubCategory[subCategoryId].push(law);

        // Update cache timestamp
        state.lastFetched[subCategoryId] = Date.now();

        state.loading = false;
      })

      .addCase(addLawToSubCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to create law";
      })
       // Pending
      .addCase(addSubClauseToLaw.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addSubClauseToLaw.fulfilled, (state, action) => {
        state.loading = false;
        const updatedLaw = action.payload; // type: Law
        const subCategoryId = updatedLaw.subCategory;

        if (state.lawsBySubCategory[subCategoryId]) {
          const index = state.lawsBySubCategory[subCategoryId].findIndex(law => law._id === updatedLaw._id);
          if (index !== -1) {
            state.lawsBySubCategory[subCategoryId][index] = updatedLaw;
          } else {
            state.lawsBySubCategory[subCategoryId].push(updatedLaw);
          }
        } else {
          state.lawsBySubCategory[subCategoryId] = [updatedLaw];
        }
      })
      .addCase(addSubClauseToLaw.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to add sub-clause";
      })
      .addCase(updateSubClause.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSubClause.fulfilled, (state, action) => {
        state.loading = false;

        const updatedLaw = action.payload;
        const subCategoryId = updatedLaw.subCategory;

        if (!state.lawsBySubCategory[subCategoryId]) return;

        const lawIndex = state.lawsBySubCategory[subCategoryId].findIndex(
          (law) => law._id === updatedLaw._id
        );

        if (lawIndex !== -1) {
          state.lawsBySubCategory[subCategoryId][lawIndex] = updatedLaw;
        }
      })
      .addCase(updateSubClause.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update sub-clause";
      })
      .addCase(deleteSubClause.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSubClause.fulfilled, (state, action) => {
        state.loading = false;

        const updatedLaw = action.payload;
        const subCategoryId = updatedLaw.subCategory;

        if (!state.lawsBySubCategory[subCategoryId]) return;

        const lawIndex = state.lawsBySubCategory[subCategoryId].findIndex(
          (law) => law._id === updatedLaw._id
        );

        if (lawIndex !== -1) {
          state.lawsBySubCategory[subCategoryId][lawIndex] = updatedLaw;
        }
      })
      .addCase(deleteSubClause.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to delete sub-clause";
      });
  },
});

export const { clearLawsCache, clearSubCategoryLawsCache, resetSelectedSubCategoryId } = lawSlice.actions;
export default lawSlice.reducer;
