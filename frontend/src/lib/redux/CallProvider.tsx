import { createContext, useContext, useEffect, useState } from "react";
import { socket } from "@/lib/socket";

interface CallState {
  type: "idle" | "incoming" | "in-call" | "calling";
  from: string | null;
  to: string | null;
  roomId: string | null;
  isCaller: boolean;
  fromName?: string | null; //  caller's name
  toName?: string | null; //  callee's name
}

interface CallContextType {
  call: CallState;
  setCall: React.Dispatch<React.SetStateAction<CallState>>;
}

const CallContext = createContext<CallContextType | null>(null);

export const CallProvider = ({ children }: { children: React.ReactNode }) => {
  const [call, setCall] = useState<CallState>({
    type: "idle",
    from: null,
    to: null,
    roomId: null,
    isCaller: false,
    fromName:  null, 
    toName:  null,
  });

  useEffect(() => {

    // ✅ Accepted
    socket.on("call-accepted", ({ roomId }) => {
      setCall((prevCall) => ({
        type: "in-call",
        from: prevCall.type === "calling" ? prevCall.to : prevCall.from,
        to: null,
        roomId,
        isCaller: prevCall.isCaller
      }));
    });

    

    return () => {
      // socket.off("incoming-call");
      socket.off("call-accepted");
      // socket.off("call-rejected");
    };
  }, []);

  return (
    <CallContext.Provider value={{ call, setCall }}>
      {children}
    </CallContext.Provider>
  );
};

export const useCall = () => {
  const context = useContext(CallContext);
  if (!context) {
    throw new Error("useCall must be used within a CallProvider");
  }
  return context;
};