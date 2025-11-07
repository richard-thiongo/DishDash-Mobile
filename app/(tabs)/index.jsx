import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Redirect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Image,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useAuth } from "../Hooks/useAuth";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width / 2 - 30;

const HomePage = () => {
    const { user } = useAuth();
  
  // If restaurant user tries to access this, redirect them
  if (user?.role === "restaurant") {
    return <Redirect href="/(tabs)/home" />;
  }
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [meals, setMeals] = useState([]);
  const [filteredMeals, setFilteredMeals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchVisible, setSearchVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cartItems, setCartItems] = useState([]);

  const Api = axios.create({
    baseURL: process.env.EXPO_PUBLIC_API_URL,
  });

  // Load cart from storage on app start
  useEffect(() => {
    loadCartFromStorage();
  }, []);

  const loadCartFromStorage = async () => {
    try {
      const savedCart = await AsyncStorage.getItem('cart');
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    }
  };

  const saveCartToStorage = async (cart) => {
    try {
      await AsyncStorage.setItem('cart', JSON.stringify(cart));
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  };

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const user = await AsyncStorage.getItem("user");
      if (user) {
        const userData = JSON.parse(user);
        setFirstName(userData.employee.first_name || "");
        setLastName(userData.employee.last_name || "");
      }
      console.log("User data:", user);

      const response = await Api.post("menus/viewAll");
      const allMeals = response.data.menus || [];
      setMeals(allMeals);
      setFilteredMeals(allMeals);

      const uniqueCategories = [
        "All",
        ...new Set(allMeals.map((meal) => meal.category || "Uncategorized")),
      ];
      setCategories(uniqueCategories);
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

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
  };

  useEffect(() => {
    let results = meals;

    if (selectedCategory !== "All") {
      results = results.filter(
        (meal) =>
          meal.category &&
          meal.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (searchQuery.trim() !== "") {
      const lowerQuery = searchQuery.toLowerCase();
      results = results.filter(
        (meal) =>
          meal.menu_name.toLowerCase().includes(lowerQuery) ||
          meal.menu_description.toLowerCase().includes(lowerQuery)
      );
    }

    setFilteredMeals(results);
  }, [searchQuery, selectedCategory, meals]);

  const getInitials = () => {
    if (firstName && lastName) {
      return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    }
    return "U";
  };

  const handlePressMeal = (menu_id) => {
    router.push({
      pathname: "/singleMeal",
      params: { menu_id },
    });
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, [fetchData]);

  const handlePressProfile = (employee_email) => {
    router.push({
      pathname: "/profile",
      params: { employee_email },
    });
  };

  // Cart functionality
  const addToCart = (meal) => {
    const existingItem = cartItems.find(item => item.menu_id === meal.menu_id);
    
    let newCartItems;
    if (existingItem) {
      // If item exists, increase quantity
      newCartItems = cartItems.map(item =>
        item.menu_id === meal.menu_id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      // If item doesn't exist, add new item
      newCartItems = [...cartItems, {
        ...meal,
        quantity: 1
      }];
    }
    
    setCartItems(newCartItems);
    saveCartToStorage(newCartItems);
  };

  const removeFromCart = (menu_id) => {
    const existingItem = cartItems.find(item => item.menu_id === menu_id);
    
    let newCartItems;
    if (existingItem && existingItem.quantity > 1) {
      // If quantity > 1, decrease quantity
      newCartItems = cartItems.map(item =>
        item.menu_id === menu_id
          ? { ...item, quantity: item.quantity - 1 }
          : item
      );
    } else {
      // If quantity is 1, remove item completely
      newCartItems = cartItems.filter(item => item.menu_id !== menu_id);
    }
    
    setCartItems(newCartItems);
    saveCartToStorage(newCartItems);
  };

  const getTotalCartItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getItemQuantity = (menu_id) => {
    const item = cartItems.find(item => item.menu_id === menu_id);
    return item ? item.quantity : 0;
  };

  const handlePressCart = () => {
    // Navigate to cart screen or show cart modal
    router.push({
      pathname: "/cart",
      params: { cartItems: JSON.stringify(cartItems) }
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#22c55e" />
        <Text style={styles.loadingText}>Loading meals...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hi {firstName || "there"}</Text>
          <Text style={styles.welcomeText}>Welcome back!</Text>
        </View>
        
        <View style={styles.headerRight}>
          {/* Cart Icon */}
          <TouchableOpacity onPress={handlePressCart} style={styles.cartIconContainer}>
            <Ionicons name="cart-outline" size={24} color="#22c55e" />
            {getTotalCartItems() > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{getTotalCartItems()}</Text>
              </View>
            )}
          </TouchableOpacity>
          
          {/* Profile Avatar */}
          <TouchableOpacity onPress={handlePressProfile}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials()}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Sticky Search + Filters */}
      <View style={styles.stickySection}>
        <TouchableOpacity
          onPress={() => setSearchVisible(!searchVisible)}
          style={styles.searchButton}
        >
          <Ionicons
            name="search"
            size={18}
            color="#22c55e"
            style={styles.searchIcon}
          />
          <Text style={styles.searchButtonText}>
            {searchVisible ? "Hide Search" : "Search Meals"}
          </Text>
        </TouchableOpacity>

        {searchVisible && (
          <TextInput
            placeholder="Search meal name or description..."
            placeholderTextColor="#9ca3af"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesScroll}
        >
          {categories.map((category, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => handleCategorySelect(category)}
              style={[
                styles.categoryChip,
                {
                  backgroundColor:
                    selectedCategory === category ? "#22c55e" : "#111827",
                },
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  {
                    color: selectedCategory === category ? "#fff" : "#22c55e",
                  },
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Scrollable Meals */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.mealsContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#22c55e"]}
            tintColor="#22c55e"
          />
        }
      >
        <Text style={styles.mealsTitle}>Meals Available</Text>

        <View style={styles.mealsGrid}>
          {filteredMeals.length === 0 ? (
            <Text style={styles.noMealsText}>No meals found</Text>
          ) : (
            filteredMeals.map((meal, index) => {
              const quantity = getItemQuantity(meal.menu_id);
              const isInCart = quantity > 0;

              return (
                <View key={index} style={styles.mealCard}>
                  {/* Clickable Image for Navigation */}
                  <TouchableOpacity 
                    onPress={() => handlePressMeal(meal.menu_id)}
                    activeOpacity={0.8}
                  >
                    {meal.menu_photo && (
                      <Image
                        source={{ uri: meal.menu_photo }}
                        style={styles.mealImage}
                        resizeMode="center"
                      />
                    )}
                  </TouchableOpacity>
                  
                  <View style={styles.mealContent}>
                    <Text style={styles.mealCategory}>{meal.category}</Text>
                    <Text style={styles.mealName} numberOfLines={1}>
                      {meal.menu_name}
                    </Text>
                    <Text style={styles.mealDescription} numberOfLines={2}>
                      {meal.menu_description}
                    </Text>
                    <Text style={styles.mealPrice}>Ksh {meal.menu_price}</Text>
                    
                    {/* Cart Controls - No need for stopPropagation now */}
                    <View style={styles.cartControls}>
                      {isInCart ? (
                        // Show both minus and plus buttons when item is in cart
                        <>
                          <TouchableOpacity 
                            style={[styles.cartButton, styles.minusButton]}
                            onPress={() => removeFromCart(meal.menu_id)}
                          >
                            <Ionicons name="remove" size={15} color="#ef4444" />
                          </TouchableOpacity>
                          
                          <View style={styles.quantityDisplay}>
                            <Text style={styles.quantityText}>{quantity}</Text>
                          </View>
                          
                          <TouchableOpacity 
                            style={[styles.cartButton, styles.plusButton]}
                            onPress={() => addToCart(meal)}
                          >
                            <Ionicons name="add" size={15} color="#22c55e" />
                          </TouchableOpacity>
                        </>
                      ) : (
                        // Show only plus button when item is not in cart
                        <TouchableOpacity 
                          style={[styles.cartButton, styles.plusButton, styles.standaloneButton]}
                          onPress={() => addToCart(meal)}
                        >
                          <Ionicons name="add" size={24} color="#22c55e" />
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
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
    marginBottom: 15,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  greeting: {
    color: "#22c55e",
    fontSize: 22,
    fontWeight: "600",
  },
  welcomeText: {
    color: "#9ca3af",
  },
  cartIconContainer: {
    position: 'relative',
    padding: 5,
  },
  cartBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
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
  stickySection: {
    backgroundColor: "#010409",
    zIndex: 10,
    paddingBottom: 10,
  },
  searchButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#111827",
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchButtonText: {
    color: "#22c55e",
    fontSize: 16,
    fontWeight: "500",
  },
  searchInput: {
    backgroundColor: "#111827",
    color: "white",
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#22c55e",
  },
  categoriesScroll: {
    marginBottom: 10,
  },
  categoryChip: {
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 15,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#22c55e",
  },
  categoryText: {
    fontWeight: "600",
  },
  mealsContainer: {
    paddingBottom: 100,
  },
  mealsTitle: {
    color: "#22c55e",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  mealsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  noMealsText: {
    color: "#9ca3af",
    textAlign: "center",
    width: "100%",
  },
  mealCard: {
    backgroundColor: "#0b1220",
    borderRadius: 15,
    marginBottom: 20,
    width: CARD_WIDTH,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#1f2937",
    overflow: 'hidden',
  },
  mealImage: {
    width: "100%",
    height: 120,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  mealContent: {
    padding: 12,
  },
  mealCategory: {
    color: "#22c55e",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  mealName: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 5,
  },
  mealDescription: {
    color: "#9ca3af",
    fontSize: 13,
    marginBottom: 5,
  },
  mealPrice: {
    color: "#22c55e",
    fontWeight: "bold",
    fontSize: 15,
    marginBottom: 12,
  },
  // Cart controls styles - Larger buttons for easy clicking
  cartControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 4,
  },
  cartButton: {
    width: 25,
    height: 25,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0,
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    opacity: 0.9,
  },
  plusButton: {
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
  },
  minusButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  standaloneButton: {
    width: '90%', // Full width when it's the only button
    maxWidth: 90, // But not too wide
    height: 30,
    alignSelf: 'center',

  },
  quantityDisplay: {
    minWidth: 36,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  quantityText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default HomePage;