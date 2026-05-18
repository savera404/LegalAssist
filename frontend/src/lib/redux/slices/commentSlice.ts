import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "@/api/axios";
import { 
  Comment, 
  CreateCommentData, 
  UpdateCommentData, 
  CommentResponse, 
  CommentsResponse 
} from "@/types/comment";

interface CommentState {
  // Store comments grouped by post ID for efficient access
  commentsByPost: Record<string, Comment[]>;
  loading: boolean;
  error: string | null;
  createLoading: boolean;
  deleteLoading: boolean;
  // Track which posts have had their comments loaded
  loadedPosts: Record<string, boolean>;
}

const initialState: CommentState = {
  commentsByPost: {},
  loading: false,
  error: null,
  createLoading: false,
  deleteLoading: false,
  loadedPosts: {},
};

// ===================== GET COMMENTS FOR A POST =====================
export const getCommentsByPostId = createAsyncThunk(
  "comments/getCommentsByPostId",
  async (postId: string, thunkAPI) => {
    try {
      const response = await api.get(`/comments/post/${postId}`);
      console.log("Fetched comments for post", postId, response);
      return { postId, data: response.data as CommentsResponse };
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to fetch comments"
      );
    }
  }
);

// ===================== CREATE COMMENT =====================
export const createComment = createAsyncThunk(
  "comments/createComment",
  async (commentData: CreateCommentData, thunkAPI) => {
    try {
      const { postId, content } = commentData;
      console.log("Creating comment for post", postId, "with content:", content);
      const response = await api.post(`/comments/post/${postId}`, { commentText: content });
      return response.data as CommentResponse;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to create comment"
      );
    }
  }
);

// ===================== UPDATE COMMENT =====================
export const updateComment = createAsyncThunk(
  "comments/updateComment",
  async (updateData: UpdateCommentData, thunkAPI) => {
    try {
      const { commentId, content } = updateData;
      const response = await api.put(`/comments/${commentId}`, { commentText: content });
      return response.data as CommentResponse;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to update comment"
      );
    }
  }
);

// ===================== DELETE COMMENT =====================
export const deleteComment = createAsyncThunk(
  "comments/deleteComment",
  async (commentId: string, thunkAPI) => {
    try {
      const response = await api.delete(`/comments/${commentId}`);
      return { commentId, message: response.data.message };
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to delete comment"
      );
    }
  }
);

const commentSlice = createSlice({
  name: "comments",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCommentsForPost: (state, action: PayloadAction<string>) => {
      const postId = action.payload;
      delete state.commentsByPost[postId];
      delete state.loadedPosts[postId];
    },
    clearAllComments: (state) => {
      state.commentsByPost = {};
      state.loadedPosts = {};
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Comments by Post ID
      .addCase(getCommentsByPostId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCommentsByPostId.fulfilled, (state, action) => {
        state.loading = false;
        const { postId, data } = action.payload;
        state.commentsByPost[postId] = data.comments;
        state.loadedPosts[postId] = true;
      })
      .addCase(getCommentsByPostId.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create Comment
      .addCase(createComment.pending, (state) => {
        state.createLoading = true;
        state.error = null;
      })
      .addCase(createComment.fulfilled, (state, action) => {
        state.createLoading = false;
        const comment = action.payload.comment;
        const postId = comment.postId;
        
        // Add comment to the post's comment array
        if (state.commentsByPost[postId]) {
          state.commentsByPost[postId].unshift(comment);
        } else {
          state.commentsByPost[postId] = [comment];
        }
      })
      .addCase(createComment.rejected, (state, action: any) => {
        state.createLoading = false;
        state.error = action.payload;
      })

      // Update Comment
      .addCase(updateComment.fulfilled, (state, action) => {
        const updatedComment = action.payload.comment;
        const postId = updatedComment.postId;
        
        if (state.commentsByPost[postId]) {
          const commentIndex = state.commentsByPost[postId].findIndex(
            comment => comment._id === updatedComment._id
          );
          if (commentIndex !== -1) {
            state.commentsByPost[postId][commentIndex] = updatedComment;
          }
        }
      })
      .addCase(updateComment.rejected, (state, action: any) => {
        state.error = action.payload;
      })

      // Delete Comment
      .addCase(deleteComment.pending, (state) => {
        state.deleteLoading = true;
        state.error = null;
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        state.deleteLoading = false;
        const commentId = action.payload.commentId;
        
        // Remove comment from all posts (we don't know which post it belonged to)
        Object.keys(state.commentsByPost).forEach(postId => {
          state.commentsByPost[postId] = state.commentsByPost[postId].filter(
            comment => comment._id !== commentId
          );
        });
      })
      .addCase(deleteComment.rejected, (state, action: any) => {
        state.deleteLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearCommentsForPost, clearAllComments } = commentSlice.actions;

// Selectors
export const selectCommentsByPostId = (postId: string) => (state: any) => 
  state.comments.commentsByPost[postId] || [];

export const selectIsCommentsLoaded = (postId: string) => (state: any) =>
  Boolean(state.comments.loadedPosts[postId]);

export default commentSlice.reducer;