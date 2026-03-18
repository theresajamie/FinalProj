import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { io, Socket } from "socket.io-client";

export default function DriverDashboard() {

  const [tripsCompleted, setTripsCompleted] = useState(0);
  const [status, setStatus] = useState<"AVAILABLE" | "ASSIGNED">("AVAILABLE");

  const socketRef = useRef<Socket | null>(null);

  useFocusEffect(
    useCallback(() => {

      console.log("Driver screen active");

      /* 🔢 LOAD TRIP COUNT */
      const loadTripCount = async () => {
        try {
          const count = await AsyncStorage.getItem("tripCount");
          setTripsCompleted(count ? parseInt(count) : 0);
        } catch (e) {
          console.log("Error loading trip count", e);
        }
      };

      loadTripCount();

      /* 🔌 Create socket connection */
      socketRef.current = io("http://192.168.23.14:5000", {
        transports: ["websocket"],
        reconnection: true
      });

      /* ✅ When connected */
      socketRef.current.on("connect", () => {
        console.log("Driver connected:", socketRef.current?.id);

        /* Register driver room */
        socketRef.current?.emit("register-driver", "DRIVER-101");
        console.log("Driver registered as DRIVER-101");
      });

      /* 🚑 Listen for new trip */
      socketRef.current.on("new-trip", (data) => {

        console.log("Trip received:", data);

        setStatus("ASSIGNED");

        Alert.alert(
          "🚑 New Trip Assigned",
          `Patient: ${data.patientName}`,
          [
            {
              text: "Start Trip",
              onPress: () => router.replace("/driver-tracking")
            }
          ]
        );
      });

      socketRef.current.on("disconnect", () => {
        console.log("Driver disconnected");
      });

      /* 🧹 Cleanup */
      return () => {
        console.log("Driver screen cleanup");

        socketRef.current?.off("new-trip");
        socketRef.current?.disconnect();
      };

    }, [])
  );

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