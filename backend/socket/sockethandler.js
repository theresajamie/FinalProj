module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("Client connected");

    socket.on("ambulance-location", (data) => {
      console.log("Location received:", data);

      // Broadcast to all connected users
      io.emit("location-update", data);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected");
    });
  });
};