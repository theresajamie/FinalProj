const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const axios = require("axios");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

/* -------- SETTINGS -------- */

// 🏥 Hospital
const hospitalLat = 12.9716;
const hospitalLng = 77.5946;
const hospitalRadius = 200; // meters

// 🔊 User alert radius
const alertRadius = 500; // meters

// 🚦 Signals
const signals = [
  { id: "S1", lat: 12.9700, lng: 77.5930 },
  { id: "S2", lat: 12.9680, lng: 77.5900 }
];

// Flags
let hospitalAlarmTriggered = false;
let greenTriggered = false;
let userAlertTriggered = false;

/* -------- SOCKET CONNECTION -------- */

io.on("connection", (socket) => {

  console.log("Client connected:", socket.id);

  /* Driver registers */
  socket.on("register-driver", (driverId) => {
    socket.join(driverId);
    console.log("Driver registered:", driverId);
  });

  /* -------- RECEIVE LOCATION -------- */

  socket.on("ambulance-location", async (data) => {

    const { lat, lng, ambulanceId } = data;

    console.log("📍 Location:", lat, lng);

    // Broadcast to all clients
    io.emit("location-update", data);

    /* 🔊 -------- USER PROXIMITY ALERT (500m) -------- */

    if (!userAlertTriggered) {
      console.log("🔊 Checking 500m alert...");

      // In real system → check each user's location
      // For now → global trigger when moving
      userAlertTriggered = true;

      io.emit("play-alarm", {
        message: "🚑 Ambulance nearby! Please give way."
      });

      console.log("🔊 User alert triggered");
    }

    /* -------- 🏥 HOSPITAL GEOFENCE -------- */

    const hospitalDistance = getDistance(
      lat,
      lng,
      hospitalLat,
      hospitalLng
    );

    if (hospitalDistance <= hospitalRadius && !hospitalAlarmTriggered) {

      hospitalAlarmTriggered = true;

      console.log("🏥 Entered hospital zone");

      io.emit("trigger-alarm", {
        message: "Ambulance near hospital",
        ambulanceId
      });
    }

    /* 🚦 -------- GREEN CORRIDOR -------- */

    let nearestSignal = null;
    let minDistance = Infinity;

    signals.forEach(signal => {
      const dist = getDistance(lat, lng, signal.lat, signal.lng);

      if (dist < minDistance) {
        minDistance = dist;
        nearestSignal = signal;
      }
    });

    console.log("🚦 Nearest signal:", nearestSignal?.id, minDistance);

    if (nearestSignal && minDistance < 200 && !greenTriggered) {

      greenTriggered = true;

      console.log("🚦 GREEN SIGNAL:", nearestSignal.id);

      io.emit("green-signal", {
        signalId: nearestSignal.id
      });

      try {
        await axios.get("http://192.168.23.200/green");
        console.log("ESP32 → GREEN ON");
      } catch (err) {
        console.log("ESP32 error:", err.message);
      }
    }

  });

  /* -------- TRIP COMPLETED -------- */

  socket.on("trip-completed", async (data) => {

    console.log("Trip completed:", data.ambulanceId);

    hospitalAlarmTriggered = false;
    greenTriggered = false;
    userAlertTriggered = false;

    try {
      await axios.get("http://192.168.23.200/red");
      console.log("ESP32 → RED ON");
    } catch (err) {
      console.log("ESP32 error:", err.message);
    }

  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });

});

/* -------- DISTANCE FUNCTION -------- */

function getDistance(lat1, lon1, lat2, lon2) {

  const R = 6371e3;

  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;

  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) *
      Math.cos(φ2) *
      Math.sin(Δλ / 2) *
      Math.sin(Δλ / 2);

  const c =
    2 * Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a)
    );

  return R * c;
}

/* -------- TEST ROUTES -------- */

app.get("/test-trip", (req, res) => {
  io.to("DRIVER-101").emit("new-trip", {
    patientName: "Arun Kumar",
    ambulanceId: "AMB-101"
  });

  res.send("Trip sent 🚑");
});

app.get("/assign-trip", (req, res) => {
  io.to("DRIVER-101").emit("new-trip", {
    driverId: "DRIVER-101",
    patientName: "Arun Kumar"
  });

  res.send("Trip Assigned 🚑");
});

app.get("/trigger-alarm", (req, res) => {
  io.emit("play-alarm", {
    message: "🚑 Ambulance nearby"
  });

  res.send("Alarm triggered 🚨");
});

/* -------- START SERVER -------- */

server.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});