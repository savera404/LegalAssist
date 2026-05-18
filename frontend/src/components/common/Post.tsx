"use client";
import React, { useState, useRef, useEffect } from "react";
import {
  ThumbsUp,
  MessageSquare,
  Share2,
  X,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Edit2,
  Trash2,
} from "lucide-react";
import { Post as PostType } from "@/types/post";
import { getImageUrl } from "@/utils/imageUtils";
import { formatRelativeTime } from "@/utils/timeUtils";
import PostComments from "@/components/common/PostComments";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import {
  toggleLike,
  updatePost,
  deletePost,
} from "@/lib/redux/slices/postSlice";
import Link from "next/link";
interface PostProps {
  posts: PostType[];
}

const PostHeaderContent = ({
  post,
  timeUpdateTrigger,
}: {
  post: PostType;
  timeUpdateTrigger: number;
}) => (
  <>
    <img
      src={
        post.profilePic
          ? getImageUrl(post.profilePic)
          : "/profileImg/no_profile_photo.jpg"
      }
      alt={post?.createdBy?.firstName}
      className="w-10 h-10 rounded-full object-cover"
    />
    <div>
      <h3 className="font-medium text-white text-sm">
        {`${post?.createdBy?.firstName} ${post?.createdBy?.lastName}`}
      </h3>
      <p key={timeUpdateTrigger} className="text-xs text-gray-500">
        {post.userType} • {formatRelativeTime(post.createdAt)}
      </p>
    </div>
  </>
);

