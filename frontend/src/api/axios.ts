import axios from "axios";
import Cookies from "universal-cookie";
import type { Education } from "@/types/education";
import type { Experience } from "@/types/experience";

const cookies = new Cookies();

const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_BASE_URL}/api`,
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = cookies.get("jwt");
    if (token) {
      config.headers.Authorization = `bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Lawyer Profile API functions
export const lawyerProfileAPI = {
  // Get lawyer profile
  getProfile: () => api.get("/lawyer-profile/"),
  
  // Get lawyer profile by userId (public view)
  getProfileByUserId: (userId: string) => api.get(`/lawyer-profile/user/${userId}`),
  
  // Create lawyer profile
  createProfile: () => api.post("/lawyer-profile/create"),

  // Profile Image operations
  addProfileImage: (formData: FormData) =>
    api.post("/lawyer-profile/profile-image", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    }),
  
  updateProfileImage: (formData: FormData) =>
    api.patch("/lawyer-profile/profile-image", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    }),
  
  deleteProfileImage: () =>
    api.delete("/lawyer-profile/profile-image"),

  // Cover Image operations
  addCoverImage: (formData: FormData) =>
    api.post("/lawyer-profile/cover-image", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    }),
  
  updateCoverImage: (formData: FormData) =>
    api.patch("/lawyer-profile/cover-image", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    }),
  
  deleteCoverImage: () =>
    api.delete("/lawyer-profile/cover-image"),

  // Bio operations
  addBio: (bio: string) =>
    api.post("/lawyer-profile/bio", { bio }),
  
  updateBio: (bio: string) =>
    api.patch("/lawyer-profile/bio", { bio }),

  // Education operations
  addEducation: (education: Education) =>
    api.post("/lawyer-profile/education", education),
  
  updateEducation: (eduId: string, education: Partial<Education>) =>
    api.patch(`/lawyer-profile/education/${eduId}`, education),
  
  deleteEducation: (eduId: string) =>
    api.delete(`/lawyer-profile/education/${eduId}`),

  // Experience operations
  addExperience: (experience: Experience) =>
    api.post("/lawyer-profile/experience", experience),
  
  updateExperience: (expId: string, experience: Partial<Experience>) =>
    api.patch(`/lawyer-profile/experience/${expId}`, experience),
  
  deleteExperience: (expId: string) =>
    api.delete(`/lawyer-profile/experience/${expId}`)
};

export default api;
