import { io } from "socket.io-client";

const user = JSON.parse(localStorage.getItem("user"));
const userToken = user?.token;
const adminToken = localStorage.getItem("adminToken");
 console.log("adminToken",adminToken);
const token = userToken || adminToken; // ✅ important

const socket = io("http://localhost:5000", {
  auth: { token },
  transports: ["websocket"],
  withCredentials: true,
});

export default socket;