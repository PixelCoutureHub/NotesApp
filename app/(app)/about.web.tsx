// app/about.web.tsx
import { View, StyleSheet, ScrollView, TouchableOpacity, Linking, Image } from 'react-native';
import { Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from 'expo-router';

export default function Page() {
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
      gradient: ['#EF4444', '#DC2626'],
    },
    {
      icon: 'call',
      title: 'Phone',
      value: '+91 9000000000',
      action: () => openLink('tel:+919000000000'),
      color: '#10B981',
      gradient: ['#10B981', '#059669'],
    },
    {
      icon: 'globe',
      title: 'Website',
      value: 'Coming Soon',
      action: () => openLink('https://www.example.com'),
      color: '#3B82F6',
      gradient: ['#3B82F6', '#2563EB'],
    },
    {
      icon: 'location',
      title: 'Address',
      value: 'Mumbai, Maharashtra, India',
      action: null,
      color: '#F59E0B',
      gradient: ['#F59E0B', '#D97706'],
    },
  ];

  const socialLinks = [
    { icon: 'logo-github', url: 'https://github.com/AsaadSiddiqui-Comps', color: '#333333', name: 'GitHub' },
    { icon: 'logo-linkedin', url: 'https://www.linkedin.com/in/asaadsiddiqui91/', color: '#0A66C2', name: 'LinkedIn' },
  ];

  const features = [
    { 
      icon: 'library', 
      title: 'Rich Content Library', 
      desc: 'Comprehensive study materials curated by experts',
      gradient: ['#6366F1', '#8B5CF6']
    },
    { 
      icon: 'download', 
      title: 'Offline Access', 
      desc: 'Download and study anytime, anywhere',
      gradient: ['#10B981', '#059669']
    },
    { 
      icon: 'refresh', 
      title: 'Always Updated', 
      desc: 'Latest curriculum and content updates',
      gradient: ['#F59E0B', '#D97706']
    },
    { 
      icon: 'shield-checkmark', 
      title: 'Quality Assured', 
      desc: 'Verified and validated by subject experts',
      gradient: ['#EC4899', '#DB2777']
    },
  ];

  const stats = [
    { number: '500+', label: 'Study Materials' },
    { number: '50+', label: 'Subjects Covered' },
    { number: '10K+', label: 'Happy Learners' },
    { number: '24/7', label: 'Access Available' },
  ];

  return (
    <View style={styles.container}>
      {/* Modern Header with Glass Morphism */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#1E293B" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>About StudyHub</Text>
            <Text style={styles.headerSubtitle}>Learn more about our mission</Text>
          </View>
          
          <View style={styles.headerAction}>
            <TouchableOpacity style={styles.shareButton}>
              <Ionicons name="share-social" size={20} color="#6366F1" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <LinearGradient
            colors={['#6366F1', '#8B5CF6', '#A855F7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroGradient}
          >
            <View style={styles.heroContent}>
              <View style={styles.heroText}>
                <View style={styles.heroBadge}>
                  <Ionicons name="sparkles" size={16} color="#F59E0B" />
                  <Text style={styles.heroBadgeText}>Welcome to StudyHub</Text>
                </View>
                <Text style={styles.heroTitle}>
                  Empowering Learners {'\n'}
                  Through Quality {'\n'}
                  <Text style={styles.heroTitleAccent}>Education</Text>
                </Text>
                <Text style={styles.heroDescription}>
                  We're on a mission to make quality education accessible to everyone. 
                  Our platform provides comprehensive study materials, expert-curated content, 
                  and innovative learning tools to help you succeed in your academic journey.
                </Text>
              </View>
              
              <View style={styles.heroVisual}>
                <View style={styles.floatingElement1}>
                  <Ionicons name="school" size={32} color="#6366F1" />
                </View>
                <View style={styles.floatingElement2}>
                  <Ionicons name="trophy" size={28} color="#10B981" />
                </View>
                <View style={styles.floatingElement3}>
                  <Ionicons name="rocket" size={24} color="#F59E0B" />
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
          </LinearGradient>
        </View>

        {/* Stats Section */}
        <View style={styles.statsSection}>
          <View style={styles.statsGrid}>
            {stats.map((stat, index) => (
              <View key={index} style={styles.statCard}>
                <Text style={styles.statNumber}>{stat.number}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Mission Section */}
        <View style={styles.missionSection}>
          <View style={styles.missionContent}>
            <View style={styles.missionText}>
              <Text style={styles.missionTitle}>Our Mission & Vision</Text>
              <Text style={styles.missionDescription}>
                We believe that education should be accessible, engaging, and effective for every learner. 
                Our vision is to create a world where quality learning resources are available to students 
                regardless of their background or location.
              </Text>
              <View style={styles.missionPoints}>
                <View style={styles.missionPoint}>
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                  <Text style={styles.missionPointText}>Free access to quality education</Text>
                </View>
                <View style={styles.missionPoint}>
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                  <Text style={styles.missionPointText}>Expert-curated study materials</Text>
                </View>
                <View style={styles.missionPoint}>
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                  <Text style={styles.missionPointText}>Continuous content updates</Text>
                </View>
              </View>
            </View>
            <View style={styles.missionVisual}>
              <View style={styles.missionImage}>
                <Ionicons name="earth" size={64} color="#6366F1" />
              </View>
            </View>
          </View>
        </View>

        {/* Features Grid */}
        <View style={styles.featuresSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Why Choose StudyHub?</Text>
            <Text style={styles.sectionSubtitle}>
              Experience the difference with our comprehensive learning platform
            </Text>
          </View>
          
          <View style={styles.featuresGrid}>
            {features.map((feature, index) => (
              <LinearGradient
                key={index}
                colors={feature.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.featureCard}
              >
                <View style={styles.featureIconContainer}>
                  <Ionicons name={feature.icon as any} size={32} color="#fff" />
                </View>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDesc}>{feature.desc}</Text>
              </LinearGradient>
            ))}
          </View>
        </View>

        {/* Contact Section */}
        <View style={styles.contactSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Get in Touch</Text>
            <Text style={styles.sectionSubtitle}>
              We'd love to hear from you! Reach out for any questions or feedback.
            </Text>
          </View>

          <View style={styles.contactGrid}>
            {contactMethods.map((method, index) => (
              <TouchableOpacity
                key={index}
                style={styles.contactCard}
                onPress={method.action || undefined}
                activeOpacity={method.action ? 0.7 : 1}
              >
                <LinearGradient
                  colors={method.gradient}
                  style={styles.contactIcon}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons name={method.icon as any} size={24} color="#fff" />
                </LinearGradient>
                <View style={styles.contactInfo}>
                  <Text style={styles.contactTitle}>{method.title}</Text>
                  <Text style={styles.contactValue}>{method.value}</Text>
                </View>
                {method.action && (
                  <View style={styles.contactArrow}>
                    <Ionicons name="arrow-forward" size={20} color="#94A3B8" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Social Links */}
        <View style={styles.socialSection}>
          <Text style={styles.socialTitle}>Connect With Us</Text>
          <Text style={styles.socialSubtitle}>
            Follow us on social media for updates and tips
          </Text>
          
          <View style={styles.socialGrid}>
            {socialLinks.map((social, index) => (
              <TouchableOpacity
                key={index}
                style={styles.socialCard}
                onPress={() => openLink(social.url)}
              >
                <View style={[styles.socialIcon, { backgroundColor: social.color }]}>
                  <Ionicons name={social.icon as any} size={24} color="#fff" />
                </View>
                <Text style={styles.socialName}>{social.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* CTA Section */}
        <View style={styles.ctaSection}>
          <LinearGradient
            colors={['#1E293B', '#334155']}
            style={styles.ctaCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.ctaContent}>
              <Text style={styles.ctaTitle}>Ready to Start Learning?</Text>
              <Text style={styles.ctaText}>
                Join thousands of students who are already accelerating their learning with StudyHub
              </Text>
              <TouchableOpacity 
                style={styles.ctaButton}
                onPress={() => navigation.navigate('index' as never)}
              >
                <Text style={styles.ctaButtonText}>Explore Subjects</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerContent}>
            <View style={styles.footerBrand}>
              <View style={styles.footerLogo}>
                <Ionicons name="book" size={24} color="#6366F1" />
                <Text style={styles.footerLogoText}>StudyHub</Text>
              </View>
              <Text style={styles.footerDescription}>
                Empowering learners with quality education resources and tools for academic success.
              </Text>
            </View>
            
            <View style={styles.footerLinks}>
              <TouchableOpacity onPress={() => navigation.navigate('index' as never)}>
                <Text style={styles.footerLink}>Home</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.navigate('announcements' as never)}>
                <Text style={styles.footerLink}>Updates</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.footerBottom}>
            <Text style={styles.footerCopyright}>
              © 2024 StudyHub. Made with ❤️ for learners everywhere
            </Text>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },

  // Header
  header: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(20px)',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 20,
    paddingHorizontal: 24,
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  headerAction: {
    width: 44,
  },
  shareButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Hero Section
  heroSection: {
    marginBottom: 80,
  },
  heroGradient: {
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  heroContent: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
    gap: 80,
  },
  heroText: {
    flex: 1,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 24,
  },
  heroBadgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  heroTitle: {
    fontSize: 48,
    fontWeight: '800',
    color: '#fff',
    lineHeight: 56,
    marginBottom: 20,
  },
  heroTitleAccent: {
    color: '#FEF3C7',
  },
  heroDescription: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 28,
  },
  heroVisual: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    height: 300,
  },
  floatingElement1: {
    position: 'absolute',
    top: 20,
    right: 40,
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(10px)',
  },
  floatingElement2: {
    position: 'absolute',
    top: 120,
    left: 20,
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(10px)',
  },
  floatingElement3: {
    position: 'absolute',
    bottom: 40,
    right: 60,
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(10px)',
  },
  mainVisual: {
    width: 200,
    height: 200,
    borderRadius: 40,
    shadowColor: '#000',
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

  // Stats Section
  statsSection: {
    paddingHorizontal: 24,
    marginBottom: 80,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 24,
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  statNumber: {
    fontSize: 36,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '600',
    textAlign: 'center',
  },

  // Mission Section
  missionSection: {
    paddingHorizontal: 24,
    marginBottom: 80,
  },
  missionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 80,
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  missionText: {
    flex: 2,
  },
  missionTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 20,
  },
  missionDescription: {
    fontSize: 16,
    color: '#64748B',
    lineHeight: 28,
    marginBottom: 24,
  },
  missionPoints: {
    gap: 12,
  },
  missionPoint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  missionPointText: {
    fontSize: 15,
    color: '#475569',
    fontWeight: '500',
  },
  missionVisual: {
    flex: 1,
    alignItems: 'center',
  },
  missionImage: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Features Section
  featuresSection: {
    paddingHorizontal: 24,
    marginBottom: 80,
  },
  sectionHeader: {
    alignItems: 'center',
    marginBottom: 48,
  },
  sectionTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 12,
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    maxWidth: 600,
    lineHeight: 24,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
  },
  featureCard: {
    width: 'calc(50% - 12px)',
    borderRadius: 20,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  featureIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  featureTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  featureDesc: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 22,
  },

  // Contact Section
  contactSection: {
    paddingHorizontal: 24,
    marginBottom: 80,
  },
  contactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
  },
  contactCard: {
    width: 'calc(50% - 12px)',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  contactIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  contactArrow: {
    padding: 8,
  },

  // Social Section
  socialSection: {
    paddingHorizontal: 24,
    marginBottom: 80,
  },
  socialTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 12,
  },
  socialSubtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 48,
  },
  socialGrid: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
  },
  socialCard: {
    alignItems: 'center',
    gap: 12,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    minWidth: 120,
  },
  socialIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },

  // CTA Section
  ctaSection: {
    paddingHorizontal: 24,
    marginBottom: 80,
  },
  ctaCard: {
    borderRadius: 24,
    padding: 60,
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
  },
  ctaContent: {
    alignItems: 'center',
    textAlign: 'center',
  },
  ctaTitle: {
    fontSize: 36,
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
    maxWidth: 600,
    lineHeight: 28,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#6366F1',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
  },
  ctaButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },

  // Footer
  footer: {
    backgroundColor: '#1E293B',
    paddingVertical: 60,
  },
  footerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
    paddingHorizontal: 24,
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
    maxWidth: 400,
  },
  footerLinks: {
    flexDirection: 'row',
    gap: 32,
  },
  footerLink: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
  },
  footerBottom: {
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 32,
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
    paddingHorizontal: 24,
  },
  footerCopyright: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
  },
});
