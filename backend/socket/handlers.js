import messageSchema from "../models/messageSchema.js";
import SupportTicketSchema from "../models/SupportTicketSchema.js";
import fs from 'fs';

export const socketHandlers = (io, socket) => {
  socket.currentTicketId = null;

  // ── join_ticket ─────────────────────────────────────────
  socket.on("join_ticket", async (ticketId, callback) => {
    if (!ticketId) return;

    // leave previous room
    if (socket.currentTicketId) {
      socket.leave(socket.currentTicketId);
      console.log(`Left ticket: ${socket.currentTicketId}`);
    }

    // always store as string to avoid type mismatch with useParams()
    socket.join(String(ticketId));
    socket.currentTicketId = String(ticketId);

    console.log(`Socket ${socket.id} joined ticket ${socket.currentTicketId}`);

    // ✅ ack so frontend knows join is complete before allowing send
    if (typeof callback === "function") {
      callback({ success: true });
    }
  });

  // ── send_message ─────────────────────────────────────────
  socket.on("send_message", async ({ ticketId, text, role = "User", image = null }) => {
    if (!text?.trim() && !image) return;

    const incomingId = String(ticketId);

    // 🔐 safety check — now with helpful debug log
    if (socket.currentTicketId !== incomingId) {
      console.warn(
        `Blocked: currentTicketId="${socket.currentTicketId}" !== incoming="${incomingId}"`
      );
      return;
    }

    let imageUrl = null;
    if (image) {
      try {
        if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");
        const fileName = Date.now() + "-" + image.name;
        const filePath = `uploads/${fileName}`;
        fs.writeFileSync(filePath, Buffer.from(image.buffer));
        imageUrl = `/uploads/${fileName}`;
      } catch (err) {
        console.error("Image write failed:", err);
      }
    }

    const message = await messageSchema.create({
      ticketId: incomingId,
      senderId: socket.user.id,
      senderRole: role,
      text,
      image: imageUrl,
    });

    await SupportTicketSchema.findByIdAndUpdate(incomingId, {
      lastMessage: text || "📷 Image",
      lastMessageAt: new Date(),
    });

    io.to(incomingId).emit("receive_message", {
      _id: message._id,
      ticketId: incomingId,
      text: message.text,
      image: message.image,
      senderRole: message.senderRole,
      createdAt: message.createdAt,
    });
  });

  socket.on("disconnect", () => {
    console.log("Disconnected", socket.id);
  });
};