"use client";

import { useEffect, useRef, useState } from "react";
import { socket } from "@/lib/socket";
import { useCall } from "@/lib/redux/CallProvider";

type Props = {
  roomId: string;
  otherUserId: string;
  isCaller: boolean;
};

// ─── Inline SVG Icons ─────────────────────────────────────────────────────────

const IconMicOn = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
    <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="22" />
    <line x1="8" y1="22" x2="16" y2="22" />
  </svg>
);

const IconMicOff = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
    <line x1="2" y1="2" x2="22" y2="22" />
    <path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2" />
    <path d="M5 10v2a7 7 0 0 0 12 5" />
    <path d="M15 9.34V5a3 3 0 0 0-5.68-1.33" />
    <path d="M9 9v3a3 3 0 0 0 5.12 2.12" />
    <line x1="12" y1="19" x2="12" y2="22" />
    <line x1="8" y1="22" x2="16" y2="22" />
  </svg>
);

const IconCamOn = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
    <path d="m22 8-6 4 6 4V8z" />
    <rect x="2" y="6" width="14" height="12" rx="2" />
  </svg>
);

const IconCamOff = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
    <path d="M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196" />
    <path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2" />
    <line x1="2" y1="2" x2="22" y2="22" />
  </svg>
);

const IconEndCall = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
    <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z" />
  </svg>
);

const IconFullscreen = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
    <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
  </svg>
);

const IconScale = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
    <path d="M12 3H3v9l9 9 9-9V3h-9z" />
    <path d="m3 12 9 9 9-9" />
    <path d="M3 3h18" />
  </svg>
);

// ─── Call Duration Timer ──────────────────────────────────────────────────────

function useCallTimer() {
  const [seconds, setSeconds] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [active]);

  const start = () => setActive(true);
  const fmt = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  return { fmt, start };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function VideoCall({ roomId, otherUserId, isCaller }: Props) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const [mediaReady, setMediaReady] = useState(false);
  const { call, setCall } = useCall();

  // UI state
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [remoteConnected, setRemoteConnected] = useState(false);
  const [swapped, setSwapped] = useState(false);
  const { fmt: callTime, start: startTimer } = useCallTimer();

  // ─── Toggle Controls ──────────────────────────────────────────────────────

  const toggleMic = () => {
    const audioTracks = localStreamRef.current?.getAudioTracks();

    if (!audioTracks || audioTracks.length === 0) {
      console.log("No audio tracks found");
      return;
    }

    const newEnabled = !micOn;

    // 1. Toggle the local track
    audioTracks.forEach((t) => {
      t.enabled = newEnabled;
    });

    // 2. ALSO toggle via the RTCRtpSender — this is what actually affects the remote
    const audioSender = peerRef.current
      ?.getSenders()
      .find((s) => s.track?.kind === "audio");

    if (audioSender?.track) {
      audioSender.track.enabled = newEnabled;
      console.log(
        "Sender audio track enabled set to:",
        audioSender.track.enabled,
      );
    } else {
      console.log("No audio sender found on peer connection");
    }

    setMicOn(newEnabled);
  };

//   const toggleCam = () => {
//     localStreamRef.current?.getVideoTracks().forEach((t) => {
//       t.enabled = !t.enabled;
//     });
//     setCamOn((v) => !v);
//   };

  const toggleCam = async () => {
    if (camOn) {
        // Turn OFF — replace video track with a black silent track
        const blackTrack = createBlackVideoTrack();

        const sender = peerRef.current
        ?.getSenders()
        .find((s) => s.track?.kind === "video");

        if (sender) await sender.replaceTrack(blackTrack);

        // Stop the real camera track
        localStreamRef.current?.getVideoTracks().forEach((t) => t.stop());

    } else {
        // Turn ON — get camera back and replace black track with real one
        const newStream = await navigator.mediaDevices.getUserMedia({ video: true });
        const newVideoTrack = newStream.getVideoTracks()[0];

        const sender = peerRef.current
        ?.getSenders()
        .find((s) => s.track?.kind === "video");

        if (sender) await sender.replaceTrack(newVideoTrack);

        // Update local stream ref and local preview
        localStreamRef.current?.getVideoTracks().forEach((t) => t.stop());
        if (localStreamRef.current) {
        localStreamRef.current.getVideoTracks().forEach((t) =>
            localStreamRef.current!.removeTrack(t)
        );
        localStreamRef.current.addTrack(newVideoTrack);
        }

        if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current;
        }
    }

    setCamOn((v) => !v);
    };

