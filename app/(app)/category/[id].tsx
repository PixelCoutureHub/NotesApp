// app/category/[id].tsx
import { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
  Dimensions,
} from 'react-native';
import { useTheme, Text } from 'react-native-paper';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Chapter = {
  id: string;
  title: string;
  version: string;
  url: string;
  summary: string;
};

type Category = {
  id: string;
  title: string;
  description: string;
  children: Chapter[];
};

const CACHE_KEY = '@categories_cache';
const isWeb = Platform.OS === 'web';
const { width } = Dimensions.get('window');

function sanitizeFileName(input: string): string {
  return (input || 'document')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 100);
}

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const navigation = useNavigation();
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloadingIds, setDownloadingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadCategory();
  }, [id]);

  const loadCategory = async () => {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        const categories = JSON.parse(cached);
        const found = categories.find((cat: Category) => cat.id === id);
        setCategory(found || null);
      }
    } catch (err) {
      console.error('Failed to load category:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      // If there's no screen to go back to, navigate to the explore tab
      router.replace('/explore');
    }
  };

  const openChapter = async (chapter: Chapter) => {
    console.log('Opening chapter:', chapter.title);
    console.log('Remote URL:', chapter.url);

    router.push({
      pathname: '/pdf-viewer',
      params: {
        remoteUrl: chapter.url,
        title: chapter.title,
        id: chapter.id,
      },
    });
  };

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: '#F8F9FF' }]}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  if (!category) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#6366F1', '#8B5CF6']}
          style={styles.header}
        >
          <TouchableOpacity 
            onPress={handleGoBack} 
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Category</Text>
          <View style={{ width: 44 }} />
        </LinearGradient>
        
        <View style={styles.errorContainer}>
          <View style={styles.errorIcon}>
            <Ionicons name="folder-open-outline" size={64} color="#CBD5E1" />
          </View>
          <Text style={styles.errorTitle}>Category Not Found</Text>
          <Text style={styles.errorText}>
            This category doesn't exist or has been removed
          </Text>
          <TouchableOpacity 
            style={styles.errorButton}
            onPress={handleGoBack}
          >
            <Ionicons name="arrow-back" size={20} color="#fff" />
            <Text style={styles.errorButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Enhanced Header */}
      <LinearGradient
        colors={['#6366F1', '#8B5CF6', '#A855F7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            onPress={handleGoBack} 
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerSubtitle}>Study Material</Text>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {category.title}
            </Text>
          </View>
          
          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-vertical" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Stats Bar */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <View style={styles.statIconWrapper}>
              <Ionicons name="document-text" size={18} color="#fff" />
            </View>
            <View style={styles.statTextContainer}>
              <Text style={styles.statValue}>{category.children.length}</Text>
              <Text style={styles.statLabel}>Chapters</Text>
            </View>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <View style={styles.statIconWrapper}>
              <Ionicons name="checkmark-circle" size={18} color="#4ADE80" />
            </View>
            <View style={styles.statTextContainer}>
              <Text style={styles.statValue}>Updated</Text>
              <Text style={styles.statLabel}>Latest</Text>
            </View>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <View style={styles.statIconWrapper}>
              <Ionicons name="cloud-download" size={18} color="#fff" />
            </View>
            <View style={styles.statTextContainer}>
              <Text style={styles.statValue}>Free</Text>
              <Text style={styles.statLabel}>Access</Text>
            </View>
          </View>
        </View>

        {/* Description Card */}
        {category.description && (
          <View style={styles.descriptionCard}>
            <View style={styles.descriptionHeader}>
              <Ionicons name="information-circle" size={16} color="#6366F1" />
              <Text style={styles.descriptionTitle}>About this subject</Text>
            </View>
            <Text style={styles.descriptionText}>{category.description}</Text>
          </View>
        )}
      </LinearGradient>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>All Chapters</Text>
          <View style={styles.progressBadge}>
            <Text style={styles.progressText}>0/{category.children.length}</Text>
          </View>
        </View>

        {/* Chapter Cards */}
        {category.children.map((chapter, i) => {
          const isDownloading = downloadingIds.has(chapter.id);
          const cardColors = [
            { main: '#6366F1', light: '#EEF2FF', accent: '#818CF8' },
            { main: '#EC4899', light: '#FCE7F3', accent: '#F472B6' },
            { main: '#8B5CF6', light: '#F3E8FF', accent: '#A78BFA' },
            { main: '#F59E0B', light: '#FEF3C7', accent: '#FBBF24' },
            { main: '#10B981', light: '#D1FAE5', accent: '#34D399' },
            { main: '#3B82F6', light: '#DBEAFE', accent: '#60A5FA' },
          ];
          const colors = cardColors[i % cardColors.length];

          return (
            <TouchableOpacity
              key={chapter.id}
              activeOpacity={0.7}
              onPress={() => openChapter(chapter)}
              style={styles.chapterCard}
              disabled={isDownloading}
            >
              <View style={[styles.cardBackground, { backgroundColor: colors.light }]}>
                {/* Decorative circles */}
                <View style={[styles.decorCircle1, { backgroundColor: colors.main + '15' }]} />
                <View style={[styles.decorCircle2, { backgroundColor: colors.main + '10' }]} />
              </View>

              <View style={styles.cardContent}>
                {/* Left - Chapter Number */}
                <View style={styles.cardLeft}>
                  <LinearGradient
                    colors={[colors.main, colors.accent]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.chapterNumberCircle}
                  >
                    <Text style={styles.chapterNumber}>{i + 1}</Text>
                  </LinearGradient>
                  <View style={styles.connectorLine} />
                </View>

                {/* Middle - Content */}
                <View style={styles.cardMiddle}>
                  <View style={styles.cardHeader}>
                    <View style={[styles.chapterBadge, { backgroundColor: colors.main + '20' }]}>
                      <Text style={[styles.chapterLabel, { color: colors.main }]}>
                        CHAPTER {i + 1}
                      </Text>
                    </View>
                    <View style={[styles.versionBadge, { backgroundColor: colors.main + '15' }]}>
                      <Ionicons name="code-outline" size={10} color={colors.main} />
                      <Text style={[styles.versionText, { color: colors.main }]}>
                        v{chapter.version}
                      </Text>
                    </View>
                  </View>
                  
                  <Text style={styles.chapterTitle} numberOfLines={2}>
                    {chapter.title}
                  </Text>
                  
                  <Text style={styles.chapterSummary} numberOfLines={2}>
                    {chapter.summary}
                  </Text>

                  {/* Action Bar */}
                  <View style={styles.actionBar}>
                    <View style={styles.readTime}>
                      
                    </View>
                    
                    {isDownloading ? (
                      <View style={styles.loadingButton}>
                        <ActivityIndicator size="small" color={colors.main} />
                        <Text style={[styles.buttonText, { color: colors.main }]}>Loading...</Text>
                      </View>
                    ) : (
                      <View style={[styles.readButton, { backgroundColor: colors.main }]}>
                        <Text style={styles.readButtonText}>READ NOW</Text>
                        <Ionicons name="arrow-forward" size={14} color="#fff" />
                      </View>
                    )}
                  </View>
                </View>

                {/* Right - Icon */}
                <View style={styles.cardRight}>
                  <View style={[styles.iconCircle, { backgroundColor: colors.main + '20' }]}>
                    <Ionicons name="document-text" size={24} color={colors.main} />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Empty State */}
        {category.children.length === 0 && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="document-text-outline" size={64} color="#CBD5E1" />
            </View>
            <Text style={styles.emptyTitle}>No Chapters Available</Text>
            <Text style={styles.emptyText}>
              This category doesn't have any chapters yet. Check back later!
            </Text>
          </View>
        )}
        
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FF',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Header
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: '#000',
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
    marginHorizontal: 16,
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
  },
  moreButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Stats
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    padding: 16,
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statTextContainer: {
    gap: 2,
  },
  statValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  statLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 11,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },

  // Description Card
  descriptionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  descriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  descriptionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6366F1',
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#6B7280',
  },

  // ScrollView
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  progressBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6366F1',
  },

  // Chapter Cards
  chapterCard: {
    marginBottom: 16,
    borderRadius: 20,
    backgroundColor: '#fff',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  cardBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  decorCircle1: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    top: -40,
    right: -40,
  },
  decorCircle2: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    bottom: 20,
    left: -20,
  },
  cardContent: {
    flexDirection: 'row',
    padding: 20,
  },
  cardLeft: {
    alignItems: 'center',
    marginRight: 16,
  },
  chapterNumberCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  chapterNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
  },
  connectorLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E5E7EB',
    marginTop: 8,
  },
  cardMiddle: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  chapterBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  chapterLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  versionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  versionText: {
    fontSize: 11,
    fontWeight: '700',
  },
  chapterTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
    lineHeight: 24,
  },
  chapterSummary: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 12,
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  readTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  readTimeText: {
    fontSize: 12,
    color: '#6B7280',
  },
  readButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
  },
  readButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },
  loadingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardRight: {
    justifyContent: 'center',
    marginLeft: 12,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Error State
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  errorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366F1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  errorButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
