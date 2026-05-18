"use client";
import React, { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks";
import { getPostsByUserId, getUserPosts } from "@/lib/redux/slices/postSlice";
import { getMyConsultations } from "@/lib/redux/slices/consultationSlice";
import ConsultationModal from "@/components/consultation/ConsultationRequestModal";
import {
  getLawyerProfile,
  getLawyerProfileByUserId,
  getUserBasicInfo,
  addProfileImage,
  updateProfileImage,
  deleteProfileImage,
  addCoverImage,
  updateCoverImage,
  deleteCoverImage,
  clearSuccess,
  clearError,
} from "@/lib/redux/slices/profileSlice";
import { getImageUrl } from "@/utils/imageUtils";
import Post from "@/components/common/Post";
import ExperienceEducation from "@/components/profile/ExperienceEducation";
import ImageUpload from "@/components/profile/ImageUpload";
import BioSection from "@/components/profile/BioSection";

export default function UserProfile() {
  const params = useParams();
  const dispatch = useAppDispatch();
  const userId = params.userId as string;
  const { user } = useAppSelector((state) => state.auth);
  const {
    profilePosts,
    userPosts,
    profileLoading,
    loading,
    loadedProfileUserId,
  } = useAppSelector((state) => state.posts);
  const {
    profile,
    viewedProfile,
    viewedUserBasicInfo,
    viewedProfileLoading,
    viewedUserLoading,
    uploading,
    error,
    success,
  } = useAppSelector((state) => state.profile);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [role, setRole] = useState<"lawyer" | "client" | "admin" | null>(null);
  const { consultations } = useAppSelector((state) => state.consultations);
  const [showModal, setShowModal] = useState(false);

  const currentPosts = isOwnProfile
    ? userPosts
    : profilePosts.filter((post) => !post.isAnonymous);

  // Use refs to track loaded states to prevent infinite loops
  const hasLoadedOwnPostsRef = useRef(false);
  const hasLoadedProfilePostsRef = useRef(false);
  const hasLoadedProfileRef = useRef(false);
  const hasLoadedViewedProfileRef = useRef(false);
  const hasLoadedUserBasicInfoRef = useRef(false);

  useEffect(() => {
    if (consultations?.length === 0 && !loading) {
      dispatch(getMyConsultations());
    }
  }, [dispatch]);
  const existingConsultation = consultations.find(
    (c) =>
      (typeof c.lawyerId === "string" ? c.lawyerId : c.lawyerId._id) ===
        userId &&
      (c.status === "pending" || c.status === "active"),
  );

  // Effect to set isOwnProfile and role
  useEffect(() => {
    if (userId && user) {
      const isOwn = user.id === userId;
      setIsOwnProfile(isOwn);
      if (isOwn) {
        setRole(user?.role);
      }
    }
  }, [userId, user?.id, user?.role]);

  // Effect to reset role when userId changes
  useEffect(() => {
    setRole(null);
  }, [userId]);

  // Effect to fetch own posts
  useEffect(() => {
    if (isOwnProfile && !hasLoadedOwnPostsRef.current && !loading) {
      dispatch(getUserPosts());
      hasLoadedOwnPostsRef.current = true;
    }
  }, [isOwnProfile, loading, dispatch]);

  // Effect to fetch own lawyer profile
  useEffect(() => {
    if (
      isOwnProfile &&
      user?.role === "lawyer" &&
      !hasLoadedProfileRef.current
    ) {
      dispatch(getLawyerProfile());
      hasLoadedProfileRef.current = true;
    }
  }, [isOwnProfile, user?.role, dispatch]);

  // Effect to fetch other user's posts
  useEffect(() => {
    if (!isOwnProfile && loadedProfileUserId !== userId) {
      hasLoadedProfilePostsRef.current = false;
      hasLoadedViewedProfileRef.current = false;
      hasLoadedUserBasicInfoRef.current = false;
    }
    if (!isOwnProfile && !hasLoadedProfilePostsRef.current && !profileLoading) {
      dispatch(getPostsByUserId(userId));
      hasLoadedProfilePostsRef.current = true;
    }
  }, [isOwnProfile, userId, loadedProfileUserId, profileLoading, dispatch]);

  // Effect to fetch viewed user's profile
  useEffect(() => {
    if (
      !isOwnProfile &&
      !hasLoadedViewedProfileRef.current &&
      !viewedProfileLoading
    ) {
      dispatch(getLawyerProfileByUserId(userId));
      hasLoadedViewedProfileRef.current = true;
    }
  }, [isOwnProfile, userId, viewedProfileLoading, dispatch]);

  // Effect to fetch user basic info
  useEffect(() => {
    if (!isOwnProfile && !hasLoadedUserBasicInfoRef.current) {
      dispatch(getUserBasicInfo(userId));
      hasLoadedUserBasicInfoRef.current = true;
    }
  }, [isOwnProfile, userId, dispatch]);

  // Set role for viewed profile based on user basic info
  useEffect(() => {
    if (!isOwnProfile && viewedUserBasicInfo) {
      setRole(viewedUserBasicInfo.role as "lawyer" | "client" | "admin");
    }
  }, [isOwnProfile, viewedUserBasicInfo]);

  // Clear success/error messages after 5 seconds
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => dispatch(clearSuccess()), 5000);
      return () => clearTimeout(timer);
    }
  }, [success, dispatch]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => dispatch(clearError()), 5000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  // Handle profile image upload
  const handleProfileImageUpload = async (file: File) => {
    if (profile?.profilePic) {
      await dispatch(updateProfileImage(file));
    } else {
      await dispatch(addProfileImage(file));
    }
  };
  // Handle profile image delete
  const handleProfileImageDelete = async () => {
    await dispatch(deleteProfileImage());
  };

  // Handle cover image upload
  const handleCoverImageUpload = async (file: File) => {
    if (profile?.coverPic) {
      await dispatch(updateCoverImage(file));
    } else {
      await dispatch(addCoverImage(file));
    }
  };

  // Handle cover image delete
  const handleCoverImageDelete = async () => {
    await dispatch(deleteCoverImage());
  };

  // Get the correct posts and loading state based on profile type
  const currentLoading = isOwnProfile ? loading : profileLoading;
  // console.log('Current Posts:', currentPosts);

  // Get the correct profile data based on profile type
  const currentProfile = isOwnProfile ? profile : viewedProfile;
  const currentProfileLoading = isOwnProfile ? loading : viewedProfileLoading;

  // Get user name from posts if available (for clients who don't have profiles or as fallback)
  const getUserNameFromPosts = () => {
    if (currentPosts && currentPosts.length > 0) {
      const firstPost = currentPosts[0];
      if (firstPost.createdBy) {
        return `${firstPost?.createdBy?.firstName} ${firstPost?.createdBy?.lastName}`;
      }
    }
    return "User Profile";
  };

  if (
    currentLoading ||
    currentProfileLoading ||
    (!isOwnProfile && viewedUserLoading)
  ) {
    return (
      <div className="lg:mt-16 min-h-screen text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="lg:mt-16 min-h-screen text-white">
      {/* Success/Error Messages */}
      {(success || error) && (
        <div className="fixed top-20 right-4 z-50 max-w-md animate-slide-in">
          {success && (
            <div className="bg-primary text-white px-6 py-3 rounded-lg shadow-lg mb-2 flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{success}</span>
            </div>
          )}
          {error && (
            <div className="bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg mb-2 flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{error}</span>
            </div>
          )}
        </div>
      )}

      {/* Cover Image */}
      <div className="relative h-56">
        {isOwnProfile && user?.role === "lawyer" ? (
          <ImageUpload
            currentImage={
              currentProfile?.coverPic
                ? getImageUrl(currentProfile.coverPic)
                : undefined
            }
            onImageUpload={handleCoverImageUpload}
            onImageDelete={handleCoverImageDelete}
            type="cover"
            isUploading={uploading}
            className="w-full"
          />
        ) : (
          <img
            src={
              currentProfile?.coverPic
                ? getImageUrl(currentProfile.coverPic)
                : "/profileImg/coverPhoto.jpg"
            }
            alt="Legal cover"
            className="w-full h-full object-cover opacity-60"
          />
        )}
      </div>

      {/* Profile Section */}
      <div className="relative px-4 pb-6">
        <div className="flex items-end gap-4 -mt-12">
          {/* Profile Image */}
          {isOwnProfile && user?.role === "lawyer" ? (
            <ImageUpload
              currentImage={
                currentProfile?.profilePic
                  ? getImageUrl(currentProfile.profilePic)
                  : undefined
              }
              onImageUpload={handleProfileImageUpload}
              onImageDelete={handleProfileImageDelete}
              type="profile"
              isUploading={uploading}
            />
          ) : (
            <img
              src={
                currentProfile?.profilePic
                  ? getImageUrl(currentProfile.profilePic)
                  : "/profileImg/no_profile_photo.jpg"
              }
              alt="Profile"
              className="w-24 h-24 rounded-full border-4 border-white object-cover"
            />
          )}

          <div className="flex-1 mb-2">
            <div className="flex items-center gap-2">
              {!isOwnProfile &&
                user?.role === "client" &&
                role === "lawyer" && (
                  <>
                    {!existingConsultation ? (
                      <button
                        className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold rounded-full text-sm"
                        onClick={() => setShowModal(true)}
                      >
                        ⚖️ Request Consultation
                      </button>
                    ) : (
                      <button className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold rounded-full text-sm">
                        {existingConsultation.status}
                      </button>
                    )}
                    <button
                      className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-full text-sm"
                      onClick={() => {
                        document
                          .getElementById("contact-section")
                          ?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                          });
                      }}
                    >
                      Contact Info
                    </button>
                  </>
                )}
              {/* {isOwnProfile && (
                <button className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full text-sm">
                  Edit Profile
                </button>
              )} */}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <h1 className="text-2xl font-bold">
            {isOwnProfile
              ? user?.name
              : viewedUserBasicInfo?.name || getUserNameFromPosts()}
          </h1>

          {/* Bio Section - Only for lawyers */}
          {role === "lawyer" &&
            ((isOwnProfile && user?.role === "lawyer") ||
              (!isOwnProfile && currentProfile)) && (
              <BioSection
                isOwnProfile={isOwnProfile}
                profile={currentProfile}
              />
            )}
        </div>
      </div>
      {showModal && (
        <ConsultationModal
          lawyerId={userId}
          onClose={() => setShowModal(false)}
        />
      )}

      {/* Posts Section */}
      <Post posts={currentPosts} />

      {/* Experience and Education - Only for lawyers */}
      {role === "lawyer" &&
        ((isOwnProfile && user?.role === "lawyer") ||
          (!isOwnProfile && currentProfile)) && (
          <ExperienceEducation
            isOwnProfile={isOwnProfile}
            profile={currentProfile}
          />
        )}
      {/* ───────────────── Contact Section (Place Near Bottom) ───────────────── */}
      {user?.role === "client" && currentProfile && (
        <div className="px-4 pb-10 mt-10" id="contact-section">
          <div
            className="max-w-5xl mx-auto rounded-3xl overflow-hidden border border-neutral-800 shadow-2xl"
            style={{ background: "linear-gradient(145deg, #0f0f0f, #0a0a0a)" }}
          >
            {/* Header */}
            <div className="px-6 md:px-10 py-8 border-b border-neutral-800 relative overflow-hidden">
              <div
                className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(45deg, #C2902D 0, #C2902D 1px, transparent 0, transparent 50%)",
                  backgroundSize: "20px 20px",
                }}
              />

              <div
                className="absolute left-0 top-6 bottom-6 w-[3px] rounded-r-full"
                style={{
                  background:
                    "linear-gradient(to bottom, transparent, #C2902D, transparent)",
                }}
              />

              <p
                className="text-[10px] uppercase tracking-[0.35em] font-bold mb-2"
                style={{
                  color: "#C2902D",
                  fontFamily: "'Playfair Display', serif",
                }}
              >
                Contact & Consultation
              </p>

              <h2
                className="text-2xl md:text-3xl font-bold text-white"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Connect With This Lawyer
              </h2>

              <p className="text-neutral-500 mt-2 text-sm md:text-base">
                Reach out directly or request a private consultation.
              </p>
            </div>

            {/* Body */}
            <div className="grid md:grid-cols-2 gap-5 p-6 md:p-10">
              {/* Left */}
              <div className="space-y-3">
                {/* Email */}
                <div className="rounded-2xl border border-neutral-800 p-5 flex gap-4 items-start transition-colors hover:border-[#C2902D]/30 bg-[#141414]">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-lg bg-[#C2902D15] border border-[#C2902D30]">
                    ✉️
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-widest text-neutral-600 font-medium mb-1">
                      Email Address
                    </p>
                    <p className="text-white font-medium text-sm break-all">
                      {currentProfile?.email || "Not Available"}
                    </p>
                  </div>
                </div>

                {/* Phone */}
                <div className="rounded-2xl border border-neutral-800 p-5 flex gap-4 items-start transition-colors hover:border-[#C2902D]/30 bg-[#141414]">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-lg bg-[#C2902D15] border border-[#C2902D30]">
                    📞
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-neutral-600 font-medium mb-1">
                      Phone Number
                    </p>
                    <p className="text-white font-medium text-sm">
                      {currentProfile?.phoneNumber || "Not Available"}
                    </p>
                  </div>
                </div>

                {/* City */}
                <div className="rounded-2xl border border-neutral-800 p-5 flex gap-4 items-start transition-colors hover:border-[#C2902D]/30 bg-[#141414]">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-lg bg-[#C2902D15] border border-[#C2902D30]">
                    📍
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-neutral-600 font-medium mb-1">
                      City
                    </p>
                    <p className="text-white font-medium text-sm">
                      {currentProfile?.city || "Not Available"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right CTA */}
              <div className="rounded-2xl border border-[#C2902D]/20 p-7 flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-[#1a1200] to-[#0f0d0a]">
                <div
                  className="absolute inset-0 opacity-[0.04] pointer-events-none"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(45deg, #C2902D 0, #C2902D 1px, transparent 0, transparent 50%)",
                    backgroundSize: "20px 20px",
                  }}
                />

                <div
                  className="absolute -top-10 -right-10 w-40 h-40 rounded-full pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(circle, #C2902D18, transparent 70%)",
                  }}
                />

                <div className="relative">
                  <p className="text-[10px] uppercase tracking-[0.35em] font-bold mb-2 text-[#C2902D]">
                    Need Legal Help?
                  </p>

                  <h3
                    className="text-xl md:text-2xl font-bold text-white leading-tight"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    Book a Consultation Session
                  </h3>

                  <p className="text-neutral-500 mt-3 text-sm leading-relaxed">
                    Schedule a one-on-one discussion and receive professional
                    legal guidance tailored to your matter.
                  </p>

                  <div className="mt-6 mb-5 h-px bg-gradient-to-r from-[#C2902D44] to-transparent" />

                  <div className="flex items-center gap-2">
                    <span className="text-[#C2902D]">⚖</span>
                    <span className="text-xs text-neutral-600">
                      Verified & licensed legal professional
                    </span>
                  </div>
                </div>

                <div className="mt-8 flex flex-col gap-3 relative">
                  {!isOwnProfile &&
                  user?.role === "client" &&
                  !existingConsultation ? (
                    <button
                      onClick={() => setShowModal(true)}
                      className="w-full py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all active:scale-95 hover:brightness-110"
                      style={{ background: "#C2902D", color: "#000" }}
                    >
                      ⚖️ Request Consultation
                    </button>
                  ) : existingConsultation ? (
                    <button className="w-full py-3.5 rounded-xl font-bold text-sm capitalize border border-emerald-700 text-emerald-400 cursor-default bg-emerald-500/10">
                      ✓ {existingConsultation.status}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
