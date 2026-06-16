import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { stages } from '../data/stages';
import { getCurrentStage, getAllCompleted, getStartDate } from '../data/storage';

const today = () => new Date().toISOString().split('T')[0];

export default function HomeScreen({ navigation }) {
  const [currentStageId, setCurrentStageId] = useState(1);
  const [allCompleted, setAllCompleted] = useState({});
  const [startDate, setStartDate] = useState(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [stageId, completed, start] = await Promise.all([
          getCurrentStage(),
          getAllCompleted(),
          getStartDate(),
        ]);
        setCurrentStageId(stageId);
        setAllCompleted(completed);
        setStartDate(start);
      })();
    }, [])
  );

  const currentStage = stages.find((s) => s.id === currentStageId) || stages[0];
  const todayCompleted = allCompleted[today()] || [];
  const totalToday = currentStage.exercises.length;
  const completedToday = todayCompleted.filter((id) =>
    currentStage.exercises.some((e) => e.id === id)
  ).length;
  const progressPercent = totalToday > 0 ? completedToday / totalToday : 0;

  const daysSinceSurgery = startDate
    ? Math.floor((Date.now() - new Date(startDate).getTime()) / 86400000)
    : 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[colors.primaryDark, colors.primary]} style={styles.header}>
        <Text style={styles.headerTitle}>ACL Rehab</Text>
        <Text style={styles.headerSub}>Day {daysSinceSurgery} of recovery</Text>
        <View style={styles.headerStats}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{daysSinceSurgery}</Text>
            <Text style={styles.statLabel}>Days</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{currentStageId}</Text>
            <Text style={styles.statLabel}>Stage</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{completedToday}/{totalToday}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Today's Progress */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Progress</Text>
          <TouchableOpacity
            style={styles.todayCard}
            onPress={() => navigation.navigate('Stage', { stageId: currentStageId })}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[colors.primary, colors.accent]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.todayCardGradient}
            >
              <View style={styles.todayCardContent}>
                <View>
                  <Text style={styles.todayStageLabel}>
                    Stage {currentStageId}: {currentStage.name}
                  </Text>
                  <Text style={styles.todayStageSub}>{currentStage.subtitle}</Text>
                  <Text style={styles.todayProgress}>
                    {completedToday} of {totalToday} exercises done
                  </Text>
                </View>
                <MaterialCommunityIcons name="chevron-right-circle" size={36} color="rgba(255,255,255,0.85)" />
              </View>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${progressPercent * 100}%` }]} />
              </View>
              <Text style={styles.progressLabel}>
                {completedToday === totalToday ? '✓ All done today!' : `${Math.round(progressPercent * 100)}% complete`}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* All Stages */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rehabilitation Stages</Text>
          {stages.map((stage) => {
            const isActive = stage.id === currentStageId;
            const isCompleted = stage.id < currentStageId;
            const isLocked = stage.id > currentStageId;
            const stageColors = colors.stages[stage.id];
            return (
              <TouchableOpacity
                key={stage.id}
                style={[
                  styles.stageCard,
                  isActive && styles.stageCardActive,
                  isLocked && styles.stageCardLocked,
                ]}
                onPress={() => !isLocked && navigation.navigate('Stage', { stageId: stage.id })}
                activeOpacity={isLocked ? 1 : 0.8}
              >
                <View style={[styles.stageBadge, { backgroundColor: isLocked ? '#ccc' : stageColors.badge }]}>
                  {isCompleted ? (
                    <MaterialCommunityIcons name="check" size={18} color={colors.white} />
                  ) : (
                    <Text style={styles.stageBadgeText}>{stage.id}</Text>
                  )}
                </View>
                <View style={styles.stageCardBody}>
                  <Text style={[styles.stageCardName, isLocked && styles.lockedText]}>
                    {stage.name}
                  </Text>
                  <Text style={[styles.stageCardSub, isLocked && styles.lockedText]}>
                    {stage.subtitle} · {stage.exercises.length} exercises
                  </Text>
                </View>
                <View style={styles.stageCardRight}>
                  {isActive && (
                    <View style={styles.activePill}>
                      <Text style={styles.activePillText}>Active</Text>
                    </View>
                  )}
                  {isLocked ? (
                    <MaterialCommunityIcons name="lock" size={18} color="#bbb" />
                  ) : (
                    <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textMuted} />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    paddingBottom: 28,
    paddingHorizontal: 24,
  },
  headerTitle: { fontSize: 28, fontWeight: '800', color: colors.white, letterSpacing: 0.5 },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  headerStats: {
    flexDirection: 'row',
    marginTop: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    padding: 14,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: '800', color: colors.white },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.3)', marginHorizontal: 8 },
  scroll: { flex: 1 },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
    letterSpacing: 0.2,
  },
  todayCard: { borderRadius: 18, overflow: 'hidden', shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
  todayCardGradient: { padding: 20 },
  todayCardContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  todayStageLabel: { fontSize: 18, fontWeight: '700', color: colors.white },
  todayStageSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  todayProgress: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 6 },
  progressBarBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3 },
  progressBarFill: { height: 6, backgroundColor: colors.white, borderRadius: 3 },
  progressLabel: { fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 8, fontWeight: '600' },
  stageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  stageCardActive: { borderWidth: 2, borderColor: colors.primary },
  stageCardLocked: { opacity: 0.5 },
  stageBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stageBadgeText: { fontSize: 15, fontWeight: '800', color: colors.white },
  stageCardBody: { flex: 1 },
  stageCardName: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  stageCardSub: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  lockedText: { color: colors.textMuted },
  stageCardRight: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  activePill: { backgroundColor: colors.primaryUltraLight, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  activePillText: { fontSize: 11, fontWeight: '700', color: colors.primary },
});
