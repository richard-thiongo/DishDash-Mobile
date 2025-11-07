import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const API_URL = "http://192.168.20.6:5001/payment/checkout";

const CartScreen = () => {
  const { cartItems } = useLocalSearchParams();
  const router = useRouter();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [showPrompt, setShowPrompt] = useState(false);
  const [tempPhone, setTempPhone] = useState("");

  // Load cart + user data
  useEffect(() => {
    const init = async () => {
      try {
        console.log("🛒 Initializing cart and user...");
        if (cartItems) {
          const parsed = JSON.parse(cartItems);
          console.log("Loaded cart from params:", parsed);
          setItems(parsed);
        } else {
          const stored = await AsyncStorage.getItem("cart");
          if (stored) {
            const parsed = JSON.parse(stored);
            console.log("Loaded cart from storage:", parsed);
            setItems(parsed);
          }
        }

        const storedUser = await AsyncStorage.getItem("user");
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          console.log("👤 Loaded user:", parsedUser);
          setUser(parsedUser);
        }

        const storedPhone = await AsyncStorage.getItem("phone");
        if (storedPhone) {
          console.log(" Loaded stored phone:", storedPhone);
          setPhoneNumber(storedPhone);
        }
      } catch (err) {
        console.error(" Error initializing cart:", err);
      }
    };
    init();
  }, [cartItems]);

  // Save cart
  const saveCartToStorage = useCallback(async (next) => {
    try {
      await AsyncStorage.setItem("cart", JSON.stringify(next));
      console.log(" Cart saved:", next);
    } catch (e) {
      console.error(" Error saving cart:", e);
    }
  }, []);

  const incrementItem = useCallback(
    (menu_id) => {
      setItems((prev) => {
        const next = prev.map((it) =>
          it.menu_id === menu_id ? { ...it, quantity: it.quantity + 1 } : it
        );
        saveCartToStorage(next);
        return next;
      });
    },
    [saveCartToStorage]
  );

  const decrementItem = useCallback(
    (menu_id) => {
      setItems((prev) => {
        const found = prev.find((it) => it.menu_id === menu_id);
        if (!found) return prev;
        const next =
          found.quantity > 1
            ? prev.map((it) =>
                it.menu_id === menu_id
                  ? { ...it, quantity: it.quantity - 1 }
                  : it
              )
            : prev.filter((it) => it.menu_id !== menu_id);
        saveCartToStorage(next);
        return next;
      });
    },
    [saveCartToStorage]
  );

  const getTotalPrice = () => {
    const total = items.reduce(
      (sum, item) => sum + item.menu_price * item.quantity,
      0
    );
    console.log(" Total Price:", total);
    return total;
  };

  // 🔹 Actual payment function
  const proceedPayment = async (phone) => {
    if (!phone) {
      Alert.alert("Error", "Please enter a valid phone number.");
      return;
    }

    const formattedPhone = phone
      .replace(/\s+/g, "")
      .replace(/^\+254/, "254")
      .replace(/^0/, "254");

    console.log("📱 Formatted phone:", formattedPhone);

    await AsyncStorage.setItem("phone", formattedPhone);
    setPhoneNumber(formattedPhone);

    const storedUser = await AsyncStorage.getItem("user");
    if (!storedUser) {
      Alert.alert("Error", "User not found in storage.");
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    const employeeId = parsedUser?.employee?.employee_id;
    if (!employeeId) {
      Alert.alert("Error", "Employee ID missing in user data.");
      return;
    }

    const payload = {
      employee_id: employeeId,
      amount: getTotalPrice(),
      phone: formattedPhone,
    };

    console.log("Sending Payload:", JSON.stringify(payload, null, 2));

    try {
      setLoading(true);
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      console.log(" Raw Response:", text);

      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.warn(" Response is not valid JSON:", text);
        data = { message: text };
      }

      console.log(" Parsed Response:", data);

      if (res.ok) {
        Alert.alert(" Success", data.message || "STK Push sent successfully!");
      } else {
        Alert.alert(" Failed", data.message || "Payment initiation failed.");
      }
    } catch (err) {
      console.error(" STK Push Error:", err);
      Alert.alert("Error", "Failed to connect to payment service.");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Show phone modal
  const handleCheckout = () => {
    console.log("🟢 Checkout button pressed.");
    setTempPhone(phoneNumber || "07");
    setShowPrompt(true);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={30} color="#22c55e" />
        </TouchableOpacity>
        <Text style={styles.title}>My Cart</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Empty Cart */}
      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={80} color="#9ca3af" />
          <Text style={styles.emptyText}>Your cart is empty</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.menu_id.toString()}
          renderItem={({ item }) => {
            const itemTotal = item.menu_price * item.quantity;
            return (
              <View style={styles.card}>
                {item.menu_photo && (
                  <Image
                    source={{ uri: item.menu_photo }}
                    style={styles.image}
                  />
                )}
                <View style={styles.itemMiddle}>
                  <Text style={styles.name}>{item.menu_name}</Text>
                  <Text style={styles.unitPrice}>Ksh {item.menu_price}</Text>
                </View>
                <View style={styles.itemRight}>
                  <View style={styles.qtyRow}>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.minusBtn]}
                      onPress={() => decrementItem(item.menu_id)}
                    >
                      <Ionicons name="remove" size={14} color="#ef4444" />
                    </TouchableOpacity>
                    <Text style={styles.qtyNumber}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.plusBtn]}
                      onPress={() => incrementItem(item.menu_id)}
                    >
                      <Ionicons name="add" size={14} color="#22c55e" />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.itemTotal}>Ksh {itemTotal}</Text>
                </View>
              </View>
            );
          }}
          contentContainerStyle={{ paddingBottom: 140 }}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}

      {/* Checkout Section */}
      {items.length > 0 && (
        <View style={styles.checkoutSection}>
          <Text style={styles.totalText}>Total: Ksh {getTotalPrice()}</Text>
          <TouchableOpacity
            style={[styles.checkoutBtn, loading && { opacity: 0.7 }]}
            onPress={handleCheckout}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.checkoutText}>Checkout & Pay</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Phone Input Modal */}
      <Modal transparent visible={showPrompt} animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Enter Phone Number</Text>
            <TextInput
              style={styles.input}
              value={tempPhone}
              keyboardType="phone-pad"
              onChangeText={setTempPhone}
              placeholder="e.g. 0712345678"
              placeholderTextColor="#888"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setShowPrompt(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setShowPrompt(false);
                  console.log(" Confirm pressed, proceeding with:", tempPhone);
                  proceedPayment(tempPhone);
                }}
              >
                <Text style={styles.confirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  title: { color: "#22c55e", fontSize: 22, fontWeight: "bold" },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { color: "#9ca3af", fontSize: 16, marginTop: 10 },
  card: {
    flexDirection: "row",
    backgroundColor: "#0b1220",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  image: { width: 68, height: 68, borderRadius: 10, marginRight: 12 },
  itemMiddle: { flex: 1 },
  name: { color: "white", fontWeight: "600", fontSize: 16 },
  unitPrice: { color: "#9ca3af", fontSize: 13 },
  itemRight: { alignItems: "flex-end" },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  actionBtn: {
    width: 26,
    height: 26,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  plusBtn: { backgroundColor: "rgba(34,197,94,0.15)" },
  minusBtn: { backgroundColor: "rgba(239,68,68,0.15)" },
  qtyNumber: { color: "white", fontWeight: "bold" },
  itemTotal: { color: "#22c55e", fontWeight: "700" },
  separator: { height: 10 },
  checkoutSection: { position: "absolute", bottom: 20, left: 20, right: 20 },
  totalText: {
    color: "white",
    fontSize: 18,
    marginBottom: 10,
    textAlign: "center",
  },
  checkoutBtn: {
    backgroundColor: "#22c55e",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  checkoutText: { color: "white", fontWeight: "bold", fontSize: 16 },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  modalContent: {
    width: "80%",
    backgroundColor: "#0b1220",
    borderRadius: 10,
    padding: 20,
  },
  modalTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  input: {
    backgroundColor: "#1e293b",
    color: "white",
    padding: 10,
    borderRadius: 8,
    marginBottom: 20,
  },
  modalButtons: { flexDirection: "row", justifyContent: "space-between" },
  cancelText: { color: "#ef4444", fontWeight: "bold" },
  confirmText: { color: "#22c55e", fontWeight: "bold" },
});

export default CartScreen;
