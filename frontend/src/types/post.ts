export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Post {
  _id: string;
  description: string;
  images?: string[];
  createdBy: User;
  userType: "Lawyer" | "Client";
  profilePic?: string | null; // Profile picture for lawyers only
  likeCount: number;
  isLikedByCurrentUser?: boolean; // Whether current user has liked this post
  commentCount?: number; // Optional - fetched separately
  createdAt: string;
  updatedAt: string;
  isAnonymous: boolean;
  isOwn: boolean; // Whether the current user owns this post
}

export interface CreatePostData {
  description: string;
  images?: File[];
  isAnonymous?: boolean;
}

export interface UpdatePostData {
  postId: string;
  description?: string;
  images?: File[];
}

export interface PostResponse {
  success: boolean;
  post: Post;
}

export interface PostsResponse {
  success: boolean;
  posts: Post[];
}

export interface LikeResponse {
  success: boolean;
  message: string;
}