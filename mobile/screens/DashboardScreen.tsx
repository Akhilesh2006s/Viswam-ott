import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { Colors } from '../constants/Colors';
import { API_BASE_URL, API_ENDPOINTS } from '../config/api';
import { storage } from '../utils/storage';
import { Ionicons } from '@expo/vector-icons';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const DashboardScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalSubjects: 0,
    totalVideos: 0,
    storageUsed: '0 B',
    weeklyActiveLogins: 0,
  });
  const [subjects, setSubjects] = useState<any[]>([]);
  const [recentVideos, setRecentVideos] = useState<any[]>([]);
  const [schoolName, setSchoolName] = useState('School');

  useEffect(() => {
    checkAuth();
    fetchDashboardData();
  }, []);

  const checkAuth = async () => {
    const token = await storage.getSchoolToken();
    if (!token) {
      navigation.replace('Login');
      return;
    }

    const school = await storage.getSchool();
    if (school) {
      setSchoolName(school.name || 'School');
    }
  };

  const fetchDashboardData = async () => {
    try {
      const token = await storage.getSchoolToken();
      if (!token) {
        navigation.replace('Login');
        return;
      }

      const response = await fetch(API_ENDPOINTS.SCHOOLS.DASHBOARD, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          await storage.clearAuth();
          navigation.replace('Login');
          return;
        }
        console.error('Failed to fetch dashboard data');
        setLoading(false);
        return;
      }

      const data = await response.json();
      if (data.success) {
        setStats({
          totalSubjects: data.data.totalSubjects || 0,
          totalVideos: data.data.totalVideos || 0,
          storageUsed: data.data.storageUsed || '0 B',
          weeklyActiveLogins: data.data.weeklyActiveLogins || 0,
        });
        setSubjects(data.data.subjects || []);
        setRecentVideos(data.data.recentVideos || []);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const getSubjectEmoji = (name: string) => {
    const nameLower = name.toLowerCase();
    if (nameLower.includes('math')) return '📐';
    if (nameLower.includes('science')) return '🔬';
    if (nameLower.includes('english')) return '📚';
    if (nameLower.includes('history')) return '🌍';
    if (nameLower.includes('computer')) return '💻';
    return '📖';
  };

  const formatClasses = (classes: string[]) => {
    if (!classes || classes.length === 0) return 'N/A';
    if (classes.length === 1) return classes[0];
    const sorted = [...classes].sort();
    return `${sorted[0]} - ${sorted[sorted.length - 1]}`;
  };

  const isNewVideo = (createdAt: string) => {
    if (!createdAt) return false;
    const videoDate = new Date(createdAt);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return videoDate >= weekAgo;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Welcome, {schoolName}</Text>
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => navigation.navigate('Settings')}
        >
          <Ionicons name="settings-outline" size={24} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Stats Cards */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="book-outline" size={32} color={Colors.primary} />
              <Text style={styles.statValue}>{stats.totalSubjects}</Text>
              <Text style={styles.statLabel}>Total Subjects</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="videocam-outline" size={32} color={Colors.primary} />
              <Text style={styles.statValue}>{stats.totalVideos}</Text>
              <Text style={styles.statLabel}>Total Videos</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="hardware-chip-outline" size={32} color={Colors.primary} />
              <Text style={styles.statValue}>{stats.storageUsed}</Text>
              <Text style={styles.statLabel}>Storage Used</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="people-outline" size={32} color={Colors.primary} />
              <Text style={styles.statValue}>{stats.weeklyActiveLogins}</Text>
              <Text style={styles.statLabel}>Weekly Logins</Text>
            </View>
          </View>
        </View>

        {/* Subject Cards */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subjects</Text>
          {subjects.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No subjects available yet.</Text>
            </View>
          ) : (
            <View style={styles.subjectsGrid}>
              {subjects.map((subject) => (
                <TouchableOpacity
                  key={subject._id}
                  style={styles.subjectCard}
                  onPress={() =>
                    navigation.navigate('Subjects', { subjectId: subject._id })
                  }
                >
                  <Text style={styles.subjectEmoji}>
                    {getSubjectEmoji(subject.name)}
                  </Text>
                  <View style={styles.subjectInfo}>
                    <Text style={styles.subjectName}>{subject.name}</Text>
                    <Text style={styles.subjectClasses}>
                      {formatClasses(subject.classes)}
                    </Text>
                  </View>
                  <View style={styles.videoCountBadge}>
                    <Text style={styles.videoCountText}>
                      {subject.videoCount}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Recent Videos */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Videos</Text>
            {recentVideos.some((v) => isNewVideo(v.createdAt)) && (
              <View style={styles.newBadge}>
                <Text style={styles.newBadgeText}>NEW</Text>
              </View>
            )}
          </View>
          {recentVideos.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No videos available yet.</Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.videosScroll}
            >
              {recentVideos.map((video) => (
                <TouchableOpacity
                  key={video._id}
                  style={styles.videoCard}
                  onPress={() =>
                    navigation.navigate('VideoPlayer', {
                      videoId: video._id,
                      videoTitle: video.title,
                    })
                  }
                >
                  {video.thumbnailUrl ? (
                    <Image
                      source={{
                        uri: `${API_BASE_URL}${video.thumbnailUrl}`,
                      }}
                      style={styles.videoThumbnail}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.videoThumbnailPlaceholder}>
                      <Text style={styles.videoPlaceholderEmoji}>
                        {getSubjectEmoji(video.subject)}
                      </Text>
                    </View>
                  )}
                  {isNewVideo(video.createdAt) && (
                    <View style={styles.videoNewBadge}>
                      <Text style={styles.videoNewBadgeText}>NEW</Text>
                    </View>
                  )}
                  <View style={styles.videoInfo}>
                    <Text style={styles.videoTitle} numberOfLines={2}>
                      {video.title}
                    </Text>
                    <Text style={styles.videoMeta}>
                      {video.subject} • {video.class}
                    </Text>
                    {video.duration && (
                      <Text style={styles.videoDuration}>{video.duration}</Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    color: Colors.text,
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text,
  },
  settingsButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.card,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.text,
  },
  statLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  subjectsGrid: {
    gap: 12,
  },
  subjectCard: {
    backgroundColor: Colors.card,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  subjectEmoji: {
    fontSize: 48,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  subjectClasses: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  videoCountBadge: {
    backgroundColor: Colors.primary + '33',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  videoCountText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: Colors.card,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
  videosScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  videoCard: {
    width: 280,
    backgroundColor: Colors.card,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 12,
  },
  videoThumbnail: {
    width: '100%',
    height: 160,
    backgroundColor: Colors.border,
  },
  videoThumbnailPlaceholder: {
    width: '100%',
    height: 160,
    backgroundColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoPlaceholderEmoji: {
    fontSize: 64,
  },
  videoNewBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  videoNewBadgeText: {
    color: Colors.primaryForeground,
    fontSize: 12,
    fontWeight: 'bold',
  },
  videoInfo: {
    padding: 12,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  videoMeta: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  videoDuration: {
    fontSize: 12,
    color: Colors.muted,
  },
  newBadge: {
    backgroundColor: Colors.primary + '33',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  newBadgeText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default DashboardScreen;
