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
import { api, RewardDTO } from '../api';
import { Colors, Fonts, FontSizes, Spacing, Radius, Shadows } from '../theme';

const REWARD_EMOJIS: Record<string, string> = {
  BADGE: '🎖️',
  MEDAL_BRONZE: '🥉',
  MEDAL_SILVER: '🥈',
  MEDAL_GOLD: '🥇',
  TROPHY: '🏆',
  AVATAR: '🧑‍🚀',
};

const REWARD_COLORS: Record<string, string> = {
  BADGE: '#A29BFE',
  MEDAL_BRONZE: '#E17055',
  MEDAL_SILVER: '#B2BEC3',
  MEDAL_GOLD: '#FDCB6E',
  TROPHY: '#FDCB6E',
  AVATAR: '#00B894',
};

export default function RewardsScreen({ navigation }: any) {
  const [rewards, setRewards] = useState<RewardDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRewards();
  }, []);

  const loadRewards = async () => {
    try {
      const data = await api.getRewards();
      setRewards(data);
    } catch (err) {
      console.error('Failed to load rewards:', err);
    } finally {
      setLoading(false);
    }
  };

  // Group by type
  const grouped = new Map<string, RewardDTO[]>();
  rewards.forEach((r) => {
    const existing = grouped.get(r.type) || [];
    existing.push(r);
    grouped.set(r.type, existing);
  });

  const typeLabels: Record<string, string> = {
    TROPHY: '🏆 Trophies',
    MEDAL_GOLD: '🥇 Gold Medals',
    MEDAL_SILVER: '🥈 Silver Medals',
    MEDAL_BRONZE: '🥉 Bronze Medals',
    BADGE: '🎖️ Badges',
    AVATAR: '🧑‍🚀 Avatars',
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#FDCB6E', '#F39C12']}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Feather name="arrow-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerEmoji}>🏆</Text>
        <Text style={styles.headerTitle}>My Rewards</Text>
        <Text style={styles.headerSubtitle}>
          {rewards.length} reward{rewards.length !== 1 ? 's' : ''} earned
        </Text>
      </LinearGradient>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.gold} />
        </View>
      ) : rewards.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyEmoji}>🎁</Text>
          <Text style={styles.emptyTitle}>No Rewards Yet</Text>
          <Text style={styles.emptyText}>
            Complete lessons and quizzes to earn badges, medals, and trophies!
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Type order: trophies → gold → silver → bronze → badges → avatars */}
          {['TROPHY', 'MEDAL_GOLD', 'MEDAL_SILVER', 'MEDAL_BRONZE', 'BADGE', 'AVATAR']
            .filter((type) => grouped.has(type))
            .map((type) => (
              <View key={type} style={styles.groupSection}>
                <Text style={styles.groupTitle}>{typeLabels[type] || type}</Text>
                <View style={styles.rewardsGrid}>
                  {(grouped.get(type) || []).map((reward) => (
                    <View
                      key={reward.id}
                      style={[
                        styles.rewardCard,
                        { borderTopColor: REWARD_COLORS[type] || Colors.primary },
                      ]}
                    >
                      <Text style={styles.rewardEmoji}>
                        {REWARD_EMOJIS[type] || '🎖️'}
                      </Text>
                      <Text style={styles.rewardDescription} numberOfLines={2}>
                        {reward.description}
                      </Text>
                      <Text style={styles.rewardDate}>
                        {new Date(reward.earnedAt).toLocaleDateString()}
                      </Text>
                    </View>
                  ))}
                </View>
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
  backButton: { position: 'absolute', top: 60, left: Spacing.lg },
  headerEmoji: { fontSize: 56 },
  headerTitle: { ...Fonts.heading, fontSize: FontSizes.xxl, color: '#FFF', marginTop: Spacing.sm },
  headerSubtitle: { ...Fonts.body, fontSize: FontSizes.sm, color: '#FFFFFFBB', marginTop: 4 },

  // Empty
  emptyEmoji: { fontSize: 64, marginBottom: Spacing.md },
  emptyTitle: { ...Fonts.subheading, fontSize: FontSizes.xl, color: Colors.textPrimary },
  emptyText: {
    ...Fonts.body,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },

  // List
  scrollArea: { flex: 1 },
  scrollContent: { padding: Spacing.lg },

  groupSection: { marginBottom: Spacing.xl },
  groupTitle: {
    ...Fonts.subheading,
    fontSize: FontSizes.lg,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  rewardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  rewardCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    width: '47%',
    alignItems: 'center',
    borderTopWidth: 3,
    ...Shadows.card,
  },
  rewardEmoji: { fontSize: 40, marginBottom: Spacing.sm },
  rewardDescription: {
    ...Fonts.bodyBold,
    fontSize: FontSizes.sm,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  rewardDate: {
    ...Fonts.caption,
    fontSize: FontSizes.xs,
    color: Colors.textLight,
    marginTop: Spacing.xs,
  },
});
