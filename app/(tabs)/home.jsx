import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const Home = () => {
  const router = useRouter();

  const [restaurantName, setRestaurantName] = useState("");
  const [restaurantEmail, setRestaurantEmail] = useState("");
  const [restaurantAddress, setRestaurantAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const user = await AsyncStorage.getItem("user");
      if (user) {
        const userData = JSON.parse(user);
        setRestaurantName(userData.restaurant.restaurant_name || "");
        setRestaurantEmail(userData.restaurant.restaurant_email || "");
        setRestaurantAddress(userData.restaurant.restaurant_address || "");
      }
      console.log("Restaurant data:", user);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getInitials = () => {
    if (restaurantName) {
      const words = restaurantName.trim().split(" ");
      if (words.length >= 2) {
        return `${words[0].charAt(0)}${words[1].charAt(0)}`.toUpperCase();
      }
      return restaurantName.substring(0, 2).toUpperCase();
    }
    return "R";
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, [fetchData]);

  const handlePressProfile = () => {
    router.push({
      pathname: "/restaurantProfile",
      params: { restaurant_email: restaurantEmail },
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#22c55e" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hi {restaurantName || "there"}</Text>
          <Text style={styles.welcomeText}>Welcome back!</Text>
        </View>

        <View style={styles.headerRight}>
          {/* Profile Avatar */}
          <TouchableOpacity onPress={handlePressProfile}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials()}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Scrollable Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#22c55e"]}
            tintColor="#22c55e"
          />
        }
      >
        {/* Restaurant Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={20} color="#22c55e" />
            <Text style={styles.infoText}>{restaurantAddress || "No address"}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={20} color="#22c55e" />
            <Text style={styles.infoText}>{restaurantEmail}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Dashboard</Text>

        {/* Quick Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="fast-food-outline" size={32} color="#22c55e" />
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Total Products</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="receipt-outline" size={32} color="#22c55e" />
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Orders Today</Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="people-outline" size={32} color="#22c55e" />
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Customers</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="cash-outline" size={32} color="#22c55e" />
            <Text style={styles.statNumber}>Ksh 0</Text>
            <Text style={styles.statLabel}>Revenue</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => router.push("/(tabs)/products")}
        >
          <Ionicons name="add-circle-outline" size={24} color="#22c55e" />
          <Text style={styles.actionButtonText}>Add New Product</Text>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="list-outline" size={24} color="#22c55e" />
          <Text style={styles.actionButtonText}>View Orders</Text>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="analytics-outline" size={24} color="#22c55e" />
          <Text style={styles.actionButtonText}>View Analytics</Text>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={handlePressProfile}
        >
          <Ionicons name="settings-outline" size={24} color="#22c55e" />
          <Text style={styles.actionButtonText}>Restaurant Settings</Text>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#010409",
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#010409",
  },
  loadingText: {
    color: "#9ca3af",
    marginTop: 12,
    fontSize: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  greeting: {
    color: "#22c55e",
    fontSize: 22,
    fontWeight: "600",
  },
  welcomeText: {
    color: "#9ca3af",
    fontSize: 14,
  },
  avatar: {
    width: 55,
    height: 55,
    borderRadius: 30,
    backgroundColor: "#22c55e",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 22,
  },
  contentContainer: {
    paddingBottom: 100,
  },
  infoCard: {
    backgroundColor: "#0b1220",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  infoText: {
    color: "#9ca3af",
    fontSize: 14,
    marginLeft: 10,
    flex: 1,
  },
  sectionTitle: {
    color: "#22c55e",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  statCard: {
    backgroundColor: "#0b1220",
    borderRadius: 15,
    padding: 20,
    width: "48%",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#1f2937",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  statNumber: {
    color: "white",
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 10,
    marginBottom: 5,
  },
  statLabel: {
    color: "#9ca3af",
    fontSize: 13,
    textAlign: "center",
  },
  actionButton: {
    backgroundColor: "#0b1220",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  actionButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "500",
    flex: 1,
    marginLeft: 12,
  },
});

export default Home;