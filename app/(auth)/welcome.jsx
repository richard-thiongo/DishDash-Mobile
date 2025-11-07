import { Dimensions, ImageBackground, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
// Theme colors
const ACCENT_TEXT = "#4b5563";
const LIGHT_BACKGROUND = "#f8f8f8";
const BORDER_COLOR = "#d1d5db";
const PRIMARY_GREEN = "#22c55e";

const { width, height } = Dimensions.get('window');

const WelcomePage = () => {
  const router = useRouter();

  const handleGetStarted = () => {
    router.push("/login");
  };
 
  return (
    <ImageBackground 
      source={{ uri: 'https://images.unsplash.com/photo-1554679665-f5537f187268?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NDZ8fHJlc3RhdXJhbnR8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=600' }}
      style={styles.container}
      resizeMode="cover"
      onError={() => console.log('Image failed to load')}
    >
      <StatusBar barStyle={"light-content"} backgroundColor="transparent" translucent />
      
      {/* Dark overlay for better text readability */}
      <View style={styles.overlay} />
      
      {/* Header Section */}
      <View style={styles.header}>
        <Text style={styles.logo}>DISHDASH</Text>
      </View>

      {/* Main Content Section */}
      <View style={styles.content}>
        <Text style={styles.welcomeTitle}>Welcome to DishDash!</Text>
        <Text style={styles.welcomeSubtitle}>
          Tap below to enjoy the best experience of food with DishDash.
        </Text>
        <TouchableOpacity onPress={handleGetStarted} style={styles.getStartedButton}>
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
      </View>

      {/* Footer Section */}
      <View style={styles.footer}>
        <Text style={styles.copyright}>© 2025 DISHDASH MOBILE</Text>
      </View>
    </ImageBackground>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#ffffff', // Fallback color similar to burger/dark food theme
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  header: {
    flex: 0.3,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
    zIndex: 1,
  },
  logo: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 6,
  },
  content: {
    flex: 0.5,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 1,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 34,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#f3f4f6',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
    paddingHorizontal: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  getStartedButton: {
    backgroundColor: PRIMARY_GREEN,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    minWidth: width * 0.6,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  footer: {
    flex: 0.2,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 30,
    zIndex: 1,
  },
  copyright: {
    fontSize: 12,
    color: '#d1d5db',
    textAlign: 'center',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
})

export default WelcomePage;