// Helper — creates a black video track
function createBlackVideoTrack(): MediaStreamTrack {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const stream = (canvas as any).captureStream(0) as MediaStream;
    return stream.getVideoTracks()[0];
}
  const endCall = () => {
    //close peer connection
    peerRef.current?.close();
    peerRef.current = null;

    // Stop camera & mic
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    // Clear UI
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    // Reset call state
    setCall({ type: "idle", from: null, to: null, roomId: null, isCaller: false });
  };

  const handleEndCall = () => {
    socket.emit("end-call", {
      roomId: call?.roomId,
      toUserId: otherUserId,
    });

    endCall(); // clean your side
  };

  // ─── Original WebRTC Logic (untouched) ────────────────────────────────────

  const startMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      console.log("Local media stream obtained:", stream.getTracks().length, "tracks");
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        console.log("Set local video srcObject");
      }
      setMediaReady(true);
    } catch (e) {
      console.log("Error getting media:", e);
    }
  };

  const createPeer = () => {
    const peer = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });
    peerRef.current = peer;

    localStreamRef.current?.getTracks().forEach((track) => {
      console.log("Adding local track:", track.kind, track.enabled);
      peer.addTrack(track, localStreamRef.current!);
    });

    peer.ontrack = (event) => {
      console.log("Remote track received:", event.streams[0]);
      console.log("Remote stream tracks:", event.streams[0].getTracks());
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
        remoteVideoRef.current.play().catch((e) => console.log("Play error:", e));
        console.log("Set remote video srcObject and played");
      }
      setRemoteConnected(true);
      startTimer();
    };

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        console.log("Sending ICE candidate");
        socket.emit("ice-candidate", {
          toUserId: otherUserId,
          candidate: event.candidate,
        });
      }
    };

    peer.oniceconnectionstatechange = () => {
      console.log("ICE connection state:", peer.iceConnectionState);
    };

    peer.onconnectionstatechange = () => {
      console.log("Connection state:", peer.connectionState);
    };

    return peer;
  };

  const startCall = async () => {
    const peer = createPeer();
    if (peer.signalingState === "stable") {
      console.log("Creating offer");
      const offer = await peer.createOffer();
      console.log("Offer created, setting local description");
      await peer.setLocalDescription(offer);
      console.log("Sending offer to", otherUserId);
      socket.emit("webrtc-offer", { toUserId: otherUserId, offer, roomId });
    } else {
      console.log("Cannot start call, signaling state:", peer.signalingState);
    }
  };

  const handleOffer = async (offer: any) => {
    console.log("Received offer, creating peer");
    const peer = createPeer();
    if (peer.signalingState === "stable") {
      console.log("Setting remote description to offer");
      await peer.setRemoteDescription(offer);
      console.log("Creating answer");
      const answer = await peer.createAnswer();
      console.log("Answer created, setting local description");
      await peer.setLocalDescription(answer);
      console.log("Sending answer to", otherUserId);
      socket.emit("webrtc-answer", { toUserId: otherUserId, answer });
    } else {
      console.log("Cannot handle offer, signaling state:", peer.signalingState);
    }
  };

  const handleAnswer = async (answer: any) => {
    const peer = peerRef.current;
    if (peer && peer.signalingState === "have-local-offer") {
      console.log("Setting remote description to answer");
      await peer.setRemoteDescription(answer);
      console.log("Answer set successfully");
    } else {
      console.log("Cannot set answer, signaling state:", peer?.signalingState);
    }
  };

  const handleIce = async (candidate: any) => {
    try {
      console.log("Received ICE candidate, adding to peer");
      await peerRef.current?.addIceCandidate(candidate);
      console.log("ICE candidate added");
    } catch (e) {
      console.log("ICE error", e);
    }
  };

  useEffect(() => {
    socket.on("webrtc-offer", ({ offer }) => handleOffer(offer));
    socket.on("webrtc-answer", ({ answer }) => handleAnswer(answer));
    socket.on("ice-candidate", ({ candidate }) => handleIce(candidate));
    return () => {
      socket.off("webrtc-offer");
      socket.off("webrtc-answer");
      socket.off("ice-candidate");
      peerRef.current?.close();
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    startMedia();
  }, []);

  useEffect(() => {
    if (isCaller && mediaReady) {
      startCall();
    }
  }, [isCaller, mediaReady]);

  useEffect(() => {
    const handleEndCallEvent = () => endCall();

    socket.on("end-call", handleEndCallEvent);

    // cleanup to avoid duplicate listeners
    return () => {
        socket.off("end-call", handleEndCallEvent);
    };
    }, []);

  // ─── Render ───────────────────────────────────────────────────────────────

//   // Which video is "main" (large) and which is PiP
//   const mainRef = swapped ? localVideoRef : remoteVideoRef;
//   const pipRef = swapped ? remoteVideoRef : localVideoRef;
//   const pipMuted = !swapped; // local video always muted

  return (
    <>
      {/* Google Font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:wght@500;600&display=swap');

        .vc-root { font-family: 'DM Sans', sans-serif; }

        @keyframes pulse-ring {
          0%   { transform: scale(0.9); opacity: 0.6; }
          50%  { transform: scale(1.15); opacity: 0.2; }
          100% { transform: scale(0.9); opacity: 0.6; }
        }
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        .connecting-shimmer {
          background: linear-gradient(90deg, #1a1410 25%, #2a2016 50%, #1a1410 75%);
          background-size: 400px 100%;
          animation: shimmer 2s infinite;
        }
        .fade-up { animation: fade-up 0.5s ease both; }
        .pulse-ring {
          animation: pulse-ring 2.5s ease-in-out infinite;
        }
        .ctrl-btn {
          transition: transform 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
        }
        .ctrl-btn:hover { transform: translateY(-2px); }
        .ctrl-btn:active { transform: scale(0.92); }
      `}</style>

      <div
        className="vc-root relative w-full h-full flex flex-col overflow-hidden"
        style={{ background: "#0c0b09", minHeight: "100dvh" }}
      >
        {/* ── Top bar ──────────────────────────────────────────────────────── */}
        <div
          className="fade-up absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-5 py-4"
          style={{ background: "linear-gradient(to bottom, rgba(12,11,9,0.95), transparent)" }}
        >
          {/* Brand / Room info */}
          <div className="flex items-center gap-2.5">
            <div
              className="flex items-center justify-center w-8 h-8 rounded-lg"
              style={{ background: "#C2902D22", border: "1.5px solid #C2902D55" }}
            >
              <IconScale />
            </div>
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-[0.18em]"
                style={{ color: "#C2902D", fontFamily: "'Playfair Display', serif", fontSize: "10px" }}
              >
                LegalAid
              </p>
              <p className="text-[10px] text-neutral-500 leading-none mt-0.5 truncate max-w-[140px]">
                Room · {roomId}
              </p>
            </div>
          </div>

          {/* Call timer / status */}
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{
                background: remoteConnected ? "#22c55e" : "#C2902D",
                boxShadow: remoteConnected ? "0 0 6px #22c55e" : "0 0 6px #C2902D",
              }}
            />
            <span className="text-xs font-medium tabular-nums" style={{ color: remoteConnected ? "#22c55e" : "#C2902D" }}>
              {remoteConnected ? callTime : "Connecting…"}
            </span>
          </div>
        </div>

        {/* ── Main video area ───────────────────────────────────────────────── */}
        <div className="relative flex-1 w-full overflow-hidden">
          {/* Remote / Main video */}
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
            style={{ opacity: swapped ? 0 : 1, pointerEvents: swapped ? "none" : "auto" }}
           />

           {/* Local — always muted, full screen when swapped */}
        <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
            style={{ transform: "scaleX(-1)", opacity: swapped ? 1 : 0, pointerEvents: swapped ? "auto" : "none" }}
        />

        {/* Cam-off overlay on main when local is shown */}
        {!camOn && swapped && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center" style={{ background: "#0f0d0a" }}>
            <IconCamOff />
            <p className="text-neutral-500 text-xs mt-2">Camera off</p>
        </div>
        )}

          {/* Connecting overlay — shown while waiting for remote */}
          {!remoteConnected && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center connecting-shimmer"
            >
              {/* Pulsing avatar ring */}
              <div className="relative flex items-center justify-center mb-6">
                <div
                  className="pulse-ring absolute w-28 h-28 rounded-full"
                  style={{ background: "rgba(194,144,45,0.12)", border: "1.5px solid rgba(194,144,45,0.25)" }}
                />
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center"
                  style={{ background: "#1e1a14", border: "2px solid #C2902D55" }}
                >
                  <span
                    className="text-3xl font-bold select-none"
                    style={{ color: "#C2902D", fontFamily: "'Playfair Display', serif" }}
                  >
                    {otherUserId?.[0]?.toUpperCase() ?? "?"}
                  </span>
                </div>
              </div>
              <p
                className="text-white font-semibold text-lg mb-1"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {isCaller ? "Calling counsel…" : "Joining session…"}
              </p>
              <p className="text-neutral-500 text-sm">Establishing secure connection</p>

              {/* Animated dots */}
              <div className="flex gap-1.5 mt-5">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      background: "#C2902D",
                      animation: `pulse-ring 1.4s ease-in-out ${i * 0.2}s infinite`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Soft vignette overlay */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 50%, rgba(12,11,9,0.6) 100%)",
            }}
          />

          {/* Bottom gradient for controls */}
          <div
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-20"
            style={{ background: "linear-gradient(to top, rgba(12,11,9,0.7) 0%, transparent 100%)" }}
          />

          {/* ── PiP — Local video ───────────────────────────────────────────── */}
          <div
            className="absolute top-16 right-4 z-10 overflow-hidden rounded-2xl shadow-2xl cursor-pointer"
            style={{
              width: 120,
              height: 90,
              border: "1.5px solid rgba(194,144,45,0.4)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.7)",
            }}
            onClick={() => setSwapped((v) => !v)}
            title="Swap views"
          >
            <video
  autoPlay
  muted
  playsInline
  ref={(el) => { if (el && localStreamRef.current) el.srcObject = localStreamRef.current; }}
  className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
  style={{ transform: "scaleX(-1)", opacity: swapped ? 0 : 1 }}
