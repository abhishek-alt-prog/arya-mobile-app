import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Animated,
  Dimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { api, LessonDTO, Question, AssessmentAnswer } from '../api';
import { Colors, Fonts, FontSizes, Spacing, Radius, Shadows, SubjectTheme } from '../theme';

export default function AssessmentScreen({ route, navigation }: any) {
  const { lessonId, lesson } = route.params as { lessonId: string; lesson: LessonDTO };
  const questions = lesson.assessmentQuestions || [];
  const theme = SubjectTheme[lesson.subject];

  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Map<string, { answer: string; timeSpentSeconds: number }>>(new Map());
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [fillText, setFillText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
  const [timeSpent, setTimeSpent] = useState<number>(0);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const question = questions[currentQ];
  const isLast = currentQ === questions.length - 1;
  const progress = (currentQ + 1) / questions.length;

  useEffect(() => {
    // Fade in on question change
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    setSelectedOption(null);
    setFillText('');
    setQuestionStartTime(Date.now());
    setTimeSpent(0);
  }, [currentQ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - questionStartTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [questionStartTime]);

  const recordAnswer = () => {
    if (!question) return;

    let answer = '';
    if (question.type === 'MCQ' && selectedOption !== null) {
      answer = String(selectedOption);
    } else if (question.type === 'FILL_BLANK') {
      answer = fillText.trim();
    }

    if (!answer) {
      // Shake animation for missing answer
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
      return;
    }

    const newAnswers = new Map(answers);
    newAnswers.set(question.id, {
      answer,
      timeSpentSeconds: timeSpent
    });
    setAnswers(newAnswers);

    if (isLast) {
      submitAll(newAnswers);
    } else {
      setCurrentQ((prev) => prev + 1);
    }
  };

  const submitAll = async (finalAnswers: Map<string, { answer: string; timeSpentSeconds: number }>) => {
    setSubmitting(true);
    try {
      const answerList: AssessmentAnswer[] = [];
      finalAnswers.forEach((value, key) => {
        answerList.push({
          questionId: key,
          givenAnswer: value.answer,
          timeSpentSeconds: value.timeSpentSeconds,
        });
      });

      const result = await api.submitAssessment(lessonId, answerList);
      navigation.replace('Results', { result, lesson });
    } catch (err) {
      console.error('Assessment submission failed:', err);
      setSubmitting(false);
    }
  };

  if (!question) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>No questions available.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="x" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.progressBarBg}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${progress * 100}%`, backgroundColor: theme.color },
            ]}
          />
        </View>
        <Text style={styles.qCount}>
          {currentQ + 1}/{questions.length}
        </Text>
        <View style={styles.timerBadge}>
          <Feather name="clock" size={14} color={Colors.textSecondary} />
          <Text style={styles.timerText}>{timeSpent}s</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateX: shakeAnim }],
          }}
        >
          {/* Question */}
          <View style={styles.questionCard}>
            <Text style={styles.questionEmoji}>
              {question.type === 'MCQ' ? '🤔' : '✏️'}
            </Text>
            <Text style={styles.questionText}>{question.questionText}</Text>
            {question.hint && (
              <View style={styles.hintBox}>
                <Feather name="info" size={14} color={Colors.info} />
                <Text style={styles.hintText}>{question.hint}</Text>
              </View>
            )}
          </View>

          {/* MCQ Options */}
          {question.type === 'MCQ' && question.options && (
            <View style={styles.optionsContainer}>
              {question.options.map((option, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.optionButton,
                    selectedOption === idx && {
                      borderColor: theme.color,
                      backgroundColor: theme.color + '15',
                    },
                  ]}
                  onPress={() => setSelectedOption(idx)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.optionLetter,
                      selectedOption === idx && { backgroundColor: theme.color },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionLetterText,
                        selectedOption === idx && { color: '#FFF' },
                      ]}
                    >
                      {String.fromCharCode(65 + idx)}
                    </Text>
                  </View>
                  <Text style={styles.optionText}>{option}</Text>
                  {selectedOption === idx && (
                    <Feather name="check-circle" size={20} color={theme.color} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Fill in the blank */}
          {question.type === 'FILL_BLANK' && (
            <View style={styles.fillContainer}>
              {question.sentenceWithBlank && (
                <Text style={styles.sentenceText}>{question.sentenceWithBlank}</Text>
              )}
              <View style={[styles.fillInput, fillText ? { borderColor: theme.color } : {}]}>
                <Text style={styles.fillInputLabel}>Your answer:</Text>
                <TextInput
                  style={styles.fillTextInput}
                  value={fillText}
                  onChangeText={setFillText}
                  placeholder="Type your answer here…"
                  placeholderTextColor={Colors.textLight}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType={isLast ? 'done' : 'next'}
                  onSubmitEditing={recordAnswer}
                  fontSize={FontSizes.xl}
                />
              </View>

              {/* Quick answer buttons for common words (child-friendly) */}
              {question.acceptableAnswers && (
                <View style={styles.wordButtons}>
                  {[...(question.acceptableAnswers || []), question.correctAnswer || '']
                    .filter(Boolean)
                    .filter((v, i, a) => a.indexOf(v) === i)
                    .slice(0, 4)
                    .sort(() => Math.random() - 0.5)
                    .map((word) => (
                      <TouchableOpacity
                        key={word}
                        style={[
                          styles.wordButton,
                          fillText === word && {
                            backgroundColor: theme.color,
                            borderColor: theme.color,
                          },
                        ]}
                        onPress={() => setFillText(word || '')}
                      >
                        <Text
                          style={[
                            styles.wordButtonText,
                            fillText === word && { color: '#FFF' },
                          ]}
                        >
                          {word}
                        </Text>
                      </TouchableOpacity>
                    ))}
                </View>
              )}
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {/* Submit button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            { backgroundColor: theme.color },
            submitting && { opacity: 0.5 },
          ]}
          onPress={recordAnswer}
          disabled={submitting}
          activeOpacity={0.8}
        >
          <Text style={styles.submitText}>
            {submitting ? 'Submitting…' : isLast ? 'Finish! 🎉' : 'Next Question →'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { ...Fonts.body, color: Colors.textSecondary },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: 60,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
    backgroundColor: Colors.surface,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', borderRadius: 4 },
  qCount: { ...Fonts.caption, fontSize: FontSizes.sm, color: Colors.textSecondary },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  timerText: {
    ...Fonts.caption,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },

  // Content
  scrollArea: { flex: 1 },
  scrollContent: { padding: Spacing.lg, paddingBottom: 120 },

  questionCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.card,
  },
  questionEmoji: { fontSize: 48 },
  questionText: {
    ...Fonts.subheading,
    fontSize: FontSizes.xl,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: Spacing.md,
    lineHeight: 32,
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    backgroundColor: Colors.info + '10',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
  },
  hintText: { ...Fonts.caption, fontSize: FontSizes.sm, color: Colors.info, flex: 1 },

  // MCQ
  optionsContainer: { gap: Spacing.sm },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.border,
    gap: Spacing.md,
    ...Shadows.card,
  },
  optionLetter: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionLetterText: {
    ...Fonts.subheading,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },
  optionText: {
    ...Fonts.body,
    fontSize: FontSizes.lg,
    color: Colors.textPrimary,
    flex: 1,
  },

  // Fill blank
  fillContainer: { gap: Spacing.md },
  sentenceText: {
    ...Fonts.body,
    fontSize: FontSizes.xl,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 32,
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    ...Shadows.card,
  },
  fillInput: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  fillInputLabel: {
    ...Fonts.caption,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  fillTextInput: {
    ...Fonts.body,
    fontSize: FontSizes.xl,
    color: Colors.textPrimary,
    borderBottomWidth: 2,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    minHeight: 48,
  },

  wordButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    justifyContent: 'center',
  },
  wordButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.round,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  wordButtonText: {
    ...Fonts.bodyBold,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },

  // Bottom
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.lg,
    paddingBottom: 40,
    backgroundColor: Colors.background,
  },
  submitButton: {
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    alignItems: 'center',
    ...Shadows.button,
  },
  submitText: {
    ...Fonts.subheading,
    fontSize: FontSizes.lg,
    color: '#FFF',
  },
});
