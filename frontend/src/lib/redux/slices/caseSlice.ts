import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "@/api/axios";
import { Case } from "@/types/case";

interface CaseState {
  casesBySubCategory: Record<string, Case[]>;
  selectedSubCategoryId: string | null;
  loading: boolean;
  error: string | null;
  lastFetched: Record<string, number>; // Track timestamp of last fetch for each subcategory
}

const initialState: CaseState = {
  casesBySubCategory: {},
  selectedSubCategoryId: null,
  loading: false,
  error: null,
  lastFetched: {},
};

const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes cache duration

//Add case
export const addCaseToSubCategory = createAsyncThunk<
  { subCategoryId: string; case: Case},
  { subCategoryId: string; caseData: Omit<Case, "_id"> },
  { rejectValue: string }
>(
  "cases/addCase",
  async ({ subCategoryId, caseData }, { rejectWithValue }) => {
    console.log(subCategoryId, caseData)
    try {
      const res = await api.post(
        "/cases",
        {
          ...caseData,
          subCategoryId,
        }
      );
      console.log(res)
      return {
        subCategoryId,
        case: res.data.case,
      };
    } catch (error: unknown) {
      return rejectWithValue(
        (error as any).response?.data?.message || "Failed to add case"
      );
    }
  }
);

//UPDATE CASE
export const updateCase = createAsyncThunk<
  Case,
  {
    caseId: string;
    updatedFields: Partial<Case>;
  },
  { rejectValue: string }
>(
  "cases/updateCase",
  async ({ caseId,updatedFields }, { rejectWithValue }) => {
    console.log(caseId, updatedFields)
    try {
      const res = await api.patch(
        `/cases/${caseId}`,
        {
          ...updatedFields,
        }
      );
      console.log(res)

      return res.data.case as Case;
    } catch (error: unknown) {
      return rejectWithValue(
        (error as any).response?.data?.message || "Failed to update case"
      );
    }
  }
);

//delete Case / clause
export const deleteCase = createAsyncThunk<
  { caseId: string; subCategoryId: string },
  { caseId: string; subCategoryId : string },
  { rejectValue: string }
>(
  "cases/deleteCase",
  async ({ caseId, subCategoryId }, { rejectWithValue }) => {
    console.log(caseId)
    try {
      await api.delete(
        `/cases/${caseId}`
      );

      return {caseId, subCategoryId};
    } catch (error: unknown) {
      return rejectWithValue(
        (error as any).response?.data?.message || "Failed to delete case"
      );
    }
  }
);

export const fetchCasesBySubCategory = createAsyncThunk<
  { subCategoryId: string; cases: Case[] },
  string,
  { state: any }
>(
  "cases/fetchBySubCategory",
  async (subCategoryId, { getState, rejectWithValue }) => {
    console.log(
      "fetchCasesBySubCategory called with subCategoryId:",
      subCategoryId,
    );

    const { casesBySubCategory, lastFetched } = getState().cases;

    // 🧠 CACHE CHECK - Return cached data if available and not expired
    if (casesBySubCategory[subCategoryId]) {
      const fetchTime = lastFetched[subCategoryId] || 0;
      const now = Date.now();

      if (now - fetchTime < CACHE_DURATION) {
        console.log("Using cached cases for subCategory:", subCategoryId);
        return {
          subCategoryId,
          cases: casesBySubCategory[subCategoryId],
        };
      }
    }

    try {
      console.log("Fetching cases from API for subCategory:", subCategoryId);
      const res = await api.get(
        `/cases/subCategories/${subCategoryId}`,
      );
      console.log("Fetched cases:", res.data);
      return {
        subCategoryId,
        cases: res.data.cases,
      };
    } catch (error: any) {
      // If 404, treat it as "no cases found" instead of an error
      if (error.response?.status === 404) {
        console.log("No cases found for subCategory (404):", subCategoryId);
        return {
          subCategoryId,
          cases: [],
        };
      }
      console.error("Error fetching cases:", error);
      return rejectWithValue("Failed to fetch cases");
    }
  },
);

const caseSlice = createSlice({
  name: "cases",
  initialState,
  reducers: {
    clearCasesCache: (state) => {
      state.casesBySubCategory = {};
      state.lastFetched = {};
      state.error = null;
    },
    clearSubCategoryCasesCache: (state, action) => {
      const subCategoryId = action.payload;
      delete state.casesBySubCategory[subCategoryId];
      delete state.lastFetched[subCategoryId];
    },
    resetSelectedSubCategoryId: (state) => {
      state.selectedSubCategoryId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCasesBySubCategory.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCasesBySubCategory.fulfilled, (state, action) => {
        const { subCategoryId, cases } = action.payload;
        console.log("subCategoryId:", subCategoryId, "cases:", cases);

        state.casesBySubCategory[subCategoryId] = cases;
        state.selectedSubCategoryId = subCategoryId;
        state.lastFetched[subCategoryId] = Date.now();
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchCasesBySubCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
          // ADD CASE
      .addCase(addCaseToSubCategory.pending, (state) => {
        state.loading = true;
      })
      .addCase(addCaseToSubCategory.fulfilled, (state, action) => {
        const { subCategoryId, case: newCase } = action.payload;
        console.log("Adding case to subCategoryId:", subCategoryId, "case:", newCase);
        if (!state.casesBySubCategory[subCategoryId]) {
          state.casesBySubCategory[subCategoryId] = [];
        }

        state.casesBySubCategory[subCategoryId].push(newCase);

        state.loading = false;
      })
      .addCase(addCaseToSubCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })


      // UPDATE CASE
      .addCase(updateCase.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateCase.fulfilled, (state, action) => {
        const updatedCase = action.payload;

        const subCategoryId = updatedCase.subCategory;

        const cases = state.casesBySubCategory[subCategoryId];

        if (cases) {
          const index = cases.findIndex((c) => c._id === updatedCase._id);

          if (index !== -1) {
            cases[index] = updatedCase;
          }
        }

        state.loading = false;
      })
      .addCase(updateCase.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
          // DELETE CASE
      .addCase(deleteCase.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteCase.fulfilled, (state, action) => {
        const { caseId, subCategoryId } = action.payload;

        if (state.casesBySubCategory[subCategoryId]) {
          state.casesBySubCategory[subCategoryId] =
            state.casesBySubCategory[subCategoryId].filter(
              (c) => c._id != caseId
            );
        }

        state.loading = false;
      })
      .addCase(deleteCase.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

  },
});

export const { clearCasesCache, clearSubCategoryCasesCache, resetSelectedSubCategoryId } = caseSlice.actions;
export default caseSlice.reducer;
