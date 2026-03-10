import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  View
} from "react-native";
import { io, Socket } from "socket.io-client";

export default function DriverDashboard() {
  const [tripsCompleted, setTripsCompleted] = useState(24);
  const [status, setStatus] = useState<"AVAILABLE" | "ASSIGNED">("AVAILABLE");

  const socketRef = useRef<Socket | null>(null);

  /* ---------------- CONNECT TO BACKEND ---------------- */
  useEffect(() => {
    socketRef.current = io("http://192.168.21.92:5000");

    socketRef.current.on("connect", () => {
      console.log("Driver connected to backend");

      // Register driver to specific room
      socketRef.current?.emit("register-driver", "DRIVER-101");
    });

    /* -------- LISTEN FOR NEW TRIP -------- */
    socketRef.current.on("new-trip", (data) => {
      console.log("New trip received:", data);

      setStatus("ASSIGNED");

      Alert.alert(
        "🚑 New Trip Assigned",
        `Patient: ${data.patientName}`,
        [
          {
            text: "Start Trip",
            onPress: () => {
              router.replace("/driver-tracking");
            }
          }
        ]
      );
    });

    socketRef.current.on("disconnect", () => {
      console.log("Driver disconnected");
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🚑 Driver Dashboard</Text>

      <View style={styles.card}>
        <Text style={styles.statNumber}>{tripsCompleted}</Text>
        <Text style={styles.statText}>Trips Completed</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.statusLabel}>Current Status</Text>
        <Text
          style={[
            styles.statusText,
            status === "AVAILABLE"
              ? styles.available
              : styles.assigned
          ]}
        >
          {status === "AVAILABLE"
            ? "Available"
            : "Trip Assigned"}
        </Text>
      </View>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 30
  },
  card: {
    backgroundColor: "#f2f2f2",
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    width: 260,
    alignItems: "center"
  },
  statNumber: {
    fontSize: 32,
    fontWeight: "bold"
  },
  statText: {
    fontSize: 16
  },
  statusLabel: {
    fontSize: 16,
    marginBottom: 6
  },
  statusText: {
    fontSize: 18,
    fontWeight: "bold"
  },
  available: {
    color: "green"
  },
  assigned: {
    color: "red"
  }
});