/>

{/* PiP: remote feed (visible when swapped) */}
            <video
                autoPlay
                playsInline
                ref={(el) => { if (el && remoteVideoRef.current?.srcObject) el.srcObject = remoteVideoRef.current.srcObject; }}
                className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
                style={{ opacity: swapped ? 1 : 0 }}
            />

            {/* Cam-off overlay on PiP when local is there and cam is off */}
            {!camOn && !swapped && (
                <div className="absolute inset-0 flex items-center justify-center z-10" style={{ background: "#1a1410" }}>
                    <IconCamOff />
                </div>
            )}
            {/* Swap hint */}
            <div
              className="absolute top-1.5 right-1.5 p-1 rounded-md opacity-60"
              style={{ background: "rgba(0,0,0,0.5)" }}
            >
              <IconFullscreen />
            </div>
          </div>
        </div>

        {/* ── Controls bar ─────────────────────────────────────────────────── */}
        <div
          className="fade-up relative z-20 flex items-center justify-center gap-4 pb-10 pt-4"
          style={{ animationDelay: "0.2s", background: "#0c0b09" }}
        >
          {/* Mic */}
          <button
            onClick={toggleMic}
            className="ctrl-btn flex flex-col items-center gap-1.5"
            title={micOn ? "Mute mic" : "Unmute mic"}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{
                background: micOn ? "rgba(255,255,255,0.08)" : "rgba(239,68,68,0.18)",
                border: micOn
                  ? "1.5px solid rgba(255,255,255,0.12)"
                  : "1.5px solid rgba(239,68,68,0.5)",
                color: micOn ? "#e5e5e5" : "#f87171",
              }}
            >
              {micOn ? <IconMicOn /> : <IconMicOff />}
            </div>
            <span className="text-[10px] text-neutral-500">
              {micOn ? "Mute" : "Unmute"}
            </span>
          </button>

          {/* End Call */}
          <button
            onClick={handleEndCall}
            className="ctrl-btn flex flex-col items-center gap-1.5"
            title="End call"
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
              style={{
                background: "linear-gradient(135deg, #dc2626, #991b1b)",
                boxShadow: "0 4px 20px rgba(220,38,38,0.45)",
                color: "#fff",
              }}
            >
              <IconEndCall />
            </div>
            <span className="text-[10px] text-neutral-500">End</span>
          </button>

          {/* Camera */}
          <button
            onClick={toggleCam}
            className="ctrl-btn flex flex-col items-center gap-1.5"
            title={camOn ? "Stop camera" : "Start camera"}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{
                background: camOn ? "rgba(255,255,255,0.08)" : "rgba(239,68,68,0.18)",
                border: camOn
                  ? "1.5px solid rgba(255,255,255,0.12)"
                  : "1.5px solid rgba(239,68,68,0.5)",
                color: camOn ? "#e5e5e5" : "#f87171",
              }}
            >
              {camOn ? <IconCamOn /> : <IconCamOff />}
            </div>
            <span className="text-[10px] text-neutral-500">
              {camOn ? "Stop" : "Start"}
            </span>
          </button>
        </div>

        {/* ── Decorative gold accent ────────────────────────────────────────── */}
        <div
          className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-px"
          style={{ background: "linear-gradient(90deg, transparent, #C2902D66, transparent)" }}
        />
      </div>
    </>
  );
}


































