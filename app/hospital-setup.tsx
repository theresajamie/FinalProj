import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";
import { useState } from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

export default function HospitalSetup() {
  const [type, setType] = useState("Basic Life Support");
  const [count, setCount] = useState(1);

  const ambulanceTypes = [
    "Basic Life Support",
    "Advanced Life Support",
    "Patient Transport Vehicle",
    "ICU Ambulance"
  ];

  /* ---------------- SAVE DATA ---------------- */
  const saveData = async () => {
    const newData = { type, count };

    const existing = await AsyncStorage.getItem("AMBULANCES");
    const list = existing ? JSON.parse(existing) : [];

    list.push(newData);

    await AsyncStorage.setItem(
      "AMBULANCES",
      JSON.stringify(list)
    );
  };

  /* ---------------- SAVE & ADD ---------------- */
  const handleSaveAdd = async () => {
    await saveData();
    Alert.alert("Saved", "Ambulance added");

    // reset fields
    setType("Basic Life Support");
    setCount(1);
  };

  /* ---------------- SAVE & SUBMIT ---------------- */
  const handleSubmit = async () => {
    await saveData();
    Alert.alert("Success", "Hospital setup completed");

    router.replace("/login");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hospital Ambulance Setup</Text>

      <Text style={styles.label}>Ambulance Type</Text>

      <View style={styles.dropdown}>
        <Picker
          selectedValue={type}
          onValueChange={(itemValue) => setType(itemValue)}
        >
          {ambulanceTypes.map((t) => (
            <Picker.Item key={t} label={t} value={t} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>No of Ambulances</Text>

      <View style={styles.counter}>
        <TouchableOpacity
          style={styles.counterBtn}
          onPress={() => setCount((c) => (c > 1 ? c - 1 : 1))}
        >
          <Text>-</Text>
        </TouchableOpacity>

        <Text style={{ fontSize: 18 }}>{count}</Text>

        <TouchableOpacity
          style={styles.counterBtn}
          onPress={() => setCount((c) => c + 1)}
        >
          <Text>+</Text>
        </TouchableOpacity>
      </View>

      {/* BUTTON ROW */}
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={handleSaveAdd}
        >
          <Text style={{ color: "white" }}>Save & Add</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleSubmit}
        >
          <Text style={{ color: "white" }}>Save & Submit</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center"
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center"
  },
  label: {
    fontWeight: "bold",
    marginTop: 10
  },
  dropdown: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginTop: 8
  },
  counter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 15,
    paddingHorizontal: 40
  },
  counterBtn: {
    backgroundColor: "#eee",
    padding: 12,
    borderRadius: 8
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30
  },
  addBtn: {
    backgroundColor: "#007AFF",
    padding: 14,
    borderRadius: 8
  },
  submitBtn: {
    backgroundColor: "green",
    padding: 14,
    borderRadius: 8
  }
});
