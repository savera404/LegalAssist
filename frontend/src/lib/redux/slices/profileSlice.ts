import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { lawyerProfileAPI } from "@/api/axios";
import api from "@/api/axios";

// Education interface
interface Education {
  _id: string;
  school: string;
  fieldOfStudy: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

// Experience interface
interface Experience {
  _id: string;
  position: string;
  organization: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

// LawyerProfile interface
interface LawyerProfile {
  _id: string;
  lawyerId: string;
  lawyerName?: string;
  email?: string;
  city?: string;
  phoneNumber?: string;
  bio?: string;
  profilePic?: string;
  coverPic?: string;
  education: Education[];
  experience: Experience[];

}

// UserBasicInfo interface
interface UserBasicInfo {
  _id: string;
  name: string;
  role: 'lawyer' | 'client' | 'admin';
}

interface ProfileState {
  profile: LawyerProfile | null;
  viewedProfile: LawyerProfile | null; // Profile being viewed (for other users)
  viewedUserBasicInfo: UserBasicInfo | null; // Basic info for viewed user
  loading: boolean;
  viewedProfileLoading: boolean;
  viewedUserLoading: boolean; // Loading for basic info
  uploading: boolean;
  error: string | null;
  success: string | null;
}

const initialState: ProfileState = {
  profile: null,
  viewedProfile: null,
  viewedUserBasicInfo: null,
  loading: false,
  viewedProfileLoading: false,
  viewedUserLoading: false,
  uploading: false,
  error: null,
  success: null
};

// ===================== Get Lawyer Profile =====================
export const getLawyerProfile = createAsyncThunk(
  "profile/getLawyerProfile",
  async (_, thunkAPI) => {
    try {
      const response = await lawyerProfileAPI.getProfile();
      return response.data.profile;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch profile"
      );
    }
  }
);

// ===================== Get Lawyer Profile by UserId =====================
export const getLawyerProfileByUserId = createAsyncThunk(
  "profile/getLawyerProfileByUserId",
  async (userId: string, thunkAPI) => {
    try {
      const response = await lawyerProfileAPI.getProfileByUserId(userId);
      return response.data.profile;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch profile"
      );
    }
  }
);

// ===================== Get User Basic Info =====================
export const getUserBasicInfo = createAsyncThunk(
  "profile/getUserBasicInfo",
  async (userId: string, thunkAPI) => {
    try {
      const response = await api.get(`/auth/user/${userId}/basic`);
      return response.data.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch user info"
      );
    }
  }
);

// ===================== Create Lawyer Profile =====================
export const createLawyerProfile = createAsyncThunk(
  "profile/createLawyerProfile",
  async (_, thunkAPI) => {
    try {
      const response = await lawyerProfileAPI.createProfile();
      return response.data.profile;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to create profile"
      );
    }
  }
);

// ===================== Profile Image Operations =====================
export const addProfileImage = createAsyncThunk(
  "profile/addProfileImage",
  async (file: File, thunkAPI) => {
    try {
      const formData = new FormData();
      formData.append("profilePic", file);
      const response = await lawyerProfileAPI.addProfileImage(formData);
      return response.data.profilePic;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to add profile image"
      );
    }
  }
);

export const updateProfileImage = createAsyncThunk(
  "profile/updateProfileImage",
  async (file: File, thunkAPI) => {
    try {
      const formData = new FormData();
      formData.append("profilePic", file);
      const response = await lawyerProfileAPI.updateProfileImage(formData);
      return response.data.profilePic;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to update profile image"
      );
    }
  }
);

export const deleteProfileImage = createAsyncThunk(
  "profile/deleteProfileImage",
  async (_, thunkAPI) => {
    try {
      await lawyerProfileAPI.deleteProfileImage();
      return null;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to delete profile image"
      );
    }
  }
);

// ===================== Cover Image Operations =====================
export const addCoverImage = createAsyncThunk(
  "profile/addCoverImage",
  async (file: File, thunkAPI) => {
    try {
      const formData = new FormData();
      formData.append("coverPic", file);
      const response = await lawyerProfileAPI.addCoverImage(formData);
      return response.data.coverPic;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to add cover image"
      );
    }
  }
);

export const updateCoverImage = createAsyncThunk(
  "profile/updateCoverImage",
  async (file: File, thunkAPI) => {
    try {
      const formData = new FormData();
      formData.append("coverPic", file);
      const response = await lawyerProfileAPI.updateCoverImage(formData);
      return response.data.coverPic;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to update cover image"
      );
    }
  }
);

export const deleteCoverImage = createAsyncThunk(
  "profile/deleteCoverImage",
  async (_, thunkAPI) => {
    try {
      await lawyerProfileAPI.deleteCoverImage();
      return null;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to delete cover image"
      );
    }
  }
);