// "use client";

// import { useEffect, useRef, useState } from "react";
// import { socket } from "@/lib/socket";

// type Props = {
//   roomId: string;
//   otherUserId: string;
//   isCaller: boolean;
// };

// export default function VideoCall({ roomId, otherUserId, isCaller }: Props) {
//   const localVideoRef = useRef<HTMLVideoElement | null>(null);
//   const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
//   const peerRef = useRef<RTCPeerConnection | null>(null);
//   const localStreamRef = useRef<MediaStream | null>(null);
//   const [mediaReady, setMediaReady] = useState(false);

//   // 🎥 STEP 1: Get camera + mic
//   const startMedia = async () => {
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: true,
//         audio: true,
//       });
//       console.log("Local media stream obtained:", stream.getTracks().length, "tracks");

//       localStreamRef.current = stream;

//       if (localVideoRef.current) {
//         localVideoRef.current.srcObject = stream;
//         console.log("Set local video srcObject");
//       }
//       setMediaReady(true);
//     } catch (e) {
//       console.log("Error getting media:", e);
//     }
//   };

//   // 🔗 STEP 2: Create Peer Connection
//   const createPeer = () => {
//     const peer = new RTCPeerConnection({
//       iceServers: [
//         { urls: "stun:stun.l.google.com:19302" },
//       ],
//     });