const Post: React.FC<PostProps> = ({ posts }) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { updateLoading, deleteLoading } = useAppSelector(
    (state) => state.posts,
  );

  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(
    null,
  );
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentImages, setCurrentImages] = useState<string[]>([]);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editDescription, setEditDescription] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState<string | null>(null);
  const [timeUpdateTrigger, setTimeUpdateTrigger] = useState(0);
  console.log("Rendering Post component with posts:", posts);

  const toggleComments = (postId: string) => {
    setOpenCommentsPostId((prev) => (prev === postId ? null : postId));
  };

  const handleLike = async (postId: string) => {
    try {
      await dispatch(toggleLike(postId));
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  };

  const startEdit = (postId: string, description: string) => {
    setEditingPostId(postId);
    setEditDescription(description);
    setShowDropdown(null);
  };

  const saveEdit = async (postId: string) => {
    if (!editDescription.trim()) return;

    try {
      await dispatch(updatePost({ postId, description: editDescription }));
      setEditingPostId(null);
      setEditDescription("");
    } catch (err) {
      console.error("Failed to update post:", err);
    }
  };

  const cancelEdit = () => {
    setEditingPostId(null);
    setEditDescription("");
  };

  const initiateDelete = (postId: string) => {
    setDeleteConfirmId(postId);
    setShowDropdown(null);
  };

  const confirmDelete = async (postId: string) => {
    try {
      await dispatch(deletePost(postId));
      setDeleteConfirmId(null);
    } catch (err) {
      console.error("Failed to delete post:", err);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmId(null);
  };

  const openLightbox = (images: string[], index: number) => {
    setCurrentImages(images);
    setCurrentImageIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % currentImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex(
      (prev) => (prev - 1 + currentImages.length) % currentImages.length,
    );
  };

  // Handle keyboard navigation and outside clicks
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightboxOpen) return;

      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "ArrowLeft") prevImage();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxOpen, currentImages.length]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      // Check if click is outside dropdown
      if (!target.closest(".dropdown-container")) {
        setShowDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Update time display every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeUpdateTrigger((prev) => prev + 1);
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Render images based on count
  const renderImages = (images: string[]) => {
    const count = images.length;

    if (count === 0) return null;

    if (count === 1) {
      return (
        <div
          className="rounded-lg overflow-hidden cursor-pointer bg-black/20"
          onClick={() => openLightbox(images, 0)}
        >
          <img
            src={getImageUrl(images[0])}
            alt="Post image"
            className="w-full max-h-64 object-contain hover:opacity-90 transition-opacity"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>
      );
    }

    if (count === 2) {
      return (
        <div className="grid grid-cols-2 gap-1 rounded-lg overflow-hidden">
          {images.map((image, idx) => (
            <img
              key={idx}
              src={getImageUrl(image)}
              alt={`Post image ${idx + 1}`}
              className="w-full h-40 object-cover cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => openLightbox(images, idx)}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ))}
        </div>
      );
    }

    if (count === 3) {
      return (
        <div className="grid grid-cols-2 gap-1 rounded-lg overflow-hidden">
          <img
            src={getImageUrl(images[0])}
            alt="Post image 1"
            className="w-full h-full object-cover row-span-2 cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => openLightbox(images, 0)}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <img
            src={getImageUrl(images[1])}
            alt="Post image 2"
            className="w-full h-32 object-cover cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => openLightbox(images, 1)}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <img
            src={getImageUrl(images[2])}
            alt="Post image 3"
            className="w-full h-32 object-cover cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => openLightbox(images, 2)}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>
      );
    }

    if (count === 4) {
      return (
        <div className="grid grid-cols-2 gap-1 rounded-lg overflow-hidden">
          {images.map((image, idx) => (
            <img
              key={idx}
              src={getImageUrl(image)}
              alt={`Post image ${idx + 1}`}
              className="w-full h-32 object-cover cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => openLightbox(images, idx)}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ))}
        </div>
      );
    }

    if (count === 5) {
      return (
        <div className="grid grid-cols-3 gap-1 rounded-lg overflow-hidden">
          <img
            src={getImageUrl(images[0])}
            alt="Post image 1"
            className="w-full h-32 object-cover col-span-2 cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => openLightbox(images, 0)}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <img
            src={getImageUrl(images[1])}
            alt="Post image 2"
            className="w-full h-32 object-cover cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => openLightbox(images, 1)}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <img
            src={getImageUrl(images[2])}
            alt="Post image 3"
            className="w-full h-32 object-cover cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => openLightbox(images, 2)}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <img
            src={getImageUrl(images[3])}
            alt="Post image 4"
            className="w-full h-32 object-cover cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => openLightbox(images, 3)}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <img
            src={getImageUrl(images[4])}
            alt="Post image 5"
            className="w-full h-32 object-cover cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => openLightbox(images, 4)}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>
      );
    }

    return null;
  };

  return (
    <>
      <div
        className={`px-4 pb-6 max-w-5xl mx-auto ${lightboxOpen || deleteConfirmId ? "blur-sm" : ""}`}
      >
        {/* Posts List */}
        {posts.map((post: PostType) => (
          <div
            key={post._id}
            className="bg-[#0a0a0a] rounded-xl border border-[#2a2a2a] mb-4 overflow-visible"
          >
            {/* Post Header */}
            {post.isOwn && post.isAnonymous && (
              <div className="mt-1 flex items-right justify-end">
                <span className="inline-block text-xs text-amber-300 bg-amber-950/20 px-2 py-1 rounded-full">
                  You posted anonymously
                </span>
              </div>
            )}
            <div className="p-4 flex items-start justify-between">
              {post.createdBy?._id ? (
                <Link href={`/profile/${post.createdBy._id}`}>
                  <div className="flex items-center gap-3 cursor-pointer">
                    <PostHeaderContent
                      post={post}
                      timeUpdateTrigger={timeUpdateTrigger}
                    />
                  </div>
                </Link>
              ) : (
                <div className="flex items-center gap-3 cursor-default">
                  <PostHeaderContent
                    post={post}
                    timeUpdateTrigger={timeUpdateTrigger}
                  />
                </div>
              )}

              {post.isOwn && (
                <div className="relative dropdown-container">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowDropdown(
                        showDropdown === post._id ? null : post._id,
                      );
                    }}
                    className="p-2 hover:bg-[#1a1a1a] rounded-full transition-colors"
                    aria-label="Post options"
                  >
                    <MoreVertical className="w-5 h-5 text-gray-400" />
                  </button>

                  {showDropdown === post._id && (
                    <div className="absolute right-0 mt-2 w-48 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg shadow-xl z-50">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          startEdit(post._id, post.description);
                        }}
                        className="w-full px-4 py-3 text-left text-sm text-gray-300 hover:bg-[#2a2a2a] transition-colors flex items-center gap-3"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit Post
                      </button>
                      <div className="border-t border-[#2a2a2a]"></div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          initiateDelete(post._id);
                        }}
                        className="w-full px-4 py-3 text-left text-sm text-red-400 hover:bg-[#2a2a2a] transition-colors flex items-center gap-3"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete Post
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Post Content */}
            <div className="px-4 pb-3">
              {editingPostId === post._id ? (
                <div className="mb-3">
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-3 text-sm text-gray-300 resize-none focus:outline-none focus:border-amber-500 transition-colors"
                    rows={4}
                    placeholder="Edit your post..."
                    autoFocus
                  />
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => saveEdit(post._id)}
                      disabled={updateLoading || !editDescription.trim()}
                      className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                        updateLoading || !editDescription.trim()
                          ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                          : "bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-600/20"
                      }`}
                    >
                      {updateLoading ? (
                        <span className="flex items-center gap-2">
                          <svg
                            className="animate-spin h-4 w-4"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                              fill="none"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          Saving...
                        </span>
                      ) : (
                        "Save Changes"
                      )}
                    </button>
                    <button
                      onClick={cancelEdit}
                      disabled={updateLoading}
                      className="px-5 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-[#2a2a2a] transition-colors border border-[#2a2a2a]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-300 leading-relaxed mb-3 max-h-32 overflow-y-auto">
                  {post.description}
                </p>
              )}

              {/* Post Images */}
              {post.images && post.images.length > 0 && (
                <div className="mb-3 overflow-hidden rounded-lg">
                  {renderImages(post.images)}
                </div>
              )}
            </div>

            {/* Post Stats */}
            <div className="px-4 py-2.5 flex items-center justify-between text-sm text-gray-400 border-t border-[#2a2a2a]">
              <div className="flex items-center gap-1.5">
                <ThumbsUp className="w-4 h-4 fill-primary text-primary" />
                <span className="text-xs">{post.likeCount || 0}</span>
              </div>
              {/* <div className="flex items-center gap-3 text-xs">
                        <span>{post.commentCount || 0} comments</span>
                        <span>2 shares</span>
                    </div> */}
            </div>

            {/* Post Actions */}
            <div className="border-t border-[#2a2a2a] px-2 py-2 flex items-center">
              <button
                onClick={() => handleLike(post._id)}
                className={`flex-1 flex items-center justify-center gap-2 transition-colors py-2 rounded-md hover:bg-primary/10 ${
                  post.isLikedByCurrentUser
                    ? "text-primary "
                    : "text-gray-400 hover:text-white hover:bg-primary/10"
                }`}
              >
                <ThumbsUp
                  className={`w-4 h-4 ${post.isLikedByCurrentUser ? "fill-primary" : ""}`}
                />
                <span className="text-sm">Like</span>
              </button>
              <button
                onClick={() => toggleComments(post._id)}
                className={`flex-1 flex items-center justify-center gap-2 transition-colors py-2 rounded-md hover:bg-primary/10 ${
                  openCommentsPostId === post._id
                    ? "text-primary "
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span className="text-sm">Comment</span>
              </button>
              {/* <button className="flex-1 flex items-center justify-center gap-2 text-gray-400 hover:text-white transition-colors py-2 rounded-md hover:bg-[#1a1a1a]">
                        <Share2 className="w-4 h-4" />
                        <span className="text-sm">Share</span>
                    </button> */}
            </div>

            {/* Comments Section */}
            <PostComments
              postId={post._id}
              isOpen={openCommentsPostId === post._id}
              onClose={() => setOpenCommentsPostId(null)}
            />
          </div>
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-xl font-semibold text-white">Delete Post</h3>
            </div>
            <p className="text-gray-300 mb-6 leading-relaxed">
              Are you sure you want to delete this post? This action cannot be
              undone and all comments will be permanently removed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => confirmDelete(deleteConfirmId)}
                disabled={deleteLoading}
                className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                  deleteLoading
                    ? "bg-red-900 text-red-300 cursor-not-allowed"
                    : "bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/20"
                }`}
              >
                {deleteLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Deleting...
                  </span>
                ) : (
                  "Delete Post"
                )}
              </button>
              <button
                onClick={cancelDelete}
                disabled={deleteLoading}
                className="flex-1 py-2.5 px-4 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-[#2a2a2a] transition-colors border border-[#2a2a2a]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center"
          onClick={closeLightbox}
        >
          {/* Close Button */}
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 text-white hover:text-gray-300 z-50 p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-8 h-8" />
          </button>

          {/* Image Counter */}
          <div className="absolute top-4 left-4 text-white text-sm z-50 bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm">
            {currentImageIndex + 1} / {currentImages.length}
          </div>

          {/* Previous Button */}
          {currentImages.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
              className="absolute left-4 text-white hover:text-gray-300 z-50 p-3 hover:bg-white/10 rounded-full transition-colors"
            >
              <ChevronLeft className="w-10 h-10" />
            </button>
          )}

          {/* Current Image */}
          <div
            className="max-w-7xl max-h-[90vh] px-16"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={getImageUrl(currentImages[currentImageIndex])}
              alt={`Image ${currentImageIndex + 1}`}
              className="max-w-full max-h-[90vh] object-contain rounded-lg"
            />
          </div>

          {/* Next Button */}
          {currentImages.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                nextImage();
              }}
              className="absolute right-4 text-white hover:text-gray-300 z-50 p-3 hover:bg-white/10 rounded-full transition-colors"
            >
              <ChevronRight className="w-10 h-10" />
            </button>
          )}
        </div>
      )}
    </>
  );
};

export default Post;
