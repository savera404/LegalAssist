import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "@/api/axios";
import {
  Post,
  CreatePostData,
  UpdatePostData,
  PostResponse,
  PostsResponse,
  LikeResponse,
} from "@/types/post";

interface PostState {
  posts: Post[];
  userPosts: Post[];
  profilePosts: Post[]; // Posts for viewing other profiles
  loadedProfileUserId: string | null; // Track which user's profile posts are loaded
  currentPost: Post | null;
  loading: boolean;
  error: string | null;
  createLoading: boolean;
  createError: string | null; // Separate error for post creation (doesn't affect main feed)
  updateLoading: boolean;
  deleteLoading: boolean;
  profileLoading: boolean; // Loading state for profile posts
}

const initialState: PostState = {
  posts: [],
  userPosts: [],
  profilePosts: [],
  loadedProfileUserId: null,
  currentPost: null,
  loading: false,
  error: null,
  createLoading: false,
  createError: null,
  updateLoading: false,
  deleteLoading: false,
  profileLoading: false,
};

// ===================== CREATE POST =====================
export const createPost = createAsyncThunk(
  "posts/createPost",
  async (postData: CreatePostData, thunkAPI) => {
    try {
      const formData = new FormData();
      formData.append("description", postData.description);
      formData.append("isAnonymous", postData.isAnonymous ? "true" : "false"); // Default to false, can be changed in the future if needed

      if (postData.images && postData.images.length > 0) {
        postData.images.forEach((image) => {
          formData.append("images", image);
        });
      }

      const response = await api.post("/posts", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      console.log("Create Post Response:", response);

      return response.data as PostResponse;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to create post",
      );
    }
  },
);

// ===================== GET ALL POSTS =====================
export const getAllPosts = createAsyncThunk(
  "posts/getAllPosts",
  async (_, thunkAPI) => {
    try {
      const response = await api.get("/posts");
      console.log("Get All Posts Response:", response);
      return response.data as PostsResponse;
    } catch (err: any) {
      // If 404, treat as empty posts (not an error)
      if (err.response?.status === 404) {
        return { success: true, posts: [] } as PostsResponse;
      }
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to fetch posts",
      );
    }
  },
);

// ===================== GET POST BY ID =====================
export const getPostById = createAsyncThunk(
  "posts/getPostById",
  async (postId: string, thunkAPI) => {
    try {
      const response = await api.get(`/posts/${postId}`);
      return response.data as PostResponse;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to fetch post",
      );
    }
  },
);

// ===================== GET POSTS BY USER ID (for viewing other profiles) =====================
export const getPostsByUserId = createAsyncThunk(
  "posts/getPostsByUserId",
  async (userId: string, thunkAPI) => {
    try {
      const response = await api.get(`/posts/user/${userId}`);
      return response.data as PostsResponse;
    } catch (err: any) {
      // If 404, treat as empty posts (not an error)
      if (err.response?.status === 404) {
        return { success: true, posts: [] } as PostsResponse;
      }
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to fetch user posts",
      );
    }
  },
);

// ===================== GET USER POSTS (for own profile)=====================
export const getUserPosts = createAsyncThunk(
  "posts/getUserPosts",
  async (_, thunkAPI) => {
    try {
      const response = await api.get("/posts/user");
      console.log("Get User own Posts Response:", response);
      return response.data as PostsResponse;
    } catch (err: any) {
      // If 404, treat as empty posts (not an error)
      if (err.response?.status === 404) {
        return { success: true, posts: [] } as PostsResponse;
      }
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to fetch user posts",
      );
    }
  },
);

// ===================== UPDATE POST =====================
export const updatePost = createAsyncThunk(
  "posts/updatePost",
  async (updateData: UpdatePostData, thunkAPI) => {
    try {
      const { postId, ...data } = updateData;
      // const formData = new FormData();

      // if (data.description) {
      //   formData.append("description", data.description);
      // }
      console.log("Update Post Data:", data);
      // if (data.images && data.images.length > 0) {
      //   data.images.forEach((image) => {
      //     formData.append("images", image);
      //   });
      // }

      const response = await api.patch(`/posts/${postId}`, data, {
        headers: {
          "Content-Type": "application/json",
        },
      });
      console.log("Update Post Response:", response);

      return response.data as PostResponse;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to update post",
      );
    }
  },
);

// ===================== DELETE POST =====================
export const deletePost = createAsyncThunk(
  "posts/deletePost",
  async (postId: string, thunkAPI) => {
    try {
      const response = await api.delete(`/posts/${postId}`);
      return { postId, message: response.data.message };
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to delete post",
      );
    }
  },
);

// ===================== TOGGLE LIKE =====================
export const toggleLike = createAsyncThunk(
  "posts/toggleLike",
  async (postId: string, thunkAPI) => {
    try {
      const response = await api.post(`/posts/${postId}/like`);
      return { postId, data: response.data as LikeResponse };
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to toggle like",
      );
    }
  },
);

