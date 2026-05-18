import { useCall } from "@/lib/redux/CallProvider";
import { socket } from "@/lib/socket";
import VideoCall from "./VideoCall";
import { useEffect, useState } from "react";

const PhoneIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path
      d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"
      stroke="white"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PhoneOffIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path
      d="M3 3l18 18M10.68 5.26A10 10 0 0 1 21.75 14a1 1 0 0 1-.97 1.25h-3.5a1 1 0 0 1-.98-.8 7 7 0 0 0-.44-1.57l-1.44 1.44a1 1 0 0 1-1.06.24 5 5 0 0 1-2.87-2.87 1 1 0 0 1 .24-1.06l1.44-1.44a7 7 0 0 0-1.57-.44 1 1 0 0 1-.8-.98V5.25a1 1 0 0 1 1.08-.99z"
      stroke="white"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const getInitials = (name?: string | null) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const Avatar = ({ initials }: { initials: string }) => (
  <div className="relative w-[72px] h-[72px] mx-auto mb-4">
    {[0, 0.6, 1.2].map((delay) => (
      <span
        key={delay}
        className="absolute inset-0 rounded-full border-2 border-blue-400/40 animate-ping"
        style={{ animationDelay: `${delay}s`, animationDuration: "1.8s" }}
      />
    ))}
    <div className="relative z-10 w-full h-full rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-700 dark:text-blue-300 text-[26px] font-medium">
      {initials}
    </div>
  </div>
);

const CallCard = ({ children }: { children: React.ReactNode }) => (
  <div className="fixed top-5 right-5 z-50 w-[300px] rounded-[20px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-xl p-6 animate-in slide-in-from-top-3 fade-in duration-300">
    {children}
  </div>
);

const ActionButton = ({
  onClick,
  color,
  icon,
  label,
}: {
  onClick: () => void;
  color: string;
  icon: React.ReactNode;
  label: string;
}) => (
  <button
    onClick={onClick}
    className="flex flex-col items-center gap-1.5 group"
  >
    <div
      className={`w-[52px] h-[52px] rounded-full flex items-center justify-center transition-transform active:scale-90 ${color}`}
    >
      {icon}
    </div>
    <span className="text-xs text-zinc-500 dark:text-zinc-400">{label}</span>
  </button>
);

const useTimer = (active: boolean) => {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [active]);
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
};

const IDLE = {
  type: "idle" as const,
  from: null,
  to: null,
  roomId: null,
  isCaller: false,
  fromName: null,
  toName: null,
};

const GlobalCallUI = () => {
  const { call, setCall } = useCall();
  const timer = useTimer(call.type === "in-call");

  // 👇 caller sees toName, callee sees fromName
  const displayName = call.type === "calling" ? call.toName : call.fromName;
  const initials = getInitials(displayName);

  useEffect(() => {
    socket.on("incoming-call", ({ fromUserId, roomId, fromName }) => {
      console.log("fromName:", fromName);
      setCall({
        type: "incoming",
        from: fromUserId,
        to: null,
        roomId,
        isCaller: false,
        fromName: fromName, // 👈 caller's name — shown to callee
        toName: null,
      });
    });

    socket.on("call-cancelled", () => setCall(IDLE));
    socket.on("call-rejected", () => setCall(IDLE));

    return () => {
      socket.off("incoming-call");
      socket.off("call-cancelled");
      socket.off("call-rejected");
    };
  }, []);

  if (call.type === "idle") return null;

  if (call.type === "incoming") {
    console.log("call.fromName in render:", call.fromName); 
    return (
      <CallCard>
        <Avatar initials={initials} />
        <p className="text-[11px] font-medium tracking-widest uppercase text-center text-zinc-400 mb-1">
          Incoming call
        </p>
        <p className="text-[18px] font-medium text-center text-zinc-900 dark:text-zinc-100 mb-5">
          {call.fromName ?? call.from} {/* 👈 caller's name shown to callee */}
        </p>
        <div className="flex justify-center gap-8">
          <ActionButton
            onClick={() => {
              socket.emit("reject-call", { toUserId: call.from });
              setCall(IDLE);
            }}
            color="bg-red-500 hover:bg-red-600"
            icon={<PhoneOffIcon />}
            label="Decline"
          />
          <ActionButton
            onClick={() => {
              socket.emit("accept-call", {
                toUserId: call.from,
                roomId: call.roomId,
              });
              setCall({
                type: "in-call",
                from: call.from,
                to: null,
                roomId: call.roomId,
                isCaller: false,
                fromName: call.fromName, // 👈 keep name through to in-call
                toName: null,
              });
            }}
            color="bg-green-500 hover:bg-green-600"
            icon={<PhoneIcon />}
            label="Accept"
          />
        </div>
      </CallCard>
    );
  }

  if (call.type === "calling") {
    return (
      <CallCard>
        <Avatar initials={initials} />
        <p className="text-[11px] font-medium tracking-widest uppercase text-center text-zinc-400 mb-1">
          Calling
        </p>
        <p className="text-[18px] font-medium text-center text-zinc-900 dark:text-zinc-100 mb-2">
          {call.toName ?? call.to} {/* 👈 callee's name shown to caller */}
        </p>
        <div className="flex justify-center gap-1.5 mb-5">
          {[0, 0.2, 0.4].map((d) => (
            <span
              key={d}
              className="w-1.5 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-600 animate-bounce"
              style={{ animationDelay: `${d}s` }}
            />
          ))}
        </div>
        <div className="flex justify-center">
          <ActionButton
            onClick={() => {
              socket.emit("cancel-call", { toUserId: call.to });
              setCall(IDLE);
            }}
            color="bg-red-500 hover:bg-red-600"
            icon={<PhoneOffIcon />}
            label="Cancel"
          />
        </div>
      </CallCard>
    );
  }

  if (call.type === "in-call") {
    return (
      <div className="fixed inset-0 bg-black z-50 text-white">
        <VideoCall
          roomId={call.roomId!}
          otherUserId={call.from!}
          isCaller={call.isCaller}
        />
      </div>
    );
  }

  return null;
};

