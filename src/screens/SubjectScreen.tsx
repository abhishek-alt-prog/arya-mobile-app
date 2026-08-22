import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { api, LessonSummaryDTO, Subject } from '../api';
import { Colors, Fonts, FontSizes, Spacing, Radius, Shadows, SubjectTheme, StarColors } from '../theme';

interface RouteParams {
  subject: Subject;
  displayName: string;
}

export default function SubjectScreen({ route, navigation }: any) {
  const { subject, displayName } = route.params as RouteParams;
  const theme = SubjectTheme[subject];
  const [lessons, setLessons] = useState<LessonSummaryDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLessons();
  }, []);

  const loadLessons = async () => {
    try {
      console.log(`Fetching lessons for subject: ${subject}`);
      const data = await api.getLessonsForSubject(subject);
      console.log(`Fetched ${data.length} lessons`);
      console.log('Lesson data:', data);
      setLessons(data);
    } catch (err) {
      console.error('Failed to load lessons:', err);
    } finally {
      setLoading(false);
    }
  };

  // Group lessons by unit
  const unitMap = new Map<string, LessonSummaryDTO[]>();
  lessons.forEach((l) => {
    const existing = unitMap.get(l.unitName) || [];
    existing.push(l);
    unitMap.set(l.unitName, existing);
  });

  const renderStars = (rating: number | null) => {
    if (!rating) return null;
    return (
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Text
            key={i}
            style={{ fontSize: 14, color: i <= rating ? StarColors[rating] : '#E0E0E0' }}
          >
            ★
          </Text>
        ))}
      </View>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <Feather name="check-circle" size={20} color={Colors.success} />;
      case 'IN_PROGRESS':
        return <Feather name="clock" size={20} color={Colors.warning} />;
      default:
        return <Feather name="circle" size={20} color={Colors.textLight} />;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={theme.gradient as unknown as string[]}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Feather name="arrow-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerEmoji}>{theme.emoji}</Text>
        <Text style={styles.headerTitle}>{displayName}</Text>
        <Text style={styles.headerSubtitle}>
          {lessons.filter((l) => l.status === 'COMPLETED').length}/{lessons.length} lessons complete
        </Text>
      </LinearGradient>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.color} />
        </View>
      ) : lessons.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyEmoji}>📚</Text>
          <Text style={styles.emptyTitle}>No Lessons Yet</Text>
          <Text style={styles.emptyText}>
            Lessons will appear here once the tutor agent creates them.
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
        >
          {Array.from(unitMap.entries()).map(([unitName, unitLessons]) => (
            <View key={unitName} style={styles.unitSection}>
              <View style={styles.unitHeader}>
                <View style={[styles.unitDot, { backgroundColor: theme.color }]} />
                <Text style={styles.unitName}>{unitName}</Text>
              </View>

              {unitLessons.map((lesson, idx) => (
                <TouchableOpacity
                  key={lesson.id}
                  style={[
                    styles.lessonCard,
                    lesson.status === 'COMPLETED' && styles.lessonCardCompleted,
                  ]}
                  onPress={() => navigation.navigate('Lesson', { lessonId: lesson.id })}
                  activeOpacity={0.7}
                >
                  {/* Connector line */}
                  {idx < unitLessons.length - 1 && (
                    <View style={[styles.connector, { backgroundColor: theme.color + '30' }]} />
                  )}

                  <View style={styles.lessonRow}>
                    {getStatusIcon(lesson.status)}
                    <View style={styles.lessonInfo}>
                      <Text style={styles.lessonTopic} numberOfLines={2}>
                        {lesson.contentTitle || lesson.topicName}
                      </Text>
                      <View style={styles.lessonMeta}>
                        <Text style={[styles.difficultyBadge, {
                          color: lesson.difficulty === 'HARD' ? Colors.error :
                                 lesson.difficulty === 'MEDIUM' ? Colors.warning : Colors.success,
                          backgroundColor: lesson.difficulty === 'HARD' ? Colors.error + '15' :
                                           lesson.difficulty === 'MEDIUM' ? Colors.warning + '15' : Colors.success + '15',
                        }]}>
                          {lesson.difficulty}
                        </Text>
                        {renderStars(lesson.starRating)}
                      </View>
                    </View>
                    <Feather name="chevron-right" size={20} color={Colors.textLight} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.xl },

  // Header
  header: {
    paddingTop: 60,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: Spacing.lg,
  },
  headerEmoji: { fontSize: 56 },
  headerTitle: { ...Fonts.heading, fontSize: FontSizes.xxl, color: '#FFF', marginTop: Spacing.sm },
  headerSubtitle: { ...Fonts.body, fontSize: FontSizes.sm, color: '#FFFFFFBB', marginTop: 4 },

  // Empty state
  emptyEmoji: { fontSize: 64, marginBottom: Spacing.md },
  emptyTitle: { ...Fonts.subheading, fontSize: FontSizes.xl, color: Colors.textPrimary },
  emptyText: { ...Fonts.body, fontSize: FontSizes.md, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm },

  // Lessons list
  scrollArea: { flex: 1 },
  scrollContent: { padding: Spacing.lg },

  unitSection: { marginBottom: Spacing.xl },
  unitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  unitDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  unitName: {
    ...Fonts.subheading,
    fontSize: FontSizes.lg,
    color: Colors.textPrimary,
  },

  lessonCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.lg,
    ...Shadows.card,
  },
  lessonCardCompleted: {
    opacity: 0.75,
  },
  connector: {
    position: 'absolute',
    left: -Spacing.md,
    top: '50%',
    bottom: -Spacing.sm,
    width: 2,
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  lessonInfo: { flex: 1 },
  lessonTopic: {
    ...Fonts.bodyBold,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
  lessonMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  difficultyBadge: {
    ...Fonts.caption,
    fontSize: FontSizes.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    overflow: 'hidden',
  },
  starsRow: { flexDirection: 'row', gap: 1 },
});
