import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";

type Coords = {
  latitude: number;
  longitude: number;
};

export default function DriverTracking() {
  // 📍 USER LOCATION (fixed for demo)
  const userLocation: Coords = {
    latitude: 12.9716,
    longitude: 77.5946
  };

  // 🏥 HOSPITAL LOCATION
  const hospitalLocation: Coords = {
    latitude: 12.9616,
    longitude: 77.5846
  };

  // 🚑 AMBULANCE START (random nearby)
  const [ambulance, setAmbulance] = useState<Coords>({
    latitude: 12.9816,
    longitude: 77.6046
  });

  const [phase, setPhase] = useState<"TO_USER" | "TO_HOSPITAL">("TO_USER");

  /* ---------------- MOVE AMBULANCE ---------------- */
  useEffect(() => {
    const target =
      phase === "TO_USER" ? userLocation : hospitalLocation;

    const interval = setInterval(() => {
      setAmbulance((prev) => {
        const newLat = prev.latitude + (target.latitude - prev.latitude) * 0.12;
        const newLng = prev.longitude + (target.longitude - prev.longitude) * 0.12;

        // check arrival
        const distance =
          Math.abs(newLat - target.latitude) +
          Math.abs(newLng - target.longitude);

        if (distance < 0.0003 && phase === "TO_USER") {
          setPhase("TO_HOSPITAL");
        }

        return { latitude: newLat, longitude: newLng };
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [phase]);

  return (
    <View style={styles.container}>
      {/* 🧑‍⚕️ PATIENT CARD */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Patient Details</Text>
        <Text>Name: Arun Kumar</Text>
        <Text>Condition: Asthma</Text>
        <Text>Contact: +91 91234 56789</Text>
        <Text>
          Status: {phase === "TO_USER" ? "Picking Patient" : "To Hospital"}
        </Text>
      </View>

      {/* 🗺 MAP */}
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: ambulance.latitude,
          longitude: ambulance.longitude,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03
        }}
      >
        {/* USER */}
        <Marker coordinate={userLocation} title="Patient" />

        {/* 🏥 HOSPITAL */}
        <Marker coordinate={hospitalLocation}>
          <Image
            source={require("../assets/images/hospital.png")}
            style={{ width: 36, height: 36 }}
            resizeMode="contain"
          />
        </Marker>

        {/* 🚑 AMBULANCE IMAGE */}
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
    width: 230,
    elevation: 5
  },
  cardTitle: {
    fontWeight: "bold",
    marginBottom: 6
  }
});
