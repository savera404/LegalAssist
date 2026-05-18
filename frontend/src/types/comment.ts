export interface Comment {
  _id: string;
  postId: string;
  commentText: string;
  commentedBy: {
    _id: string;
    firstName: string;
    lastName: string;
    email?: string;
  };
  userType: "Lawyer" | "Client";
  profilePic?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentData {
  postId: string;
  content: string;
}

export interface UpdateCommentData {
  commentId: string;
  content: string;
}

export interface CommentResponse {
  success: boolean;
  comment: Comment;
}

export interface CommentsResponse {
  success: boolean;
  comments: Comment[];
  total?: number;
  page?: number;
  limit?: number;
}