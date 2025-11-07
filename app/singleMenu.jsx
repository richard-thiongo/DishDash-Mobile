import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import axios from "axios";

const Api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
});

const SingleMenu = () => {
  const { menu_id } = useLocalSearchParams();
  const router = useRouter();
  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await Api.post("/menus/viewById", { menu_id });
        
        if (response.status === 200) {
          // Handle different response structures
          let menuData = response.data;
          if (response.data && response.data.menu) {
            menuData = response.data.menu;
          } else if (response.data && response.data.data) {
            menuData = response.data.data;
          }
          
          setMenu(menuData);
        } else {
          Alert.alert("Error", "Failed to load product details.");
        }
      } catch (error) {
        console.error("Error fetching menu details:", error);
        Alert.alert("Error", "Unable to load product details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (menu_id) fetchMenu();
  }, [menu_id]);

  const handleBack = () => {
    router.push("/products");
  };

  const handleEdit = () => {
    router.push({
      pathname: "/editProduct",
      params: { menu_id: menu_id }
    });
  };

  const handleDelete = async () => {
    Alert.alert(
      "Delete Product",
      "Are you sure you want to delete this product?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await Api.post("/menus/delete", { menu_id });
              if (response.status === 200) {
                Alert.alert("Success", "Product deleted successfully");
                router.push("/products");
              } else {
                Alert.alert("Error", "Failed to delete product.");
              }
            } catch (error) {
              console.error("Error deleting menu:", error);
              Alert.alert("Error", "Unable to delete product. Please try again.");
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#22c55e" />
        <Text style={styles.loadingText}>Loading product details...</Text>
      </View>
    );
  }

  if (!menu) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color="#22c55e" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Product Details</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={64} color="#6b7280" />
          <Text style={styles.errorText}>Product not found</Text>
          <TouchableOpacity onPress={handleBack} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Go Back to Products</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const imageUri = menu.menu_image || menu.menu_photo || menu.image;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#22c55e" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Product Details</Text>
        <TouchableOpacity onPress={handleEdit}>
          <Ionicons name="create-outline" size={24} color="#22c55e" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Screen Heading */}
        <Text style={styles.screenHeading}>Product Information</Text>

        {/* Image Section */}
        <View style={styles.imageContainer}>
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={styles.image}
              resizeMode="center"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="fast-food-outline" size={50} color="#6b7280" />
              <Text style={styles.placeholderText}>No Image Available</Text>
            </View>
          )}
        </View>

        {/* Product Details Card */}
        <View style={styles.card}>
          <Text style={styles.name}>{menu.menu_name}</Text>

          {/* Price */}
          <View style={styles.detailBox}>
            <Text style={styles.label}>Price:</Text>
            <Text style={styles.priceValue}>Ksh {menu.menu_price}</Text>
          </View>

          {/* Category */}
          {menu.category && (
            <View style={styles.detailBox}>
              <Text style={styles.label}>Category:</Text>
              <Text style={styles.value}>{menu.category}</Text>
            </View>
          )}

          {/* Description */}
          <View style={styles.descriptionBox}>
            <Text style={styles.label}>Description:</Text>
            <Text style={styles.description}>
              {menu.menu_description || 'No description available.'}
            </Text>
          </View>

          {/* Ingredients */}
          {menu.menu_ingredients && (
            <View style={styles.descriptionBox}>
              <Text style={styles.label}>Ingredients:</Text>
              <Text style={styles.description}>{menu.menu_ingredients}</Text>
            </View>
          )}

          {/* Preparation Time */}
          {menu.prep_time && (
            <View style={styles.detailBox}>
              <Text style={styles.label}>Prep Time:</Text>
              <Text style={styles.value}>{menu.prep_time} minutes</Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.editButton]}
            onPress={handleEdit}
          >
            <Ionicons name="create-outline" size={20} color="#22c55e" />
            <Text style={[styles.actionButtonText, { color: "#22c55e" }]}>
              Edit Product
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteButton]}
            onPress={handleDelete}
          >
            <Ionicons name="trash-outline" size={20} color="#ef4444" />
            <Text style={[styles.actionButtonText, { color: "#ef4444" }]}>
              Delete Product
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#010409",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#010409",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  headerTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  scrollView: {
    flex: 1,
  },
  screenHeading: {
    color: "#22c55e",
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 20,
  },
  imageContainer: {
    width: "90%",
    height: 250,
    alignSelf: "center",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "transparent",
    borderWidth: 0,
    borderColor: "#1f2937",
  },
  image: {
    width: "100%",
    height: "100%",
    backgroundColor: "transparent",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  placeholderText: {
    color: "#6b7280",
    fontSize: 14,
    marginTop: 10,
  },
  card: {
    backgroundColor: "transparent",
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  name: {
    color: "#22c55e",
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 20,
  },
  detailBox: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  descriptionBox: {
    marginBottom: 15,
  },
  label: {
    color: "#9ca3af",
    fontSize: 16,
    fontWeight: "500",
    marginRight: 10,
    width: 100,
  },
  priceValue: {
    color: "#22c55e",
    fontSize: 18,
    fontWeight: "700",
  },
  value: {
    color: "#d1d5db",
    fontSize: 16,
    fontWeight: "500",
  },
  description: {
    color: "#d1d5db",
    fontSize: 15,
    lineHeight: 22,
    marginTop: 5,
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 30,
    marginBottom: 40,
    gap: 15,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  editButton: {
    backgroundColor: "transparent",
    borderColor: "#22c55e",
  },
  deleteButton: {
    backgroundColor: "transparent",
    borderColor: "#ef4444",
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  loadingText: {
    color: "#9ca3af",
    marginTop: 10,
  },
  errorText: {
    color: "#9ca3af",
    fontSize: 18,
    marginTop: 10,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#22c55e",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default SingleMenu;