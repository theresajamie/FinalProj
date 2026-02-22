import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

type Role = "USER" | "DRIVER" | "HOSPITAL";

export default function Register() {
  const [role, setRole] = useState<Role>("USER");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  /* ---------------- HANDLE REGISTER ---------------- */
  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert("Error", "All fields are required");
      return;
    }

    const userData = {
      name,
      email,
      password,
      role
    };

    await AsyncStorage.setItem(
      "USER_DATA",
      JSON.stringify(userData)
    );

    Alert.alert("Success", "Registration completed");
    if (role === "HOSPITAL") {
  router.replace("/hospital-setup");
} else {
  router.replace("/login");
}

  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register</Text>

      <TextInput
        placeholder="Name"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />

      <TextInput
        placeholder="Email"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        style={styles.input}
        value={password}
        onChangeText={setPassword}
      />

      <Text style={styles.subtitle}>Register as</Text>

      <TouchableOpacity
        style={[styles.role, role === "USER" && styles.active]}
        onPress={() => setRole("USER")}
      >
        <Text>👤 User</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.role, role === "DRIVER" && styles.active]}
        onPress={() => setRole("DRIVER")}
      >
        <Text>🚑 Ambulance Driver</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.role, role === "HOSPITAL" && styles.active]}
        onPress={() => setRole("HOSPITAL")}
      >
        <Text>🏥 Hospital</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Create Account</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.link}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 10
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12
  },
  role: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#f2f2f2",
    marginTop: 8
  },
  active: {
    backgroundColor: "#d1e7ff"
  },
  button: {
    backgroundColor: "red",
    padding: 14,
    borderRadius: 8,
    marginTop: 20
  },
  buttonText: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold"
  },
  link: {
    marginTop: 15,
    textAlign: "center",
    color: "blue"
  }
});
