import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, router } from "expo-router";
import { Alert, Pressable, Text } from "react-native";

export default function RootLayout() {

  /* 🔴 LOGOUT FUNCTION */
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.removeItem("USER_DATA");
          router.replace("/login");
        }
      }
    ]);
  };

  return (
    <Stack
      screenOptions={{
        headerShown: true,

        /* 👉 LOGOUT BUTTON (TOP RIGHT) */
        headerRight: () => (
          <Pressable onPress={handleLogout} style={{ marginRight: 15 }}>
            <Text style={{ color: "red", fontWeight: "bold" }}>
              Logout
            </Text>
          </Pressable>
        )
      }}
    >
      {/* 🔵 SCREENS */}
      <Stack.Screen
        name="index"
        options={{ headerShown: false }}  // hide on landing
      />

      <Stack.Screen
        name="login"
        options={{ headerShown: false }}  // hide logout
      />

      <Stack.Screen
        name="register"
        options={{ headerShown: false }}  // hide logout
      />

      <Stack.Screen name="sos" />
      <Stack.Screen name="map" />
      <Stack.Screen name="driver" />
      <Stack.Screen name="hospital" />
      <Stack.Screen name="add-family" />
      <Stack.Screen name="hospital-setup" />
    </Stack>
  );
}
