import React, { useState } from "react";
import {
  Dimensions,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import axios from "axios";
import { useRouter } from "expo-router";
import { useAuth } from "../Hooks/useAuth";

const { width } = Dimensions.get("window");

const PRIMARY_GREEN = "#22c55e";
const ACCENT_TEXT = "#f3f4f6";
const BORDER_COLOR = "#d1d5db";

const Api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
});

const LoginScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("employee"); // default
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { signIn } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      let response;

      if (role === "employee") {
        response = await Api.post("/employees/login", {
          employee_email: email,
          employee_password: password,
        });
      } else {
        response = await Api.post("/restaurants/login", {
          restaurant_email: email,
          restaurant_password: password,
        });
      }

      const data = response.data;
      const key = role === "employee" ? "employee" : "restaurant";

      if (data && data[key]) {
        const userToStore = {
          ...data,
          role,
        };

        console.log(` ${role.toUpperCase()} logged in successfully:`, data[key]);

        await signIn(userToStore);
        router.replace("/");
      } else {
        alert("Login failed. Please check your credentials.");
      }
    } catch (error) {
      console.error(" Login error:", error?.response?.data || error.message);
      alert("Login failed. Please check your credentials or network.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={{
        uri: "https://images.unsplash.com/photo-1554679665-f5537f187268?ixlib=rb-4.1.0&auto=format&fit=crop&q=60&w=600",
      }}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={styles.overlay} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.innerContainer}
      >
        <View style={styles.header}>
          <Text style={styles.logo}>DISHDASH</Text>
          <Text style={styles.subtitle}>Sign in to continue your experience</Text>
        </View>

        {/* Role Selector */}
        <View style={styles.roleSelector}>
          <TouchableOpacity
            style={[
              styles.roleButton,
              role === "employee" && styles.roleButtonActive,
            ]}
            onPress={() => setRole("employee")}
          >
            <Text
              style={[
                styles.roleText,
                role === "employee" && styles.roleTextActive,
              ]}
            >
              Employee
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.roleButton,
              role === "restaurant" && styles.roleButtonActive,
            ]}
            onPress={() => setRole("restaurant")}
          >
            <Text
              style={[
                styles.roleText,
                role === "restaurant" && styles.roleTextActive,
              ]}
            >
              Restaurant
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Email Address"
            placeholderTextColor="#060707ff"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#070707ff"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleLogin}
            activeOpacity={0.8}
            disabled={loading}
          >
            <Text style={styles.buttonText}>{loading ? "Logging In..." : "Log In"}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2025 DISHDASH MOBILE</Text>
        </View>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  innerContainer: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 30,
    zIndex: 1,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  logo: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#ffffff",
    letterSpacing: 2,
    textShadowColor: "rgba(0,0,0,0.9)",
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 6,
  },
  subtitle: {
    fontSize: 16,
    color: "#f3f4f6",
    textAlign: "center",
    marginTop: 10,
    textShadowColor: "rgba(0,0,0,0.9)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  roleSelector: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 25,
  },
  roleButton: {
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 25,
    marginHorizontal: 10,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  roleButtonActive: {
    backgroundColor: PRIMARY_GREEN,
  },
  roleText: {
    color: "#000",
    fontWeight: "600",
  },
  roleTextActive: {
    color: "#fff",
  },
  form: {
    width: "100%",
    alignItems: "center",
  },
  input: {
    width: "100%",
    height: 50,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 25,
    paddingHorizontal: 20,
    marginBottom: 20,
    color: "#000",
    borderWidth: 1,
    borderColor: BORDER_COLOR,
  },
  button: {
    backgroundColor: PRIMARY_GREEN,
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: "center",
    width: width * 0.6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  footer: {
    alignItems: "center",
    marginTop: 60,
  },
  footerText: {
    fontSize: 12,
    color: "#d1d5db",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});

export default LoginScreen;
