import { io } from "socket.io-client";

const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:5000";

let socket = null;

/** Initialise (or return existing) socket connection */
export const connectSocket = (userId) => {
  if (socket?.connected) return socket;

  socket = io(WS_URL, {
    transports: ["websocket"],
    auth: { token: localStorage.getItem("token") },
    query: { userId },
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  });

  socket.on("connect", () => {
    console.log("[Socket] Connected:", socket.id);
  });

  socket.on("disconnect", (reason) => {
    console.warn("[Socket] Disconnected:", reason);
  });

  socket.on("connect_error", (err) => {
    console.error("[Socket] Connection error:", err.message);
  });

  return socket;
};

/** Gracefully disconnect */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

/** Return the active socket (null if not connected) */
export const getSocket = () => socket;

// ── Convenience event helpers ────────────────────────────────────────────────

/** Subscribe to a blood-request alert */
export const onBloodRequest = (cb) => {
  if (!socket) return;
  socket.on("blood_request", cb);
};

/** Subscribe to request status updates */
export const onRequestUpdate = (cb) => {
  if (!socket) return;
  socket.on("request_update", cb);
};

/** Emit donor response to a request */
export const emitDonorResponse = (payload) => {
  if (!socket) return;
  socket.emit("donor_response", payload);
};

/** Remove specific event listener */
export const offEvent = (event, cb) => {
  socket?.off(event, cb);
};
