import Gradient from "@/components/authorable/Gradient";
import { AuthProvider, useAuth } from "@/services/AuthContext";
import theme from "@/theme";
import { ThemeProvider } from "@shopify/restyle";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Image } from "react-native";
import "react-native-reanimated";

SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

export const unstable_settings = {
  anchor: "(tabs)",
};

// Don't keep users on the splash if restoring the session is slow.
const SPLASH_MAX_WAIT_MS = 5000;

/** Hides the splash once the session is known and the right screen is showing. */
function SplashController() {
  const { user, initializing } = useAuth();
  const segments = useSegments();
  const redirectPending = !user && segments[0] === "(tabs)";
  const ready = !initializing && !redirectPending;

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync().catch(() => {});
      return;
    }
    const timeout = setTimeout(() => {
      SplashScreen.hideAsync().catch(() => {});
    }, SPLASH_MAX_WAIT_MS);
    return () => clearTimeout(timeout);
  }, [ready]);

  return null;
}

export default function RootLayout() {
  const [loaded] = useFonts({
    PlusJakartaSans: require("../../assets/fonts/PlusJakartaSans-Regular.ttf"),
    "PlusJakartaSans-Bold": require("../../assets/fonts/PlusJakartaSans-Bold.ttf"),
    "PlusJakartaSans-Italic": require("../../assets/fonts/PlusJakartaSans-Italic.ttf"),
  });

  if (!loaded) {
    // Async font loading only occurs in development.
    return (
      <Gradient
        colors={[
          theme.colors.linearGradientPrimary1,
          theme.colors.linearGradientPrimary3,
          theme.colors.linearGradientPrimary2,
        ]}
        style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      >
        <Image
          source={require("../../assets/images/logo-loading.png")}
          style={{ width: 120, height: 120 }}
          resizeMode="contain"
        />
      </Gradient>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SplashController />
        <ThemeProvider theme={theme}>
          <Stack>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="circle/[id]" options={{ headerShown: false }} />
            <Stack.Screen
              name="invitation/[id]"
              options={{ headerShown: false }}
            />
            <Stack.Screen name="faq" options={{ headerShown: false }} />
            <Stack.Screen name="contact" options={{ headerShown: false }} />
            <Stack.Screen
              name="privacy-policy"
              options={{ headerShown: false }}
            />
            <Stack.Screen name="terms" options={{ headerShown: false }} />
            <Stack.Screen name="about" options={{ headerShown: false }} />
            <Stack.Screen name="developer" options={{ headerShown: false }} />
            <Stack.Screen
              name="delete-account"
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="notifications"
              options={{ headerShown: false }}
            />
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style="light" />
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
