import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { ActivityIndicator, View } from 'react-native';
import { registerForPushNotifications } from '../services/notificationService';
import ErrorBoundary from '../components/ErrorBoundary';

export default function RootLayout() {
  const { setUser, fetchProfile, loading, user } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;
    const inAuthGroup = segments[0] === '(auth)';
    if (!user && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [user, loading, segments]);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const profile = await fetchProfile(session.user.id);
        if (profile) {
          setUser({ id: session.user.id, email: session.user.email!, profile });
        } else {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        let profile = null;
        if (session?.user) {
          profile = await fetchProfile(session.user.id);
          if (profile) {
            setUser({ id: session.user.id, email: session.user.email!, profile });
          } else {
            setUser(null);
          }
        } else {
          setUser(null);
        }
        if (session?.user && profile) {
          registerForPushNotifications(session.user.id).catch(console.error);
        }
      }
    );
    return () => listener.subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#7B5CF6" />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="story/[id]"
            options={{ headerShown: true, title: '', headerBackTitle: 'Retour', headerStyle: { backgroundColor: '#161220' }, headerTintColor: '#F0EBF8', headerShadowVisible: false }}
          />
          <Stack.Screen
            name="story/create"
            options={{ headerShown: true, title: 'Nouvelle histoire', headerStyle: { backgroundColor: '#161220' }, headerTintColor: '#F0EBF8', headerShadowVisible: false, presentation: 'modal' }}
          />
        </Stack>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}