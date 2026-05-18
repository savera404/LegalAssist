"use client"
import React, { useState, useEffect } from 'react';
import { X, Image, Plus, Sparkles } from 'lucide-react';
import Post from '@/components/common/Post';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { getAllPosts, createPost, clearCreateError } from '@/lib/redux/slices/postSlice';
import { getProfileImageUrl } from '@/utils/imageUtils';

export default function CommunityForum() {
  const dispatch = useAppDispatch();
  const [isAnonymous, setIsAnonymous] = useState(false);
  const { user } = useAppSelector((state) => state.auth);
  const { profile } = useAppSelector((state) => state.profile);
  const { posts, loading, createLoading, error, createError } = useAppSelector((state) => state.posts);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);

  useEffect(() => {
    if (posts.length === 0 && !loading) {
      dispatch(getAllPosts());
    }
  }, [dispatch, posts.length, loading]);

  const handleFileAttach = (type: 'image') => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    if (type === 'image') input.accept = 'image/*';
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      setAttachedFiles(prev => [...prev, ...files]);
    };
    input.click();
  };

  const handleRemoveFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleCreatePost = async () => {
    if (postContent.trim()) {
      try {
        const result = await dispatch(createPost({
          description: postContent,
          isAnonymous,
          images: attachedFiles.length > 0 ? attachedFiles : undefined
        }));
        
        // Check if the action was rejected
        if (result.type.endsWith('/rejected')) {
          // Error occurred, don't close modal - error will be displayed
          return;
        }
        
        // Success - clear form and close modal
        setPostContent('');
        setAttachedFiles([]);
        setShowCreatePost(false);
      } catch (err) {
        console.error('Failed to create post:', err);
      }
    }
  };

  const avatarSrc = user?.role === 'lawyer'
    ? getProfileImageUrl(profile?.profilePic) || "/profileImg/no_profile_photo.jpg"
    : "/profileImg/no_profile_photo.jpg";

  const canPost = postContent.trim() && !createLoading;

  return (
    <div className="lg:mt-16 min-h-screen text-white" style={{ background: '#0a0a0a' }}>

      {/* ── Header ── */}
      <div className="flex justify-center items-center flex-col px-6 pt-8 pb-0">

        <h3 className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#c9a84c' }}>
          Legal Community
        </h3>

        <h1 className="text-3xl font-bold mb-2 leading-tight" style={{ color: '#f5f0e8' }}>
          Community Forum
        </h1>
        <p className="text-center text-sm mb-6 leading-relaxed font-light" style={{ color: '#6b6560', maxWidth: 420 }}>
          Connect with lawyers and clients, share experiences, and get legal insights
        </p>

        <div className="h-px mb-6" style={{ background: 'linear-gradient(90deg, #c9a84c33, transparent)' }} />
      </div>

      {/* ── Compose trigger ── */}
      {user && (
        <div className="px-6 pb-6">
          <button
            onClick={() => setShowCreatePost(true)}
            className="w-full flex items-center gap-3 text-left rounded-2xl p-4 transition-all duration-200 hover:brightness-110"
            style={{ background: '#111', border: '1px solid #222' }}
          >
            <img
              src={avatarSrc}
              alt="avatar"
              className="w-10 h-10 rounded-full object-cover flex-shrink-0"
              style={{ border: '1.5px solid #2a2a2a' }}
            />
            <div
              className="flex-1 rounded-full px-4 py-2.5 text-sm text-left"
              style={{ background: '#181818', border: '1px solid #2a2a2a', color: '#464038' }}
            >
              What&apos;s on your mind? Share your legal insights…
            </div>
            <div
              className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold flex-shrink-0"
              style={{ background: '#c9a84c', color: '#0a0a0a' }}
            >
              <Plus size={12} />
              Post
            </div>
          </button>
        </div>
      )}

      {/* ── Feed ── */}
      {loading ? (
        <div className="flex flex-col items-center gap-4 py-16">
          <div
            className="w-8 h-8 rounded-full border-2 animate-spin"
            style={{ borderColor: '#1e1e1e', borderTopColor: '#c9a84c' }}
          />
          <span className="text-xs tracking-widest" style={{ color: '#464038' }}>Loading posts…</span>
        </div>
      ) : error ? (
        <div
          className="mx-6 rounded-xl p-4 text-sm text-center"
          style={{ background: '#1a0d0d', border: '1px solid #3d1515', color: '#e05555' }}
        >
          {error}
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-20">
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center mb-2"
            style={{ background: '#131313', border: '1px solid #222' }}
          >
            <Sparkles size={18} color="#c9a84c44" />
          </div>
          <p className="text-lg" style={{ color: '#3a3530' }}>No posts yet</p>
          <p className="text-xs" style={{ color: '#2e2b28' }}>Be the first to share something.</p>
        </div>
      ) : (
        <Post posts={posts} />
      )}

      {/* ── Create Post Modal ── */}
      {showCreatePost && (
        <div
          className="fixed inset-0 flex items-start justify-center z-50 p-4 overflow-y-auto"
          style={{ background: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(6px)' }}
        >
          <div
            className="w-full mt-8 mb-8 rounded-2xl overflow-hidden"
            style={{
              background: '#111',
              border: '1px solid #222',
              maxWidth: 620,
              boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px #c9a84c18',
            }}
          >

            {/* Modal Header */}
            <div
              className="flex items-center justify-between px-5 py-4"
              style={{ background: '#0d0d0d', borderBottom: '1px solid #1c1c1c' }}
            >
              <div className="flex items-center gap-3">
                <div className="relative flex-shrink-0">
                  <img
                    src={avatarSrc}
                    alt={user?.name || 'User'}
                    className="w-11 h-11 rounded-full object-cover"
                    style={{ border: '1.5px solid #2a2a2a' }}
                  />
                  {/* Gold ring */}
                  <div
                    className="absolute rounded-full pointer-events-none"
                    style={{ inset: -3, border: '1.5px solid #c9a84c55' }}
                  />
                </div>
                <div>
                  <div className="text-sm font-semibold" style={{ color: '#f0ece4' }}>
                    {isAnonymous ? 'Anonymous User' : user?.name}
                  </div>
                  <div className="text-xs font-medium uppercase tracking-widest" style={{ color: '#c9a84c' }}>
                    {user?.role}
                  </div>
                </div>
              </div>

              <button
                onClick={() => { 
                  setShowCreatePost(false); 
                  setPostContent(''); 
                  setAttachedFiles([]);
                  dispatch(clearCreateError());
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:brightness-125"
                style={{ background: '#1a1a1a', border: '1px solid #272727', color: '#666' }}
              >
                <X size={14} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-5 py-5">
              <textarea
                placeholder="Share your legal insights, ask questions, or discuss cases…"
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                autoFocus
                className="w-full bg-transparent outline-none border-none resize-none min-h-36 text-base leading-relaxed font-light placeholder:text-neutral-700"
                style={{ color: '#f0ece4' }}
              />

              {/* Error Message */}
              {createError && (
                <div
                  className="mt-3 rounded-xl p-3 text-sm text-center"
                  style={{ background: '#1a0d0d', border: '1px solid #3d1515', color: '#e05555' }}
                >
                  {createError}
                </div>
              )}

              {/* Char count */}
              {postContent.length > 0 && (
                <div
                  className="text-right text-xs pb-1"
                  style={{
                    color: postContent.length > 900 ? '#e05555'
                      : postContent.length > 700 ? '#c9a84c'
                      : '#3a3530'
                  }}
                >
                  {postContent.length} / 1000
                </div>
              )}

              {/* Attached files */}
              {attachedFiles.length > 0 && (
                <div className="mt-3 flex flex-col gap-2">
                  {attachedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-xl px-3 py-2.5"
                      style={{ background: '#161616', border: '1px solid #242424' }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{ background: '#1e2d1e' }}
                        >
                          <Image size={14} color="#5a9e5a" />
                        </div>
                        <div>
                          <div className="text-xs max-w-52 overflow-hidden text-ellipsis whitespace-nowrap" style={{ color: '#c8c4bc' }}>
                            {file.name}
                          </div>
                          <div className="text-xs mt-0.5" style={{ color: '#464038' }}>
                            {(file.size / 1024).toFixed(1)} KB
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveFile(index)}
                        className="w-6 h-6 rounded-full flex items-center justify-center transition-colors hover:brightness-125"
                        style={{ background: '#1e1e1e', color: '#555' }}
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Attach bar */}
              <div
                className="mt-4 flex items-center justify-between rounded-xl px-4 py-3"
                style={{ background: '#0d0d0d', border: '1px solid #1e1e1e' }}
              >
                <span className="text-xs" style={{ color: '#46403a' }}>Attach images to your post</span>
                <button
                  onClick={() => handleFileAttach('image')}
                  className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors hover:brightness-125"
                  style={{ background: '#1a2a1a', border: '1px solid #243224' }}
                  title="Add image"
                >
                  <Image size={15} color="#5a9e5a" />
                </button>
              </div>
            </div>

            {/* Anonymous toggle */}
            {user?.role === 'client' && (
              <div
                className="flex items-center justify-between mx-5 mb-3 rounded-xl px-4 py-3"
                style={{ background: '#0d0d0d', border: '1px solid #1e1e1e' }}
              >
                <div>
                  <div className="text-sm font-medium" style={{ color: '#c8c4bc' }}>Post Anonymously</div>
                  <div className="text-xs mt-0.5" style={{ color: '#464038' }}>Your name will be hidden from others</div>
                </div>
                <button
                  onClick={() => setIsAnonymous(prev => !prev)}
                  className="flex items-center rounded-full p-0.5 transition-colors flex-shrink-0"
                  style={{
                    width: 44,
                    height: 24,
                    background: isAnonymous ? '#c9a84c' : '#252525',
                    justifyContent: isAnonymous ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div className="w-5 h-5 bg-white rounded-full shadow-md" />
                </button>
              </div>
            )}

            {/* Modal Footer */}
            <div className="px-5 py-4" style={{ borderTop: '1px solid #1c1c1c' }}>
              <button
                onClick={handleCreatePost}
                disabled={!canPost}
                className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-opacity"
                style={{
                  background: canPost ? '#c9a84c' : '#161616',
                  color: canPost ? '#0a0a0a' : '#333',
                  cursor: canPost ? 'pointer' : 'not-allowed',
                  letterSpacing: '0.04em',
                  opacity: createLoading ? 0.85 : 1,
                }}
              >
                {createLoading && (
                  <div
                    className="w-3.5 h-3.5 rounded-full border-2 animate-spin"
                    style={{ borderColor: '#0a0a0a33', borderTopColor: '#0a0a0a' }}
                  />
                )}
                {createLoading ? 'Publishing…' : 'Publish Post'}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}