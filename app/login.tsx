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

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  /* ---------------- HANDLE LOGIN ---------------- */
  const handleLogin = async () => {
    try {
      const storedData = await AsyncStorage.getItem("USER_DATA");

      if (!storedData) {
        Alert.alert(
          "No Account Found",
          "Please register before logging in"
        );
        router.replace("/register");
        return;
      }

      const { email: savedEmail, password: savedPassword, role } =
        JSON.parse(storedData);

      if (email !== savedEmail || password !== savedPassword) {
        Alert.alert(
          "Invalid Login",
          "Email or password is incorrect"
        );
        return;
      }

      // ✅ ROLE-BASED REDIRECT
      if (role === "USER") router.replace("/sos");
      else if (role === "DRIVER") router.replace("/driver");
      else if (role === "HOSPITAL") router.replace("/hospital");
      else Alert.alert("Error", "Invalid role");

    } catch (error) {
      Alert.alert("Login Error", "Something went wrong");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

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

      <TouchableOpacity
        style={styles.button}
        onPress={handleLogin}
      >
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/register")}>
        <Text style={styles.link}>New user? Register</Text>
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
    marginBottom: 30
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
    borderRadius: 8,
    marginTop: 10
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
