import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { Colors } from '../constants/Colors';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp>();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.logoText}>Viswam OTT</Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.headerButtonText}>Log In</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerButton, styles.primaryButton]}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={[styles.headerButtonText, styles.primaryButtonText]}>
              Get Started
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Hero Section */}
      <View style={styles.heroSection}>
        <View style={styles.heroContent}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.heroLogo}
            resizeMode="contain"
          />
          <Text style={styles.heroTitle}>Viswam OTT</Text>
          <Text style={styles.heroSubtitle}>
            A Centralized Digital Learning Platform for Schools
          </Text>
          <Text style={styles.heroDescription}>
            Trusted, curriculum-aligned learning content delivered securely to schools.
            Designed for classroom and guided learning — without distractions.
          </Text>
          <Text style={styles.heroTagline}>
            One School. One Login. One Learning Platform.
          </Text>
          <View style={styles.heroButtons}>
            <TouchableOpacity
              style={styles.ctaButton}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.ctaButtonText}>Get Started</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.outlineButton}
              onPress={() => {}}
            >
              <Text style={styles.outlineButtonText}>Request Demo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Trust Strip */}
      <View style={styles.trustStrip}>
        <View style={styles.trustItem}>
          <Ionicons name="shield-checkmark" size={32} color={Colors.primary} />
          <Text style={styles.trustText}>Trusted content by Viswam</Text>
        </View>
        <View style={styles.trustItem}>
          <Ionicons name="tv" size={32} color={Colors.primary} />
          <Text style={styles.trustText}>Works on Smart TVs</Text>
        </View>
        <View style={styles.trustItem}>
          <Ionicons name="lock-closed" size={32} color={Colors.primary} />
          <Text style={styles.trustText}>No ads. No external links.</Text>
        </View>
        <View style={styles.trustItem}>
          <Ionicons name="book" size={32} color={Colors.primary} />
          <Text style={styles.trustText}>Designed for schools</Text>
        </View>
      </View>

      {/* Features */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Digital Learning Should Be Structured, Not Chaotic
        </Text>
        <View style={styles.card}>
          <Text style={styles.cardText}>• Uncontrolled content</Text>
          <Text style={styles.cardText}>• Advertisements and distractions</Text>
          <Text style={styles.cardText}>• Inconsistent learning quality</Text>
          <Text style={styles.cardText}>• Lack of ownership and control</Text>
        </View>
      </View>

      {/* CTA Section */}
      <View style={styles.ctaSection}>
        <Text style={styles.ctaTitle}>
          Bring Structured Digital Learning to Your School
        </Text>
        <Text style={styles.ctaDescription}>
          Empower classrooms with trusted digital content — securely and simply.
        </Text>
        <TouchableOpacity
          style={styles.ctaButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.ctaButtonText}>Get Started</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Image
          source={require('../assets/logo.png')}
          style={styles.footerLogo}
          resizeMode="contain"
        />
        <Text style={styles.footerText}>© 2024 Viswam OTT. All rights reserved.</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 48,
    height: 48,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.text,
  },
  headerButtonText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '500',
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  primaryButtonText: {
    color: Colors.primaryForeground,
  },
  heroSection: {
    padding: 24,
    alignItems: 'center',
    minHeight: 400,
    justifyContent: 'center',
  },
  heroContent: {
    alignItems: 'center',
    maxWidth: width - 48,
  },
  heroLogo: {
    width: 80,
    height: 80,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 20,
    color: Colors.text,
    marginBottom: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
  heroDescription: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  heroTagline: {
    fontSize: 24,
    color: Colors.primary,
    marginBottom: 32,
    textAlign: 'center',
    fontWeight: '600',
  },
  heroButtons: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  ctaButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 8,
  },
  ctaButtonText: {
    color: Colors.primaryForeground,
    fontSize: 16,
    fontWeight: '600',
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 8,
  },
  outlineButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  trustStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    padding: 24,
    backgroundColor: Colors.card,
    gap: 16,
  },
  trustItem: {
    alignItems: 'center',
    gap: 8,
    minWidth: 120,
  },
  trustText: {
    fontSize: 12,
    color: Colors.text,
    textAlign: 'center',
    fontWeight: '500',
  },
  section: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 24,
    textAlign: 'center',
  },
  card: {
    backgroundColor: Colors.card,
    padding: 24,
    borderRadius: 12,
    gap: 12,
  },
  cardText: {
    fontSize: 18,
    color: Colors.text,
    lineHeight: 28,
  },
  ctaSection: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: Colors.card,
    margin: 24,
    borderRadius: 12,
  },
  ctaTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  ctaDescription: {
    fontSize: 18,
    color: Colors.textSecondary,
    marginBottom: 24,
    textAlign: 'center',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  footerLogo: {
    width: 40,
    height: 40,
  },
  footerText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});

export default HomeScreen;
