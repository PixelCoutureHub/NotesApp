// app/announcements.tsx
import { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  PanResponder,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

type AnnouncementType = 'info' | 'update' | 'alert' | 'warning' | 'success' | 'event';

type Announcement = {
  id: string;
  type: AnnouncementType;
  title: string;
  message: string;
  date: string;
  read?: boolean;
};

const SOURCE_URL = 'https://notes-source.vercel.app/announcements.json';
const CACHE_KEY = '@announcements_cache';
const READ_STATUS_KEY = '@announcements_read_status';

const typeConfig = {
  info: {
    icon: 'information-circle',
    color: '#3B82F6',
    gradient: ['#3B82F6', '#60A5FA'],
    bgColor: '#DBEAFE',
  },
  update: {
    icon: 'sparkles',
    color: '#8B5CF6',
    gradient: ['#8B5CF6', '#A78BFA'],
    bgColor: '#F3E8FF',
  },
  alert: {
    icon: 'megaphone',
    color: '#EF4444',
    gradient: ['#EF4444', '#F87171'],
    bgColor: '#FEE2E2',
  },
  warning: {
    icon: 'alert-circle',
    color: '#F59E0B',
    gradient: ['#F59E0B', '#FBBF24'],
    bgColor: '#FEF3C7',
  },
  success: {
    icon: 'checkmark-circle',
    color: '#10B981',
    gradient: ['#10B981', '#34D399'],
    bgColor: '#D1FAE5',
  },
  event: {
    icon: 'calendar',
    color: '#EC4899',
    gradient: ['#EC4899', '#F472B6'],
    bgColor: '#FCE7F3',
  },
};

export default function AnnouncementsScreen() {
  const navigation = useNavigation();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [readStatus, setReadStatus] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadReadStatus().then(() => {
      loadCache().then(() => fetchAnnouncements());
    });
  }, []);

  const loadReadStatus = async () => {
    try {
      const status = await AsyncStorage.getItem(READ_STATUS_KEY);
      if (status) {
        setReadStatus(new Set(JSON.parse(status)));
      }
    } catch (err) {
      console.error('Failed to load read status:', err);
    }
  };

  const saveReadStatus = async (status: Set<string>) => {
    try {
      await AsyncStorage.setItem(READ_STATUS_KEY, JSON.stringify(Array.from(status)));
    } catch (err) {
      console.error('Failed to save read status:', err);
    }
  };

  const loadCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        const data = JSON.parse(cached);
        setAnnouncements(data);
      }
    } catch (err) {
      console.error('Failed to load cache:', err);
    }
  };

  const saveCache = async (data: Announcement[]) => {
    try {
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('Failed to save cache:', err);
    }
  };

  const fetchAnnouncements = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await fetch(SOURCE_URL);
      const data = await response.json();
      const announcementsList: Announcement[] = data.announcements || [];
      
      setAnnouncements(announcementsList);
      saveCache(announcementsList);
    } catch (err) {
      console.error('Failed to fetch announcements:', err);
      // Use cached data if fetch fails
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        setAnnouncements(JSON.parse(cached));
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const markAsRead = (id: string) => {
    const newReadStatus = new Set(readStatus);
    newReadStatus.add(id);
    setReadStatus(newReadStatus);
    saveReadStatus(newReadStatus);
  };

  const deleteAnnouncement = (id: string) => {
    Alert.alert(
      'Delete Announcement',
      'Are you sure you want to delete this announcement?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setAnnouncements(prev => prev.filter(ann => ann.id !== id));
          },
        },
      ]
    );
  };

  const announcementsWithReadStatus = announcements.map(ann => ({
    ...ann,
    read: readStatus.has(ann.id),
  }));

  const filteredAnnouncements = filter === 'unread'
    ? announcementsWithReadStatus.filter(ann => !ann.read)
    : announcementsWithReadStatus;

  const unreadCount = announcementsWithReadStatus.filter(ann => !ann.read).length;

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#6366F1', '#8B5CF6', '#A855F7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Announcements</Text>
            <Text style={styles.headerSubtitle}>Stay updated with latest news</Text>
          </View>

          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
            onPress={() => setFilter('all')}
          >
            <Ionicons
              name="apps"
              size={18}
              color={filter === 'all' ? '#6366F1' : 'rgba(255,255,255,0.7)'}
            />
            <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
              All ({announcements.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterTab, filter === 'unread' && styles.filterTabActive]}
            onPress={() => setFilter('unread')}
          >
            <Ionicons
              name="mail-unread"
              size={18}
              color={filter === 'unread' ? '#6366F1' : 'rgba(255,255,255,0.7)'}
            />
            <Text style={[styles.filterText, filter === 'unread' && styles.filterTextActive]}>
              Unread ({unreadCount})
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchAnnouncements(true)}
            colors={['#6366F1']}
            tintColor="#6366F1"
          />
        }
      >
        {filteredAnnouncements.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name={filter === 'unread' ? 'checkmark-done' : 'megaphone-outline'}
                size={64}
                color="#CBD5E1"
              />
            </View>
            <Text style={styles.emptyTitle}>
              {filter === 'unread' ? 'All Caught Up! 🎉' : 'No Announcements'}
            </Text>
            <Text style={styles.emptyText}>
              {filter === 'unread'
                ? "You've read all announcements. Great job staying updated!"
                : 'Check back later for new updates and announcements.'}
            </Text>
          </View>
        ) : (
          filteredAnnouncements.map((announcement, index) => (
            <SwipeableAnnouncementCard
              key={announcement.id}
              announcement={announcement}
              onMarkAsRead={markAsRead}
              onDelete={deleteAnnouncement}
              index={index}
            />
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

function SwipeableAnnouncementCard({
  announcement,
  onMarkAsRead,
  onDelete,
  index,
}: {
  announcement: Announcement;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
  index: number;
}) {
  const pan = useRef(new Animated.ValueXY()).current;
  const config = typeConfig[announcement.type];

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => {
        return Math.abs(gesture.dx) > 10;
      },
      onPanResponderMove: (_, gesture) => {
        if (gesture.dx < 0) {
          pan.setValue({ x: gesture.dx, y: 0 });
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx < -100) {
          Animated.timing(pan, {
            toValue: { x: -300, y: 0 },
            duration: 200,
            useNativeDriver: false,
          }).start(() => onDelete(announcement.id));
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <View style={styles.cardContainer}>
      {/* Action Buttons (visible on swipe) */}
      <View style={styles.actionsContainer}>
        {!announcement.read && (
          <TouchableOpacity
            style={[styles.actionButton, styles.markReadButton]}
            onPress={() => onMarkAsRead(announcement.id)}
          >
            <Ionicons name="checkmark" size={24} color="#fff" />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => onDelete(announcement.id)}
        >
          <Ionicons name="trash" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Swipeable Card */}
      <Animated.View
        style={[
          styles.cardWrapper,
          {
            transform: [{ translateX: pan.x }],
          },
        ]}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity
          style={styles.card}
          activeOpacity={0.9}
          onPress={() => !announcement.read && onMarkAsRead(announcement.id)}
        >
          {/* Colored Left Strip */}
          <LinearGradient
            colors={config.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.leftStrip}
          />

          {/* Card Content */}
          <View style={styles.cardContent}>
            {/* Top Row */}
            <View style={styles.cardTop}>
              <View style={styles.topLeft}>
                <View style={[styles.typeIconContainer, { backgroundColor: config.bgColor }]}>
                  <Ionicons name={config.icon as any} size={20} color={config.color} />
                </View>
                <View style={[styles.typeBadge, { backgroundColor: config.bgColor }]}>
                  <Text style={[styles.typeText, { color: config.color }]}>
                    {announcement.type.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.dateContainer}>
                <Ionicons name="time-outline" size={14} color="#6B7280" />
                <Text style={styles.dateText}>{formatDate(announcement.date)}</Text>
              </View>
            </View>

            {/* Title */}
            <View style={styles.titleRow}>
              <Text style={styles.title} numberOfLines={2}>
                {announcement.title}
              </Text>
              {!announcement.read && <View style={styles.unreadDot} />}
            </View>

            {/* Message */}
            <Text style={styles.message} numberOfLines={3}>
              {announcement.message}
            </Text>

            {/* Footer */}
            <View style={styles.cardFooter}>
              <View style={styles.actionHint}>
                <Ionicons name="swap-horizontal-outline" size={14} color="#9CA3AF" />
                <Text style={styles.actionHintText}>Swipe left for actions</Text>
              </View>

              {!announcement.read && (
                <TouchableOpacity
                  style={styles.markReadButton2}
                  onPress={() => onMarkAsRead(announcement.id)}
                >
                  <Ionicons name="checkmark-circle-outline" size={16} color={config.color} />
                  <Text style={[styles.markReadText, { color: config.color }]}>Mark as read</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Gradient Overlay */}
          <LinearGradient
            colors={[config.color + '05', config.color + '10']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardOverlay}
          />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FF',
  },

  // Header
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  unreadBadge: {
    backgroundColor: '#EF4444',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  unreadBadgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },

  // Filter Tabs
  filterContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  filterTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
  },
  filterTabActive: {
    backgroundColor: '#fff',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  filterTextActive: {
    color: '#6366F1',
  },

  // ScrollView
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },

  // Card Container
  cardContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  cardWrapper: {
    position: 'relative',
    zIndex: 1,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  leftStrip: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
  },
  cardContent: {
    padding: 20,
    paddingLeft: 24,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  typeIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 10,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    lineHeight: 24,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EF4444',
    marginTop: 6,
  },
  message: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 21,
    marginBottom: 16,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionHintText: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  markReadButton2: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  markReadText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },

  // Swipe Actions
  actionsContainer: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 8,
  },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markReadButton: {
    backgroundColor: '#10B981',
  },
  deleteButton: {
    backgroundColor: '#EF4444',
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
});