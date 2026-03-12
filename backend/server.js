const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

/* -------- SOCKET CONNECTION -------- */
io.on("connection", (socket) => {
  console.log("Client connected");

  /* Driver registers to a room */
  socket.on("register-driver", (driverId) => {
    socket.join(driverId);
    console.log("Driver registered:", driverId);
  });

  /* Receive ambulance live location */
  socket.on("ambulance-location", (data) => {
    console.log("Location received:", data);

    // broadcast live location
    io.emit("location-update", data);
  });

  /* Trip completed */
  socket.on("trip-completed", (data) => {
    console.log("Trip completed by:", data.ambulanceId);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected");
  });
});

/* -------- TEST ROUTE -------- */
app.get("/test-trip", (req, res) => {

  io.to("DRIVER-101").emit("new-trip", {
    patientName: "Arun Kumar",
    ambulanceId: "AMB-101"
  });

  res.send("Trip sent successfully 🚑");
});

/* -------- ASSIGN TRIP ROUTE -------- */
app.get("/assign-trip", (req, res) => {

  io.to("DRIVER-101").emit("new-trip", {
    patientName: "Arun Kumar",
    ambulanceId: "AMB-101",
    patientLat: 12.9716,
    patientLng: 77.5946
  });

  res.send("Trip Assigned 🚑");
});

/* -------- START SERVER -------- */
server.listen(5000, () => {
  console.log("Server running on port 5000");
});