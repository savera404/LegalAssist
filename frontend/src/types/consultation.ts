export interface Consultation {
  _id: string;

  clientId: {
    _id: string;
    firstName: string;
    lastName: string;
    email?: string;
  } | string;

  lawyerId: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | string;

  lawyerProfile?: {
    _id?: string;
    bio?: string;
    profilePic?: string;
  };

  subject: string;
  description: string;

  status: "pending" | "active" | "rejected" | "completed";
  paymentStatus: "not_required" | "pending" | "paid";
  paymentRequired: boolean;
  freeMessageLimit?: number;
  messageCount?: number;

  createdAt: string;
}