const postSlice = createSlice({
  name: "posts",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCreateError: (state) => {
      state.createError = null;
    },
    clearCurrentPost: (state) => {
      state.currentPost = null;
    },
    setCurrentPost: (state, action: PayloadAction<Post>) => {
      state.currentPost = action.payload;
    },
    clearProfilePosts: (state) => {
      state.profilePosts = [];
      state.loadedProfileUserId = null;
    },
    clearAllPosts: (state) => {
      state.posts = [];
      state.userPosts = [];
      state.profilePosts = [];
      state.currentPost = null;
      state.loadedProfileUserId = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Post
      .addCase(createPost.pending, (state) => {
        state.createLoading = true;
        state.createError = null;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.createLoading = false;
        // ensure new post has likeCount and isLikedByCurrentUser defaults
        const newPost = {
          ...action.payload.post,
          likeCount: action.payload.post.likeCount ?? 0,
          isLikedByCurrentUser:
            action.payload.post.isLikedByCurrentUser ?? false,
        } as Post;

        state.posts.unshift(newPost);
        state.userPosts.unshift(newPost);
        // If viewing own profile publicly
        if (state.loadedProfileUserId === newPost.createdBy._id) {
          state.profilePosts.unshift(newPost);
        }
      })
      .addCase(createPost.rejected, (state, action: any) => {
        state.createLoading = false;
        state.createError = action.payload;
      })

      // Get All Posts
      .addCase(getAllPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.posts = action.payload.posts;
      })
      .addCase(getAllPosts.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get Post By ID
      .addCase(getPostById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPostById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentPost = action.payload.post;
      })
      .addCase(getPostById.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get Posts By User ID (for viewing other profiles)
      .addCase(getPostsByUserId.pending, (state) => {
        state.profileLoading = true;
        state.error = null;
      })
      .addCase(getPostsByUserId.fulfilled, (state, action) => {
        state.profileLoading = false;
        state.profilePosts = action.payload.posts;
        // Store the user ID for which posts were loaded
        const userId = action.meta.arg; // The userId passed to the thunk
        state.loadedProfileUserId = userId;
      })
      .addCase(getPostsByUserId.rejected, (state, action: any) => {
        state.profileLoading = false;
        state.error = action.payload;
      })

      // Get User Posts
      .addCase(getUserPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.userPosts = action.payload.posts;
      })
      .addCase(getUserPosts.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update Post
      .addCase(updatePost.pending, (state) => {
        state.updateLoading = true;
        state.error = null;
      })
      .addCase(updatePost.fulfilled, (state, action) => {
        state.updateLoading = false;
        const updatedPost = action.payload.post;

        // Update in all posts
        const postIndex = state.posts.findIndex(
          (post) => post._id === updatedPost._id,
        );
        if (postIndex !== -1) {
          state.posts[postIndex] = updatedPost;
        }

        // Update in user posts
        const userPostIndex = state.userPosts.findIndex(
          (post) => post._id === updatedPost._id,
        );
        if (userPostIndex !== -1) {
          state.userPosts[userPostIndex] = updatedPost;
        }
        //update in profile posts
        const profilePostIndex = state.profilePosts.findIndex(
          (post) => post._id === updatedPost._id,
        );
        if (profilePostIndex !== -1) {
          state.profilePosts[profilePostIndex] = updatedPost;
        }
        // Update current post if it's the same
        if (state.currentPost && state.currentPost._id === updatedPost._id) {
          state.currentPost = updatedPost;
        }
      })
      .addCase(updatePost.rejected, (state, action: any) => {
        state.updateLoading = false;
        state.error = action.payload;
      })

      // Delete Post
      .addCase(deletePost.pending, (state) => {
        state.deleteLoading = true;
        state.error = null;
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.deleteLoading = false;
        const postId = action.payload.postId;

        // Remove from all posts
        state.posts = state.posts.filter((post) => post._id !== postId);

        // Remove from user posts
        state.userPosts = state.userPosts.filter((post) => post._id !== postId);
        // Remove from profile posts
        state.profilePosts = state.profilePosts.filter(
          (post) => post._id !== postId,
        );

        // Clear current post if it's the deleted one
        if (state.currentPost && state.currentPost._id === postId) {
          state.currentPost = null;
        }
      })
      .addCase(deletePost.rejected, (state, action: any) => {
        state.deleteLoading = false;
        state.error = action.payload;
      })

      // Toggle Like
      .addCase(toggleLike.fulfilled, (state, action) => {
        const { postId, data } = action.payload;
        const isLiked = data.message === "Post liked";

        // Update like count and like status in all posts
        const updateLikeData = (posts: Post[]) => {
          const postIndex = posts.findIndex((post) => post._id === postId);
          if (postIndex !== -1) {
            const currentCount = posts[postIndex].likeCount ?? 0;
            posts[postIndex].likeCount = currentCount + (isLiked ? 1 : -1);
            posts[postIndex].isLikedByCurrentUser = isLiked;
          }
        };

        updateLikeData(state.posts);
        updateLikeData(state.userPosts);
        updateLikeData(state.profilePosts);

        // Update current post if it's the same
        if (state.currentPost && state.currentPost._id === postId) {
          const currentCount = state.currentPost.likeCount ?? 0;
          state.currentPost.likeCount = currentCount + (isLiked ? 1 : -1);
          state.currentPost.isLikedByCurrentUser = isLiked;
        }
      })
      .addCase(toggleLike.rejected, (state, action: any) => {
        state.error = action.payload;
      });
  },
});

export const {
  clearError,
  clearCreateError,
  clearCurrentPost,
  setCurrentPost,
  clearProfilePosts,
  clearAllPosts,
} = postSlice.actions;
export default postSlice.reducer;
