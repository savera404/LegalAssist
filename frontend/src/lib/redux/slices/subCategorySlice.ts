import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "@/api/axios";
import { SubCategory } from "@/types/subCategory";

interface SubCategoryState {
  subCategoriesByCategory: Record<string, SubCategory[]>;
  loading: boolean;
  error: string | null;
}

const initialState: SubCategoryState = {
  subCategoriesByCategory: {},
  loading: false,
  error: null,
};
export const fetchSubCategories = createAsyncThunk<
  { categoryId: string; subCategories: SubCategory[] },
  string,
  { state: any }
>(
  "subCategories/fetchByCategory",
  async (categoryId, { getState, rejectWithValue }) => {
    console.log("fetchSubCategories called with categoryId:", categoryId);

    const { subCategoriesByCategory } = getState().subCategories;

    // 🧠 CACHE CHECK
    if (subCategoriesByCategory[categoryId]) {
      console.log("Using cached subcategories for category:", categoryId);
      return {
        categoryId,
        subCategories: subCategoriesByCategory[categoryId],
      };
    }

    try {
      console.log("Fetching subcategories from API for category:", categoryId);
      const res = await api.get(
        `/subcategories/${categoryId}`,
      );
      console.log("Fetched subcategories:", res);
      return {
        categoryId,
        subCategories: res.data.subcategories, // Fixed: lowercase 'subcategories'
      };
    } catch (error) {
      return rejectWithValue("Failed to fetch subcategories");
    }
  },
);
export const createSubCategory = createAsyncThunk<
  SubCategory,
  { categoryId: string; name: string; description?: string },
  object
>(
  "subCategories/create",
  async ({ categoryId, name, description }, { rejectWithValue }) => {
    try {
      const res = await api.post(
        `/subCategories/${categoryId}`,
        {
          name,
          description,
        }
      );
      return res.data.subCategory;
    } catch (error) {
      return rejectWithValue("Failed to create subcategory");
    }
  }
);

// update subcategory thunk
export const updateSubCategory = createAsyncThunk<
  SubCategory,
  { id: string; name: string; description?: string },
  object
>(
  "subCategories/update",
  async ({ id, name, description }, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/subCategories/${id}`, {
        name,
        description,
      });
      return res.data.subCategory;
    } catch (error) {
      return rejectWithValue("Failed to update subcategory");
    }
  }
);

// delete subcategory thunk
export const deleteSubCategory = createAsyncThunk<
  string,
  string,
  object
>(
  "subCategories/delete",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/subCategories/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue("Failed to delete subcategory");
    }
  }
);
const subCategorySlice = createSlice({
  name: "subCategories",
  initialState,
  reducers: {
    setEmptySubCategories: (state, action) => {
      const categoryId = action.payload;
      state.subCategoriesByCategory[categoryId] = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubCategories.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSubCategories.fulfilled, (state, action) => {
        const { categoryId, subCategories } = action.payload;
        console.log("categoryId:", categoryId, "subCategories:", subCategories);

        state.subCategoriesByCategory[categoryId] = subCategories;
        state.loading = false;
      })
      .addCase(fetchSubCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // create subcategory handlers
      .addCase(createSubCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSubCategory.fulfilled, (state, action) => {
        const { category } = action.payload;
        const categoryId = typeof category === "string" ? category : (category as any)._id;
        if (!state.subCategoriesByCategory[categoryId]) {
          state.subCategoriesByCategory[categoryId] = [];
        }
        state.subCategoriesByCategory[categoryId].push(action.payload);
        state.loading = false;
      })
      .addCase(createSubCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // update subcategory handlers
      .addCase(updateSubCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSubCategory.fulfilled, (state, action) => {
        state.loading = false;
        const { category } = action.payload;
        const categoryId = typeof category === "string" ? category : (category as any)._id;
        if (state.subCategoriesByCategory[categoryId]) {
          const idx = state.subCategoriesByCategory[categoryId].findIndex(
            (s) => s._id === action.payload._id
          );
          if (idx >= 0) {
            state.subCategoriesByCategory[categoryId][idx] = action.payload;
          }
        }
      })
      .addCase(updateSubCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // delete subcategory handlers
      .addCase(deleteSubCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSubCategory.fulfilled, (state, action) => {
        state.loading = false;
        // Find which category contains this subcategory and remove it
        Object.keys(state.subCategoriesByCategory).forEach((categoryId) => {
          state.subCategoriesByCategory[categoryId] = state.subCategoriesByCategory[
            categoryId
          ].filter((s) => s._id !== action.payload);
        });
      })
      .addCase(deleteSubCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default subCategorySlice.reducer;
export const { setEmptySubCategories } = subCategorySlice.actions;
