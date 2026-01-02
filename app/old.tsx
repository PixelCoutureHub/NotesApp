// app/index.web.tsx
import { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  TextInput,
} from 'react-native';
import { Text } from 'react-native-paper';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';

type Category = {
  id: string;
  title: string;
  thumbnail: string;
  children: any[];
};

const SOURCE_URL = 'https://notes-source.vercel.app/notes.json';
const CACHE_KEY = '@categories_cache';

export default function WebHomeScreen() {
  const [cats, setCats] = useState<Category[]>([]);
  const [filteredCats, setFilteredCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const loadCache = async () => {
    try {
      const c = await AsyncStorage.getItem(CACHE_KEY);
      if (c) {
        setCats(JSON.parse(c));
        setFilteredCats(JSON.parse(c));
      }
    } catch {}
  };

  const saveCache = async (data: Category[]) => {
    try {
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch {}
  };

  const fetchCats = async () => {
    setLoading(true);
    try {
      const res = await fetch(SOURCE_URL);
      const json = await res.json();
      const data: Category[] = json.categories || [];
      setCats(data);
      setFilteredCats(data);
      saveCache(data);
    } catch {
      const c = await AsyncStorage.getItem(CACHE_KEY);
      if (c) {
        const parsed = JSON.parse(c);
        setCats(parsed);
        setFilteredCats(parsed);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text.trim() === '') {
      setFilteredCats(cats);
    } else {
      const filtered = cats.filter((cat) => 
        cat.title.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredCats(filtered);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setFilteredCats(cats);
  };

  const filterByChapterCount = (filter: string) => {
    setActiveFilter(filter);
    let filtered = [...cats];
    
    switch (filter) {
      case 'beginner':
        filtered = cats.filter(cat => (cat.children?.length || 0) <= 5);
        break;
      case 'intermediate':
        filtered = cats.filter(cat => (cat.children?.length || 0) > 5 && (cat.children?.length || 0) <= 15);
        break;
      case 'advanced':
        filtered = cats.filter(cat => (cat.children?.length || 0) > 15);
        break;
      default:
        filtered = cats;
    }
    
    setFilteredCats(filtered);
  };

  useEffect(() => {
    loadCache().then(() => fetchCats());
  }, []);

  if (loading && cats.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Loading your learning journey...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Modern Navigation */}
      <View style={styles.navbar}>
        <View style={styles.navContent}>
          <View style={styles.logo}>
            <View style={styles.logoIcon}>
              <Ionicons name="book" size={24} color="#6366F1" />
            </View>
            <Text style={styles.logoText}>Notes Library</Text>
          </View>
          
          <View style={styles.navLinks}>
            <TouchableOpacity style={styles.navLinkActive}>
              <Ionicons name="home" size={18} color="#6366F1" />
              <Text style={styles.navTextActive}>Home</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.navLink}
              onPress={() => router.push('/about')}
            >
              <Text style={styles.navText}>About</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.navLink}
              onPress={() => router.push('/announcements')}
            >
              <Text style={styles.navText}>Updates</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.navActions}>
            <TouchableOpacity style={styles.profileBtn}>
              <Image
                source={{ uri: 'https://codewebx.vercel.app/_next/image?url=%2Fabout%2Fasaad.png&w=128&q=75' }}
                style={styles.profileImage}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Hero Section with Calm Design */}
        <View style={styles.hero}>
          <View style={styles.heroBackground}>
            <View style={styles.heroPattern} />
          </View>
          
          <View style={styles.heroContent}>
            <View style={styles.heroText}>
              <View style={styles.welcomeBadge}>
                <Ionicons name="sparkles" size={16} color="#F59E0B" />
                <Text style={styles.welcomeText}>Welcome to Your Learning Space</Text>
              </View>
              
              <Text style={styles.heroTitle}>
                Discover Your {'\n'}
                <Text style={styles.heroTitleAccent}>Perfect Study</Text> {'\n'}
                Materials
              </Text>
              
              <Text style={styles.heroSubtitle}>
                Access comprehensive notes, curated resources, and personalized learning paths 
                designed to help you succeed in your academic journey.
              </Text>

              {/* Enhanced Search */}
              <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                  <Ionicons name="search" size={20} color="#94A3B8" />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="What would you like to learn today?"
                    placeholderTextColor="#94A3B8"
                    value={searchQuery}
                    onChangeText={handleSearch}
                  />
                  {searchQuery && (
                    <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
                      <Ionicons name="close-circle" size={20} color="#94A3B8" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {/* Quick Stats */}
              <View style={styles.heroStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{cats.length}+</Text>
                  <Text style={styles.statLabel}>Subjects</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>
                    {cats.reduce((acc, c) => acc + (c.children?.length || 0), 0)}+
                  </Text>
                  <Text style={styles.statLabel}>Chapters</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>100%</Text>
                  <Text style={styles.statLabel}>Free</Text>
                </View>
              </View>
            </View>
            
            <View style={styles.heroVisual}>
              <View style={styles.floatingElement1}>
                <Ionicons name="library" size={32} color="#6366F1" />
              </View>
              <View style={styles.floatingElement2}>
                <Ionicons name="school" size={28} color="#10B981" />
              </View>
              <View style={styles.floatingElement3}>
                <Ionicons name="trophy" size={24} color="#F59E0B" />
              </View>
              <View style={styles.mainVisual}>
                <LinearGradient
                  colors={['#6366F1', '#8B5CF6']}
                  style={styles.visualGradient}
                >
                  <Ionicons name="book-open" size={48} color="#fff" />
                </LinearGradient>
              </View>
            </View>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Filter Section */}
          {/* <View style={styles.filterSection}>
            <Text style={styles.filterTitle}>Filter by level:</Text>
            <View style={styles.filterButtons}>
              {[
                { id: 'all', label: 'All Levels' },
                { id: 'beginner', label: 'Beginner' },
                { id: 'intermediate', label: 'Intermediate' },
                { id: 'advanced', label: 'Advanced' }
              ].map((filter) => (
                <TouchableOpacity
                  key={filter.id}
                  style={[
                    styles.filterButton,
                    activeFilter === filter.id && styles.filterButtonActive
                  ]}
                  onPress={() => filterByChapterCount(filter.id)}
                >
                  <Text style={[
                    styles.filterButtonText,
                    activeFilter === filter.id && styles.filterButtonTextActive
                  ]}>
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View> */}
          <Text style={styles.filterTitle}>Choose the Chapters</Text>

          {/* Search Results Info */}
          {searchQuery && (
            <View style={styles.searchInfo}>
              <Text style={styles.searchInfoText}>
                Found <Text style={styles.searchInfoHighlight}>{filteredCats.length}</Text> subjects matching "{searchQuery}"
              </Text>
              <TouchableOpacity onPress={clearSearch}>
                <Text style={styles.searchClear}>Clear</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Subjects Grid */}
          <View style={styles.grid}>
            {filteredCats.map((cat, index) => {
              const colors = [
                { primary: '#6366F1', light: '#EEF2FF', gradient: ['#6366F1', '#8B5CF6'] },
                { primary: '#10B981', light: '#D1FAE5', gradient: ['#10B981', '#059669'] },
                { primary: '#F59E0B', light: '#FEF3C7', gradient: ['#F59E0B', '#D97706'] },
                { primary: '#EC4899', light: '#FCE7F3', gradient: ['#EC4899', '#DB2777'] },
                { primary: '#8B5CF6', light: '#F3E8FF', gradient: ['#8B5CF6', '#7C3AED'] },
                { primary: '#3B82F6', light: '#DBEAFE', gradient: ['#3B82F6', '#2563EB'] },
              ];
              const color = colors[index % colors.length];

              return (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.subjectCard}
                  onPress={() => router.push(`/category/${cat.id}`)}
                >
                  <LinearGradient
                    colors={color.gradient}
                    style={styles.cardHeader}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <View style={styles.cardIcon}>
                      <Ionicons name="book" size={24} color="#fff" />
                    </View>
                    <View style={styles.chapterBadge}>
                      <Text style={styles.chapterCount}>{cat.children?.length || 0}</Text>
                      <Text style={styles.chapterLabel}>chapters</Text>
                    </View>
                  </LinearGradient>
                  
                  <View style={styles.cardBody}>
                    <Text style={styles.subjectTitle} numberOfLines={2}>
                      {cat.title}
                    </Text>
                    <Text style={styles.subjectDescription}>
                      Complete study material with detailed notes and examples
                    </Text>
                    
                    <View style={styles.progressSection}>
                      <View style={styles.progressInfo}>
                        <View style={styles.progressBar}>
                          <View 
                            style={[
                              styles.progressFill, 
                              { backgroundColor: color.primary, width: '0%' }
                            ]} 
                          />
                        </View>
                        <Text style={styles.progressText}>Ready to start</Text>
                      </View>
                      
                      <TouchableOpacity 
                        style={[styles.exploreButton, { backgroundColor: color.primary }]}
                        onPress={() => router.push(`/category/${cat.id}`)}
                      >
                        <Text style={styles.exploreText}>Explore</Text>
                        <Ionicons name="arrow-forward" size={16} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Empty State */}
          {filteredCats.length === 0 && (
            <View style={styles.emptyState}>
              <View style={styles.emptyIllustration}>
                <Ionicons name={searchQuery ? "search-outline" : "book-outline"} size={80} color="#E2E8F0" />
              </View>
              <Text style={styles.emptyTitle}>
                {searchQuery ? 'No matches found' : 'Ready to learn?'}
              </Text>
              <Text style={styles.emptyText}>
                {searchQuery 
                  ? `We couldn't find any subjects matching "${searchQuery}". Try different keywords.`
                  : 'Subjects will appear here once loaded. Start your learning journey!'
                }
              </Text>
              {searchQuery && (
                <TouchableOpacity style={styles.emptyButton} onPress={clearSearch}>
                  <Text style={styles.emptyButtonText}>Clear Search</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerContent}>
            <View style={styles.footerMain}>
              <View style={styles.footerBrand}>
                <View style={styles.footerLogo}>
                  <Ionicons name="book" size={24} color="#6366F1" />
                  <Text style={styles.footerLogoText}>StudyHub</Text>
                </View>
                <Text style={styles.footerDescription}>
                  Your peaceful learning space with quality educational resources and materials.
                </Text>
              </View>
              
              <View style={styles.footerLinks}>
                <Text style={styles.footerTitle}>Navigate</Text>
                <TouchableOpacity onPress={() => router.push('/about')}>
                  <Text style={styles.footerLink}>About Us</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.push('/announcements')}>
                  <Text style={styles.footerLink}>Updates</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.footerSocial}>
                <Text style={styles.footerTitle}>Connect</Text>
                <View style={styles.socialLinks}>
                  <TouchableOpacity style={styles.socialLink}>
                    <Ionicons name="logo-twitter" size={20} color="#CBD5E1" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.socialLink}>
                    <Ionicons name="logo-linkedin" size={20} color="#CBD5E1" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.socialLink}>
                    <Ionicons name="logo-github" size={20} color="#CBD5E1" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            
            <View style={styles.footerBottom}>
              <Text style={styles.copyright}>
                © 2024 StudyHub. Made with ❤️ for learners everywhere
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },

  // Navigation
  navbar: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(20px)',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 16,
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  navContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
    paddingHorizontal: 24,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E293B',
  },
  navLinks: {
    flexDirection: 'row',
    gap: 8,
  },
  navLink: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  navLinkActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
  },
  navText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748B',
  },
  navTextActive: {
    fontSize: 15,
    fontWeight: '700',
    color: '#6366F1',
  },
  navActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },

  // Scroll View
  scrollView: {
    flex: 1,
  },

  // Hero Section
  hero: {
    position: 'relative',
    minHeight: 600,
    marginBottom: 80,
  },
  heroBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F8FAFC',
  },
  heroPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: 'radial-gradient(circle at 1px 1px, #E2E8F0 1px, transparent 0)',
    backgroundSize: '24px 24px',
  },
  heroContent: {
    flexDirection: 'row',
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
    paddingHorizontal: 24,
    paddingVertical: 100,
    gap: 80,
  },
  heroText: {
    flex: 1,
    justifyContent: 'center',
  },
  welcomeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFBEB',
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  welcomeText: {
    color: '#92400E',
    fontSize: 14,
    fontWeight: '600',
  },
  heroTitle: {
    fontSize: 56,
    fontWeight: '800',
    color: '#1E293B',
    lineHeight: 64,
    marginBottom: 24,
  },
  heroTitleAccent: {
    color: '#6366F1',
  },
  heroSubtitle: {
    fontSize: 18,
    color: '#64748B',
    lineHeight: 28,
    marginBottom: 40,
  },
  searchContainer: {
    marginBottom: 40,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
    borderWidth: 2,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1E293B',
    outline: 'none',
  },
  clearButton: {
    padding: 4,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
  },
  statItem: {
    alignItems: 'flex-start',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#E2E8F0',
  },
  heroVisual: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  floatingElement1: {
    position: 'absolute',
    top: 60,
    right: 40,
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  floatingElement2: {
    position: 'absolute',
    top: 160,
    left: 20,
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  floatingElement3: {
    position: 'absolute',
    bottom: 100,
    right: 60,
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  mainVisual: {
    width: 200,
    height: 200,
    borderRadius: 40,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 40,
    elevation: 20,
  },
  visualGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Main Content
  mainContent: {
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
    paddingHorizontal: 24,
    marginBottom: 80,
  },
  filterSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 32,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  filterButtonActive: {
    backgroundColor: '#EEF2FF',
    borderColor: '#6366F1',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  filterButtonTextActive: {
    color: '#6366F1',
    fontWeight: '600',
  },
  searchInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    padding: 20,
    borderRadius: 16,
    marginBottom: 32,
  },
  searchInfoText: {
    fontSize: 16,
    color: '#64748B',
  },
  searchInfoHighlight: {
    fontWeight: '700',
    color: '#6366F1',
  },
  searchClear: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366F1',
  },

  // Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
  },
  subjectCard: {
    width: 'calc(33.333% - 16px)',
    backgroundColor: '#fff',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    transition: 'transform 0.2s, shadow 0.2s',
  },
  cardHeader: {
    padding: 24,
    position: 'relative',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: 'center',
  },
  chapterCount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  chapterLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  cardBody: {
    padding: 24,
  },
  subjectTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 8,
    lineHeight: 28,
  },
  subjectDescription: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 20,
    lineHeight: 20,
  },
  progressSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressInfo: {
    flex: 1,
    marginRight: 16,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#F1F5F9',
    borderRadius: 2,
    marginBottom: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  exploreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 100,
  },
  emptyIllustration: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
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
    lineHeight: 24,
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },

  // Footer
  footer: {
    backgroundColor: '#1E293B',
    paddingVertical: 60,
  },
  footerContent: {
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
    paddingHorizontal: 24,
  },
  footerMain: {
    flexDirection: 'row',
    gap: 60,
    marginBottom: 40,
  },
  footerBrand: {
    flex: 2,
  },
  footerLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  footerLogoText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
  },
  footerDescription: {
    fontSize: 14,
    color: '#94A3B8',
    lineHeight: 22,
  },
  footerLinks: {
    flex: 1,
  },
  footerSocial: {
    flex: 1,
  },
  footerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 16,
  },
  footerLink: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 12,
  },
  socialLinks: {
    flexDirection: 'row',
    gap: 12,
  },
  socialLink: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerBottom: {
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 32,
  },
  copyright: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
  },
});