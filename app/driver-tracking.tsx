import { useEffect, useRef, useState } from "react";
import { Alert, Image, StyleSheet, Text, View } from "react-native";
import MapView, {
  AnimatedRegion,
  Marker,
  Polyline
} from "react-native-maps";
import { io, Socket } from "socket.io-client";

type Coords = {
  latitude: number;
  longitude: number;
};

export default function DriverTracking() {
  const socketRef = useRef<Socket | null>(null);
  const mapRef = useRef<MapView | null>(null);

  function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const [eta, setEta] = useState<number>(0);

  const userLocation: Coords = {
    latitude: 12.9716,
    longitude: 77.5946
  };

  const hospitalLocation: Coords = {
    latitude: 12.9616,
    longitude: 77.5846
  };

  const [phase, setPhase] =
    useState<"TO_USER" | "TO_HOSPITAL">("TO_USER");

  const [tripFinished, setTripFinished] = useState(false); // ✅ FIX

  const animatedCoordinate = useRef(
    new AnimatedRegion({
      latitude: 12.9816,
      longitude: 77.6046,
      latitudeDelta: 0.03,
      longitudeDelta: 0.03
    })
  ).current as any;

  const [ambulance, setAmbulance] = useState<Coords>({
    latitude: 12.9816,
    longitude: 77.6046
  });

  /* 🔌 CONNECT SOCKET */
  useEffect(() => {
    socketRef.current = io("http://192.168.21.92:5000");

    socketRef.current.on("connect", () => {
      console.log("Driver connected to backend");
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  /* 🚑 MOVE AMBULANCE */
  useEffect(() => {
    if (tripFinished) return; // ✅ stop everything if finished

    const target =
      phase === "TO_USER" ? userLocation : hospitalLocation;

    const interval = setInterval(() => {
      setAmbulance((prev) => {
        const newLat =
          prev.latitude + (target.latitude - prev.latitude) * 0.12;
        const newLng =
          prev.longitude + (target.longitude - prev.longitude) * 0.12;

        const distance =
          Math.abs(newLat - target.latitude) +
          Math.abs(newLng - target.longitude);

        /* Smooth animation */
        animatedCoordinate.timing({
          latitude: newLat,
          longitude: newLng
        }).start();

        const remainingDistance = calculateDistance(
  newLat,
  newLng,
  target.latitude,
  target.longitude
);

const averageSpeed = 40; // km/h (demo ambulance speed)

const etaMinutes = (remainingDistance / averageSpeed) * 60;

setEta(Math.max(1, Math.round(etaMinutes)));

        /* Phase switching */
        if (distance < 0.0003) {
          if (phase === "TO_USER") {
            setPhase("TO_HOSPITAL");
          } else if (!tripFinished) {
            setTripFinished(true); // 🚑 mark finished

            Alert.alert("Trip Completed ✅");

            socketRef.current?.emit("trip-completed", {
              ambulanceId: "AMB-101"
            });
          }
        }

        return { latitude: newLat, longitude: newLng };
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [phase, tripFinished]);

  /* 📡 SEND LOCATION TO BACKEND */
  useEffect(() => {
    if (!socketRef.current) return;

    socketRef.current.emit("ambulance-location", {
      ambulanceId: "AMB-101",
      lat: ambulance.latitude,
      lng: ambulance.longitude
    });
  }, [ambulance]);

  return (
    <View style={styles.container}>
      {/* STATUS CARD */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🚑 Driver Mode</Text>
        <Text>
          {tripFinished
            ? "Trip Completed"
            : phase === "TO_USER"
            ? "Going to Patient"
            : "Transporting to Hospital"}
        </Text>
        <Text>ETA: {eta} mins</Text>
      </View>

      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: ambulance.latitude,
          longitude: ambulance.longitude,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03
        }}
      >
        {/* ROUTE LINE */}
        <Polyline
          coordinates={[
            ambulance,
            phase === "TO_USER"
              ? userLocation
              : hospitalLocation
          ]}
          strokeColor="red"
          strokeWidth={4}
        />

        {/* PATIENT */}
        <Marker coordinate={userLocation} title="Patient" />

        {/* HOSPITAL */}
        <Marker coordinate={hospitalLocation}>
          <Image
            source={require("../assets/images/hospital.png")}
            style={{ width: 40, height: 40 }}
            resizeMode="contain"
          />
        </Marker>

        {/* 🚑 ANIMATED AMBULANCE */}
        <Marker.Animated coordinate={animatedCoordinate}>
          <Image
            source={require("../assets/images/ambulance.png")}
            style={{ width: 40, height: 40 }}
            resizeMode="contain"
          />
        </Marker.Animated>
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