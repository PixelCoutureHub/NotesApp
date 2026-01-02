
import { Drawer } from 'expo-router/drawer';
import { Provider as PaperProvider, DefaultTheme } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import { LinearGradient } from 'expo-linear-gradient';
import { signOut, onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '../../firebase-config';
import { router, useRouter } from 'expo-router';
import { useEffect, useState, useCallback, useRef } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 1. MODERN 4-DOTS LOADING ANIMATION
const LoadingDots = () => {
    const dot1 = useRef(new Animated.Value(0.3)).current;
    const dot2 = useRef(new Animated.Value(0.3)).current;
    const dot3 = useRef(new Animated.Value(0.3)).current;
    const dot4 = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        const animate = (dot: Animated.Value, delay: number) => {
            Animated.loop(
                Animated.sequence([
                    Animated.delay(delay),
                    Animated.timing(dot, { toValue: 1, duration: 400, useNativeDriver: true }),
                    Animated.timing(dot, { toValue: 0.3, duration: 400, useNativeDriver: true }),
                ])
            ).start();
        };

        animate(dot1, 0);
        animate(dot2, 150);
        animate(dot3, 300);
        animate(dot4, 450);
    }, []);

    return (
        <View style={styles.dotsContainer}>
            <Animated.View style={[styles.dot, { opacity: dot1 }]} />
            <Animated.View style={[styles.dot, { opacity: dot2 }]} />
            <Animated.View style={[styles.dot, { opacity: dot3 }]} />
            <Animated.View style={[styles.dot, { opacity: dot4 }]} />
        </View>
    );
};

// 2. THEME AND STYLES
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

