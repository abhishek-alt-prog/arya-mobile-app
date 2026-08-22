import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { api, LessonDTO, BFF_BASE_URL } from '../api';
import { Colors, Fonts, FontSizes, Spacing, Radius, Shadows, SubjectTheme } from '../theme';
import { useAudioPlayer } from 'expo-audio';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function LessonScreen({ route, navigation }: any) {
  const { lessonId } = route.params;
  const [lesson, setLesson] = useState<LessonDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSection, setCurrentSection] = useState(-1); // -1 = intro
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  
  const player = useAudioPlayer();

  function playAudio(urlPath?: string | null) {
    if (!urlPath) return;
    const fullUrl = `${BFF_BASE_URL}${urlPath}`;
    player.replace(fullUrl);
    player.play();
  }

  useEffect(() => {
    loadLesson();
  }, []);

  useEffect(() => {
    // Animate each section transition
    fadeAnim.setValue(0);
    slideAnim.setValue(30);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();

    // Auto-play audio for the current section
    if (!lesson) return;
    const sections = lesson.content?.sections || [];
    const isIntro = currentSection === -1;
    const isSummary = currentSection === sections.length;

    let audioPath: string | null | undefined = null;
    if (isIntro) {
      audioPath = lesson.content?.audioUrl;
    } else if (isSummary) {
      audioPath = lesson.content?.summaryAudioUrl;
    } else if (sections[currentSection]) {
      audioPath = sections[currentSection].audioUrl;
    }

    if (audioPath) {
      const fullUrl = `${BFF_BASE_URL}${audioPath}`;
      player.replace(fullUrl);
      player.play();
    }
  }, [currentSection, lesson]);

  const loadLesson = async () => {
    try {
      const data = await api.getLesson(lessonId);
      setLesson(data);

      // Mark as started
      if (data.status === 'NOT_STARTED') {
        api.startLesson(lessonId).catch(console.error);
      }
    } catch (err) {
      console.error('Failed to load lesson:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !lesson) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Preparing your lesson…</Text>
      </View>
    );
  }

  const theme = SubjectTheme[lesson.subject];
  const sections = lesson.content?.sections || [];
  const totalSteps = sections.length + 2; // intro + sections + summary
  const isIntro = currentSection === -1;
  const isSummary = currentSection === sections.length;
  const currentStep = currentSection + 2; // 1-indexed (intro = 1)

  const goNext = () => {
    if (isSummary) {
      // Go to assessment
      navigation.replace('Assessment', { lessonId: lesson.id, lesson });
    } else {
      setCurrentSection((prev) => prev + 1);
    }
  };

  const goBack = () => {
    if (isIntro) {
      navigation.goBack();
    } else {
      setCurrentSection((prev) => prev - 1);
    }
  };

  const section = !isIntro && !isSummary ? sections[currentSection] : null;

  return (
    <View style={styles.container}>
      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <TouchableOpacity onPress={goBack} style={styles.navButton}>
          <Feather name="arrow-left" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.progressBarBg}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${(currentStep / totalSteps) * 100}%`,
                backgroundColor: theme.color,
              },
            ]}
          />
        </View>
        <Text style={styles.stepText}>
          {currentStep}/{totalSteps}
        </Text>
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* ── Introduction ──────────────────────────────────── */}
          {isIntro && (
            <View style={styles.introCard}>
              <Text style={styles.mascotBig}>🦉</Text>
              <Text style={styles.introTitle}>{lesson.content?.title}</Text>
              <View style={[styles.subjectBadge, { backgroundColor: theme.color + '20' }]}>
                <Text style={[styles.subjectBadgeText, { color: theme.dark }]}>
                  {theme.emoji} {theme.label} · {lesson.unitName}
                </Text>
              </View>
              {lesson.content?.audioUrl && (
                <TouchableOpacity onPress={() => playAudio(lesson.content!.audioUrl)} style={[styles.audioButton, { borderColor: theme.color }]}>
                  <Feather name="volume-2" size={24} color={theme.color} />
                  <Text style={[styles.audioButtonText, { color: theme.color }]}>Listen</Text>
                </TouchableOpacity>
              )}
              <Text style={styles.introText}>{lesson.content?.introduction}</Text>
            </View>
          )}

          {/* ── Content Section ───────────────────────────────── */}
          {section && (
            <View style={styles.sectionCard}>
              <View style={[styles.sectionNumber, { backgroundColor: theme.color }]}>
                <Text style={styles.sectionNumberText}>{currentSection + 1}</Text>
              </View>
              <Text style={styles.sectionHeading}>{section.heading}</Text>
              {section.audioUrl && (
                <TouchableOpacity onPress={() => playAudio(section.audioUrl)} style={[styles.audioButton, { borderColor: theme.color }]}>
                  <Feather name="volume-2" size={24} color={theme.color} />
                  <Text style={[styles.audioButtonText, { color: theme.color }]}>Listen</Text>
                </TouchableOpacity>
              )}
              <Text style={styles.sectionBody}>{section.body}</Text>

              {section.imageUrl ? (
                <Image source={{ uri: `${BFF_BASE_URL}${section.imageUrl}` }} style={styles.sectionImage} />
              ) : section.imageDescription ? (
                <View style={[styles.imagePlaceholder, { borderColor: theme.color + '30' }]}>
                  <Feather name="image" size={32} color={theme.color} />
                  <Text style={[styles.imagePlaceholderText, { color: theme.color }]}>
                    {section.imageDescription}
                  </Text>
                </View>
              ) : null}

              {section.funFact && (
                <View style={styles.funFactCard}>
                  <Text style={styles.funFactEmoji}>💡</Text>
                  <Text style={styles.funFactText}>{section.funFact}</Text>
                </View>
              )}
            </View>
          )}

          {/* ── Summary ──────────────────────────────────────── */}
          {isSummary && (
            <View style={styles.summaryCard}>
              <Text style={styles.summaryEmoji}>🌟</Text>
              <Text style={styles.summaryTitle}>Great Job!</Text>
              <Text style={styles.summaryText}>{lesson.content?.summary}</Text>
              <Text style={styles.summaryNote}>
                Ready for a quick quiz? Let's see what you've learned!
              </Text>
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.ctaButton, { backgroundColor: theme.color }]}
          onPress={goNext}
          activeOpacity={0.8}
        >
          <Text style={styles.ctaText}>
            {isSummary ? "Let's Go! 🚀" : 'Continue'}
          </Text>
          <Feather
            name={isSummary ? 'zap' : 'arrow-right'}
            size={20}
            color="#FFF"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    ...Fonts.body,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },

  // Progress
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: 60,
    paddingBottom: Spacing.sm,
    gap: Spacing.md,
    backgroundColor: Colors.surface,
  },
  navButton: { padding: Spacing.xs },
  progressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', borderRadius: 4 },
  stepText: {
    ...Fonts.caption,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    minWidth: 40,
    textAlign: 'right',
  },

  // Scroll
  scrollArea: { flex: 1 },
  scrollContent: { padding: Spacing.lg, paddingBottom: 120 },

  // Intro
  introCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadows.card,
  },
  mascotBig: { fontSize: 80 },
  introTitle: {
    ...Fonts.heading,
    fontSize: FontSizes.xxl,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  subjectBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.round,
    marginTop: Spacing.md,
  },
  subjectBadgeText: {
    ...Fonts.bodyBold,
    fontSize: FontSizes.sm,
  },
  introText: {
    ...Fonts.body,
    fontSize: FontSizes.lg,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.lg,
    lineHeight: 28,
  },

  // Section
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    ...Shadows.card,
  },
  sectionNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionNumberText: {
    ...Fonts.heading,
    fontSize: FontSizes.md,
    color: '#FFF',
  },
  sectionHeading: {
    ...Fonts.heading,
    fontSize: FontSizes.xl,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  sectionBody: {
    ...Fonts.body,
    fontSize: FontSizes.lg,
    color: Colors.textPrimary,
    lineHeight: 30,
  },
  imagePlaceholder: {
    marginTop: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  imagePlaceholderText: {
    ...Fonts.caption,
    fontSize: FontSizes.sm,
    textAlign: 'center',
  },
  sectionImage: {
    width: '100%',
    height: 250,
    borderRadius: Radius.lg,
    marginTop: Spacing.lg,
    resizeMode: 'contain',
  },
  audioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderRadius: Radius.round,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  audioButtonText: {
    ...Fonts.bodyBold,
    fontSize: FontSizes.md,
  },
  funFactCard: {
    flexDirection: 'row',
    backgroundColor: '#FDCB6E20',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginTop: Spacing.lg,
    gap: Spacing.sm,
    alignItems: 'flex-start',
  },
  funFactEmoji: { fontSize: 24 },
  funFactText: {
    ...Fonts.body,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
    flex: 1,
    lineHeight: 24,
  },

  // Summary
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadows.card,
  },
  summaryEmoji: { fontSize: 64 },
  summaryTitle: {
    ...Fonts.heading,
    fontSize: FontSizes.xxl,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
  },
  summaryText: {
    ...Fonts.body,
    fontSize: FontSizes.lg,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.md,
    lineHeight: 28,
  },
  summaryNote: {
    ...Fonts.bodyBold,
    fontSize: FontSizes.md,
    color: Colors.primary,
    marginTop: Spacing.lg,
    textAlign: 'center',
  },

  // Bottom bar
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.lg,
    paddingBottom: 40,
    backgroundColor: Colors.background,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    gap: Spacing.sm,
    ...Shadows.button,
  },
  ctaText: {
    ...Fonts.subheading,
    fontSize: FontSizes.lg,
    color: '#FFF',
  },
});
