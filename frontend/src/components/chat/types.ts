// export interface User {
//   id: string;
//   name: string;
//   initials: string;
  
// }

// export interface Consultation {
//   id: string;
//   client: User;
//   lawyer: User;
//   subject: string;
//   status?: "active" | "pending" | "completed" | "auto_closed" | "rejected";
//   lastMessage?: string; // optional preview text for sidebar
// }

// export interface Message {
//   id: string;
//   consultationId: string;
//   senderId: string;
//   senderRole: "client" | "lawyer";
//   content: string;
//   timestamp: Date | string;
//   read: boolean;
// }