//     peerRef.current = peer;

//     // Add local tracks
//     localStreamRef.current?.getTracks().forEach((track) => {
//       console.log("Adding local track:", track.kind, track.enabled);
//       peer.addTrack(track, localStreamRef.current!);
//     });

//     // Receive remote stream
//     peer.ontrack = (event) => {
//       console.log("Remote track received:", event.streams[0]);
//       console.log("Remote stream tracks:", event.streams[0].getTracks());
//       if (remoteVideoRef.current) {
//         remoteVideoRef.current.srcObject = event.streams[0];
//         remoteVideoRef.current.play().catch(e => console.log("Play error:", e));
//         console.log("Set remote video srcObject and played");
//       }
//     };

//     // ICE candidates
//     peer.onicecandidate = (event) => {
//       if (event.candidate) {
//         console.log("Sending ICE candidate");
//         socket.emit("ice-candidate", {
//           toUserId: otherUserId,
//           candidate: event.candidate,
//         });
//       }
//     };

//     // Add debugging for connection state
//     peer.oniceconnectionstatechange = () => {
//       console.log("ICE connection state:", peer.iceConnectionState);
//     };

//     peer.onconnectionstatechange = () => {
//       console.log("Connection state:", peer.connectionState);
//     };

//     return peer;
//   };

