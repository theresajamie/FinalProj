import SOSButton from "@/components/SOSButton";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

/* ---------------- GPS HELPER ---------------- */
async function getUserLocation() {
  const { status, canAskAgain } =
    await Location.requestForegroundPermissionsAsync();

  if (status !== "granted") {
    Alert.alert(
      "Location Required",
      canAskAgain
        ? "Please allow location access to continue"
        : "Please enable location permission from Settings"
    );
    return null;
  }

  const enabled = await Location.hasServicesEnabledAsync();
  if (!enabled) {
    Alert.alert("GPS Disabled", "Please turn on location services");
    return null;
  }

  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High
  });

  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude
  };
}

export default function SOSPage() {
  const [showPopup, setShowPopup] = useState(false);
  const [showFamilySelect, setShowFamilySelect] = useState(false);
  const [familyMembers, setFamilyMembers] = useState<any[]>([]);

  /* ---------------- LOAD FAMILY MEMBERS ---------------- */
  useFocusEffect(
    useCallback(() => {
      const loadMembers = async () => {
        const data = await AsyncStorage.getItem("FAMILY_MEMBERS");
        if (data) setFamilyMembers(JSON.parse(data));
        else setFamilyMembers([]);
      };
      loadMembers();
    }, [])
  );

  /* ---------------- DELETE MEMBER ---------------- */
  const deleteMember = (id: string) => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to remove this family member?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const updated = familyMembers.filter(m => m.id !== id);
            setFamilyMembers(updated);

            await AsyncStorage.setItem(
              "FAMILY_MEMBERS",
              JSON.stringify(updated)
            );
          }
        }
      ]
    );
  };

  /* ---------------- OPTION SELECTION ---------------- */
  const selectOption = async (option: string) => {
    try {
      if (option === "For Family") return;

      setShowPopup(false);

      const coords = await getUserLocation();
      if (!coords) return;

      router.push({
        pathname: "/map",
        params: {
          latitude: coords.latitude.toString(),
          longitude: coords.longitude.toString(),
          patient: option
        }
      });
    } catch {
      Alert.alert("Error", "Unable to get location");
    }
  };

  /* ---------------- AUTO SELECT AFTER 7 SECONDS ---------------- */
  useEffect(() => {
    if (!showPopup) return;

    const timer = setTimeout(() => {
      selectOption("For Me");
    }, 7000);

    return () => clearTimeout(timer);
  }, [showPopup]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Emergency SOS</Text>

      <SOSButton onPress={() => setShowPopup(true)} />

      {/* ➕ ADD FAMILY MEMBER BUTTON */}
      <TouchableOpacity
        style={styles.familyBtn}
        onPress={() => router.push("/add-family")}
      >
        <Text style={styles.familyText}>Add Family Member</Text>
      </TouchableOpacity>

      {/* 👨‍👩‍👧 FAMILY CARDS */}
      {familyMembers.map(member => (
        <View key={member.id} style={styles.card}>
          <Text style={styles.cardName}>{member.name}</Text>
          <Text>Age: {member.age}</Text>
          <Text>Blood: {member.blood}</Text>
          <Text>📞 {member.phone}</Text>

          <View style={{ flexDirection: "row", marginTop: 8 }}>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() =>
                router.push({
                  pathname: "/add-family",
                  params: member
                })
              }
            >
              <Text style={{ color: "white" }}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => deleteMember(member.id)}
            >
              <Text style={{ color: "white" }}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {/* 🔔 MAIN POPUP */}
      <Modal transparent visible={showPopup} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.popup}>
            <Text style={styles.popupTitle}>Emergency for whom?</Text>

            <TouchableOpacity
              style={styles.option}
              onPress={() => selectOption("For Me")}
            >
              <Text>For Me</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.option}
              onPress={() => {
                setShowPopup(false);
                setShowFamilySelect(true);
              }}
            >
              <Text>For Family</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.option}
              onPress={() => selectOption("For Others")}
            >
              <Text>For Others</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancel}
              onPress={() => setShowPopup(false)}
            >
              <Text style={{ color: "white" }}>Cancel</Text>
            </TouchableOpacity>

            <Text style={styles.timer}>
              Auto selecting “For Me” in 7 seconds…
            </Text>
          </View>
        </View>
      </Modal>

      {/* 👨‍👩‍👧 FAMILY SELECTION MODAL */}
      <Modal transparent visible={showFamilySelect} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.popup}>
            <Text style={styles.popupTitle}>Select Family Member</Text>

            {familyMembers.length === 0 ? (
              <Text style={{ textAlign: "center", marginBottom: 10 }}>
                No family members added
              </Text>
            ) : (
              familyMembers.map(member => (
                <TouchableOpacity
                  key={member.id}
                  style={styles.option}
                  onPress={async () => {
                    setShowFamilySelect(false);

                    const coords = await getUserLocation();
                    if (!coords) return;

                    router.push({
                      pathname: "/map",
                      params: {
                        latitude: coords.latitude.toString(),
                        longitude: coords.longitude.toString(),
                        patient: member.name,
                        age: member.age,
                        blood: member.blood,
                        phone: member.phone
                      }
                    });
                  }}
                >
                  <Text style={{ fontWeight: "bold" }}>{member.name}</Text>
                  <Text>Age: {member.age} | Blood: {member.blood}</Text>
                </TouchableOpacity>
              ))
            )}

            <TouchableOpacity
              style={styles.cancel}
              onPress={() => setShowFamilySelect(false)}
            >
              <Text style={{ color: "white" }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", paddingTop: 80 },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center"
  },

  popup: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20
  },

  popupTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center"
  },

  option: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#f2f2f2",
    marginBottom: 10,
    alignItems: "center"
  },

  cancel: {
    backgroundColor: "red",
    padding: 12,
    borderRadius: 8,
    alignItems: "center"
  },

  timer: {
    marginTop: 10,
    fontSize: 12,
    color: "gray",
    textAlign: "center"
  },

  familyBtn: {
    marginTop: 15,
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 8
  },

  familyText: {
    color: "white",
    fontWeight: "bold"
  },

  card: {
    width: "90%",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginTop: 12,
    elevation: 3
  },

  cardName: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 5
  },

  editBtn: {
    backgroundColor: "#007AFF",
    padding: 8,
    borderRadius: 6,
    marginRight: 10
  },

  deleteBtn: {
    backgroundColor: "red",
    padding: 8,
    borderRadius: 6
  }
});