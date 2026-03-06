import { verifyToken } from "../utils/jwt.js";

export const socketAuth = (socket, next) => {
  try {
    // console.log("socketAuth",socket)
    const token = socket.handshake.auth?.token;
    // console.log("Token:", token);

    if (!token) {
      return next(new Error("No token"));
    }

    const decoded = verifyToken(token);

    console.log("Decoded token:", decoded);

    // ✅ Normalize ID for both admin and user
    socket.user = {
      id: decoded.id || decoded.adminId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    next(new Error("Unauthorized"));
  }
};