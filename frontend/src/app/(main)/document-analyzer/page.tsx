"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { useSelector } from "react-redux";

export default function DocumentAnalyser() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [language, setLanguage] = useState("english");
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Auth guard ──
  // useEffect(() => {
  //   const token = localStorage.getItem('token');
  //   if (!token) {
  //     router.push('/login');
  //   }
  // }, [router]);

  const isAuthenticated = useSelector(
    (state: any) => state.auth.isAuthenticated,
  );

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFileName(selectedFile.name);
      setError("");
      setAnalysis(null);
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: 1920, height: 1080 },
      });
      setStream(mediaStream);
      setShowCamera(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play();
        }
      }, 100);
    } catch (err) {
      setError(
        "Could not access camera. Please check permissions or use file upload.",
      );
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(video, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          const capturedFile = new File([blob], `scanned_${Date.now()}.jpg`, {
            type: "image/jpeg",
          });
          setFile(capturedFile);
          setFileName(capturedFile.name);
          setError("");
          setAnalysis(null);
          stopCamera();
        },
        "image/jpeg",
        0.95,
      );
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError(
        language === "urdu"
          ? "براہ کرم پہلے دستاویز اپ لوڈ کریں"
          : "Please upload a document first",
      );
      return;
    }
    setLoading(true);
    setError("");
    setAnalysis(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("language", language);

    try {
      const response = await fetch("http://localhost:9000/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.detail || "Error analyzing document");
      setAnalysis(data.analysis);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error analyzing document. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setFileName("");
    setAnalysis(null);
    setError("");
  };

  if (!isAuthenticated) {
    return (
      <div
        style={{ width: "100%", height: "100vh", backgroundColor: "#1a1a1a" }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-bgBlack">
      <div className="flex-1 max-w-4xl mx-auto w-full px-6 py-8">
        {/* ── Upload UI ── */}
        {!showCamera && !analysis && !loading && (
          <div className="flex flex-col items-center gap-0">
            {/* Language Toggle */}
            <div className="flex bg-white/5 border border-primary/35 rounded-full p-1 mt-25 mb-2">
              <button
                onClick={() => setLanguage("english")}
                className={`px-6 py-2 rounded-full text-sm font-semibold tracking-wide transition-all duration-200
                  ${
                    language === "english"
                      ? "bg-gold-gradient text-black shadow-md"
                      : "text-gray-400 hover:text-white"
                  }`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage("urdu")}
                className={`px-6 py-2 rounded-full text-sm font-semibold tracking-wide transition-all duration-200
                  ${
                    language === "urdu"
                      ? "bg-gold-gradient text-black shadow-md"
                      : "text-gray-400 hover:text-white"
                  }`}
              >
                اردو
              </button>
            </div>

            <h1 className="font-hedvig text-4xl font-semibold text-white tracking-wide text-center mt-4 mb-6">
              {language === "urdu" ? "دستاویز اپ لوڈ کریں" : "Upload Document"}
            </h1>

            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              accept=".pdf,.jpg,.jpeg,.png,.docx,.txt"
              className="hidden"
            />

            {/* Search bar row */}
            <div className="w-full max-w-2xl mt-5">
              <div className="flex items-center bg-white/5 border border-primary/35 rounded-full px-5 py-2 gap-3 transition-all duration-300 hover:border-primary hover:shadow-lg shadow-black/30">
                <span className="text-xl flex-shrink-0">📄</span>
                <input
                  type="text"
                  className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder-gray-500 font-instrument cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap"
                  placeholder={
                    language === "urdu"
                      ? "قانونی دستاویز اپ لوڈ کریں یا اسکین کریں..."
                      : "Upload or scan a legal document..."
                  }
                  value={fileName}
                  readOnly
                  onClick={() => fileInputRef.current?.click()}
                />
                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Upload */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    title={
                      language === "urdu" ? "فائل اپ لوڈ کریں" : "Upload file"
                    }
                    className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-primary/20 hover:text-primary hover:scale-110 transition-all duration-200"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                  </button>

                  {/* Camera */}
                  <button
                    onClick={startCamera}
                    title={
                      language === "urdu"
                        ? "دستاویز اسکین کریں"
                        : "Scan document"
                    }
                    className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary/20 hover:scale-110 transition-all duration-200"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                  </button>

                  {/* Clear */}
                  {file && (
                    <button
                      onClick={clearFile}
                      title={language === "urdu" ? "ہٹائیں" : "Clear"}
                      className="w-9 h-9 rounded-full bg-red-500/15 flex items-center justify-center text-red-400 hover:bg-red-500/30 hover:scale-110 transition-all duration-200"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  )}

                  {/* Analyze icon btn */}
                  <button
                    onClick={handleUpload}
                    disabled={!file}
                    title={language === "urdu" ? "تجزیہ کریں" : "Analyze"}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 bg-gold-gradient text-black
                      ${!file ? "opacity-40 cursor-not-allowed" : "hover:scale-110 hover:shadow-lg"}`}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polyline points="9 11 12 14 22 4" />
                      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Full Analyze button */}
            <div className="w-full max-w-2xl mt-6">
              <button
                onClick={handleUpload}
                disabled={!file}
                className={`w-full bg-gold-gradient text-black font-bold font-instrument text-lg py-4 px-8 rounded-xl tracking-widest flex items-center justify-center gap-3 transition-all duration-300 shadow-lg shadow-primary/30
                  ${!file ? "opacity-45 cursor-not-allowed" : "hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/50"}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  width="20"
                  height="20"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                {language === "urdu"
                  ? "دستاویز کا تجزیہ کریں"
                  : "Analyze Document"}
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/40 text-red-400 px-6 py-4 rounded-xl w-full max-w-2xl mt-4">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}
          </div>
        )}

        {/* ── Camera View ── */}
        {showCamera && (
          <div className="bg-blackSecondary border border-primary/35 rounded-2xl overflow-hidden max-w-2xl w-full mx-auto">
            <div className="flex justify-between items-center px-6 py-5 border-b border-primary/35 bg-gradient-to-r from-[#2a2a1a] to-[#1a1a0f]">
              <h3 className="font-hedvig text-lg tracking-wide text-primary">
                📸{" "}
                {language === "urdu" ? "دستاویز اسکین کریں" : "Scan Document"}
              </h3>
              <button
                onClick={stopCamera}
                className="w-9 h-9 rounded-full bg-primary/10 border border-primary/35 text-primary flex items-center justify-center hover:bg-primary/25 transition-all"
              >
                ✕
              </button>
            </div>
            <div className="relative bg-black aspect-video">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              <canvas ref={canvasRef} className="hidden" />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="w-4/5 h-3/4 border-2 border-dashed border-primary/70 rounded-xl" />
                <p className="mt-4 bg-black/75 text-primary/90 px-5 py-2 rounded-full text-sm font-semibold">
                  {language === "urdu"
                    ? "دستاویز کو فریم میں رکھیں"
                    : "Position document within frame"}
                </p>
              </div>
            </div>
            <div className="flex justify-center py-8">
              <button
                onClick={capturePhoto}
                className="flex flex-col items-center gap-2 bg-transparent border-none cursor-pointer text-white font-semibold"
              >
                <div className="w-[70px] h-[70px] rounded-full border-4 border-primary flex items-center justify-center hover:scale-110 transition-all">
                  <div className="w-[55px] h-[55px] rounded-full bg-primary" />
                </div>
                <span className="text-sm">
                  {language === "urdu" ? "کیپچر" : "Capture"}
                </span>
              </button>
            </div>
            <div className="flex justify-center gap-6 pb-6 text-gray-500 text-sm flex-wrap">
              <p>
                💡{" "}
                {language === "urdu"
                  ? "اچھی روشنی میں رکھیں"
                  : "Ensure good lighting"}
              </p>
              <p>
                📏{" "}
                {language === "urdu"
                  ? "دستاویز سیدھا رکھیں"
                  : "Keep document flat"}
              </p>
            </div>
          </div>
        )}

        {/* ── Loading ── */}
        {loading && (
          <div className="text-center py-20">
            <div className="w-14 h-14 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-8" />
            <h3 className="font-hedvig text-2xl text-primary mb-2">
              {language === "urdu"
                ? "تجزیہ جاری ہے..."
                : "Analyzing Document..."}
            </h3>
            <p className="text-gray-500">
              {language === "urdu" ? "براہ کرم انتظار کریں" : "Please wait"}
            </p>
          </div>
        )}

        {/* ── Results ── */}
        {analysis && !loading && (
          <div className="bg-blackSecondary border border-primary/35 rounded-2xl p-8 max-w-3xl w-full mx-auto shadow-lg shadow-primary/10 mt-20">
            <div className="flex justify-between items-center mb-8 pb-6 border-b border-primary/35">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-gold-gradient rounded-full flex items-center justify-center text-black text-xl font-bold">
                  ✓
                </div>
                <h2 className="font-hedvig text-2xl text-white tracking-wide">
                  {language === "urdu" ? "تجزیہ مکمل" : "Analysis Complete"}
                </h2>
              </div>
              <button
                onClick={clearFile}
                className="text-primary border border-primary/35 px-5 py-2 rounded-full text-sm font-semibold hover:bg-primary/10 transition-all"
              >
                {language === "urdu" ? "+ نیا تجزیہ" : "+ New Analysis"}
              </button>
            </div>

            <div
              className={`text-white leading-relaxed text-base ${language === "urdu" ? "rtl text-right text-lg" : ""}`}
            >
              <ReactMarkdown
                components={{
                  h2: ({ children }) => (
                    <h2 className="font-hedvig text-primary text-xl mt-8 mb-3 pb-2 border-b border-primary/35">
                      {children}
                    </h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="text-primary/80 text-base font-semibold mt-6 mb-2">
                      {children}
                    </h3>
                  ),
                  p: ({ children }) => (
                    <p className="mb-4 text-gray-300">{children}</p>
                  ),
                  strong: ({ children }) => (
                    <strong className="text-primary font-semibold">
                      {children}
                    </strong>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc ml-6 my-3 space-y-1">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal ml-6 my-3 space-y-1">
                      {children}
                    </ol>
                  ),
                  li: ({ children }) => (
                    <li className="text-gray-300">{children}</li>
                  ),
                }}
              >
                {analysis}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
