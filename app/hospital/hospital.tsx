import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";

type AmbulanceRecord = {
  id: string;
  patientName: string;
  contact: string;
  distance: number;
};

export default function HospitalDashboard() {
  const [data, setData] = useState<AmbulanceRecord[]>([
    {
      id: "AMB-101",
      patientName: "Arun Kumar",
      contact: "91234 56789",
      distance: 5.4
    },
    {
      id: "AMB-102",
      patientName: "Priya Sharma",
      contact: "98765 43210",
      distance: 2.1
    }
  ]);

  /* ---------------- LIVE UPDATE SIMULATION ---------------- */
  useEffect(() => {
    const interval = setInterval(() => {
      setData((prev) =>
        prev.map((item) => ({
          ...item,
          distance:
            item.distance > 0.5
              ? Number((item.distance - 0.3).toFixed(1))
              : 0
        }))
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🏥 Hospital Live Dashboard</Text>

      {/* TABLE HEADER */}
      <View style={[styles.row, styles.header]}>
        <Text style={styles.cell}>Ambulance</Text>
        <Text style={styles.cell}>Patient</Text>
        <Text style={styles.cell}>Contact</Text>
        <Text style={styles.cell}>Distance</Text>
      </View>

      <ScrollView>
        {data.map((item) => (
          <View key={item.id} style={styles.row}>
            <Text style={styles.cell}>{item.id}</Text>
            <Text style={styles.cell}>{item.patientName}</Text>
            <Text style={styles.cell}>{item.contact}</Text>
            <Text style={styles.cell}>{item.distance} km</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: "#fff"
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#ddd",
    paddingVertical: 10
  },
  header: {
    backgroundColor: "#f2f2f2"
  },
  cell: {
    flex: 1,
    fontSize: 12,
    textAlign: "center"
  }
});
