import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const SingleMeal = () => {
  const { menu_id } = useLocalSearchParams();
  const router = useRouter();
  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cartItems, setCartItems] = useState([]);

  const Api = axios.create({
    baseURL: process.env.EXPO_PUBLIC_API_URL,
  });

  useEffect(() => {
    const fetchMeal = async () => {
      try {
        const response = await Api.post("menus/viewById", { menu_id });
        setMeal(response.data.menu);
      } catch (error) {
        console.error("Error fetching meal details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (menu_id) fetchMeal();
  }, [menu_id]);

  useEffect(() => {
    const loadCartFromStorage = async () => {
      try {
        const savedCart = await AsyncStorage.getItem("cart");
        if (savedCart) {
          setCartItems(JSON.parse(savedCart));
        }
      } catch (error) {
        console.error("Error loading cart:", error);
      }
    };
    loadCartFromStorage();
  }, []);

  const saveCartToStorage = useCallback(async (cart) => {
    try {
      await AsyncStorage.setItem("cart", JSON.stringify(cart));
    } catch (error) {
      console.error("Error saving cart:", error);
    }
  }, []);

  const addToCart = useCallback((item) => {
    setCartItems((prev) => {
      const existingItem = prev.find((i) => i.menu_id === item.menu_id);
      let newCartItems;
      if (existingItem) {
        newCartItems = prev.map((i) =>
          i.menu_id === item.menu_id ? { ...i, quantity: i.quantity + 1 } : i
        );
      } else {
        newCartItems = [...prev, { ...item, quantity: 1 }];
      }
      saveCartToStorage(newCartItems);
      return newCartItems;
    });
  }, [saveCartToStorage]);

  const removeFromCart = useCallback((menuId) => {
    setCartItems((prev) => {
      const existingItem = prev.find((i) => i.menu_id === menuId);
      if (!existingItem) return prev;
      let newCartItems;
      if (existingItem.quantity > 1) {
        newCartItems = prev.map((i) =>
          i.menu_id === menuId ? { ...i, quantity: i.quantity - 1 } : i
        );
      } else {
        newCartItems = prev.filter((i) => i.menu_id !== menuId);
      }
      saveCartToStorage(newCartItems);
      return newCartItems;
    });
  }, [saveCartToStorage]);

  const getTotalCartItems = useCallback(() => {
    return cartItems.reduce((total, i) => total + i.quantity, 0);
  }, [cartItems]);

  const getItemQuantity = useCallback((menuId) => {
    const item = cartItems.find((i) => i.menu_id === menuId);
    return item ? item.quantity : 0;
  }, [cartItems]);

  const handlePressCart = useCallback(() => {
    router.push({ pathname: "/cart", params: { cartItems: JSON.stringify(cartItems) } });
  }, [router, cartItems]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#22c55e" />
        <Text style={{ color: "#9ca3af", marginTop: 10 }}>Loading meal...</Text>
      </View>
    );
  }

  if (!meal) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#9ca3af" }}>Meal not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Back Arrow */}
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={30} color="#22c55e" />
      </TouchableOpacity>

      {/* Cart Icon */}
      <TouchableOpacity style={styles.cartIconContainer} onPress={handlePressCart}>
        <Ionicons name="cart-outline" size={26} color="#22c55e" />
        {getTotalCartItems() > 0 && (
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{getTotalCartItems()}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Screen Heading */}
      <Text style={styles.screenHeading}>Meal Details</Text>

      {/* Image Section */}
      <View style={styles.imageContainer}>
        {meal.menu_photo ? (
          <Image
            source={{ uri: meal.menu_photo }}
            style={styles.image}
            resizeMode="center"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderText}>No Image Available</Text>
          </View>
        )}

        {/* Add/Remove controls over image (right corner) */}
        <View style={styles.imageCartControls}>
          {getItemQuantity(meal.menu_id) > 0 ? (
            <>
              <TouchableOpacity
                style={[styles.imageCartButton, styles.imageMinusButton]}
                onPress={() => removeFromCart(meal.menu_id)}
                activeOpacity={0.8}
              >
                <Ionicons name="remove" size={16} color="#ef4444" />
              </TouchableOpacity>
              <View style={styles.imageQuantityBadge}>
                <Text style={styles.imageQuantityText}>{getItemQuantity(meal.menu_id)}</Text>
              </View>
              <TouchableOpacity
                style={[styles.imageCartButton, styles.imagePlusButton]}
                onPress={() => addToCart(meal)}
                activeOpacity={0.8}
              >
                <Ionicons name="add" size={16} color="#22c55e" />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={[styles.imageCartButton, styles.imagePlusButton]}
              onPress={() => addToCart(meal)}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={16} color="#22c55e" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Card Section */}
      <View style={styles.card}>
        <Text style={styles.name}>{meal.menu_name}</Text>

        <View style={styles.detailBox}>
          <Text style={styles.label}>Price:</Text>
          <Text style={styles.priceValue}>Ksh {meal.menu_price}</Text>
        </View>

        <View style={[styles.detailBox, { flexDirection: "column" }]}>
          <Text style={styles.label}>Description:</Text>
          <Text style={styles.description}>{meal.menu_description}</Text>
        </View>

        {/* Cart controls moved to image overlay */}
      </View>
    </ScrollView>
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
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 10,
    padding: 8,
  },
  cartIconContainer: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 6,
  },
  cartBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: "#ef4444",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: "white",
    fontSize: 11,
    fontWeight: "bold",
  },
  screenHeading: {
    color: "#22c55e",
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 59,
    marginBottom: 20,
  },
  imageContainer: {
    width: "90%",
    height: 260,
    alignSelf: "center",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "transparent",
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    borderWidth: 0,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageCartControls: {
    position: "absolute",
    right: 14,
    bottom: 14,
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  imageCartButton: {
    width: 30,
    height: 30,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 0,
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    opacity: 0.9,
  },
  imagePlusButton: {
    backgroundColor: "rgba(34, 197, 94, 0.15)",
  },
  imageMinusButton: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
  },
  imageQuantityBadge: {
    backgroundColor: "#111827",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  imageQuantityText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    color: "#6b7280",
    fontSize: 14,
  },
  card: {
    backgroundColor: "transparent",
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginTop: 20,
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  name: {
    color: "#22c55e",
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 15,
  },
  detailBox: {
    flexDirection: "row",
    marginBottom: 15,
  },
  label: {
    color: "#9ca3af",
    fontSize: 16,
    fontWeight: "500",
    marginRight: 5,
  },
  priceValue: {
    color: "#22c55e",
    fontSize: 18,
    fontWeight: "700",
  },
  description: {
    color: "#d1d5db",
    fontSize: 15,
    lineHeight: 22,
    marginTop: 5,
  },
  // removed old in-card cart controls styles
});

export default SingleMeal;
