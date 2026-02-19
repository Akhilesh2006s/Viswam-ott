import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../App';
import { Colors } from '../constants/Colors';
import { API_ENDPOINTS } from '../config/api';
import { storage } from '../utils/storage';
import { Ionicons } from '@expo/vector-icons';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type SubjectsRouteProp = RouteProp<RootStackParamList, 'Subjects'>;

const SubjectsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<SubjectsRouteProp>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [subjects, setSubjects] = useState<any[]>([]);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const token = await storage.getSchoolToken();
      if (!token) {
        navigation.replace('Login');
        return;
      }

      const response = await fetch(API_ENDPOINTS.SUBJECTS.BASE, {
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
        setSubjects(data.data || []);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch subjects:', error);
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchSubjects();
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Subjects</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {subjects.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No subjects available.</Text>
          </View>
        ) : (
          <View style={styles.subjectsList}>
            {subjects.map((subject) => (
              <TouchableOpacity
                key={subject._id}
                style={styles.subjectCard}
                onPress={() =>
                  navigation.navigate('LearningLibrary', {
                    videoId: undefined,
                  })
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
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
            ))}
          </View>
        )}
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
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  subjectsList: {
    gap: 12,
  },
  subjectCard: {
    backgroundColor: Colors.card,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  subjectEmoji: {
    fontSize: 48,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  subjectClasses: {
    fontSize: 14,
    color: Colors.textSecondary,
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
});

export default SubjectsScreen;
