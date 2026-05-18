"use client";
import React, { useState, useEffect, useRef } from "react";
import { Send, Edit3, Trash2, X } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import {
  getCommentsByPostId,
  createComment,
  updateComment,
  deleteComment,
  selectCommentsByPostId,
  selectIsCommentsLoaded,
} from "@/lib/redux/slices/commentSlice";
import { getProfileImageUrl } from "@/utils/imageUtils";
import { formatRelativeTime } from "@/utils/timeUtils";
import { Comment } from "@/types/comment";
import Link from "next/link";
interface PostCommentsProps {
  postId: string;
  isOpen: boolean;
  onClose: () => void;
}

const PostComments: React.FC<PostCommentsProps> = ({
  postId,
  isOpen,
  onClose,
}) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { profile } = useAppSelector((state) => state.profile);
  const comments = useAppSelector(selectCommentsByPostId(postId));
  const isLoaded = useAppSelector(selectIsCommentsLoaded(postId));
  const { loading, createLoading, deleteLoading, error } = useAppSelector(
    (state) => state.comments,
  );
  const [timeUpdateTrigger, setTimeUpdateTrigger] = useState(0);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const commentRef = useRef<HTMLInputElement>(null);
  // Load comments when component opens
  useEffect(() => {
    if (isOpen && !isLoaded) {
      dispatch(getCommentsByPostId(postId));
    }
  }, [dispatch, postId, isOpen, isLoaded]);

  // Update time display every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeUpdateTrigger((prev) => prev + 1);
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, []);

  const handleAddComment = async () => {
    if (commentRef.current?.value.trim()) {
      try {
        await dispatch(
          createComment({ postId, content: commentRef.current?.value || "" }),
        );
        if (commentRef.current) {
          commentRef.current.value = "";
        }
      } catch (err) {
        console.error("Failed to create comment:", err);
      }
    }
  };

  const handleEditComment = async (commentId: string) => {
    if (editText.trim()) {
      try {
        await dispatch(updateComment({ commentId, content: editText }));
        setEditingId(null);
        setEditText("");
      } catch (err) {
        console.error("Failed to update comment:", err);
      }
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      try {
        await dispatch(deleteComment(commentId));
      } catch (err) {
        console.error("Failed to delete comment:", err);
      }
    }
  };

  const startEdit = (comment: any) => {
    setEditingId(comment._id);
    setEditText(comment.commentText);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  if (!isOpen) return null;

  return (
    <div className="border-t border-[#2a2a2a] bg-[#0a0a0a]">
      {/* Comments Header */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-[#2a2a2a]">
        <h3 className="font-medium text-white text-sm">
          Comments ({comments.length})
        </h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Add Comment */}
      {user && (
        <div className="px-4 py-3 border-b border-[#2a2a2a]">
          <div className="flex gap-3 items-center">
            <img
              src={
                user.role === "lawyer"
                  ? getProfileImageUrl(profile?.profilePic) ||
                    "/profileImg/no_profile_photo.jpg"
                  : "/profileImg/no_profile_photo.jpg"
              }
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover flex-shrink-0"
            />
            <div className="flex-1 flex items-center gap-2 bg-[#1a1a1a] rounded-full px-4 py-2 border border-[#2a2a2a]">
              <input
                type="text"
                placeholder="Write a comment..."
                ref={commentRef}
                onKeyPress={(e) => {
                  if (e.key === "Enter") handleAddComment();
                }}
                className="font-instrument flex-1 bg-transparent text-white text-sm placeholder-gray-500 focus:outline-none"
                disabled={createLoading}
              />
              <button
                onClick={handleAddComment}
                disabled={createLoading}
                className="text-gray-400 hover:text-primary disabled:text-gray-600 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comments List */}
      <div className="px-4 py-3 max-h-96 overflow-y-auto">
        {loading && !isLoaded ? (
          <div className="text-center py-8 text-gray-400">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
            <p className="font-instrument text-sm">Loading comments...</p>
          </div>
        ) : comments.length > 0 ? (
          <div className="space-y-4">
            {comments.map((comment: Comment) => (
              <div key={comment._id} className="flex gap-3">
                <img
                  src={
                    comment.profilePic
                      ? getProfileImageUrl(comment.profilePic)
                      : "/profileImg/no_profile_photo.jpg"
                  }
                  alt={
                    typeof comment.commentedBy === "object"
                      ? comment.commentedBy.firstName
                      : "User"
                  }
                  className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                />
                <div className="flex-1">
                  <div className="bg-[#1a1a1a] rounded-lg px-3 py-2.5 border border-[#2a2a2a]">
                    <div className="flex items-start justify-between mb-1">
                      <div>
                        <Link href={`/profile/${comment.commentedBy._id}`}>
                          <h4 className="font-hedvig font-medium text-white text-sm">
                            {typeof comment.commentedBy === "object"
                              ? `${comment.commentedBy.firstName} ${comment.commentedBy.lastName}`
                              : "Current User"}
                          </h4>
                          <span className="font-instrument text-xs text-gray-500">
                            {comment.userType}
                          </span>
                        </Link>
                      </div>

                      {user &&
                        (typeof comment.commentedBy === "object"
                          ? comment.commentedBy._id
                          : comment.commentedBy) === user.id && (
                          <div className="flex gap-1">
                            <button
                              onClick={() => startEdit(comment)}
                              className="text-gray-400 hover:text-amber-500 transition-colors p-1"
                              title="Edit comment"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteComment(comment._id)}
                              disabled={deleteLoading}
                              className="text-gray-400 hover:text-red-500 transition-colors p-1 disabled:opacity-50"
                              title="Delete comment"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                    </div>

                    {editingId === comment._id ? (
                      <div className="mt-2">
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="w-full bg-[#0a0a0a] text-white px-3 py-1.5 rounded-lg text-sm border border-[#2a2a2a] focus:outline-none focus:border-primary"
                          onKeyPress={(e) => {
                            if (e.key === "Enter")
                              handleEditComment(comment._id);
                            if (e.key === "Escape") cancelEdit();
                          }}
                          autoFocus
                        />
                        <div className="flex gap-2 mt-2">
                          <button
                            onClick={() => handleEditComment(comment._id)}
                            className="text-xs text-primary hover:text-yellow-600 font-medium"
                          >
                            Save
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="text-xs text-gray-400 hover:text-white"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="font-instrument text-sm text-white mt-2">
                        {comment.commentText}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 mt-1.5 px-1">
                    <span
                      key={timeUpdateTrigger}
                      className="font-instrument text-xs text-white"
                    >
                      {formatRelativeTime(comment.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-white">
            <p className="font-instrument text-sm">
              No comments yet. Be the first to comment!
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="px-4 py-2 bg-red-900/20 border-t border-red-900/30">
          <p className="font-instrument text-red-400 text-sm">{error}</p>
        </div>
      )}
    </div>
  );
};

export default PostComments;
