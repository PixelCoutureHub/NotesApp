
import { useEffect, useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  RefreshControl,
  TouchableOpacity,
  Platform,
  Animated,
} from 'react-native';
import { useTheme, Text } from 'react-native-paper';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions } from '@react-navigation/native';
import { useNavigation } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import NetInfo from '@react-native-community/netinfo';

const { width } = Dimensions.get('window');

// 1. REUSABLE LOADING DOTS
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
        animate(dot1, 0); animate(dot2, 150); animate(dot3, 300); animate(dot4, 450);
    }, []);

    return (
        <View style={{ flexDirection: 'row', gap: 8 }}>
            <Animated.View style={[styles.dot, { opacity: dot1 }]} />
            <Animated.View style={[styles.dot, { opacity: dot2 }]} />
            <Animated.View style={[styles.dot, { opacity: dot3 }]} />
            <Animated.View style={[styles.dot, { opacity: dot4 }]} />
        </View>
    );
};

type Category = {
  id: string;
  title: string;
  thumbnail: string;
  children: any[];
};

const SOURCE_URL = 'https://notes-source.vercel.app/notes.json';
const CACHE_KEY = '@categories_cache';

export default function HomeScreen() {
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const navigation = useNavigation();

  useEffect(() => {
    const unsub = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected ?? false);
    });
    return () => unsub();
  }, []);

  const loadCache = async () => {
    try {
      const c = await AsyncStorage.getItem(CACHE_KEY);
      if (c) {
          const data = JSON.parse(c);
          setCats(data);
      }
    } catch { }
  };

  const saveCache = async (data: Category[]) => {
    try {
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch { }
  };

  const fetchCats = async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else if (cats.length === 0) setLoading(true);
    
    try {
      if (!isOnline) throw Error('Offline');
      const res = await fetch(SOURCE_URL);
      const json = await res.json();
      const data: Category[] = json.categories || [];
      setCats(data);
      saveCache(data);
    } catch (e) {
      await loadCache();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCats();
  }, [isOnline]);

  if (loading && cats.length === 0) {
    return (
      <View style={styles.centered}>
        <LoadingDots />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Enhanced Gradient Header */}
      <LinearGradient
        colors={['#6366F1', '#8B5CF6', '#A855F7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            style={styles.menuBtn}
          >
            <Ionicons name="menu" size={24} color="#fff" />
          </TouchableOpacity>


          <View style={styles.headerCenter}>
            <View style={styles.logoContainer}>
              <Ionicons name="book" size={20} color="#fff" />
            </View>
            <Text style={styles.appTitle}>Notes Library</Text>
          </View>

          {/* STATUS TAG */}
          <View style={[styles.statusTag, isOnline ? styles.onlineTag : styles.offlineTag]}>
            <View style={[styles.statusPulse, { backgroundColor: isOnline ? '#10B981' : '#EF4444' }]} />
            <Text style={styles.statusTagText}>{isOnline ? 'Online' : 'Offline'}</Text>
          </View>

          <TouchableOpacity style={styles.notificationBtn}
            onPress={() => router.push('/announcements')}
          >
            <Ionicons name="notifications-outline" size={24} color="#fff" />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        <View style={styles.welcomeSection}>
          <Text style={styles.greeting}>Hello, Learner! 👋</Text>
          <Text style={styles.subtitle}>Ready to continue your learning journey?</Text>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchCats(true)}
            colors={['#6366F1']}
            tintColor="#6366F1"
          />
        }
      >
        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#EEF2FF' }]}>
              <Ionicons name="book" size={20} color="#6366F1" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{cats.length}</Text>
              <Text style={styles.statLabel}>Subjects</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#FCE7F3' }]}>
              <Ionicons name="reader" size={20} color="#EC4899" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>
                {cats.reduce((acc, c) => acc + (c.children?.length || 0), 0)}
              </Text>
              <Text style={styles.statLabel}>Chapters</Text>
            </View>
          </View>
        </View>

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Available Notes</Text>
            <Text style={styles.sectionSubtitle}>Tap to explore chapters</Text>
          </View>
        </View>

        {/* Enhanced Category Cards */}
        {cats.map((c, index) => {
          const cardColors = [
            { bg: '#6366F1', light: '#EEF2FF' },
            { bg: '#EC4899', light: '#FCE7F3' },
            { bg: '#8B5CF6', light: '#F3E8FF' },
            { bg: '#F59E0B', light: '#FEF3C7' },
            { bg: '#10B981', light: '#D1FAE5' },
            { bg: '#3B82F6', light: '#DBEAFE' },
          ];
          const colors = cardColors[index % cardColors.length];

          return (
            <TouchableOpacity
              key={c.id}
              activeOpacity={0.7}
              onPress={() => router.push(`/category/${c.id}`)}
              style={styles.cardWrapper}
            >
              <View style={styles.card}>
                <View style={[styles.cardPattern, { backgroundColor: colors.light }]}>
                  <View style={[styles.patternCircle, styles.pattern1, { backgroundColor: colors.bg + '15' }]} />
                  <View style={[styles.patternCircle, styles.pattern2, { backgroundColor: colors.bg + '10' }]} />
                </View>

                <View style={styles.cardContent}>
                  <View style={styles.cardLeft}>
                    <View style={[styles.iconWrapper, { backgroundColor: colors.bg }]}>
                      <Ionicons name="book-outline" size={28} color="#fff" />
                    </View>
                  </View>
                  <View style={styles.cardRight}>
                    <View style={styles.cardTopRow}>
                      <View style={[styles.badge, { backgroundColor: colors.bg + '20' }]}>
                        <Ionicons name="checkmark-circle" size={14} color={colors.bg} />
                        <Text style={[styles.badgeText, { color: colors.bg }]}>Updated</Text>
                      </View>
                      <View style={styles.chapterCount}>
                        <Ionicons name="document-text-outline" size={14} color="#6B7280" />
                        <Text style={styles.chapterCountText}>{c.children?.length || 0}</Text>
                      </View>
                    </View>

                    <Text style={styles.cardTitle} numberOfLines={2}>{c.title}</Text>
                    <Text style={styles.cardDescription}>Complete study material with notes</Text>

                    <View style={styles.cardBottom}>
                      <View style={styles.progressInfo}>
                        <View style={styles.progressBar}>
                          <View style={[styles.progressFill, { backgroundColor: colors.bg }]} />
                        </View>
                        <Text style={styles.progressText}>Ready to start</Text>
                      </View>

                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: colors.bg }]}
                        onPress={() => router.push(`/category/${c.id}`)}
                      >
                        <Text style={styles.actionBtnText}>Start</Text>
                        <Ionicons name="arrow-forward" size={14} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Enhanced Bottom Navigation */}
      <View style={styles.bottomNavContainer}>
        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navItem}>
            <LinearGradient
              colors={['#6366F1', '#8B5CF6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.activeNavIcon}
            >
              <Ionicons name="home" size={22} color="#fff" />
            </LinearGradient>
            <Text style={styles.navTextActive}>Home</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.navItem} 
            onPress={() => router.push('/search')}
          >
            <View style={styles.inactiveNavIcon}>
              <Ionicons name="search-outline" size={24} color="#9CA3AF" />
            </View>
            <Text style={styles.navTextInactive}>Search</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.navItem} 
            onPress={() => router.push('/about')}
          >
            <View style={styles.inactiveNavIcon}>
              <Ionicons name="information-circle-outline" size={24} color="#9CA3AF" />
            </View>
            <Text style={styles.navTextInactive}>About</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.navItem} 
            onPress={() => router.push('/announcements')}
          >
            <View style={styles.inactiveNavIcon}>
              <Ionicons name="notifications-outline" size={24} color="#9CA3AF" />
            </View>
            <Text style={styles.navTextInactive}>Updates</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FF' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FF' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#6366F1' },
  header: {
    paddingTop: 50, paddingHorizontal: 20, paddingBottom: 24,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
    shadowColor: '#6366F1', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25, shadowRadius: 16, elevation: 12,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  menuBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255, 255, 255, 0.2)', alignItems: 'center', justifyContent: 'center' },
  statusTag: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)' },
  onlineTag: { borderColor: 'rgba(16, 185, 129, 0.5)', borderWidth: 1 },
  offlineTag: { borderColor: 'rgba(255, 0, 0, 0.76)', borderWidth: 1 },
  statusPulse: { width: 6, height: 6, borderRadius: 3 },
  statusTagText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  notificationBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255, 255, 255, 0.2)', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  notificationDot: { position: 'absolute', top: 10, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: '#F59E0B', borderWidth: 2, borderColor: '#8B5CF6' },
  welcomeSection: { marginBottom: 20 },
  greeting: { fontSize: 26, fontWeight: '800', color: '#fff', marginBottom: 6 },
  subtitle: { fontSize: 14, color: 'rgba(255, 255, 255, 0.9)' },
  scroll: { padding: 20, paddingBottom: 120 },
  statsContainer: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  statCard: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 12, gap: 10, elevation: 2 },
  statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  statInfo: { flex: 1 },
  statValue: { fontSize: 18, fontWeight: '800', color: '#1F2937' },
  statLabel: { fontSize: 11, color: '#6B7280', marginTop: 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#1F2937' },
  sectionSubtitle: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  cardWrapper: { marginBottom: 16 },
  card: { borderRadius: 20, backgroundColor: '#fff', overflow: 'hidden', elevation: 4 },
  cardPattern: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  patternCircle: { position: 'absolute', borderRadius: 999 },
  pattern1: { width: 120, height: 120, top: -40, right: -40 },
  pattern2: { width: 80, height: 80, bottom: 20, left: -20 },
  cardContent: { flexDirection: 'row', padding: 16 },
  cardLeft: { marginRight: 16 },
  iconWrapper: { width: 80, height: 80, borderRadius: 16, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  cardRight: { flex: 1 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, gap: 4 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  chapterCount: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  chapterCountText: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#1F2937', marginBottom: 6, lineHeight: 24 },
  cardDescription: { fontSize: 13, color: '#6B7280', marginBottom: 12, lineHeight: 18 },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progressInfo: { flex: 1, marginRight: 12 },
  progressBar: { height: 4, backgroundColor: '#E5E7EB', borderRadius: 2, marginBottom: 6, overflow: 'hidden' },
  progressFill: { width: '0%', height: '100%' },
  progressText: { fontSize: 11, color: '#9CA3AF' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, gap: 6 },
  actionBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  bottomNavContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: 20 },
  bottomNav: { flexDirection: 'row', backgroundColor: '#fff', paddingVertical: 12, paddingHorizontal: 8, borderRadius: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 15 },
  navItem: { flex: 1, alignItems: 'center', gap: 6 },
  activeNavIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', elevation: 6 },
  inactiveNavIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  navTextActive: { fontSize: 11, fontWeight: '700', color: '#6366F1' },
  navTextInactive: { fontSize: 11, fontWeight: '500', color: '#9CA3AF' },
  appTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
