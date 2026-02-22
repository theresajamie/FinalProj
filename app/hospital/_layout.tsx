import { Ionicons } from "@expo/vector-icons";
import { Drawer } from "expo-router/drawer";

export default function HospitalLayout() {
  return (
    <Drawer
      screenOptions={{
        headerShown: true
      }}
    >
      <Drawer.Screen
        name="hospital"
        options={{
          title: "Hospital Dashboard",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          )
        }}
      />

      <Drawer.Screen
        name="ambulance-availability"
        options={{
          title: "Ambulance Availability",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="car-outline" size={size} color={color} />
          )
        }}
      />
    </Drawer>
  );
}
