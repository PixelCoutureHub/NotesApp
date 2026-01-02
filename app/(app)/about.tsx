// app/about.tsx
import { View, StyleSheet, ScrollView, TouchableOpacity, Linking, Image } from 'react-native';
import { Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from 'expo-router';

export default function AboutScreen() {
  const navigation = useNavigation();

  const openLink = (url: string) => {
    Linking.openURL(url);
  };

  const contactMethods = [
    {
      icon: 'mail',
      title: 'Email',
      value: 'asaadsiddiqui1516@gmail.com',
      action: () => openLink('mailto:asaadsiddiqui1516@gmail.com'),
      color: '#EF4444',
    },
    {
      icon: 'call',
      title: 'Phone',
      value: '+91 9000000000',
      action: () => openLink('tel:+919000000000'),
      color: '#10B981',
    },
    {
      icon: 'globe',
      title: 'Website',
      value: 'Comming Soon',
      action: () => openLink('https://www.example.com'),
      color: '#3B82F6',
    },
    {
      icon: 'location',
      title: 'Address',
      value: 'Mumbai, Maharashtra, India',
      action: null,
      color: '#F59E0B',
    },
  ];

  const socialLinks = [
    { icon: 'logo-facebook', url: 'https://facebook.com', color: '#1877F2' },
    { icon: 'logo-twitter', url: 'https://twitter.com', color: '#1DA1F2' },
    { icon: 'logo-instagram', url: 'https://instagram.com', color: '#E4405F' },
    { icon: 'logo-linkedin', url: 'https://linkedin.com', color: '#0A66C2' },
    { icon: 'logo-youtube', url: 'https://youtube.com', color: '#FF0000' },
  ];

  const features = [
    { icon: 'book', title: 'Rich Content', desc: 'Comprehensive study materials' },
    { icon: 'cloud-download', title: 'Offline Access', desc: 'Download and study offline' },
    { icon: 'sync', title: 'Always Updated', desc: 'Latest curriculum content' },
    { icon: 'shield-checkmark', title: 'Quality Assured', desc: 'Verified by experts' },
  ];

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
          
          <Text style={styles.headerTitle}>About Us</Text>
          <View style={{ width: 44 }} />
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* App Logo & Introduction */}
        <View style={styles.introSection}>
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={['#6366F1', '#8B5CF6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logoGradient}
            >
              <Ionicons name="book" size={48} color="#fff" />
            </LinearGradient>
          </View>
          
          <Text style={styles.appName}>Notes Library</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
          
          <View style={styles.introCard}>
            <Text style={styles.introTitle}>Welcome! 👋</Text>
            <Text style={styles.introText}>
              We're dedicated to providing comprehensive study materials for students. 
              Our mission is to make quality education accessible to everyone, anytime, anywhere.
            </Text>
          </View>
        </View>

        {/* Features Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why Choose Us?</Text>
          <View style={styles.featuresGrid}>
            {features.map((feature, index) => (
              <View key={index} style={styles.featureCard}>
                <View style={[styles.featureIcon, { backgroundColor: `${['#6366F1', '#EC4899', '#10B981', '#F59E0B'][index]}20` }]}>
                  <Ionicons 
                    name={feature.icon as any} 
                    size={28} 
                    color={['#6366F1', '#EC4899', '#10B981', '#F59E0B'][index]} 
                  />
                </View>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDesc}>{feature.desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Get in Touch</Text>
          <Text style={styles.sectionSubtitle}>
            Have questions? We'd love to hear from you!
          </Text>
          
          {contactMethods.map((method, index) => (
            <TouchableOpacity
              key={index}
              style={styles.contactCard}
              onPress={method.action || undefined}
              activeOpacity={method.action ? 0.7 : 1}
            >
              <View style={[styles.contactIcon, { backgroundColor: `${method.color}15` }]}>
                <Ionicons name={method.icon as any} size={24} color={method.color} />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactTitle}>{method.title}</Text>
                <Text style={styles.contactValue}>{method.value}</Text>
              </View>
              {method.action && (
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Social Media */}
        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>Follow Us</Text>
          <Text style={styles.sectionSubtitle}>
            Stay connected on social media
          </Text>
          
          <View style={styles.socialContainer}>
            {socialLinks.map((social, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.socialButton, { backgroundColor: `${social.color}15` }]}
                onPress={() => openLink(social.url)}
              >
                <Ionicons name={social.icon as any} size={24} color={social.color} />
              </TouchableOpacity>
            ))}
          </View>
        </View> */}

        {/* Team Section */}
        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>Our Team</Text>
          <View style={styles.teamCard}>
            <View style={styles.teamHeader}>
              <View style={styles.teamAvatarGroup}>
                <Image
                  source={{ uri: 'https://i.pravatar.cc/100?img=1' }}
                  style={[styles.teamAvatar, { zIndex: 3 }]}
                />
                <Image
                  source={{ uri: 'https://i.pravatar.cc/100?img=2' }}
                  style={[styles.teamAvatar, { marginLeft: -16, zIndex: 2 }]}
                />
                <Image
                  source={{ uri: 'https://i.pravatar.cc/100?img=3' }}
                  style={[styles.teamAvatar, { marginLeft: -16, zIndex: 1 }]}
                />
                <View style={[styles.teamAvatar, styles.teamAvatarMore, { marginLeft: -16 }]}>
                  <Text style={styles.teamAvatarMoreText}>5+</Text>
                </View>
              </View>
            </View>
            <Text style={styles.teamText}>
              A dedicated team of educators, developers, and designers working together 
              to create the best learning experience for you.
            </Text>
          </View>
        </View> */}

        {/* Thank You Card */}
        <View style={styles.thankYouSection}>
          <LinearGradient
            colors={['#6366F1', '#8B5CF6', '#A855F7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.thankYouCard}
          >
            <View style={styles.thankYouIcon}>
              <Ionicons name="heart" size={32} color="#fff" />
            </View>
            <Text style={styles.thankYouTitle}>Thank You! 💜</Text>
            <Text style={styles.thankYouText}>
              We appreciate you using Notes Library. Your success is our mission. 
              Keep learning and growing!
            </Text>
            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons key={star} name="star" size={20} color="#FFD700" />
              ))}
            </View>
          </LinearGradient>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Made with ❤️ in India
          </Text>
          <Text style={styles.footerCopyright}>
            © 2025 Notes Library. All rights reserved.
          </Text>
        </View>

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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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

  // ScrollView
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },

  // Introduction
  introSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logoGradient: {
    width: 100,
    height: 100,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 20,
  },
  introCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  introTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  introText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#6B7280',
  },

  // Section
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },

  // Features Grid
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  featureCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 6,
  },
  featureDesc: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },

  // Contact Cards
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },

  // Social Media
  socialContainer: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  socialButton: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Team
  teamCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  teamHeader: {
    marginBottom: 16,
  },
  teamAvatarGroup: {
    flexDirection: 'row',
  },
  teamAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#fff',
  },
  teamAvatarMore: {
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamAvatarMoreText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  teamText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#6B7280',
  },

  // Thank You Section
  thankYouSection: {
    marginBottom: 32,
  },
  thankYouCard: {
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  thankYouIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  thankYouTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 12,
  },
  thankYouText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#fff',
    textAlign: 'center',
    opacity: 0.95,
    marginBottom: 20,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 8,
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  footerCopyright: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});