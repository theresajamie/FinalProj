import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { io, Socket } from "socket.io-client";

export default function DemoMap() {
  const params = useLocalSearchParams();

  const userLat = Number(params.latitude);
  const userLng = Number(params.longitude);

  /* ---------------- SOCKET REF ---------------- */
  const socketRef = useRef<Socket | null>(null);

  /* ---------------- AMBULANCE STATE ---------------- */
  const [ambulance, setAmbulance] = useState({
    latitude: userLat + 0.01,
    longitude: userLng - 0.01
  });

  const [eta, setEta] = useState(8);

  /* ---------------- CONNECT SOCKET ONLY ONCE ---------------- */
  useEffect(() => {
    socketRef.current = io("http://192.168.21.92:5000");

    socketRef.current.on("connect", () => {
      console.log("Map connected to backend");
    });

    socketRef.current.on("location-update", (data) => {
      console.log("Received location:", data);

      setAmbulance({
        latitude: data.lat,
        longitude: data.lng
      });

      setEta((prev) => (prev > 1 ? prev - 1 : 1));
    });

    socketRef.current.on("disconnect", () => {
      console.log("Map disconnected");
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  /* ---------------- UI ---------------- */
  return (
    <View style={styles.container}>
      {/* DRIVER INFO CARD */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🚑 Ambulance Assigned</Text>
        <Text>Driver: Ramesh Kumar</Text>
        <Text>📞 +91 98765 43210</Text>
        <Text>ETA: {eta} mins</Text>
      </View>

      {/* MAP */}
      <MapView
        style={styles.map}
        region={{
          latitude: ambulance.latitude,
          longitude: ambulance.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02
        }}
      >
        {/* USER */}
        <Marker
          coordinate={{ latitude: userLat, longitude: userLng }}
          title="You"
        />

        {/* AMBULANCE */}
        <Marker coordinate={ambulance}>
          <Image
            source={require("../assets/images/ambulance.png")}
            style={{ width: 40, height: 40 }}
            resizeMode="contain"
          />
        </Marker>
      </MapView>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },

  card: {
    position: "absolute",
    top: 40,
    right: 15,
    zIndex: 10,
    backgroundColor: "white",
    padding: 12,
    borderRadius: 10,
    width: 220,
    elevation: 5
  },

  cardTitle: {
    fontWeight: "bold",
    marginBottom: 6
  }
});