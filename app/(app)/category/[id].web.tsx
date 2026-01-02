// app/category/[id].web.tsx
import { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import { Text } from 'react-native-paper';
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
const { width } = Dimensions.get('window');

export default function CategoryWebScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredChapter, setHoveredChapter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrollY] = useState(new Animated.Value(0));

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

  const openChapter = async (chapter: Chapter) => {
    router.push({
      pathname: '/pdf-viewer',
      params: {
        remoteUrl: chapter.url,
        title: chapter.title,
        id: chapter.id,
      },
    });
  };

  const filteredChapters = category?.children.filter((chapter) =>
    chapter.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chapter.summary.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  // Animated header background
  const headerBackgroundOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={['#6366F1', '#8B5CF6', '#A855F7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.loadingGradient}
        >
          <View style={styles.loadingContent}>
            <ActivityIndicator size="large" color="#fff" />
            <Text style={styles.loadingText}>Loading chapters...</Text>
          </View>
        </LinearGradient>
      </View>
    );
  }

  if (!category) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <View style={styles.errorIcon}>
            <Ionicons name="sad-outline" size={80} color="#CBD5E1" />
          </View>
          <Text style={styles.errorTitle}>Category Not Found</Text>
          <Text style={styles.errorText}>
            The category you're looking for doesn't exist or has been removed.
          </Text>
          <TouchableOpacity 
            style={styles.errorButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color="#fff" />
            <Text style={styles.errorButtonText}>Go Back Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Animated Header Background */}
      <Animated.View 
        style={[
          styles.animatedHeaderBg,
          { opacity: headerBackgroundOpacity }
        ]}
      />

      {/* Hero Section with Gradient Background */}
      <LinearGradient
        colors={['#6366F1', '#8B5CF6', '#A855F7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroSection}
      >
        {/* Static Background Elements (No Animation) */}
        <View style={styles.particlesContainer}>
          {[...Array(8)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.particle,
                {
                  left: `${(i * 15) % 100}%`,
                  top: `${(i * 20) % 100}%`,
                  width: Math.random() * 6 + 2,
                  height: Math.random() * 6 + 2,
                }
              ]}
            />
          ))}
        </View>

        {/* Navigation Bar */}
        <View style={styles.navbar}>
          <TouchableOpacity 
            onPress={() => router.back()}
            style={styles.navButton}
          >
            <Ionicons name="arrow-back" size={20} color="#fff" />
            <Text style={styles.navButtonText}>Back</Text>
          </TouchableOpacity>
          
          <View style={styles.navCenter}>
            <View style={styles.logoContainer}>
              <Ionicons name="book" size={20} color="#fff" />
            </View>
            <Text style={styles.navTitle}>StudyHub</Text>
          </View>

          <TouchableOpacity style={styles.navIcon}>
            <Ionicons name="search" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Hero Content */}
        <View style={styles.heroContent}>
          <View style={styles.breadcrumb}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.breadcrumbText}>Home</Text>
            </TouchableOpacity>
            <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.6)" />
            <Text style={[styles.breadcrumbText, styles.breadcrumbActive]}>
              {category.title}
            </Text>
          </View>

          <Text style={styles.heroTitle}>{category.title}</Text>
          
          {category.description && (
            <Text style={styles.heroDescription}>{category.description}</Text>
          )}

          {/* Enhanced Stats Cards */}
          <View style={styles.statsGrid}>
            <View style={styles.statCardHero}>
              <View style={[styles.statIconContainer, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <Ionicons name="library" size={24} color="#fff" />
              </View>
              <View>
                <Text style={styles.statValueHero}>{category.children.length}</Text>
                <Text style={styles.statLabelHero}>Total Chapters</Text>
              </View>
            </View>

            <View style={styles.statCardHero}>
              <View style={[styles.statIconContainer, { backgroundColor: 'rgba(74, 222, 128, 0.2)' }]}>
                <Ionicons name="trending-up" size={24} color="#4ADE80" />
              </View>
              <View>
                <Text style={styles.statValueHero}>Updated</Text>
                <Text style={styles.statLabelHero}>Latest Content</Text>
              </View>
            </View>

            <View style={styles.statCardHero}>
              <View style={[styles.statIconContainer, { backgroundColor: 'rgba(96, 165, 250, 0.2)' }]}>
                <Ionicons name="infinite" size={24} color="#60A5FA" />
              </View>
              <View>
                <Text style={styles.statValueHero}>Free</Text>
                <Text style={styles.statLabelHero}>Full Access</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Wave Divider */}
        <View style={styles.waveDivider}>
          <svg 
            viewBox="0 0 1200 120" 
            preserveAspectRatio="none"
            style={styles.waveSvg}
          >
            <path 
              d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" 
              opacity=".25" 
              fill="#F8F9FF"
            ></path>
            <path 
              d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z" 
              opacity=".5" 
              fill="#F8F9FF"
            ></path>
            <path 
              d="M0,0V5.63C149.93,59,314.09,71.32,475.83,42.57c43-7.64,84.23-20.12,127.61-26.46,59-8.63,112.48,12.24,165.56,35.4C827.93,77.22,886,95.24,951.2,90c86.53-7,172.46-45.71,248.8-84.81V0Z" 
              fill="#F8F9FF"
            ></path>
          </svg>
        </View>
      </LinearGradient>

      {/* Main Content */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        <View style={styles.contentWrapper}>
          {/* Enhanced Search and Filter Bar */}
          <View style={styles.controlBar}>
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#9CA3AF" />
              <input
                type="text"
                placeholder="Search chapters by title or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={styles.searchInput}
              />
              {searchQuery && (
                <TouchableOpacity 
                  onPress={() => setSearchQuery('')}
                  style={styles.clearSearchIcon}
                >
                  <Ionicons name="close-circle" size={20} color="#9CA3AF" />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.controlActions}>
              <Text style={styles.resultsText}>
                {filteredChapters.length} of {category.children.length} chapters
              </Text>
              <TouchableOpacity style={styles.downloadAllButton}>
                <Ionicons name="download" size={18} color="#6366F1" />
                <Text style={styles.downloadAllText}>Download All</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Enhanced Section Header */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Course Chapters</Text>
              <Text style={styles.sectionSubtitle}>
                Complete learning path with {category.children.length} comprehensive chapters
              </Text>
            </View>
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: '0%' }]} />
              </View>
              <Text style={styles.progressText}>Start your journey</Text>
            </View>
          </View>

          {/* Enhanced Chapters Grid */}
          <View style={styles.chaptersGrid}>
            {filteredChapters.map((chapter, i) => {
              const cardColors = [
                { main: '#6366F1', light: '#EEF2FF', gradient: ['#6366F1', '#8B5CF6'] },
                { main: '#EC4899', light: '#FCE7F3', gradient: ['#EC4899', '#F472B6'] },
                { main: '#8B5CF6', light: '#F3E8FF', gradient: ['#8B5CF6', '#A855F7'] },
                { main: '#F59E0B', light: '#FEF3C7', gradient: ['#F59E0B', '#FBBF24'] },
                { main: '#10B981', light: '#D1FAE5', gradient: ['#10B981', '#34D399'] },
                { main: '#3B82F6', light: '#DBEAFE', gradient: ['#3B82F6', '#60A5FA'] },
              ];
              const colors = cardColors[i % cardColors.length];
              const isHovered = hoveredChapter === chapter.id;

              return (
                <TouchableOpacity
                  key={chapter.id}
                  activeOpacity={0.9}
                  onPress={() => openChapter(chapter)}
                  onMouseEnter={() => setHoveredChapter(chapter.id)}
                  onMouseLeave={() => setHoveredChapter(null)}
                  style={[
                    styles.chapterCard,
                    isHovered && styles.chapterCardHovered,
                  ]}
                >
                  {/* Card Background with Gradient */}
                  <LinearGradient
                    colors={[colors.light, '#ffffff']}
                    style={styles.cardBackground}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  />

                  {/* Card Content */}
                  <View style={styles.cardContent}>
                    {/* Card Header */}
                    <View style={styles.cardHeader}>
                      <View style={styles.chapterNumber}>
                        <LinearGradient
                          colors={colors.gradient}
                          style={styles.numberBadge}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                        >
                          <Text style={styles.chapterNumberText}>{i + 1}</Text>
                        </LinearGradient>
                      </View>
                      <View style={[styles.versionBadge, { backgroundColor: colors.main + '15' }]}>
                        <Ionicons name="sparkles" size={12} color={colors.main} />
                        <Text style={[styles.versionText, { color: colors.main }]}>
                          v{chapter.version}
                        </Text>
                      </View>
                    </View>

                    {/* Chapter Icon */}
                    <View style={styles.chapterIconContainer}>
                      <View style={[styles.chapterIcon, { backgroundColor: colors.main + '20' }]}>
                        <Ionicons name="document-text" size={28} color={colors.main} />
                      </View>
                    </View>

                    {/* Chapter Info */}
                    <Text style={styles.chapterTitle} numberOfLines={2}>
                      {chapter.title}
                    </Text>

                    <Text style={styles.chapterSummary} numberOfLines={3}>
                      {chapter.summary}
                    </Text>

                    {/* Card Footer */}
                    <View style={styles.cardFooter}>
                      <View style={styles.metaInfo}>
                        <View style={styles.metaItem}>
                          <Ionicons name="time-outline" size={14} color="#6B7280" />
                          <Text style={styles.metaText}>15 min</Text>
                        </View>
                        <View style={styles.metaItem}>
                          <Ionicons name="document-outline" size={14} color="#6B7280" />
                          <Text style={styles.metaText}>PDF</Text>
                        </View>
                      </View>

                      <TouchableOpacity
                        style={[
                          styles.actionButton,
                          { backgroundColor: isHovered ? colors.main : 'transparent', borderColor: colors.main },
                        ]}
                      >
                        <Text
                          style={[
                            styles.actionButtonText,
                            { color: isHovered ? '#fff' : colors.main },
                          ]}
                        >
                          {isHovered ? 'Open Chapter' : 'View'}
                        </Text>
                        <Ionicons
                          name="arrow-forward"
                          size={16}
                          color={isHovered ? '#fff' : colors.main}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Hover Effect */}
                  {isHovered && (
                    <LinearGradient
                      colors={[colors.main + '08', colors.main + '02']}
                      style={styles.hoverOverlay}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Enhanced Empty State */}
          {filteredChapters.length === 0 && (
            <View style={styles.emptyState}>
              <View style={styles.emptyIllustration}>
                <Ionicons name="search-outline" size={80} color="#E2E8F0" />
              </View>
              <Text style={styles.emptyTitle}>No chapters found</Text>
              <Text style={styles.emptyText}>
                {searchQuery 
                  ? `No results for "${searchQuery}". Try different keywords.`
                  : 'No chapters available in this category.'
                }
              </Text>
              {searchQuery && (
                <TouchableOpacity
                  style={styles.clearSearchButton}
                  onPress={() => setSearchQuery('')}
                >
                  <Text style={styles.clearSearchText}>Clear Search</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Call to Action */}
          <View style={styles.ctaSection}>
            <LinearGradient
              colors={['#6366F1', '#8B5CF6']}
              style={styles.ctaCard}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.ctaContent}>
                <Text style={styles.ctaTitle}>Ready to master {category.title}?</Text>
                <Text style={styles.ctaText}>
                  Start with chapter 1 and progress through our comprehensive learning path
                </Text>
                <TouchableOpacity 
                  style={styles.ctaButton}
                  onPress={() => filteredChapters[0] && openChapter(filteredChapters[0])}
                >
                  <Text style={styles.ctaButtonText}>Start Learning Now</Text>
                  <Ionicons name="arrow-forward" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FF',
  },
  animatedHeaderBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: '#fff',
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  loadingContainer: {
    flex: 1,
  },
  loadingGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },

  // Hero Section
  heroSection: {
    position: 'relative',
    overflow: 'hidden',
  },
  particlesContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  particle: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 9999,
  },
  waveDivider: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  waveSvg: {
    width: '100%',
    height: '100%',
  },

  // Navbar
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    paddingVertical: 20,
    zIndex: 10,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  navButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  navCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  navIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Hero Content
  heroContent: {
    paddingHorizontal: 40,
    paddingTop: 40,
    paddingBottom: 120,
    zIndex: 10,
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
  },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  breadcrumbText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    fontWeight: '500',
  },
  breadcrumbActive: {
    color: '#fff',
    fontWeight: '600',
  },
  heroTitle: {
    fontSize: 48,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  heroDescription: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 40,
    maxWidth: 600,
    lineHeight: 28,
  },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    gap: 20,
    flexWrap: 'wrap',
  },
  statCardHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 20,
    borderRadius: 16,
    minWidth: 200,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValueHero: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
  },
  statLabelHero: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },

  // Main Content
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  contentWrapper: {
    maxWidth: 1200,
    width: '100%',
    marginHorizontal: 'auto',
    paddingHorizontal: 40,
    marginTop: -40,
  },

  // Control Bar
  controlBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 40,
    gap: 20,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  searchInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    fontSize: 15,
    marginLeft: 12,
    background: 'transparent',
    color: '#1F2937',
  },
  clearSearchIcon: {
    padding: 4,
  },
  controlActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  resultsText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  downloadAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  downloadAllText: {
    fontSize: 14,
    color: '#6366F1',
    fontWeight: '600',
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: '#64748B',
  },
  progressContainer: {
    alignItems: 'flex-end',
  },
  progressBar: {
    width: 200,
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6366F1',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },

  // Chapters Grid
  chaptersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
    marginBottom: 80,
  },
  chapterCard: {
    width: width > 1200 ? '31%' : width > 768 ? '47%' : '100%',
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  chapterCardHovered: {
    transform: [{ translateY: -4 }],
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
  },
  cardBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cardContent: {
    padding: 24,
    position: 'relative',
    zIndex: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  chapterNumber: {
    width: 40,
    height: 40,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  numberBadge: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterNumberText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
  },
  versionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  versionText: {
    fontSize: 11,
    fontWeight: '700',
  },
  chapterIconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  chapterIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 12,
    lineHeight: 24,
    textAlign: 'center',
  },
  chapterSummary: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
    marginBottom: 24,
    textAlign: 'center',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaInfo: {
    flexDirection: 'row',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  hoverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyIllustration: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    maxWidth: 400,
    marginBottom: 24,
  },
  clearSearchButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  clearSearchText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },

  // CTA Section
  ctaSection: {
    marginBottom: 80,
  },
  ctaCard: {
    borderRadius: 24,
    padding: 48,
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
  },
  ctaContent: {
    alignItems: 'center',
    maxWidth: 600,
  },
  ctaTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 16,
    textAlign: 'center',
  },
  ctaText: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 28,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
  },
  ctaButtonText: {
    color: '#6366F1',
    fontSize: 16,
    fontWeight: '700',
  },

  // Error State
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 60,
  },
  errorIcon: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  errorTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 12,
  },
  errorText: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 32,
    maxWidth: 500,
  },
  errorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366F1',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
  },
  errorButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});