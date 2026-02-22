import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";

export default function DemoMap() {
  const params = useLocalSearchParams();

  const userLat = Number(params.latitude);
  const userLng = Number(params.longitude);

  // 🚑 ambulance starts from nearby location
  const [ambulance, setAmbulance] = useState({
    latitude: userLat + 0.01,
    longitude: userLng - 0.01
  });

  const [eta, setEta] = useState(8); // minutes (demo)

  // 🧭 MOVE AMBULANCE TOWARDS USER
  useEffect(() => {
    const interval = setInterval(() => {
      setAmbulance((prev) => {
        const newLat =
          prev.latitude + (userLat - prev.latitude) * 0.15;
        const newLng =
          prev.longitude + (userLng - prev.longitude) * 0.15;

        return { latitude: newLat, longitude: newLng };
      });

      setEta((prev) => (prev > 1 ? prev - 1 : 1));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      {/* 🚑 DRIVER INFO CARD */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🚑 Ambulance Assigned</Text>
        <Text>Driver: Ramesh Kumar</Text>
        <Text>📞 +91 98765 43210</Text>
        <Text>ETA: {eta} mins</Text>
      </View>

      {/* 🗺 MAP */}
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: userLat,
          longitude: userLng,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02
        }}
      >
        {/* USER */}
        <Marker
          coordinate={{ latitude: userLat, longitude: userLng }}
          title="You"
        />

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
