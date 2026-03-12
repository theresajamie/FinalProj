import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

/* -------- TYPE -------- */
type Ambulance = {
  type: string;
  count: number;
};

export default function AmbulanceAvailability() {
  const [ambulances, setAmbulances] = useState<Ambulance[]>([]);

  /* ---------------- LOAD DATA ---------------- */
  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const data = await AsyncStorage.getItem("AMBULANCES");

        if (data) {
          setAmbulances(JSON.parse(data));
        } else {
          setAmbulances([]);
        }
      };

      load();
    }, [])
  );

  /* ---------------- DELETE ---------------- */
  const deleteItem = (index: number) => {
    Alert.alert("Delete", "Remove this ambulance?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const updated = ambulances.filter((_, i) => i !== index);

          setAmbulances(updated);

          await AsyncStorage.setItem(
            "AMBULANCES",
            JSON.stringify(updated)
          );
        }
      }
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🚑 Ambulance Availability</Text>

      {ambulances.map((item, index) => (
        <View key={index} style={styles.card}>
          <Text style={styles.bold}>{item.type}</Text>
          <Text>Count: {item.count}</Text>

          <View style={{ flexDirection: "row", marginTop: 10 }}>
            <TouchableOpacity style={styles.editBtn}>
              <Text style={{ color: "white" }}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => deleteItem(index)}
            >
              <Text style={{ color: "white" }}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15 },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 15
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 3
  },

  bold: {
    fontWeight: "bold",
    fontSize: 16
  },

  editBtn: {
    backgroundColor: "#007AFF",
    padding: 10,
    borderRadius: 8,
    marginRight: 10
  },

  deleteBtn: {
    backgroundColor: "red",
    padding: 10,
    borderRadius: 8
  }
});