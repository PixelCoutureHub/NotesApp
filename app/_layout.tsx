
import { useEffect, useState } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../firebase-config';
import { ActivityIndicator, View } from 'react-native';
import { PaperProvider, DefaultTheme } from 'react-native-paper';

const LightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#6366F1',
    background: '#F8F9FF',
    surface: '#FFFFFF',
    text: '#1E293B',
  },
};

const InitialLayout = () => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (loading) return;

        const inAppGroup = segments[0] === '(app)';
        const onAuthPage = segments[0] === 'login' || segments[0] === 'register';

        if (user && onAuthPage) {
            // If the user is logged in and tries to access login/register, redirect them to the app.
            router.replace('/(app)/');
        } else if (!user && inAppGroup) {
            // If the user is NOT logged in and tries to access the app, send them to login.
            router.replace('/login');
        }

    }, [user, segments, loading]);

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FF' }}>
                <ActivityIndicator size="large" color="#6366F1" />
            </View>
        );
    }

    return <Slot />;
}

export default function RootLayout() {
  return (
    <PaperProvider theme={LightTheme}>
      <InitialLayout />
    </PaperProvider>
  );
}
