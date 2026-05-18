
export const mapConsultationForSidebar = (
  consultation: any,
) => {
//   const otherUser = getOtherUser(consultation, currentUserId);
    let firstName =''
    let lastName =''
    if (typeof consultation.clientId === 'object'){
        firstName= consultation.clientId.firstName;
        lastName= consultation.clientId.lastName;
    }else{
        firstName= consultation.lawyerId.firstName;
        lastName= consultation.lawyerId.lastName;
    }


  return {
    id: consultation._id,
    chatRoomId : consultation.chatRoomId,

    participant: {
      name: `${firstName} ${lastName}`.trim() || "Unknown",
      initials: `${firstName[0] || ""}${lastName[0] || ""}` || "?",
      profilePic: consultation.lawyerProfile?.profilePic || null,
    },

    subject: consultation.subject,

    status: consultation.status,

    createdAt: consultation.createdAt,

    lastMessage: "", // will add later
  };
};