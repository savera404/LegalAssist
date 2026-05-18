import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { Category } from "@/types/category";
import api from "@/api/axios";

interface CategoryState {
  categories: Category[] | null;
  loading: boolean;
  error: string | null;
}

const initialState: CategoryState = {
  categories: null,
  loading: false,
  error: null,
};

export const fetchCategories = createAsyncThunk<
  Category[],
  void,
  { state: { categories: CategoryState } }
>("categories/fetchAll", async (_, { getState, rejectWithValue }) => {
  const { categories } = getState().categories;

  //cache check
  if (categories) {
    return categories;
  }

  try {
    const res = await api.get("/categories");
    console.log("Fetched categories:", res.data);
    return res.data.categories;
  } catch (error) {
    return rejectWithValue("Failed to fetch categories");
  }
});

// create category thunk
export const createCategory = createAsyncThunk<
  Category,
  { name: string; description?: string },
  object
>(
  "categories/create",
  async ({ name, description }, { rejectWithValue }) => {
    console.log("Creating category with:", { name, description });
    try {
      const res = await api.post("/categories", {
        name,
        description,
      });
      console.log("Create category response:", res);
      return res.data.category;
    } catch (error) {
      return rejectWithValue("Failed to create category");
    }
  }
);

// update category thunk
export const updateCategory = createAsyncThunk<
  Category,
  { id: string; name: string; description?: string },
  object
>(
  "categories/update",
  async ({ id, name, description }, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/categories/${id}`, {
        name,
        description,
      });
      return res.data.category;
    } catch (error) {
      return rejectWithValue("Failed to update category");
    }
  }
);

// delete category thunk
export const deleteCategory = createAsyncThunk<
  string,
  string,
  object
>(
  "categories/delete",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/categories/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue("Failed to delete category");
    }
  }
);

const categorySlice = createSlice({
  name: "categories",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // create category handlers
      .addCase(createCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.loading = false;
        if (state.categories) {
          state.categories.push(action.payload);
        } else {
          state.categories = [action.payload];
        }
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // update category handlers
      .addCase(updateCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCategory.fulfilled, (state, action) => {
        state.loading = false;
        if (state.categories) {
          const idx = state.categories.findIndex((c) => c._id === action.payload._id);
          if (idx >= 0) {
            state.categories[idx] = action.payload;
          }
        }
      })
      .addCase(updateCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // delete category handlers
      .addCase(deleteCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.loading = false;
        if (state.categories) {
          state.categories = state.categories.filter((c) => c._id !== action.payload);
        }
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default categorySlice.reducer;