//   // 📞 STEP 3: Start call (caller side)
//   const startCall = async () => {
//     const peer = createPeer();

//     if (peer.signalingState === 'stable') {
//       console.log("Creating offer");
//       const offer = await peer.createOffer();
//       console.log("Offer created, setting local description");
//       await peer.setLocalDescription(offer);

//       console.log("Sending offer to", otherUserId);
//       socket.emit("webrtc-offer", {
//         toUserId: otherUserId,
//         offer,
//         roomId,
//       });
//     } else {
//       console.log("Cannot start call, signaling state:", peer.signalingState);
//     }
//   };

//   // 📥 STEP 4: Handle offer
//   const handleOffer = async (offer: any) => {
//     console.log("Received offer, creating peer");
//     const peer = createPeer();
//     if (peer.signalingState === 'stable') {
//       console.log("Setting remote description to offer");
//       await peer.setRemoteDescription(offer);

//       console.log("Creating answer");
//       const answer = await peer.createAnswer();
//       console.log("Answer created, setting local description");
//       await peer.setLocalDescription(answer);

//       console.log("Sending answer to", otherUserId);
//       socket.emit("webrtc-answer", {
//         toUserId: otherUserId,
//         answer,
//       });
//     } else {
//       console.log("Cannot handle offer, signaling state:", peer.signalingState);
//     }
//   };

//   // 📥 STEP 5: Handle answer
//   const handleAnswer = async (answer: any) => {
//     const peer = peerRef.current;
//     if (peer && peer.signalingState === 'have-local-offer') {
//       console.log("Setting remote description to answer");
//       await peer.setRemoteDescription(answer);
//       console.log("Answer set successfully");
//     } else {
//       console.log("Cannot set answer, signaling state:", peer?.signalingState);
//     }
//   };

//   // 🔁 STEP 6: ICE candidates
//   const handleIce = async (candidate: any) => {
//     try {
//       console.log("Received ICE candidate, adding to peer");
//       await peerRef.current?.addIceCandidate(candidate);
//       console.log("ICE candidate added");
//     } catch (e) {
//       console.log("ICE error", e);
//     }
//   };

//   // 🔌 STEP 7: Socket listeners
//   useEffect(() => {
//     socket.on("webrtc-offer", ({ offer }) => handleOffer(offer));
//     socket.on("webrtc-answer", ({ answer }) => handleAnswer(answer));
//     socket.on("ice-candidate", ({ candidate }) => handleIce(candidate));

//     return () => {
//       socket.off("webrtc-offer");
//       socket.off("webrtc-answer");
//       socket.off("ice-candidate");
//       // Close peer connection on cleanup
//       peerRef.current?.close();
//       // Stop media tracks
//       localStreamRef.current?.getTracks().forEach(track => track.stop());
//     };
//   }, []);

//   // 🎥 INIT MEDIA
//   useEffect(() => {
//     startMedia();
//   }, []);

//   // Start call if caller
//   useEffect(() => {
//     if (isCaller && mediaReady) {
//       startCall();
//     }
//   }, [isCaller, mediaReady]);

//   return (
//     <div className="w-full h-full flex flex-col items-center justify-center gap-4">
      
//       <div className="flex gap-4">
//         <video
//           ref={localVideoRef}
//           autoPlay
//           muted
//           className="w-64 h-48 bg-gray-800"
//         />

//         <video
//           ref={remoteVideoRef}
//           autoPlay
//           className="w-64 h-48 bg-gray-900"
//         />
//       </div>
//     </div>
//   );
// }