// ===================== Bio Operations =====================
export const addBio = createAsyncThunk(
  "profile/addBio",
  async (bio: string, thunkAPI) => {
    try {
      const response = await lawyerProfileAPI.addBio(bio);
      return response.data.bio;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to add bio"
      );
    }
  }
);

export const updateBio = createAsyncThunk(
  "profile/updateBio",
  async (bio: string, thunkAPI) => {
    try {
      const response = await lawyerProfileAPI.updateBio(bio);
      return response.data.bio;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to update bio"
      );
    }
  }
);

// ===================== Education Operations =====================
export const addEducation = createAsyncThunk(
  "profile/addEducation",
  async (education: Omit<Education, "_id">, thunkAPI) => {
    try {
      const response = await lawyerProfileAPI.addEducation(education);
      return response.data.education;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to add education"
      );
    }
  }
);

export const updateEducation = createAsyncThunk(
  "profile/updateEducation",
  async ({ eduId, education }: { eduId: string; education: Partial<Education> }, thunkAPI) => {
    try {
      const response = await lawyerProfileAPI.updateEducation(eduId, education);
      return response.data.education;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to update education"
      );
    }
  }
);

export const deleteEducation = createAsyncThunk(
  "profile/deleteEducation",
  async (eduId: string, thunkAPI) => {
    try {
      await lawyerProfileAPI.deleteEducation(eduId);
      return eduId;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to delete education"
      );
    }
  }
);

// ===================== Experience Operations =====================
export const addExperience = createAsyncThunk(
  "profile/addExperience",
  async (experience: Omit<Experience, "_id">, thunkAPI) => {
    try {
      const response = await lawyerProfileAPI.addExperience(experience);
      return response.data.experience;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to add experience"
      );
    }
  }
);

export const updateExperience = createAsyncThunk(
  "profile/updateExperience",
  async ({ expId, experience }: { expId: string; experience: Partial<Experience> }, thunkAPI) => {
    try {
      const response = await lawyerProfileAPI.updateExperience(expId, experience);
      return response.data.experience;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to update experience"
      );
    }
  }
);

export const deleteExperience = createAsyncThunk(
  "profile/deleteExperience",
  async (expId: string, thunkAPI) => {
    try {
      await lawyerProfileAPI.deleteExperience(expId);
      return expId;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to delete experience"
      );
    }
  }
);

