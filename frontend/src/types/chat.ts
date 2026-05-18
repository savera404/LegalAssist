import { Consultation } from "./consultation";

export interface Sender {
  _id: string;
  firstName: string;
  lastName: string;
  profileImg?: string; // optional (only for lawyer)
}
export interface Message {
  _id: string;
  consultationId: string;
  chatRoomId?: string;

  senderRole: "client" | "lawyer";

  // Some API responses may include nested sender info, others may only include senderId.
  sender?: Sender;
  senderId?: string;

  text: string;
  attachment?: {
    url: string;
    type: 'image' | 'file';
    name: string;
  };
  createdAt: string;
}
export interface ChatState {
  selectedConsultationId: string | null;
  selectedChatRoomId: string | null;
  chatRoom: any | null;
  chatBlocked: boolean;
  messages: Message[];
  loading: boolean;
  sending: boolean;
  error: string | null;
}