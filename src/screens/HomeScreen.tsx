import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  Animated,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { api, Dashboard, Subject } from '../api';
import { Colors, Fonts, FontSizes, Spacing, Radius, Shadows, SubjectTheme } from '../theme';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }: any) {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bounceAnim = useState(new Animated.Value(0))[0];

  const fetchDashboard = async () => {
    try {
      setError(null);
      const data = await api.getDashboard();
      setDashboard(data);
    } catch (err: any) {
      setError(err.message || 'Could not connect to server');
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDashboard();
    }, [])
  );

  useEffect(() => {
    // Gentle bounce animation for the mascot
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: -8, duration: 1200, useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 0, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboard();
    setRefreshing(false);
  };

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.mascot}>🦉</Text>
        <Text style={styles.errorTitle}>Oops!</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchDashboard}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!dashboard) {
    return (
      <View style={styles.center}>
        <Animated.Text
          style={[styles.loadingMascot, { transform: [{ translateY: bounceAnim }] }]}
        >
          🦉
        </Animated.Text>
        <Text style={styles.loadingText}>Loading your world…</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* ── Header ──────────────────────────────────────────────── */}
      <LinearGradient
        colors={['#6C5CE7', '#A29BFE']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Hello, {dashboard.childName}! 👋</Text>
            <Text style={styles.levelBadge}>
              Lv.{dashboard.level} · {dashboard.levelTitle}
            </Text>
          </View>
          <Animated.Text
            style={[styles.headerMascot, { transform: [{ translateY: bounceAnim }] }]}
          >
            🦉
          </Animated.Text>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{dashboard.totalXp}</Text>
            <Text style={styles.statLabel}>⭐ XP</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{dashboard.currentStreak}</Text>
            <Text style={styles.statLabel}>🔥 Streak</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{dashboard.xpToNextLevel}</Text>
            <Text style={styles.statLabel}>📈 To Level Up</Text>
          </View>
        </View>
      </LinearGradient>

      {/* ── Subject Cards ───────────────────────────────────────── */}
      <Text style={styles.sectionTitle}>Your Subjects</Text>

      <View style={styles.subjectGrid}>
        {dashboard.subjects.map((subj) => {
          const theme = SubjectTheme[subj.subject as keyof typeof SubjectTheme];
          return (
            <TouchableOpacity
              key={subj.subject}
              style={[styles.subjectCard, { borderLeftColor: theme.color }]}
              onPress={() => navigation.navigate('Subject', {
                subject: subj.subject,
                displayName: subj.displayName,
              })}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={[theme.light + '30', theme.color + '10']}
                style={styles.subjectCardGradient}
              >
                <View style={styles.subjectCardHeader}>
                  <Text style={styles.subjectEmoji}>{theme.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.subjectName, { color: theme.dark }]}>
                      {subj.displayName}
                    </Text>
                    <Text style={styles.subjectMeta}>
                      {subj.lessonsCompleted}/{subj.lessonsTotal} lessons
                    </Text>
                  </View>
                  <Feather name="chevron-right" size={24} color={theme.color} />
                </View>

                {/* Progress bar */}
                <View style={styles.progressBarBg}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${Math.min(subj.progressPercent, 100)}%`,
                        backgroundColor: theme.color,
                      },
                    ]}
                  />
                </View>

                <View style={styles.subjectCardFooter}>
                  <Text style={styles.progressPct}>
                    {subj.progressPercent.toFixed(0)}% complete
                  </Text>
                  {subj.avgStarRating > 0 && (
                    <Text style={styles.starRating}>
                      {'⭐'.repeat(Math.round(subj.avgStarRating))} {subj.avgStarRating.toFixed(1)}
                    </Text>
                  )}
                </View>
              </LinearGradient>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── Next Lesson CTA ─────────────────────────────────────── */}
      {dashboard.nextLesson && (
        <>
          <Text style={styles.sectionTitle}>Continue Learning</Text>
          <TouchableOpacity
            style={styles.nextLessonCard}
            onPress={() => navigation.navigate('Lesson', { lessonId: dashboard.nextLesson!.id })}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#6C5CE7', '#A29BFE']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.nextLessonGradient}
            >
              <View style={styles.nextLessonContent}>
                <Text style={styles.nextLessonLabel}>Up Next</Text>
                <Text style={styles.nextLessonTitle}>
                  {dashboard.nextLesson.contentTitle || dashboard.nextLesson.topicName}
                </Text>
                <Text style={styles.nextLessonMeta}>
                  {SubjectTheme[dashboard.nextLesson.subject]?.emoji}{' '}
                  {SubjectTheme[dashboard.nextLesson.subject]?.label} ·{' '}
                  {dashboard.nextLesson.unitName}
                </Text>
              </View>
              <View style={styles.nextLessonButton}>
                <Feather name="play-circle" size={48} color="#FFF" />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </>
      )}

      {/* ── Recent Rewards ──────────────────────────────────────── */}
      {dashboard.recentRewards.length > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Rewards</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Rewards')}>
              <Text style={styles.seeAll}>See All →</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rewardsScroll}>
            {dashboard.recentRewards.map((reward) => (
              <View key={reward.id} style={styles.rewardChip}>
                <Text style={styles.rewardIcon}>
                  {reward.type === 'TROPHY' ? '🏆' :
                   reward.type.startsWith('MEDAL') ? '🏅' : '🎖️'}
                </Text>
                <Text style={styles.rewardName} numberOfLines={1}>{reward.description}</Text>
              </View>
            ))}
          </ScrollView>
        </>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: Spacing.xl,
  },

  // Loading
  mascot: { fontSize: 80, marginBottom: Spacing.lg },
  loadingMascot: { fontSize: 80 },
  loadingText: {
    ...Fonts.body,
    fontSize: FontSizes.lg,
    color: Colors.textSecondary,
    marginTop: Spacing.lg,
  },

  // Error
  errorTitle: { ...Fonts.heading, fontSize: FontSizes.xl, color: Colors.error, marginTop: Spacing.md },
  errorText: { ...Fonts.body, fontSize: FontSizes.md, color: Colors.textSecondary, marginTop: Spacing.sm, textAlign: 'center' },
  retryButton: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
  },
  retryText: { ...Fonts.bodyBold, color: '#FFF', fontSize: FontSizes.md },

  // Header
  header: {
    padding: Spacing.lg,
    paddingTop: 60,
    paddingBottom: Spacing.xl,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    ...Fonts.heading,
    fontSize: FontSizes.xxl,
    color: '#FFF',
  },
  levelBadge: {
    ...Fonts.body,
    fontSize: FontSizes.sm,
    color: '#FFFFFFCC',
    marginTop: 2,
  },
  headerMascot: {
    fontSize: 56,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: Spacing.lg,
    backgroundColor: '#FFFFFF20',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
  },
  statItem: { alignItems: 'center' },
  statValue: { ...Fonts.heading, fontSize: FontSizes.xl, color: '#FFF' },
  statLabel: { ...Fonts.caption, fontSize: FontSizes.xs, color: '#FFFFFFBB', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: '#FFFFFF30' },

  // Sections
  sectionTitle: {
    ...Fonts.subheading,
    fontSize: FontSizes.lg,
    color: Colors.textPrimary,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginRight: Spacing.lg,
  },
  seeAll: {
    ...Fonts.bodyBold,
    fontSize: FontSizes.sm,
    color: Colors.primary,
  },

  // Subject cards
  subjectGrid: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  subjectCard: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderLeftWidth: 4,
    ...Shadows.card,
  },
  subjectCardGradient: {
    padding: Spacing.lg,
  },
  subjectCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  subjectEmoji: {
    fontSize: 40,
  },
  subjectName: {
    ...Fonts.subheading,
    fontSize: FontSizes.lg,
  },
  subjectMeta: {
    ...Fonts.caption,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#00000010',
    borderRadius: 4,
    marginTop: Spacing.md,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  subjectCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  progressPct: {
    ...Fonts.caption,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  starRating: {
    ...Fonts.caption,
    fontSize: FontSizes.xs,
    color: Colors.goldDark,
  },

  // Next lesson
  nextLessonCard: {
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    ...Shadows.floating,
  },
  nextLessonGradient: {
    flexDirection: 'row',
    padding: Spacing.lg,
    alignItems: 'center',
  },
  nextLessonContent: { flex: 1 },
  nextLessonLabel: {
    ...Fonts.caption,
    fontSize: FontSizes.xs,
    color: '#FFFFFFBB',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  nextLessonTitle: {
    ...Fonts.subheading,
    fontSize: FontSizes.lg,
    color: '#FFF',
    marginTop: 4,
  },
  nextLessonMeta: {
    ...Fonts.caption,
    fontSize: FontSizes.sm,
    color: '#FFFFFFAA',
    marginTop: 4,
  },
  nextLessonButton: {
    marginLeft: Spacing.md,
  },

  // Rewards
  rewardsScroll: {
    paddingHorizontal: Spacing.lg,
  },
  rewardChip: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginRight: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    ...Shadows.card,
  },
  rewardIcon: { fontSize: 24 },
  rewardName: {
    ...Fonts.bodyBold,
    fontSize: FontSizes.sm,
    color: Colors.textPrimary,
    maxWidth: 150,
  },
});
