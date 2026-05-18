import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import categoryReducer from "./slices/categorySlice";
import subCategoriesReducer from "./slices/subCategorySlice";
import postReducer from "./slices/postSlice";
import commentReducer from "./slices/commentSlice";
import profileReducer from "./slices/profileSlice";
import lawReducer from "./slices/lawSlice";
import caseReducer from "./slices/caseSlice";
import consultationReducer from "./slices/consultationSlice"
import chatReducer from "./slices/chatSlice"
import lawyerReducer from "./slices/lawyerSlice";
import lawyerProfileReducer from "./slices/LawyerProfileSlice";
import complaintReducer from "./slices/complaintSlice";


export const store = configureStore({
  reducer: {
    auth: authReducer,
    categories: categoryReducer,
    subCategories: subCategoriesReducer,
    posts: postReducer,
    comments: commentReducer,
    profile: profileReducer,
    laws: lawReducer,
    cases: caseReducer,
    consultations: consultationReducer,
    chat: chatReducer,
    lawyers: lawyerReducer,
    lawyerProfiles: lawyerProfileReducer,
    complaints: complaintReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