// ===================== Profile Slice =====================
const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = null;
    },
    clearProfile: (state) => {
      state.profile = null;
      state.viewedProfile = null;
      state.error = null;
      state.success = null;
    }
  },
  extraReducers: (builder) => {
    // Get Lawyer Profile
    builder
      .addCase(getLawyerProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getLawyerProfile.fulfilled, (state, action: PayloadAction<LawyerProfile>) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(getLawyerProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Get Lawyer Profile by UserId
    builder
      .addCase(getLawyerProfileByUserId.pending, (state) => {
        state.viewedProfileLoading = true;
        state.error = null;
      })
      .addCase(getLawyerProfileByUserId.fulfilled, (state, action: PayloadAction<LawyerProfile>) => {
        state.viewedProfileLoading = false;
        state.viewedProfile = action.payload;
      })
      .addCase(getLawyerProfileByUserId.rejected, (state, action) => {
        state.viewedProfileLoading = false;
        state.error = action.payload as string;
      });

    // Get User Basic Info
    builder
      .addCase(getUserBasicInfo.pending, (state) => {
        state.viewedUserLoading = true;
        state.error = null;
      })
      .addCase(getUserBasicInfo.fulfilled, (state, action: PayloadAction<UserBasicInfo>) => {
        state.viewedUserLoading = false;
        state.viewedUserBasicInfo = action.payload;
      })
      .addCase(getUserBasicInfo.rejected, (state, action) => {
        state.viewedUserLoading = false;
        state.error = action.payload as string;
      });

    // Create Lawyer Profile
    builder
      .addCase(createLawyerProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createLawyerProfile.fulfilled, (state, action: PayloadAction<LawyerProfile>) => {
        state.loading = false;
        state.profile = action.payload;
        state.success = "Profile created successfully";
      })
      .addCase(createLawyerProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Add Profile Image
    builder
      .addCase(addProfileImage.pending, (state) => {
        state.uploading = true;
        state.error = null;
      })
      .addCase(addProfileImage.fulfilled, (state, action: PayloadAction<string>) => {
        state.uploading = false;
        if (state.profile) {
          state.profile.profilePic = action.payload;
        }
        state.success = "Profile image added successfully";
      })
      .addCase(addProfileImage.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.payload as string;
      });

    // Update Profile Image
    builder
      .addCase(updateProfileImage.pending, (state) => {
        state.uploading = true;
        state.error = null;
      })
      .addCase(updateProfileImage.fulfilled, (state, action: PayloadAction<string>) => {
        state.uploading = false;
        if (state.profile) {
          state.profile.profilePic = action.payload;
        }
        state.success = "Profile image updated successfully";
      })
      .addCase(updateProfileImage.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.payload as string;
      });

    // Delete Profile Image
    builder
      .addCase(deleteProfileImage.pending, (state) => {
        state.uploading = true;
        state.error = null;
      })
      .addCase(deleteProfileImage.fulfilled, (state) => {
        state.uploading = false;
        if (state.profile) {
          state.profile.profilePic = undefined;
        }
        state.success = "Profile image deleted successfully";
      })
      .addCase(deleteProfileImage.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.payload as string;
      });

    // Add Cover Image
    builder
      .addCase(addCoverImage.pending, (state) => {
        state.uploading = true;
        state.error = null;
      })
      .addCase(addCoverImage.fulfilled, (state, action: PayloadAction<string>) => {
        state.uploading = false;
        if (state.profile) {
          state.profile.coverPic = action.payload;
        }
        state.success = "Cover image added successfully";
      })
      .addCase(addCoverImage.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.payload as string;
      });

    // Update Cover Image
    builder
      .addCase(updateCoverImage.pending, (state) => {
        state.uploading = true;
        state.error = null;
      })
      .addCase(updateCoverImage.fulfilled, (state, action: PayloadAction<string>) => {
        state.uploading = false;
        if (state.profile) {
          state.profile.coverPic = action.payload;
        }
        state.success = "Cover image updated successfully";
      })
      .addCase(updateCoverImage.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.payload as string;
      });

    // Delete Cover Image
    builder
      .addCase(deleteCoverImage.pending, (state) => {
        state.uploading = true;
        state.error = null;
      })
      .addCase(deleteCoverImage.fulfilled, (state) => {
        state.uploading = false;
        if (state.profile) {
          state.profile.coverPic = undefined;
        }
        state.success = "Cover image deleted successfully";
      })
      .addCase(deleteCoverImage.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.payload as string;
      });

    // Add Bio
    builder
      .addCase(addBio.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addBio.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        if (state.profile) {
          state.profile.bio = action.payload;
        }
        state.success = "Bio added successfully";
      })
      .addCase(addBio.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update Bio
    builder
      .addCase(updateBio.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBio.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        if (state.profile) {
          state.profile.bio = action.payload;
        }
        state.success = "Bio updated successfully";
      })
      .addCase(updateBio.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Add Education
    builder
      .addCase(addEducation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addEducation.fulfilled, (state, action: PayloadAction<Education[]>) => {
        state.loading = false;
        if (state.profile) {
          state.profile.education = action.payload;
        }
        state.success = "Education added successfully";
      })
      .addCase(addEducation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update Education
    builder
      .addCase(updateEducation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateEducation.fulfilled, (state, action: PayloadAction<Education>) => {
        state.loading = false;
        if (state.profile) {
          const index = state.profile.education.findIndex(e => e._id === action.payload._id);
          if (index !== -1) {
            state.profile.education[index] = action.payload;
          }
        }
        state.success = "Education updated successfully";
      })
      .addCase(updateEducation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete Education
    builder
      .addCase(deleteEducation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteEducation.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        if (state.profile) {
          state.profile.education = state.profile.education.filter(e => e._id !== action.payload);
        }
        state.success = "Education deleted successfully";
      })
      .addCase(deleteEducation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Add Experience
    builder
      .addCase(addExperience.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addExperience.fulfilled, (state, action: PayloadAction<Experience[]>) => {
        state.loading = false;
        if (state.profile) {
          state.profile.experience = action.payload;
        }
        state.success = "Experience added successfully";
      })
      .addCase(addExperience.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update Experience
    builder
      .addCase(updateExperience.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateExperience.fulfilled, (state, action: PayloadAction<Experience>) => {
        state.loading = false;
        if (state.profile) {
          const index = state.profile.experience.findIndex(e => e._id === action.payload._id);
          if (index !== -1) {
            state.profile.experience[index] = action.payload;
          }
        }
        state.success = "Experience updated successfully";
      })
      .addCase(updateExperience.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete Experience
    builder
      .addCase(deleteExperience.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteExperience.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        if (state.profile) {
          state.profile.experience = state.profile.experience.filter(e => e._id !== action.payload);
        }
        state.success = "Experience deleted successfully";
      })
      .addCase(deleteExperience.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  }
});

export const { clearError, clearSuccess, clearProfile } = profileSlice.actions;
export default profileSlice.reducer;
