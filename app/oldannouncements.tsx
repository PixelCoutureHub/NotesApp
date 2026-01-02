// app/announcements.tsx
import { View, StyleSheet, Platform, TouchableOpacity, Animated } from 'react-native';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from 'expo-router';
import { useEffect, useRef } from 'react';

export default function Announcements() {
  const navigation = useNavigation();
  
  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pulse animation for icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Float animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -10,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <View style={styles.container}>
      {/* Gradient Background */}
      <LinearGradient
        colors={['#F8F9FF', '#EEF2FF', '#E0E7FF']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#6366F1" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Announcements</Text>
        <View style={{ width: 44 }} />
      </View>

      {/* Main Content */}
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Animated Icon Container */}
        <Animated.View 
          style={[
            styles.iconContainer,
            { 
              transform: [
                { scale: pulseAnim },
                { translateY: floatAnim }
              ] 
            }
          ]}
        >
          <LinearGradient
            colors={['#6366F1', '#8B5CF6', '#A855F7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconGradient}
          >
            <View style={styles.iconInner}>
              <Ionicons name="notifications-outline" size={80} color="#fff" />
              <View style={styles.bellDot} />
            </View>
          </LinearGradient>
          
          {/* Decorative circles */}
          <View style={[styles.decorCircle, styles.decorCircle1]} />
          <View style={[styles.decorCircle, styles.decorCircle2]} />
          <View style={[styles.decorCircle, styles.decorCircle3]} />
        </Animated.View>

        {/* Text Content */}
        <View style={styles.textContent}>
          <Text style={styles.comingSoonBadge}>COMING SOON</Text>
          <Text style={styles.title}>Stay Tuned! 🎉</Text>
          <Text style={styles.subtitle}>
            We're working on something amazing for you. Important announcements, updates, 
            and news will be available here soon.
          </Text>
        </View>

        {/* Feature Cards */}
        <View style={styles.featuresContainer}>
          <View style={styles.featureCard}>
            <View style={[styles.featureIcon, { backgroundColor: '#DBEAFE' }]}>
              <Ionicons name="newspaper-outline" size={24} color="#3B82F6" />
            </View>
            <Text style={styles.featureTitle}>Latest Updates</Text>
            <Text style={styles.featureText}>Get notified about app updates</Text>
          </View>

          <View style={styles.featureCard}>
            <View style={[styles.featureIcon, { backgroundColor: '#FCE7F3' }]}>
              <Ionicons name="megaphone-outline" size={24} color="#EC4899" />
            </View>
            <Text style={styles.featureTitle}>Important News</Text>
            <Text style={styles.featureText}>Don't miss any announcements</Text>
          </View>

          <View style={styles.featureCard}>
            <View style={[styles.featureIcon, { backgroundColor: '#D1FAE5' }]}>
              <Ionicons name="gift-outline" size={24} color="#10B981" />
            </View>
            <Text style={styles.featureTitle}>Special Offers</Text>
            <Text style={styles.featureText}>Exclusive deals & rewards</Text>
          </View>
        </View>

        {/* Notify Button */}
        <TouchableOpacity style={styles.notifyButton} activeOpacity={0.8}>
          <LinearGradient
            colors={['#6366F1', '#8B5CF6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.notifyGradient}
          >
            <Ionicons name="notifications" size={20} color="#fff" />
            <Text style={styles.notifyText}>Notify Me When Ready</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Progress Indicator */}
        <View style={styles.progressSection}>
          <Text style={styles.progressLabel}>Development Progress</Text>
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBar}>
              <LinearGradient
                colors={['#6366F1', '#8B5CF6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.progressFill}
              />
            </View>
            <Text style={styles.progressText}>75%</Text>
          </View>
        </View>

        {/* Social Proof */}
        <View style={styles.socialProof}>
          <View style={styles.avatarGroup}>
            <View style={[styles.avatar, { zIndex: 4 }]}>
              <Text style={styles.avatarText}>👨</Text>
            </View>
            <View style={[styles.avatar, { marginLeft: -12, zIndex: 3 }]}>
              <Text style={styles.avatarText}>👩</Text>
            </View>
            <View style={[styles.avatar, { marginLeft: -12, zIndex: 2 }]}>
              <Text style={styles.avatarText}>👦</Text>
            </View>
            <View style={[styles.avatar, styles.avatarMore, { marginLeft: -12, zIndex: 1 }]}>
              <Text style={styles.avatarMoreText}>2K+</Text>
            </View>
          </View>
          <Text style={styles.socialText}>
            Join 2,000+ students waiting for updates
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: 'transparent',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },

  // Content
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  // Icon Container
  iconContainer: {
    marginBottom: 40,
    position: 'relative',
  },
  iconGradient: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 15,
  },
  iconInner: {
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#F59E0B',
    borderWidth: 3,
    borderColor: '#fff',
  },

  // Decorative Circles
  decorCircle: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#6366F1',
    opacity: 0.2,
  },
  decorCircle1: {
    width: 200,
    height: 200,
    top: -20,
    left: -20,
  },
  decorCircle2: {
    width: 240,
    height: 240,
    top: -40,
    left: -40,
    opacity: 0.1,
  },
  decorCircle3: {
    width: 280,
    height: 280,
    top: -60,
    left: -60,
    opacity: 0.05,
  },

  // Text Content
  textContent: {
    alignItems: 'center',
    marginBottom: 32,
    width: '100%',
  },
  comingSoonBadge: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6366F1',
    letterSpacing: 2,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },

  // Features
  featuresContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
    width: '100%',
  },
  featureCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
    textAlign: 'center',
  },
  featureText: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 16,
  },

  // Notify Button
  notifyButton: {
    width: '100%',
    marginBottom: 32,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  notifyGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  notifyText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },

  // Progress
  progressSection: {
    width: '100%',
    marginBottom: 32,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 12,
    textAlign: 'center',
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    width: '75%',
    height: '100%',
  },
  progressText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6366F1',
  },

  // Social Proof
  socialProof: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarGroup: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 3,
    borderColor: '#F8F9FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarText: {
    fontSize: 20,
  },
  avatarMore: {
    backgroundColor: '#6366F1',
  },
  avatarMoreText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
  socialText: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
  },
});