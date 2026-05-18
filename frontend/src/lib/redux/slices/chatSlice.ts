import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "@/api/axios";
import { Message, ChatState } from "@/types/chat";

const initialState: ChatState = {
  selectedConsultationId: null,
  selectedChatRoomId: null,
  chatRoom: null,
  chatBlocked: false,
  messages: [],
  loading: false,
  sending: false,
  error: null,
};

export const fetchChatRoom = createAsyncThunk<
  any,
  string,
  { rejectValue: string }
>("chat/fetchChatRoom", async (chatRoomId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/chatrooms/${chatRoomId}`);
    console.log("Fetch ChatRoom",res)
    return res.data.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Error fetching chat room",
    );
  }
});

export const blockChatRoom = createAsyncThunk<
  any,
  { chatRoomId: string; reason?: string },
  { rejectValue: string }
>("chat/blockChatRoom", async ({ chatRoomId, reason }, { rejectWithValue }) => {
  try {
    console.log("Blocking chat room:", chatRoomId, "Reason:", reason);
    const res = await api.post("/chatRooms/block", {
      chatRoomId,
      reason,
    });

    return res.data.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Error blocking chat",
    );
  }
});

export const unblockChatRoom = createAsyncThunk<
  any,
  { chatRoomId: string },
  { rejectValue: string }
>("chat/unblockChatRoom", async ({ chatRoomId }, { rejectWithValue }) => {
  try {
    console.log("Unblocking chat room:", chatRoomId);
    const res = await api.post("/chatRooms/unblock", {
      chatRoomId,
    });

    return res.data.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Error unblocking chat",
    );
  }
});

export const fetchMessages = createAsyncThunk<
  Message[],
  string,
  { rejectValue: string }
>("chat/fetchMessages", async (consultationId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/messages/${consultationId}`);
    console.log(res)
    return res.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || "Error fetching messages");
  }
});

export const sendMessage = createAsyncThunk<
  Message,
  { consultationId: string; text: string; file?: File },
  { rejectValue: string }
>("chat/sendMessage", async ({ consultationId, text, file }, { rejectWithValue }) => {
  try {
    const formData = new FormData();
    formData.append("consultationId", consultationId);
    formData.append("text", text);
    if (file) {
      formData.append("attachment", file);
    }
    const res = await api.post("/messages", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    console.log(res)

    return res.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || "Error sending message");
  }
});

export const editMessageApi = createAsyncThunk<
  any,
  { messageId: string; text: string },
  { rejectValue: string }
>("chat/editMessage", async ({ messageId, text }, { rejectWithValue }) => {
  try {
    const res = await api.patch("/messages/edit", { messageId, text });
    return res.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || "Error editing message");
  }
});

export const deleteMessageApi = createAsyncThunk<
  any,
  { messageId: string },
  { rejectValue: string }
>("chat/deleteMessage", async ({ messageId }, { rejectWithValue }) => {
  try {
    const res = await api.delete("/messages/delete", { data: { messageId } });
    return res.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || "Error deleting message");
  }
});

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    // 🔹 SET CONSULTATION + CHATROOM
    setActiveChat: (
      state,
      action: PayloadAction<{
        consultationId: string;
        chatRoomId: string;
      }>,
    ) => {
      state.selectedConsultationId = action.payload.consultationId;
      state.selectedChatRoomId = action.payload.chatRoomId;

      state.messages = []; // clear old messages
    },

    // 🔥 REALTIME MESSAGE (from socket)
    addMessageRealtime: (state, action: PayloadAction<Message>) => {
      const msg = action.payload;

      // ✅ Only add if message belongs to current room
      if (state.selectedConsultationId !== msg.consultationId) return;

      // ✅ Prevent duplicates
      const exists = state.messages.find((m) => m._id === msg._id);
      if (exists) return;

      state.messages.push(msg);
    },
    editMessageRealtime: (state, action: PayloadAction<{ messageId: string; text: string }>) => {
      const { messageId, text } = action.payload;
      const msg = state.messages.find(m => m._id === messageId);
      if (msg) {
        msg.text = text;
      }
    },
    deleteMessageRealtime: (state, action: PayloadAction<{ messageId: string }>) => {
      const { messageId } = action.payload;
      state.messages = state.messages.filter(m => m._id !== messageId);
    },
    setChatRoomBlocked: (state, action) => {
      if (state.chatRoom) {
        state.chatRoom.isBlocked = true;
        state.chatRoom.blockReason = action.payload.blockReason;
        state.chatRoom.blockedBy = action.payload.blockedBy;
      }
    },

    setChatRoomUnBlocked: (state, action) => {
      if (state.chatRoom) {
        state.chatRoom.isBlocked = false;
        state.chatRoom.blockReason = "";
        state.chatRoom.blockedBy = "";
      }
    },

    clearChat: (state) => {
      state.selectedConsultationId = null;
      state.selectedChatRoomId = null;
      state.messages = [];
    },
    updatePaymentStatus: (state, action: PayloadAction<{ paymentStatus: string; paymentRequired: boolean }>) => {
      if (state.chatRoom && state.chatRoom.consultationId) {
          // If consultationId is an object (populated)
          if (typeof state.chatRoom.consultationId === 'object') {
              state.chatRoom.consultationId.paymentStatus = action.payload.paymentStatus;
              state.chatRoom.consultationId.paymentRequired = action.payload.paymentRequired;
          }
      }
    },
  },

  extraReducers: (builder) => {
    builder
      // 🔹 Fetch Messages
      .addCase(fetchMessages.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load messages";
      })

      // 🔹 Send Message
      .addCase(sendMessage.pending, (state) => {
        state.sending = true;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.sending = false;
        const msg = action.payload;
        // ✅ Prevent duplicate (if socket also sends)
        const exists = state.messages.find((m) => m._id === msg._id);
        if (!exists) {
          state.messages.push(msg);
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.sending = false;
        state.error = action.payload || "Failed to send message";
      })
      .addCase(fetchChatRoom.pending, (state) => {
        state.loading = true;
      })

      .addCase(fetchChatRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.chatRoom = action.payload; //  STORE CHATROOM
      })

      .addCase(fetchChatRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load chat room";
      })
      .addCase(blockChatRoom.fulfilled, (state) => {
        state.chatBlocked = true;
      })
      .addCase(unblockChatRoom.fulfilled, (state) => {
        state.chatBlocked = false;
      });
  },
});

export const {
  setActiveChat,
  addMessageRealtime,
  editMessageRealtime,
  deleteMessageRealtime,
  clearChat,
  setChatRoomBlocked,
  setChatRoomUnBlocked,
  updatePaymentStatus,
} = chatSlice.actions;

export default chatSlice.reducer;