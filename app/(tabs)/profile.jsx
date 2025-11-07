import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../Hooks/useAuth"; // Corrected import path

const ProfileScreen = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [registrationDate, setRegistrationDate] = useState("");
  const [department, setDepartment] = useState("");
  const [companyName, setCompanyName] = useState("");

  const { signOut } = useAuth(); //  Access signOut from context

  const router = useRouter(); //  For navigation

  useEffect(() => {
    const getUser = async () => {
      try {
        const user = await AsyncStorage.getItem("user");
        if (user) {
          const userData = JSON.parse(user);
          setFirstName(userData.employee?.first_name || "");
          setLastName(userData.employee?.last_name || "");
          setEmail(userData.employee?.employee_email || "");
          setRegistrationDate(userData.employee?.reg_date || "");
          setDepartment(userData.employee?.department || "Not specified");
          setCompanyName(userData.employee?.company_name || "Company");
        }
      } catch (error) {
        console.log("Error getting user:", error);
      }
    };
    getUser();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getInitials = () => {
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const MenuItem = ({ icon, title, onPress, isLast = false }) => (
    <TouchableOpacity
      style={[styles.menuItem, isLast && styles.lastMenuItem]}
      onPress={onPress}
    >
      <View style={styles.menuLeft}>
        <Ionicons name={icon} size={22} color="#22c55e" />
        <Text style={styles.menuTitle}>{title}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#6b7280" />
    </TouchableOpacity>
  );

  //  Handle Sign Out that takes you to login
  const handleSignOut = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Sign Out",
          onPress: async () => {
            await signOut();
            router.replace("/login");
          },
        },
      ],
      {
        cancelable: true,
      }
    )
    // Log to confirm sign out
    console.log("Sign Out");
  };

  const Api = axios.create({
    baseURL: process.env.EXPO_PUBLIC_API_URL,
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials()}</Text>
            </View>
          </View>
          <Text style={styles.userName}>
            {firstName} {lastName}
          </Text>
          <Text style={styles.userEmail}>{email}</Text>
          <View style={styles.companyBadge}>
            <Text style={styles.companyName}>{companyName}</Text>
          </View>
        </View>

        {/* Profile Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Information</Text>

          <View style={styles.card}>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Full Name</Text>
              <Text style={styles.priceValue}>
                {firstName} {lastName}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.label}>Email Address</Text>
              <Text style={styles.priceValue}>{email}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.label}>Department</Text>
              <Text style={styles.priceValue}>{department}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.label}>Registration Date</Text>
              <Text style={styles.priceValue}>
                {formatDate(registrationDate)}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.label}>Employee ID</Text>
              <Text style={styles.priceValue}>EMP-001</Text>
            </View>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>

          <View style={styles.card}>
            <MenuItem
              icon="document-text"
              title="Terms & Policies"
              onPress={() => console.log("Terms & Policies")}
            />
            <MenuItem
              icon="help-circle"
              title="Help & Support"
              onPress={() => console.log("Help & Support")}
            />
            <MenuItem
              icon="log-out"
              title="Sign Out"
              onPress={handleSignOut}
              isLast={true}
            />
          </View>
        </View>

        {/* Version Info */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>App Version 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ✅ Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#010409",
  },
  scrollView: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 20,
    backgroundColor: "transparent",
    borderBottomWidth: 1,
    borderBottomColor: "#1f2937",
  },
  avatarContainer: {
    marginBottom: 16,
    marginTop: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#0b1220",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    borderWidth: 1,
    borderColor: "#22c55e",
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#22c55e",
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#22c55e",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: "#9ca3af",
    marginBottom: 8,
  },
  companyBadge: {
    backgroundColor: "rgba(34, 197, 94, 0.08)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  companyName: {
    fontSize: 14,
    color: "#22c55e",
    fontWeight: "600",
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#22c55e",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "transparent",
    borderRadius: 16,
    padding: 20,
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  label: {
    color: "#9ca3af",
    fontSize: 16,
    fontWeight: "500",
  },
  priceValue: {
    color: "#22c55e",
    fontSize: 16,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#1f2937",
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#1f2937",
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    color: "#d1d5db",
    fontWeight: "500",
    marginLeft: 12,
  },
  versionContainer: {
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  versionText: {
    fontSize: 14,
    color: "#6b7280",
  },
});

export default ProfileScreen;
