import { router } from "expo-router";
import { useEffect } from "react";
import { Text, View } from "react-native";

export default function DriverPage() {
  useEffect(() => {
    // auto redirect to tracking
    router.replace("/driver-tracking");
  }, []);

  return (
    <View>
      <Text>Redirecting...</Text>
    </View>
  );
}
