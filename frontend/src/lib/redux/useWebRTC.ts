import { useRef } from "react";
import type { Socket } from "socket.io-client";

interface WebRTCReturn {
  startMedia: () => Promise<MediaStream>;
  createOffer: () => Promise<void>;
  setupSocketListeners: () => void;
}

export const useWebRTC = (socket: Socket, roomId: string, otherUserId: string): WebRTCReturn => {
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const localStream = useRef<MediaStream | null>(null);

  // 🔥 1. Get camera + mic
  const startMedia = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    localStream.current = stream;

    return stream;
  };

    const createPeer = (): void => {
    peerConnection.current = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" }
      ],
    });

    // 🔥 Add local tracks
    localStream.current?.getTracks().forEach((track) => {
      peerConnection.current?.addTrack(track, localStream.current!);
    });

    // 🔥 Receive remote stream
    peerConnection.current.ontrack = (event) => {
      const remoteStream = event.streams[0];
      const remoteVideo = document.getElementById("remoteVideo") as HTMLVideoElement;

      if (remoteVideo) {
        remoteVideo.srcObject = remoteStream;
      }
    };

    // 🔥 ICE candidates
    peerConnection.current.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("ice-candidate", {
          toUserId: otherUserId,
          candidate: event.candidate,
        });
      }
    };
  };

    const createOffer = async (): Promise<void> => {
    createPeer();

    const offer = await peerConnection.current!.createOffer();
    await peerConnection.current!.setLocalDescription(offer);

    socket.emit("webrtc-offer", {
      toUserId: otherUserId,
      offer,
      roomId,
    });
  };

    const handleOffer = async (offer: RTCSessionDescriptionInit): Promise<void> => {
    createPeer();

    await peerConnection.current!.setRemoteDescription(offer);

    const answer = await peerConnection.current!.createAnswer();
    await peerConnection.current!.setLocalDescription(answer);

    socket.emit("webrtc-answer", {
      toUserId: otherUserId,
      answer,
    });
  };

    const handleAnswer = async (answer: RTCSessionDescriptionInit): Promise<void> => {
    await peerConnection.current!.setRemoteDescription(answer);
  };


    const handleIceCandidate = async (candidate: RTCIceCandidateInit): Promise<void> => {
    try {
      await peerConnection.current?.addIceCandidate(candidate);
    } catch (err) {
      console.log("ICE error", err);
    }
  };

    const setupSocketListeners = (): void => {
    socket.on("webrtc-offer", ({ offer }) => {
      handleOffer(offer);
    });

    socket.on("webrtc-answer", ({ answer }) => {
      handleAnswer(answer);
    });

    socket.on("ice-candidate", ({ candidate }) => {
      handleIceCandidate(candidate);
    });
  };

    return {
    startMedia,
    createOffer,
    setupSocketListeners,
  };
};