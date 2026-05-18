"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { fetchCategories } from "@/lib/redux/slices/categorySlice";
import { logoutUser } from "@/lib/redux/slices/authSlice";
import { clearProfile } from "@/lib/redux/slices/profileSlice";
import { clearAllPosts } from "@/lib/redux/slices/postSlice";
import { clearAllComments } from "@/lib/redux/slices/commentSlice";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import Image from "next/image";

export default function Navbar() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { categories, loading, error } = useAppSelector(
    (state) => state.categories,
  );
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLawsOpen, setIsLawsOpen] = useState(false);
  const [isCaseOpen, setIsCaseOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logoutUser());
    dispatch(clearProfile());
    dispatch(clearAllPosts());
    dispatch(clearAllComments());
    router.push("/");
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <nav
      className={`font-hedvig w-full fixed top-0 z-50 px-6 lg:px-20 flex items-center justify-between text-white transition-all duration-300 h-16
      ${
        isScrolled
          ? "bg-[rgba(5,5,5,0.92)] backdrop-blur-md shadow-lg border-b border-white/10"
          : "bg-gradient-to-b from-black/60 to-transparent"
      }`}
    >
      {/* ── Logo ── */}
      <div className="flex items-center  ">
        <span className="text-3xl font-bold text-primary">⚖️</span>
        <span className="text-xl font-semibold">LegalAssist</span>
      </div>
      {/* ── Nav Links ── */}
      <div className="hidden md:flex items-center gap-6 text-sm font-medium ml-4">
        <Link
          href="/"
          className="opacity-80 hover:opacity-100 hover:text-primary border-b border-transparent hover:border-primary pb-0.5 transition-all duration-200"
        >
          Home
        </Link>

        {/* Laws dropdown */}
        <div
          className="relative"
          onMouseEnter={() => setIsLawsOpen(true)}
          onMouseLeave={() => setIsLawsOpen(false)}
        >
          <button className="opacity-80 hover:opacity-100 hover:text-primary border-b border-transparent hover:border-primary pb-0.5 transition-all duration-200 flex items-center gap-1">
            Laws
            <svg
              className="w-3 h-3 mt-0.5 opacity-60"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
          <div
            className={`absolute left-0 top-full mt-3 bg-[rgba(10,10,10,0.96)] backdrop-blur-md border border-white/10 shadow-xl rounded-lg py-1.5 w-52 flex flex-col text-sm transition-all duration-200 ${
              isLawsOpen
                ? "opacity-100 visible translate-y-0"
                : "opacity-0 invisible -translate-y-1"
            }`}
          >
            {categories?.map((category) => (
              <Link
                key={category.slug}
                href={`/laws/${category.slug}`}
                className="px-4 py-2 hover:bg-white/10 hover:text-primary transition-colors duration-150 rounded-sm"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Cases dropdown */}
        <div
          className="relative"
          onMouseEnter={() => setIsCaseOpen(true)}
          onMouseLeave={() => setIsCaseOpen(false)}
        >
          <button className="opacity-80 hover:opacity-100 hover:text-primary border-b border-transparent hover:border-primary pb-0.5 transition-all duration-200 flex items-center gap-1">
            Cases
            <svg
              className="w-3 h-3 mt-0.5 opacity-60"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
          <div
            className={`absolute left-0 top-full mt-3 bg-[rgba(10,10,10,0.96)] backdrop-blur-md border border-white/10 shadow-xl rounded-lg py-1.5 w-52 flex flex-col text-sm transition-all duration-200 ${
              isCaseOpen
                ? "opacity-100 visible translate-y-0"
                : "opacity-0 invisible -translate-y-1"
            }`}
          >
            {categories?.map((category) => (
              <Link
                key={category.slug}
                href={`/cases/${category.slug}`}
                className="px-4 py-2 hover:bg-white/10 hover:text-primary transition-colors duration-150 rounded-sm"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>

        <Link
          href="/forum"
          className="opacity-80 hover:opacity-100 hover:text-primary border-b border-transparent hover:border-primary pb-0.5 transition-all duration-200"
        >
          Community Forum
        </Link>
        <Link
          href="/document-analyzer"
          className="opacity-80 hover:opacity-100 hover:text-primary border-b border-transparent hover:border-primary pb-0.5 transition-all duration-200"
        >
          Document Analyser
        </Link>
      </div>

      {/* ── Auth Buttons ── */}
      <div className="flex items-center gap-3 shrink-0">
        {isAuthenticated && user?.role ? (
          <div className="flex items-center gap-4">
            {user.role === "client" ? (
              <>
                <Link
                  href="/findlawyers"
                  className="text-sm opacity-80 hover:opacity-100 hover:text-primary border-b border-transparent hover:border-primary pb-0.5 transition-all duration-200"
                >
                  Find Lawyers
                </Link>
                <Link
                  href="/consultations"
                  className="text-sm opacity-80 hover:opacity-100 hover:text-primary border-b border-transparent hover:border-primary pb-0.5 transition-all duration-200"
                >
                  📋 Consultations
                </Link>
              </>
            ) : (
              <Link
                href="/my-consultations"
                className="text-sm opacity-80 hover:opacity-100 hover:text-primary border-b border-transparent hover:border-primary pb-0.5 transition-all duration-200"
              >
                My Consultations
              </Link>
            )}
            <Link
              href="/chat"
              className="text-sm opacity-80 hover:opacity-100 hover:text-primary border-b border-transparent hover:border-primary pb-0.5 transition-all duration-200"
            >
              💬 Messages
            </Link>
            <Link
              href="/profile"
              className="text-sm border border-white/40 text-white px-4 py-1.5 rounded-md hover:border-primary hover:text-primary transition-all duration-200"
            >
              Profile
            </Link>
            <button
              onClick={handleLogout}
              className="text-sm bg-primary text-white px-4 py-1.5 rounded-md font-medium hover:bg-yellow-600 transition-colors duration-200"
            >
              Logout
            </button>
          </div>
        ) : (
          <>
            <Link
              href="/login"
              className="text-sm border border-white/40 text-white px-4 py-1.5 rounded-md hover:border-primary hover:text-primary transition-all duration-200"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="text-sm bg-primary text-white px-4 py-1.5 rounded-md font-medium hover:bg-yellow-600 transition-colors duration-200"
            >
              Signup
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