export default GlobalCallUI;

// import { useCall } from "@/lib/redux/CallProvider";
// import { socket } from "@/lib/socket";
// import VideoCall from "./VideoCall";

// const GlobalCallUI = () => {
//   const { call, setCall } = useCall();

//   if (call.type === "idle") return null;

//   if (call.type === "incoming") {
//     return (
//       <div className="fixed top-5 right-5 bg-white p-4 shadow-lg z-50">
//         <p>Incoming Call...</p>

//         <button
//           onClick={() => {
//             socket.emit("accept-call", {
//               toUserId: call.from,
//               roomId: call.roomId
//             });

//             setCall({ type: "in-call", from: call.from, to: null, roomId: call.roomId, isCaller: false });
//           }}
//         >
//           Accept
//         </button>

//         <button
//           onClick={() => {
//             socket.emit("reject-call", {
//               toUserId: call.from
//             });

//             setCall({ type: "idle", from: null, to: null, roomId: null, isCaller: false });
//           }}
//         >
//           Reject
//         </button>
//       </div>
//     );
//   }

//   if (call.type === "calling") {
//     return (
//       <div className="fixed top-5 right-5 bg-white p-4 shadow-lg z-50">
//         <p>Calling...</p>
//         <button onClick={() => setCall({ type: "idle", from: null, to: null, roomId: null, isCaller: false })}>Cancel</button>
//       </div>
//     );
//   }

//  if (call.type === "in-call") {
//   return (
//     <div className="fixed inset-0 bg-black z-50 text-white">
//       <VideoCall
//         roomId={call.roomId!}
//         otherUserId={call.from!}
//         isCaller={call.isCaller}
//       />
//     </div>
//   );
// }

//   return null;
// };

// export default GlobalCallUI;

// import { useCall } from "@/lib/redux/CallProvider";
// import { socket } from "@/lib/socket";
// import VideoCall from "./VideoCall";
// import { useEffect, useRef, useState } from "react";

// const PhoneIcon = () => (
//   <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
//     <path
//       d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"
//       stroke="white"
//       strokeWidth="1.8"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//     />
//   </svg>
// );

// const PhoneOffIcon = () => (
//   <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
//     <path
//       d="M3 3l18 18M10.68 5.26A10 10 0 0 1 21.75 14a1 1 0 0 1-.97 1.25h-3.5a1 1 0 0 1-.98-.8 7 7 0 0 0-.44-1.57l-1.44 1.44a1 1 0 0 1-1.06.24 5 5 0 0 1-2.87-2.87 1 1 0 0 1 .24-1.06l1.44-1.44a7 7 0 0 0-1.57-.44 1 1 0 0 1-.8-.98V5.25a1 1 0 0 1 1.08-.99z"
//       stroke="white"
//       strokeWidth="1.8"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//     />
//   </svg>
// );

// const Avatar = ({ initials }: { initials: string }) => (
//   <div className="relative w-[72px] h-[72px] mx-auto mb-4">
//     {[0, 0.6, 1.2].map((delay) => (
//       <span
//         key={delay}
//         className="absolute inset-0 rounded-full border-2 border-blue-400/40 animate-ping"
//         style={{ animationDelay: `${delay}s`, animationDuration: "1.8s" }}
//       />
//     ))}
//     <div className="relative z-10 w-full h-full rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-700 dark:text-blue-300 text-[26px] font-medium">
//       {initials}
//     </div>
//   </div>
// );