const styles = StyleSheet.create({
  drawerContainer: { flex: 1, backgroundColor: '#fff' },
  drawer: { flex: 1, paddingTop: 0 },
  drawerHeader: { padding: 24, paddingTop: 50, paddingBottom: 28 },
  drawerTitle: { fontSize: 20, fontWeight: '700', color: '#fff', marginBottom: 4 },
  drawerSubtitle: { fontSize: 13, color: '#fff', opacity: 0.9 },
  menuSection: { marginTop: 16, marginBottom: 8 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: '#9CA3AF', letterSpacing: 1, marginLeft: 20, marginBottom: 8, marginTop: 8 },
  drawerItem: { marginHorizontal: 12, marginVertical: 2, borderRadius: 12 },
  drawerLabel: { fontSize: 15, fontWeight: '600', color: '#374151', marginLeft: -16 },
  drawerFooter: { borderTopWidth: 1, borderTopColor: '#F3F4F6', padding: 16 },
  logoutButton: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#FEF2F2', borderRadius: 12, gap: 12 },
  logoutText: { fontSize: 15, fontWeight: '600', color: '#EF4444' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FF' },
  
  // New Styles
  dotsContainer: { flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#6366F1' },
  networkBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, alignSelf: 'center', marginBottom: 12 },
  onlineBadge: { backgroundColor: '#D1FAE5' },
  offlineBadge: { backgroundColor: '#FEE2E2' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  onlineText: { color: '#059669' },
  offlineText: { color: '#DC2626' }
});

const itemStyles = {
  labelStyle: styles.drawerLabel,
  style: styles.drawerItem,
};

// 3. DRAWER CONTENT COMPONENT
function CustomDrawerContent({ user, profile, isOnline, ...props }: any) {
    const handleLogout = async () => {
        await signOut(auth);
        await AsyncStorage.removeItem('userProfile');
        router.replace('/login');
    };

    const isAdmin = profile && profile.isAdmin;

    return (
        <View style={styles.drawerContainer}>
            <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.drawerHeader}>
                <Text style={styles.drawerTitle}>Notes Library</Text>
                <Text style={styles.drawerSubtitle}>{user?.email}</Text>
            </LinearGradient>
            
            <DrawerContentScrollView {...props} style={styles.drawer}>
                <View style={styles.menuSection}>
                    <Text style={styles.sectionLabel}>MAIN MENU</Text>
                    <DrawerItem label="Home" onPress={() => router.push('/(app)')} {...itemStyles} />
                    <DrawerItem label="My Profile" onPress={() => router.push('/profile')} {...itemStyles} />
                    <DrawerItem label="About Us" onPress={() => router.push('/about')} {...itemStyles} />
                    <DrawerItem label="Announcements" onPress={() => router.push('/announcements')} {...itemStyles} />
                </View>
                
                {isAdmin && (
                    <View style={styles.menuSection}>
                        <Text style={styles.sectionLabel}>ADMIN</Text>
                        <DrawerItem label="Admin Panel" onPress={() => router.push('/admin')} {...itemStyles} />
                    </View>
                )}
            </DrawerContentScrollView>
            
            <View style={styles.drawerFooter}>
                <View style={[styles.networkBadge, isOnline ? styles.onlineBadge : styles.offlineBadge]}>
                    <Ionicons name={isOnline ? "wifi" : "cloud-offline"} size={14} color={isOnline ? "#059669" : "#DC2626"} />
                    <Text style={[styles.badgeText, isOnline ? styles.onlineText : styles.offlineText]}>
                        {isOnline ? "Online Mode" : "Offline Mode"}
                    </Text>
                </View>

                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={22} color="#EF4444" />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

// 4. MAIN LAYOUT COMPONENT
export default function AppLayout() {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isOnline, setIsOnline] = useState(true);
    const [authResolved, setAuthResolved] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            setIsOnline(state.isConnected ?? false);
        });
        return () => unsubscribe();
    }, []);

    const handleAuthChange = useCallback(async (currentUser: User | null) => {
        if (authResolved) return;
        if (!currentUser) {
            await AsyncStorage.removeItem('userProfile');
            setAuthResolved(true);
            setLoading(false);
            router.replace('/login');
            return;
        }
        setUser(currentUser);
        let finalProfile = null;
        const cachedProfileStr = await AsyncStorage.getItem('userProfile');
        if (cachedProfileStr) {
            const cached = JSON.parse(cachedProfileStr);
            if (cached.uid === currentUser.uid) {
                finalProfile = cached;
                setProfile(cached);
            }
        }
        if (!isOnline) {
            if (!finalProfile) { router.replace('/login'); } 
            else if (!finalProfile.approved) { router.replace('/waiting'); }
            setAuthResolved(true);
            setLoading(false);
            return;
        }
        try {
            const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
            if (!userDoc.exists()) {
                router.replace('/login');
                setAuthResolved(true);
                setLoading(false);
                return;
            }
            const freshProfile = { uid: currentUser.uid, approved: userDoc.data().approved, isAdmin: userDoc.data().email === 'asaad.com1516@gmail.com' };
            setProfile(freshProfile);
            await AsyncStorage.setItem('userProfile', JSON.stringify(freshProfile));
            if (!freshProfile.approved) { router.replace('/waiting'); }
        } catch (error) { console.error("Firestore sync failed:", error); }
        setAuthResolved(true);
        setLoading(false);
    }, [isOnline, authResolved, router]);

    useEffect(() => {
        setAuthResolved(false);
        const unsubscribe = onAuthStateChanged(auth, handleAuthChange);
        return () => unsubscribe();
    }, [handleAuthChange]);

    if (loading) {
        return (
            <View style={styles.centered}>
                <LoadingDots />
            </View>
        );
    }

    if (!profile || !profile.approved) { return null; }

    return (
        <PaperProvider theme={LightTheme}>
            <StatusBar style="light" />
            <Drawer
                drawerContent={(props) => <CustomDrawerContent {...props} user={user} profile={profile} isOnline={isOnline} />}
                screenOptions={{
                    headerShown: false,
                    drawerStyle: { backgroundColor: '#fff', width: 300 },
                }}
            >
                <Drawer.Screen name="index" options={{ title: 'Home' }} />
                <Drawer.Screen name="profile" options={{ title: 'My Profile' }} />
                <Drawer.Screen name="admin" options={{ title: 'Admin Panel' }} />
                <Drawer.Screen name="about" options={{ title: 'About' }} />
                <Drawer.Screen name="announcements" options={{ title: 'Announcements' }} />
                <Drawer.Screen name="category/[id]" options={{ title: 'Chapters' }} />
                <Drawer.Screen name="pdf-viewer" options={{ title: 'PDF Viewer' }} />
                <Drawer.Screen name="pdf-web-viewer" options={{ title: 'PDF Viewer' }} />
            </Drawer>
        </PaperProvider>
    );
}
