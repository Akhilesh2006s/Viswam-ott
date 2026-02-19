import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Video } from 'expo-av';
import { RootStackParamList } from '../App';
import { Colors } from '../constants/Colors';
import { API_BASE_URL, API_ENDPOINTS } from '../config/api';
import { storage } from '../utils/storage';
import { Ionicons } from '@expo/vector-icons';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type VideoPlayerRouteProp = RouteProp<RootStackParamList, 'VideoPlayer'>;

const { width } = Dimensions.get('window');

const VideoPlayerScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<VideoPlayerRouteProp>();
  const { videoId, videoTitle } = route.params;
  const [loading, setLoading] = useState(true);
  const [videoData, setVideoData] = useState<any>(null);
  const [videoUri, setVideoUri] = useState<string | null>(null);

  useEffect(() => {
    fetchVideoData();
  }, [videoId]);

  const fetchVideoData = async () => {
    try {
      const token = await storage.getSchoolToken();
      if (!token) {
        navigation.replace('Login');
        return;
      }

      const response = await fetch(API_ENDPOINTS.VIDEOS.BY_ID(videoId), {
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
        setLoading(false);
        return;
      }

      const data = await response.json();
      if (data.success) {
        setVideoData(data.data);
        if (data.data.videoUrl) {
          setVideoUri(`${API_BASE_URL}${data.data.videoUrl}`);
        }
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch video:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading video...</Text>
      </View>
    );
  }

  if (!videoUri) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {videoTitle}
          </Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Video not available</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {videoTitle}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.videoContainer}>
        <Video
          source={{ uri: videoUri }}
          style={styles.video}
          useNativeControls
          resizeMode="contain"
          shouldPlay={false}
        />
      </View>

      {videoData && (
        <View style={styles.infoContainer}>
          <Text style={styles.videoTitle}>{videoData.title}</Text>
          {videoData.description && (
            <Text style={styles.videoDescription}>{videoData.description}</Text>
          )}
          <View style={styles.metaContainer}>
            <Text style={styles.metaText}>
              {videoData.subject} • {videoData.class}
            </Text>
            {videoData.duration && (
              <Text style={styles.metaText}>{videoData.duration}</Text>
            )}
          </View>
        </View>
      )}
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
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 50,
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginHorizontal: 16,
    textAlign: 'center',
  },
  videoContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  infoContainer: {
    padding: 16,
  },
  videoTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  videoDescription: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 12,
    lineHeight: 24,
  },
  metaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
});

export default VideoPlayerScreen;