// const CallCard = ({ children }: { children: React.ReactNode }) => (
//   <div className="fixed top-5 right-5 z-50 w-[300px] rounded-[20px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-xl p-6 animate-in slide-in-from-top-3 fade-in duration-300">
//     {children}
//   </div>
// );

// const ActionButton = ({
//   onClick,
//   color,
//   icon,
//   label,
// }: {
//   onClick: () => void;
//   color: string;
//   icon: React.ReactNode;
//   label: string;
// }) => (
//   <button
//     onClick={onClick}
//     className="flex flex-col items-center gap-1.5 group"
//   >
//     <div
//       className={`w-[52px] h-[52px] rounded-full flex items-center justify-center transition-transform active:scale-90 ${color}`}
//     >
//       {icon}
//     </div>
//     <span className="text-xs text-zinc-500 dark:text-zinc-400">{label}</span>
//   </button>
// );

// const useTimer = (active: boolean) => {
//   const [seconds, setSeconds] = useState(0);
//   useEffect(() => {
//     if (!active) return;
//     const id = setInterval(() => setSeconds((s) => s + 1), 1000);
//     return () => clearInterval(id);
//   }, [active]);
//   const m = String(Math.floor(seconds / 60)).padStart(2, "0");
//   const s = String(seconds % 60).padStart(2, "0");
//   return `${m}:${s}`;
// };

// const GlobalCallUI = () => {
//   const { call, setCall } = useCall();

//    useEffect(() => {
//      socket.on("call-cancelled", () => {
//        setCall({
//          type: "idle",
//          from: null,
//          to: null,
//          roomId: null,
//          isCaller: false,
//        });
//      });

//      socket.on("call-rejected", () => {
//        // 👈 re-add this
//        setCall({
//          type: "idle",
//          from: null,
//          to: null,
//          roomId: null,
//          isCaller: false,
//        });
//      });

//      return () => {
//        socket.off("call-cancelled");
//        socket.off("call-rejected");
//      };
//    }, []);

//   if (call.type === "idle") return null;

//   if (call.type === "incoming") {
//     return (
//       <CallCard>
//         <Avatar initials="JR" />
//         <p className="text-[11px] font-medium tracking-widest uppercase text-center text-zinc-400 mb-1">
//           Incoming call
//         </p>
//         <p className="text-[18px] font-medium text-center text-zinc-900 dark:text-zinc-100 mb-5">
//           {call.from}
//         </p>
//         <div className="flex justify-center gap-8">
//           <ActionButton
//             onClick={() => {
//               socket.emit("reject-call", { toUserId: call.from });
//               setCall({
//                 type: "idle",
//                 from: null,
//                 to: null,
//                 roomId: null,
//                 isCaller: false,
//               });
//             }}
//             color="bg-red-500 hover:bg-red-600"
//             icon={<PhoneOffIcon />}
//             label="Decline"
//           />
//           <ActionButton
//             onClick={() => {
//               socket.emit("accept-call", {
//                 toUserId: call.from,
//                 roomId: call.roomId,
//               });
//               setCall({
//                 type: "in-call",
//                 from: call.from,
//                 to: null,
//                 roomId: call.roomId,
//                 isCaller: false,
//               });
//             }}
//             color="bg-green-500 hover:bg-green-600"
//             icon={<PhoneIcon />}
//             label="Accept"
//           />
//         </div>
//       </CallCard>
//     );
//   }

//   if (call.type === "calling") {
//     return (
//       <CallCard>
//         <Avatar initials="JR" />
//         <p className="text-[11px] font-medium tracking-widest uppercase text-center text-zinc-400 mb-1">
//           Calling
//         </p>
//         <p className="text-[18px] font-medium text-center text-zinc-900 dark:text-zinc-100 mb-2">
//           {call.to}
//         </p>
//         <div className="flex justify-center gap-1.5 mb-5">
//           {[0, 0.2, 0.4].map((d) => (
//             <span
//               key={d}
//               className="w-1.5 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-600 animate-bounce"
//               style={{ animationDelay: `${d}s` }}
//             />
//           ))}
//         </div>
//         <div className="flex justify-center">
//           <ActionButton
//             onClick={() =>{
//               socket.emit("cancel-call", { toUserId: call.to });
//               setCall({
//                 type: "idle",
//                 from: null,
//                 to: null,
//                 roomId: null,
//                 isCaller: false,
//               })
//             }
//             }
//             color="bg-red-500 hover:bg-red-600"
//             icon={<PhoneOffIcon />}
//             label="Cancel"
//           />
//         </div>
//       </CallCard>
//     );
//   }

//   if (call.type === "in-call") {
//     return (
//       <>
//         <div className="fixed inset-0 bg-black z-50 text-white">
//           <VideoCall
//             roomId={call.roomId!}
//             otherUserId={call.from!}
//             isCaller={call.isCaller}
//           />
//         </div>

//       </>
//     );
//   }

//   return null;
// };

// export default GlobalCallUI;
