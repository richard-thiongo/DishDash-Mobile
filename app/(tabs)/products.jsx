import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState, useRef } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Animated,
} from "react-native";

// ✅ Create axios instance
const Api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
});

const Products = () => {
  const router = useRouter();
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [restaurantId, setRestaurantId] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // ✅ Fetch restaurant_id from stored user
  const fetchRestaurantId = useCallback(async () => {
    try {
      const user = await AsyncStorage.getItem("user");
      if (user) {
        const userData = JSON.parse(user);
        if (userData.restaurant?.restaurant_id) {
          setRestaurantId(userData.restaurant.restaurant_id);
        }
      }
    } catch (error) {
      console.error("Error fetching restaurant_id:", error);
    }
  }, []);

  // ✅ Fetch products for this restaurant
  const fetchMenus = useCallback(async () => {
    if (!restaurantId) return;
    try {
      setLoading(true);
      const response = await Api.post("/menus/view", {
        restaurant_id: restaurantId,
      });

      if (response.status === 200) {
        let menusData = response.data;
        
        // Handle different possible response structures
        if (response.data && response.data.data && Array.isArray(response.data.data)) {
          menusData = response.data.data;
        } else if (response.data && response.data.menus && Array.isArray(response.data.menus)) {
          menusData = response.data.menus;
        } else if (response.data && response.data.results && Array.isArray(response.data.results)) {
          menusData = response.data.results;
        }

        // Ensure it's an array
        if (!Array.isArray(menusData)) {
          menusData = [];
        }
        
        setMenus(menusData);
        
        // Fade in animation when data loads
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }).start();
      } else {
        Alert.alert("Error", "Failed to load products. Please try again.");
      }
    } catch (error) {
      console.error("Error fetching menus:", error);
      Alert.alert("Error", "Unable to load products. Please try again later.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [restaurantId, fadeAnim]);

  useEffect(() => {
    fetchRestaurantId();
  }, [fetchRestaurantId]);

  useEffect(() => {
    if (restaurantId) {
      fetchMenus();
    }
  }, [restaurantId, fetchMenus]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Reset animation before refresh
    fadeAnim.setValue(0);
    fetchMenus();
  }, [fetchMenus, fadeAnim]);

  const handleImagePress = (item) => {
    // Fade out before navigation for smoother transition
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      router.push({
        pathname: "/singleMenu",
        params: { menu_id: item.menu_id || item.id },
      });
    });
  };

  // Skeleton Loader Component
  const SkeletonLoader = () => (
    <View style={styles.skeletonCard}>
      <View style={styles.skeletonImage} />
      <View style={styles.skeletonContent}>
        <View style={styles.skeletonText} />
        <View style={[styles.skeletonText, { width: '60%' }]} />
      </View>
    </View>
  );

  const renderItem = ({ item, index }) => {
    const imageUri = item.menu_image || item.menu_photo || item.image || item.photo;
    
    return (
      <View style={styles.cardContainer}>
        <Animated.View 
          style={{
            opacity: fadeAnim,
            transform: [{
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              })
            }]
          }}
        >
          <View style={styles.card}>
            <TouchableOpacity onPress={() => handleImagePress(item)}>
              <Image
                source={{ uri: imageUri }}
                style={styles.image}
                resizeMode="cover"
              />
            </TouchableOpacity>
            <View style={styles.cardContent}>
              <Text style={styles.title} numberOfLines={1}>
                {item.menu_name || item.name || 'No Name'}
              </Text>
              <Text style={styles.price}>Ksh {item.menu_price || item.price || 'N/A'}</Text>
            </View>
          </View>
        </Animated.View>
      </View>
    );
  };

  // Show skeleton loaders during initial load
  if (loading && menus.length === 0) {
    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#22c55e" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Products</Text>
          <TouchableOpacity onPress={() => router.push("/addProduct")}>
            <Ionicons name="add-circle-outline" size={28} color="#22c55e" />
          </TouchableOpacity>
        </View>

        {/* Skeleton Loaders Grid - Two Columns */}
        <View style={styles.skeletonGrid}>
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <SkeletonLoader key={item} />
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#22c55e" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Products</Text>
        <TouchableOpacity onPress={() => router.push("/addProduct")}>
          <Ionicons name="add-circle-outline" size={28} color="#22c55e" />
        </TouchableOpacity>
      </View>

      {/* Products List with Animation */}
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <FlatList
          data={menus}
          keyExtractor={(item, index) => (item.menu_id || item.id || index).toString()}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={[
            styles.listContent,
            menus.length === 0 && styles.emptyListContent
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#22c55e"]}
              tintColor="#22c55e"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="fast-food-outline" size={64} color="#6b7280" />
              <Text style={styles.emptyText}>No products found</Text>
              <TouchableOpacity onPress={fetchMenus} style={styles.retryButton}>
                <Text style={styles.retryButtonText}>Refresh Products</Text>
              </TouchableOpacity>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      </Animated.View>
    </View>
  );
};

// ✅ Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#010409",
    paddingTop: 50,
    paddingHorizontal: 15,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerTitle: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#010409",
  },
  loadingText: {
    color: "#9ca3af",
    marginTop: 10,
  },
  // Two-column layout styles
  columnWrapper: {
    justifyContent: 'space-between',
  },
  listContent: {
    paddingBottom: 100,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  cardContainer: {
    width: '48%', // Fixed width for consistent two-column layout
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#0b1220",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2937",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 120,
    backgroundColor: '#1f2937',
  },
  cardContent: {
    padding: 10,
  },
  title: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  price: {
    color: "#22c55e",
    fontSize: 14,
    marginTop: 4,
    fontWeight: "700",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    marginTop: 100,
  },
  emptyText: {
    color: "#9ca3af",
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    marginTop: 20,
  },
  retryButton: {
    backgroundColor: "#22c55e",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  retryButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  // Skeleton Loader Styles
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  skeletonCard: {
    backgroundColor: "#0b1220",
    borderRadius: 12,
    marginBottom: 12,
    width: '48%',
    borderWidth: 1,
    borderColor: "#1f2937",
    overflow: "hidden",
  },
  skeletonImage: {
    width: "100%",
    height: 120,
    backgroundColor: "#1a2235",
  },
  skeletonContent: {
    padding: 10,
  },
  skeletonText: {
    height: 14,
    backgroundColor: "#1a2235",
    borderRadius: 4,
    marginBottom: 6,
    width: '80%',
  },
});

export default Products;