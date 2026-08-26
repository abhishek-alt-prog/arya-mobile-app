import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AssessmentResultDTO, LessonDTO } from '../api';
import { Colors, Fonts, FontSizes, Spacing, Radius, Shadows, SubjectTheme, StarColors } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ResultsScreen({ route, navigation }: any) {
  const { result, lesson } = route.params as {
    result: AssessmentResultDTO;
    lesson: LessonDTO;
  };

  const theme = SubjectTheme[lesson.subject];
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const starAnims = useRef([1, 2, 3, 4, 5].map(() => new Animated.Value(0))).current;
  const xpAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entry animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();

    // Stagger star animations
    const starDelay = 400;
    starAnims.forEach((anim, i) => {
      if (i < result.starRating) {
        Animated.sequence([
          Animated.delay(starDelay + i * 200),
          Animated.spring(anim, {
            toValue: 1,
            tension: 100,
            friction: 5,
            useNativeDriver: true,
          }),
        ]).start();
      }
    });

    // XP counter animation
    Animated.timing(xpAnim, {
      toValue: result.xpEarned,
      duration: 1500,
      delay: 800,
      useNativeDriver: false,
    }).start();
  }, []);

  const getMessage = () => {
    if (result.starRating >= 5) return "Perfect! You're a superstar! 🌟";
    if (result.starRating >= 4) return "Brilliant work! Almost perfect! 🎉";
    if (result.starRating >= 3) return "Good job! Keep practising! 💪";
    if (result.starRating >= 2) return "Nice try! You're getting there! 🌱";
    return "Great effort! Let's try again! 🦉";
  };

  const getEmoji = () => {
    if (result.starRating >= 5) return '🏆';
    if (result.starRating >= 4) return '🌟';
    if (result.starRating >= 3) return '😊';
    if (result.starRating >= 2) return '💪';
    return '🦉';
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={
          result.starRating >= 4
            ? ['#6C5CE7', '#A29BFE', '#FD79A8']
            : ['#6C5CE7', '#A29BFE']
        }
        style={styles.gradient}
      >
        <Animated.View
          style={[
            styles.content,
            { transform: [{ scale: scaleAnim }] },
          ]}
        >
          {/* Big emoji */}
          <Text style={styles.bigEmoji}>{getEmoji()}</Text>

          {/* Stars */}
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Animated.Text
                key={i}
                style={[
                  styles.star,
                  {
                    opacity: i <= result.starRating ? starAnims[i - 1] : 0.3,
                    transform: [
                      {
                        scale: starAnims[i - 1].interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.3, 1],
                        }),
                      },
                    ],
                  },
                ]}
              >
                ⭐
              </Animated.Text>
            ))}
          </View>

          {/* Message */}
          <Text style={styles.message}>{getMessage()}</Text>

          {/* Score */}
          <View style={styles.scoreCard}>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>Score</Text>
              <Text style={styles.scoreValue}>
                {result.score}/{result.totalQuestions}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>XP Earned</Text>
              <Text style={[styles.scoreValue, { color: Colors.xp }]}>
                +{result.xpEarned} ⭐
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>Total XP</Text>
              <Text style={styles.scoreValue}>{result.newTotalXp}</Text>
            </View>
            {result.currentStreak > 1 && (
              <>
                <View style={styles.divider} />
                <View style={styles.scoreRow}>
                  <Text style={styles.scoreLabel}>Streak</Text>
                  <Text style={[styles.scoreValue, { color: Colors.streak }]}>
                    {result.currentStreak} days 🔥
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Level up */}
          {result.newLevel && (
            <View style={styles.levelUpCard}>
              <Text style={styles.levelUpEmoji}>🎊</Text>
              <Text style={styles.levelUpText}>Level Up!</Text>
              <Text style={styles.levelUpTitle}>
                Level {result.newLevel} — {result.newLevelTitle}
              </Text>
            </View>
          )}

          {/* New rewards */}
          {result.newRewards.length > 0 && (
            <View style={styles.rewardsSection}>
              <Text style={styles.rewardsTitle}>New Rewards! 🎁</Text>
              {result.newRewards.map((reward) => (
                <View key={reward.id} style={styles.rewardItem}>
                  <Text style={styles.rewardEmoji}>
                    {reward.type === 'TROPHY' ? '🏆' :
                     reward.type.startsWith('MEDAL') ? '🏅' : '🎖️'}
                  </Text>
                  <Text style={styles.rewardDesc}>{reward.description}</Text>
                </View>
              ))}
            </View>
          )}
        </Animated.View>

        {/* Bottom buttons */}
        <View style={styles.bottomButtons}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={async () => {
              if (result.starRating >= 3) {
                // Fetch next lesson and go to it
                try {
                  const nextLesson = await api.getNextLesson();
                  if (nextLesson && nextLesson.id) {
                    navigation.replace('Lesson', { lessonId: nextLesson.id });
                  } else {
                    navigation.popToTop(); // fallback to home
                  }
                } catch (e) {
                  navigation.popToTop();
                }
              } else {
                // Retry current lesson
                navigation.replace('Lesson', { lessonId: lesson.id });
              }
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>
              {result.starRating >= 3 ? 'Next Lesson 🚀' : 'Retry Lesson 🔄'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.popToTop()}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryButtonText}>Back Home 🏠</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: 80,
  },

  bigEmoji: { fontSize: 80, marginBottom: Spacing.md },

  starsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  star: { fontSize: 40 },

  message: {
    ...Fonts.heading,
    fontSize: FontSizes.xl,
    color: '#FFF',
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },

  scoreCard: {
    backgroundColor: '#FFFFFF20',
    borderRadius: Radius.xl,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    width: '100%',
    maxWidth: 360,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  scoreLabel: {
    ...Fonts.body,
    fontSize: FontSizes.md,
    color: '#FFFFFFCC',
  },
  scoreValue: {
    ...Fonts.subheading,
    fontSize: FontSizes.lg,
    color: '#FFF',
  },
  divider: {
    height: 1,
    backgroundColor: '#FFFFFF20',
  },

  // Level up
  levelUpCard: {
    backgroundColor: '#FFFFFF30',
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    marginTop: Spacing.lg,
    width: '100%',
    maxWidth: 360,
  },
  levelUpEmoji: { fontSize: 48 },
  levelUpText: {
    ...Fonts.heading,
    fontSize: FontSizes.xxl,
    color: '#FFF',
    marginTop: Spacing.sm,
  },
  levelUpTitle: {
    ...Fonts.body,
    fontSize: FontSizes.md,
    color: '#FFFFFFCC',
    marginTop: 4,
  },

  // Rewards
  rewardsSection: {
    marginTop: Spacing.lg,
    width: '100%',
    maxWidth: 360,
  },
  rewardsTitle: {
    ...Fonts.subheading,
    fontSize: FontSizes.lg,
    color: '#FFF',
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: '#FFFFFF20',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  rewardEmoji: { fontSize: 32 },
  rewardDesc: { ...Fonts.bodyBold, fontSize: FontSizes.md, color: '#FFF', flex: 1 },

  // Bottom
  bottomButtons: {
    padding: Spacing.xl,
    paddingBottom: 50,
    gap: Spacing.md,
  },
  primaryButton: {
    backgroundColor: '#FFF',
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    alignItems: 'center',
    ...Shadows.button,
  },
  primaryButtonText: {
    ...Fonts.subheading,
    fontSize: FontSizes.lg,
    color: Colors.primary,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF60',
  },
  secondaryButtonText: {
    ...Fonts.subheading,
    fontSize: FontSizes.lg,
    color: '#FFF',
  },
});
