// app/_layout.tsx
import { Slot } from "expo-router";
import { AuthProvider } from "./Hooks/useAuth";

export default function Layout() {
  return (
    <AuthProvider>
      <Slot />
    </AuthProvider>
  );
}
