import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity
} from "react-native";

export default function AddFamilyMember() {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [blood, setBlood] = useState("");
  const [phone, setPhone] = useState("");
  const [emergency, setEmergency] = useState("");
  const [medical, setMedical] = useState("");

  const handleSave = async () => {
  if (!name || !age || !phone) {
    Alert.alert("Error", "Please fill required fields");
    return;
  }

  const newMember = {
    id: Date.now().toString(),
    name,
    age,
    blood,
    phone,
    emergency,
    medical
  };

  try {
    const existing = await AsyncStorage.getItem("FAMILY_MEMBERS");
    const members = existing ? JSON.parse(existing) : [];

    members.push(newMember);

    await AsyncStorage.setItem(
      "FAMILY_MEMBERS",
      JSON.stringify(members)
    );

    Alert.alert("Success", "Family member saved");
    router.back();
  } catch {
    Alert.alert("Error", "Unable to save member");
  }
};


  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Add Family Member</Text>

      <TextInput
        placeholder="Name"
        style={styles.input}
        onChangeText={setName}
      />

      <TextInput
        placeholder="Age"
        keyboardType="numeric"
        style={styles.input}
        onChangeText={setAge}
      />

      <TextInput
        placeholder="Blood Group"
        style={styles.input}
        onChangeText={setBlood}
      />

      <TextInput
        placeholder="Phone Number"
        keyboardType="phone-pad"
        style={styles.input}
        onChangeText={setPhone}
      />

      <TextInput
        placeholder="Emergency Contact"
        keyboardType="phone-pad"
        style={styles.input}
        onChangeText={setEmergency}
      />

      <TextInput
        placeholder="Medical Condition"
        style={styles.input}
        onChangeText={setMedical}
      />

      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>Save Member</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flexGrow: 1
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center"
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15
  },
  button: {
    backgroundColor: "red",
    padding: 14,
    borderRadius: 8
  },
  buttonText: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold"
  }
});
