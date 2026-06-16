import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { stages } from '../data/stages';
import {
  getAllCompleted,
  getCurrentStage,
  getStartDate,
  resetAllData,
} from '../data/storage';

function getDateStr(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() - offset);
  return d.toISOString().split('T')[0];
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' });
}

const WEEK_DAYS = Array.from({ length: 7 }, (_, i) => getDateStr(6 - i));

export default function ProgressScreen() {
  const [allCompleted, setAllCompleted] = useState({});
  const [currentStageId, setCurrentStageId] = useState(1);
  const [startDate, setStartDate] = useState(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [completed, stageId, start] = await Promise.all([
          getAllCompleted(),
          getCurrentStage(),
          getStartDate(),
        ]);
        setAllCompleted(completed);
        setCurrentStageId(stageId);
        setStartDate(start);
      })();
    }, [])
  );

  const currentStage = stages.find((s) => s.id === currentStageId) || stages[0];
  const daysSince = startDate
    ? Math.floor((Date.now() - new Date(startDate).getTime()) / 86400000)
    : 0;

  const totalSessionsLogged = Object.keys(allCompleted).filter(
    (date) => allCompleted[date].length > 0
  ).length;

  const totalExercisesLogged = Object.values(allCompleted).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  const today = getDateStr(0);
  const todayCompleted = (allCompleted[today] || []).filter((id) =>
    currentStage.exercises.some((e) => e.id === id)
  ).length;

  const handleReset = () => {
    Alert.alert(
      'Reset All Data',
      'This will clear all your progress, notes, and completion history. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetAllData();
            setAllCompleted({});
            setCurrentStageId(1);
            setStartDate(null);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[colors.primaryDark, colors.primary]} style={styles.header}>
        <Text style={styles.headerTitle}>Progress</Text>
        <Text style={styles.headerSub}>Your rehabilitation journey</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Summary Stats */}
        <View style={styles.statsGrid}>
          <StatCard icon="calendar-range" value={daysSince} label="Days Post-Op" color={colors.primary} />
          <StatCard icon="lightning-bolt" value={currentStageId} label="Current Stage" color={colors.accent} />
          <StatCard icon="dumbbell" value={totalSessionsLogged} label="Sessions Done" color={colors.success} />
          <StatCard icon="check-all" value={totalExercisesLogged} label="Exercises Done" color={colors.warning} />
        </View>

        {/* Today */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Snapshot</Text>
          <View style={styles.card}>
            <View style={styles.todayRow}>
              <View>
                <Text style={styles.todayStage}>Stage {currentStageId}: {currentStage.name}</Text>
                <Text style={styles.todayDate}>{formatDate(today)}</Text>
              </View>
              <View style={styles.todayCircle}>
                <Text style={styles.todayCircleNum}>{todayCompleted}</Text>
                <Text style={styles.todayCircleLabel}>/{currentStage.exercises.length}</Text>
              </View>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${
                      currentStage.exercises.length > 0
                        ? (todayCompleted / currentStage.exercises.length) * 100
                        : 0
                    }%`,
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Weekly Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>This Week</Text>
          <View style={styles.card}>
            <View style={styles.weekRow}>
              {WEEK_DAYS.map((date) => {
                const count = (allCompleted[date] || []).length;
                const isToday = date === today;
                return (
                  <View key={date} style={styles.dayCol}>
                    <View
                      style={[
                        styles.dayDot,
                        count > 0 && styles.dayDotActive,
                        isToday && styles.dayDotToday,
                      ]}
                    >
                      {count > 0 && (
                        <Text style={styles.dayDotNum}>{count}</Text>
                      )}
                    </View>
                    <Text style={[styles.dayLabel, isToday && { color: colors.primary, fontWeight: '700' }]}>
                      {new Date(date + 'T00:00:00').toLocaleDateString('en-AU', { weekday: 'narrow' })}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* Stage Progress */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stage Overview</Text>
          {stages.map((stage) => {
            const isActive = stage.id === currentStageId;
            const isDone = stage.id < currentStageId;
            const stageColors = colors.stages[stage.id];
            const completedInStage = Object.values(allCompleted)
              .flat()
              .filter((id) => stage.exercises.some((e) => e.id === id));
            const uniqueCompleted = new Set(completedInStage).size;
            const pct = stage.exercises.length > 0 ? uniqueCompleted / stage.exercises.length : 0;

            return (
              <View
                key={stage.id}
                style={[
                  styles.stageRow,
                  isActive && { borderColor: colors.primary, borderWidth: 2 },
                ]}
              >
                <View style={[styles.stageDot, { backgroundColor: isDone ? colors.success : isActive ? colors.primary : '#ccc' }]}>
                  {isDone ? (
                    <MaterialCommunityIcons name="check" size={14} color={colors.white} />
                  ) : (
                    <Text style={styles.stageDotText}>{stage.id}</Text>
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.stageRowTop}>
                    <Text style={styles.stageRowName}>{stage.name}</Text>
                    <Text style={styles.stageRowSub}>{stage.subtitle}</Text>
                  </View>
                  <View style={styles.stageBarBg}>
                    <View
                      style={[
                        styles.stageBarFill,
                        {
                          width: `${pct * 100}%`,
                          backgroundColor: isDone ? colors.success : colors.primary,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.stageRowCount}>
                    {uniqueCompleted} of {stage.exercises.length} exercises completed at least once
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Reset */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <MaterialCommunityIcons name="restart" size={18} color={colors.danger} />
            <Text style={styles.resetBtnText}>Reset All Progress</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

function StatCard({ icon, value, label, color }) {
  return (
    <View style={[styles.statCard, { borderTopColor: color, borderTopWidth: 3 }]}>
      <MaterialCommunityIcons name={icon} size={22} color={color} />
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  headerTitle: { fontSize: 28, fontWeight: '800', color: colors.white },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  scroll: { flex: 1 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingTop: 16,
    gap: 8,
  },
  statCard: {
    width: '47%',
    flex: 1,
    minWidth: 130,
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  statValue: { fontSize: 26, fontWeight: '800', marginTop: 6 },
  statLabel: { fontSize: 11, color: colors.textMuted, marginTop: 2, textAlign: 'center', fontWeight: '600' },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 10 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  todayRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  todayStage: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  todayDate: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  todayCircle: { flexDirection: 'row', alignItems: 'baseline' },
  todayCircleNum: { fontSize: 28, fontWeight: '800', color: colors.primary },
  todayCircleLabel: { fontSize: 16, color: colors.textMuted, fontWeight: '600' },
  progressBarBg: { height: 8, backgroundColor: colors.background, borderRadius: 4 },
  progressBarFill: { height: 8, backgroundColor: colors.primary, borderRadius: 4 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  dayCol: { alignItems: 'center', gap: 6 },
  dayDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayDotActive: { backgroundColor: colors.primary },
  dayDotToday: { borderWidth: 2, borderColor: colors.primary },
  dayDotNum: { fontSize: 13, fontWeight: '700', color: colors.white },
  dayLabel: { fontSize: 11, color: colors.textMuted, fontWeight: '500' },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  stageDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
  stageDotText: { fontSize: 13, fontWeight: '800', color: colors.white },
  stageRowTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  stageRowName: { fontSize: 14, fontWeight: '700', color: colors.textPrimary, flex: 1 },
  stageRowSub: { fontSize: 12, color: colors.textMuted },
  stageBarBg: { height: 6, backgroundColor: colors.background, borderRadius: 3, marginBottom: 6 },
  stageBarFill: { height: 6, borderRadius: 3 },
  stageRowCount: { fontSize: 11, color: colors.textMuted },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: colors.danger,
    borderRadius: 12,
    paddingVertical: 12,
    backgroundColor: colors.white,
  },
  resetBtnText: { color: colors.danger, fontWeight: '700', fontSize: 14 },
});
