import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import Cookies from "universal-cookie";
import api from "@/api/axios";
import { jwtDecode } from "jwt-decode";
import { ClientSignupFormData } from "@/types/client";
import { LawyerSignupFormDataWithFiles } from "@/types/lawyer";

const cookies = new Cookies();

interface User {
  id: string;
  name: string; // Full name from JWT or computed
  email: string;
  role: "client" | "lawyer" | "admin";
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

// =====================Sigup - Client=====================
export const signupClient = createAsyncThunk(
  "auth/signupClient",
  async (clientData: ClientSignupFormData, thunkAPI) => {
    try {
      const response = await api.post("/auth/signup/client", clientData);
      // console.log(response);
      const token: string = response.data.token;

      // decode token
      const decoded: any = jwtDecode(token);
      const user: User = {
        id: decoded.id,
        name: decoded.name || "User", // Use name from JWT
        email: response.data.data.email,
        role: decoded.role,
      };
      // console.log("Decoded token:", decoded);
      // console.log("User info:", user);
      // set cookie with expiry matching JWT
      const expiresInSec = decoded.exp
        ? decoded.exp - Math.floor(Date.now() / 1000)
        : 7 * 24 * 60 * 60;
      cookies.set("jwt", token, {
        path: "/",
        maxAge: expiresInSec,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });

      return user;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Signup failed",
      );
    }
  },
);

// =====================Sigup - Lawyer=====================
export const signupLawyer = createAsyncThunk(
  "auth/signupLawyer",
  async (lawyerData: LawyerSignupFormDataWithFiles, thunkAPI) => {
    try {
      const formData = new FormData();

      // Separate file fields from regular form fields
      const { cnicPicture, licensePicture, ...regularFields } = lawyerData;

      // Append regular form fields (only if they have values)
      Object.entries(regularFields).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          // Handle terms field conversion to string
          if (key === "terms") {
            formData.append(key, value ? "true" : "false");
          } else {
            formData.append(key, String(value));
          }
        }
      });

      // Handle file uploads - assuming they are File objects or base64 strings
      if (cnicPicture) {
        formData.append("cnicPicture", cnicPicture);
      }

      if (licensePicture) {
        formData.append("licensePicture", licensePicture);
      }

      console.log("FormData entries:");
      for (const pair of formData.entries()) {
        console.log(`${pair[0]}: ${pair[1]}`);
      }

      // Validate required fields before sending
      const requiredFields = [
        "firstName",
        "lastName",
        "phoneNumber",
        "city",
        "email",
        "cnicNumber",
        "licenseNumber",
        "experience",
        "practiceArea",
        "password",
      ];
      const missingFields = requiredFields.filter(
        (field) => !formData.has(field),
      );

      if (missingFields.length > 0) {
        console.error("Missing required fields:", missingFields);
        throw new Error(`Missing required fields: ${missingFields.join(", ")}`);
      }

      if (!cnicPicture || !licensePicture) {
        throw new Error("Both CNIC and License pictures are required");
      }

      const response = await api.post("/auth/signup/lawyer", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log(response);

      // Note: Backend doesn't return token for lawyer signup, only success message
      // Assuming lawyer accounts need verification before they can login
      return {
        message: response.data.message,
        data: response.data.data,
      };
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Lawyer signup failed",
      );
    }
  },
);
// ===================== LOGIN =====================
export const loginUser = createAsyncThunk(
  "auth/login",
  async (
    credentials: { email: string; password: string; role: string },
    thunkAPI,
  ) => {
    try {
      const { data } = await api.post("/auth/login", credentials);
      console.log(data);
      const token: string = data.token;

      // ✅ Decode the token to get user info and exp
      const decoded: any = jwtDecode(token);
      console.log("Decoded token:", decoded);
      const user: User = {
        id: decoded.id,
        name: data.data.name,
        email: data.data.email,
        role: decoded.role,
      };

      // console.log("Decoded token:", decoded);
      // console.log("User info:", user);

      // ✅ Calculate maxAge from token expiry
      const expiresInSec = decoded.exp
        ? decoded.exp - Math.floor(Date.now() / 1000)
        : 7 * 24 * 60 * 60;

      cookies.set("jwt", token, {
        path: "/",
        maxAge: expiresInSec,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });

      return user;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Login failed",
      );
    }
  },
);

export const loginAdmin = createAsyncThunk(
  "auth/loginAdmin",
  async (credentials: { email: string; password: string }, thunkAPI) => {
    try {
      const response = await api.post("/admin/auth/login", credentials);
      const token: string = response.data.token;

      // ✅ Decode the token to get user info and exp
      const decoded: any = jwtDecode(token);
      console.log("Decoded token:", decoded);
      const user: User = {
        id: decoded.id,
        name: decoded.name,
        email: "",
        role: decoded.role,
      };

      console.log("Decoded token:", decoded);
      console.log("User info:", user);

      // ✅ Calculate maxAge from token expiry
      const expiresInSec = decoded.exp
        ? decoded.exp - Math.floor(Date.now() / 1000)
        : 7 * 24 * 60 * 60;

      cookies.set("jwt", token, {
        path: "/",
        maxAge: expiresInSec,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });

      return user;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Login failed",
      );
    }
  },
);

// ===================== LOGOUT =====================
export const logoutUser = createAsyncThunk("auth/logout", async () => {
  cookies.remove("jwt", { path: "/" });
});
export const suspendUser = createAsyncThunk(
  "users/suspend",
  async (
    data: {
      role: "lawyer" | "client";
      id: string;
      days?: number;
      reason?: string;
    },
    thunkAPI,
  ) => {
    console.log(data);
    try {
      const res = await api.patch(`/admin/suspend/${data.role}/${data.id}`, {
        days: data.days,
        reason: data.reason,
      });
      console.log(res);
      return res.data; // should return updated user
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to suspend user",
      );
    }
  },
);
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loadUserFromCookie: (state) => {
      const token = cookies.get("jwt");
      if (token) {
        try {
          const decoded: any = jwtDecode(token);

          // Check if token is expired
          if (decoded.exp && decoded.exp * 1000 < Date.now()) {
            cookies.remove("jwt", { path: "/" });
            state.user = null;
            state.isAuthenticated = false;
            return;
          }

          state.user = {
            id: decoded.id,

            name: decoded.name || "User", // Use name from JWT
            email: decoded.email,
            role: decoded.role,
          };
          state.isAuthenticated = true;
        } catch (_error) {
          cookies.remove("jwt", { path: "/" });
          state.user = null;
          state.isAuthenticated = false;
        }
      }
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(loginAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginAdmin.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(loginAdmin.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(signupClient.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupClient.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(signupClient.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(signupLawyer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupLawyer.fulfilled, (state, _action) => {
        state.loading = false;
        // Don't set isAuthenticated for lawyers as they need verification
        // Just clear any errors to show success
        state.error = null;
      })
      .addCase(signupLawyer.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export const { loadUserFromCookie } = authSlice.actions;
export default authSlice.reducer;
