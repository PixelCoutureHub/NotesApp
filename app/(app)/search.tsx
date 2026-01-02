// app/search.tsx
import { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { Text } from 'react-native-paper';
import { router, useNavigation } from 'expo-router';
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
  thumbnail: string;
  children: Chapter[];
};

type SearchResult = {
  category: Category;
  matchedChapters: Chapter[];
  categoryMatch: boolean;
};

const CACHE_KEY = '@categories_cache';

export default function SearchScreen() {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      performSearch(searchQuery);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const loadCategories = async () => {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        setCategories(JSON.parse(cached));
      }
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const performSearch = (query: string) => {
    const lowerQuery = query.toLowerCase().trim();
    const results: SearchResult[] = [];

    categories.forEach((category) => {
      const categoryTitleMatch = category.title.toLowerCase().includes(lowerQuery);
      const matchedChapters = category.children.filter((chapter) =>
        chapter.title.toLowerCase().includes(lowerQuery) ||
        chapter.summary.toLowerCase().includes(lowerQuery)
      );

      if (categoryTitleMatch || matchedChapters.length > 0) {
        results.push({
          category,
          matchedChapters,
          categoryMatch: categoryTitleMatch,
        });
      }
    });

    setSearchResults(results);
  };

  const toggleCategory = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const openChapter = (chapter: Chapter) => {
    router.push({
      pathname: '/pdf-viewer',
      params: {
        remoteUrl: chapter.url,
        title: chapter.title,
        id: chapter.id,
      },
    });
  };

  const openCategory = (categoryId: string) => {
    router.push(`/category/${categoryId}`);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setExpandedCategories(new Set());
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#6366F1', '#8B5CF6']}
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
          
          <Text style={styles.headerTitle}>Search</Text>
          <View style={{ width: 44 }} />
        </View>

        {/* Search Bar */}
        <View style={[styles.searchContainer, focused && styles.searchContainerFocused]}>
          <View style={styles.searchIconContainer}>
            <Ionicons name="search" size={20} color="#6366F1" />
          </View>
          <TextInput
            style={styles.searchInput}
            placeholder="Search subjects, chapters..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              <Ionicons name="close-circle" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Search Suggestions (when empty) */}
        {!searchQuery && (
          <View style={styles.suggestionsSection}>
            <View style={styles.suggestionHeader}>
              <Ionicons name="bulb-outline" size={20} color="#6B7280" />
              <Text style={styles.suggestionTitle}>Quick Search Tips</Text>
            </View>
            
            <View style={styles.tipsContainer}>
              <View style={styles.tipCard}>
                <View style={styles.tipIcon}>
                  <Ionicons name="book" size={20} color="#6366F1" />
                </View>
                <View style={styles.tipContent}>
                  <Text style={styles.tipTitle}>Search Subjects</Text>
                  <Text style={styles.tipText}>Try "Math" or "Science"</Text>
                </View>
              </View>

              <View style={styles.tipCard}>
                <View style={styles.tipIcon}>
                  <Ionicons name="document-text" size={20} color="#EC4899" />
                </View>
                <View style={styles.tipContent}>
                  <Text style={styles.tipTitle}>Search Chapters</Text>
                  <Text style={styles.tipText}>Search specific topics</Text>
                </View>
              </View>

              <View style={styles.tipCard}>
                <View style={styles.tipIcon}>
                  <Ionicons name="flash" size={20} color="#F59E0B" />
                </View>
                <View style={styles.tipContent}>
                  <Text style={styles.tipTitle}>Quick Access</Text>
                  <Text style={styles.tipText}>Instant results as you type</Text>
                </View>
              </View>
            </View>

            {/* Popular Subjects */}
            <View style={styles.popularSection}>
              <Text style={styles.popularTitle}>Popular Subjects</Text>
              <View style={styles.popularTags}>
                {categories.slice(0, 6).map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={styles.popularTag}
                    onPress={() => setSearchQuery(cat.title)}
                  >
                    <Ionicons name="trending-up" size={14} color="#6366F1" />
                    <Text style={styles.popularTagText}>{cat.title}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Search Results */}
        {searchQuery && searchResults.length > 0 && (
          <View style={styles.resultsSection}>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>
                Found {searchResults.length} subject{searchResults.length !== 1 ? 's' : ''}
              </Text>
              <View style={styles.resultsBadge}>
                <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                <Text style={styles.resultsBadgeText}>
                  {searchResults.reduce((acc, r) => acc + r.matchedChapters.length, 0)} chapters
                </Text>
              </View>
            </View>

            {searchResults.map((result, index) => {
              const isExpanded = expandedCategories.has(result.category.id);
              const hasChapters = result.matchedChapters.length > 0;
              
              const colors = [
                { bg: '#6366F1', light: '#EEF2FF' },
                { bg: '#EC4899', light: '#FCE7F3' },
                { bg: '#8B5CF6', light: '#F3E8FF' },
                { bg: '#F59E0B', light: '#FEF3C7' },
                { bg: '#10B981', light: '#D1FAE5' },
                { bg: '#3B82F6', light: '#DBEAFE' },
              ];
              const colorScheme = colors[index % colors.length];

              return (
                <View key={result.category.id} style={styles.resultCard}>
                  {/* Category Header */}
                  <TouchableOpacity
                    style={[styles.categoryHeader, { backgroundColor: colorScheme.light }]}
                    onPress={() => hasChapters ? toggleCategory(result.category.id) : openCategory(result.category.id)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.categoryIcon, { backgroundColor: colorScheme.bg }]}>
                      <Ionicons name="folder" size={20} color="#fff" />
                    </View>
                    
                    <View style={styles.categoryInfo}>
                      <View style={styles.categoryTitleRow}>
                        <Text style={styles.categoryTitle}>{result.category.title}</Text>
                        {result.categoryMatch && (
                          <View style={[styles.matchBadge, { backgroundColor: colorScheme.bg + '20' }]}>
                            <Ionicons name="checkmark" size={12} color={colorScheme.bg} />
                            <Text style={[styles.matchBadgeText, { color: colorScheme.bg }]}>Match</Text>
                          </View>
                        )}
                      </View>
                      <View style={styles.categoryMeta}>
                        <Ionicons name="document-text-outline" size={14} color="#6B7280" />
                        <Text style={styles.categoryMetaText}>
                          {hasChapters ? result.matchedChapters.length : result.category.children.length} chapters
                        </Text>
                      </View>
                    </View>

                    {hasChapters && (
                      <View style={styles.expandButton}>
                        <Ionicons 
                          name={isExpanded ? "chevron-up" : "chevron-down"} 
                          size={20} 
                          color={colorScheme.bg}
                        />
                      </View>
                    )}

                    {!hasChapters && (
                      <View style={styles.viewButton}>
                        <Ionicons name="arrow-forward" size={18} color={colorScheme.bg} />
                      </View>
                    )}
                  </TouchableOpacity>

                  {/* Chapters List (Expandable) */}
                  {isExpanded && hasChapters && (
                    <View style={styles.chaptersContainer}>
                      {result.matchedChapters.map((chapter, chapterIndex) => (
                        <TouchableOpacity
                          key={chapter.id}
                          style={styles.chapterItem}
                          onPress={() => openChapter(chapter)}
                          activeOpacity={0.7}
                        >
                          <View style={styles.chapterLeft}>
                            <View style={[styles.chapterNumber, { backgroundColor: colorScheme.light }]}>
                              <Text style={[styles.chapterNumberText, { color: colorScheme.bg }]}>
                                {chapterIndex + 1}
                              </Text>
                            </View>
                            <View style={styles.chapterDot} />
                          </View>
                          
                          <View style={styles.chapterContent}>
                            <Text style={styles.chapterTitle} numberOfLines={2}>
                              {chapter.title}
                            </Text>
                            <Text style={styles.chapterSummary} numberOfLines={1}>
                              {chapter.summary}
                            </Text>
                            <View style={styles.chapterFooter}>
                              <View style={styles.versionTag}>
                                <Ionicons name="code-outline" size={10} color="#6B7280" />
                                <Text style={styles.versionText}>v{chapter.version}</Text>
                              </View>
                              <View style={styles.readTag}>
                                <Ionicons name="time-outline" size={10} color="#6B7280" />
                                <Text style={styles.readText}>15 min</Text>
                              </View>
                            </View>
                          </View>

                          <View style={styles.chapterArrow}>
                            <Ionicons name="arrow-forward" size={18} color={colorScheme.bg} />
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* No Results */}
        {searchQuery && searchResults.length === 0 && (
          <View style={styles.noResults}>
            <View style={styles.noResultsIcon}>
              <Ionicons name="search-outline" size={64} color="#CBD5E1" />
            </View>
            <Text style={styles.noResultsTitle}>No Results Found</Text>
            <Text style={styles.noResultsText}>
              We couldn't find any subjects or chapters matching "{searchQuery}"
            </Text>
            <TouchableOpacity style={styles.clearSearchButton} onPress={clearSearch}>
              <Text style={styles.clearSearchText}>Clear Search</Text>
            </TouchableOpacity>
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
    justifyContent: 'space-between',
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
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
  },

  // Search Bar
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  searchContainerFocused: {
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  searchIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
    padding: 0,
  },
  clearButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ScrollView
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },

  // Suggestions
  suggestionsSection: {
    gap: 24,
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  suggestionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  tipsContainer: {
    gap: 12,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  tipIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F8F9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  tipText: {
    fontSize: 13,
    color: '#6B7280',
  },

  // Popular
  popularSection: {
    marginTop: 8,
  },
  popularTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  popularTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  popularTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  popularTagText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6366F1',
  },

  // Results
  resultsSection: {
    gap: 16,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  resultsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  resultsBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10B981',
  },

  // Result Cards
  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 12,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryInfo: {
    flex: 1,
  },
  categoryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  categoryTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1F2937',
    flex: 1,
  },
  matchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 3,
  },
  matchBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  categoryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryMetaText: {
    fontSize: 13,
    color: '#6B7280',
  },
  expandButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Chapters
  chaptersContainer: {
    backgroundColor: '#F9FAFB',
    paddingVertical: 8,
  },
  chapterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingLeft: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  chapterLeft: {
    alignItems: 'center',
    gap: 4,
  },
  chapterNumber: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterNumberText: {
    fontSize: 13,
    fontWeight: '700',
  },
  chapterDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
  },
  chapterContent: {
    flex: 1,
  },
  chapterTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    lineHeight: 20,
  },
  chapterSummary: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 6,
  },
  chapterFooter: {
    flexDirection: 'row',
    gap: 12,
  },
  versionTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  versionText: {
    fontSize: 11,
    color: '#6B7280',
  },
  readTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  readText: {
    fontSize: 11,
    color: '#6B7280',
  },
  chapterArrow: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // No Results
  noResults: {
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  noResultsIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  noResultsTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  noResultsText: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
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
    fontWeight: '700',
  },
});