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
import { stages, getCategoryLabel, getCategoryIcon } from '../data/stages';
import {
  getCompletedForDate,
  markExerciseComplete,
  unmarkExerciseComplete,
  getCurrentStage,
  setCurrentStage,
} from '../data/storage';

const today = () => new Date().toISOString().split('T')[0];

const CATEGORY_FILTERS = ['All', 'stretch', 'bodyweight', 'weights', 'band', 'test', 'cardio'];

export default function StageScreen({ route, navigation }) {
  const { stageId } = route.params;
  const stage = stages.find((s) => s.id === stageId);
  const [completedIds, setCompletedIds] = useState([]);
  const [currentStageId, setCurrentStageId] = useState(1);
  const [filter, setFilter] = useState('All');

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [completed, cur] = await Promise.all([
          getCompletedForDate(today()),
          getCurrentStage(),
        ]);
        setCompletedIds(completed);
        setCurrentStageId(cur);
      })();
    }, [])
  );

  if (!stage) return null;

  const stageColors = colors.stages[stageId];
  const isCurrentStage = stageId === currentStageId;

  const filteredExercises =
    filter === 'All' ? stage.exercises : stage.exercises.filter((e) => e.category === filter);

  const completedInStage = completedIds.filter((id) =>
    stage.exercises.some((e) => e.id === id)
  );
  const progressPercent =
    stage.exercises.length > 0 ? completedInStage.length / stage.exercises.length : 0;

  const toggleComplete = async (exerciseId) => {
    const isCompleted = completedIds.includes(exerciseId);
    if (isCompleted) {
      await unmarkExerciseComplete(exerciseId, today());
      setCompletedIds((prev) => prev.filter((id) => id !== exerciseId));
    } else {
      await markExerciseComplete(exerciseId, today());
      setCompletedIds((prev) => [...prev, exerciseId]);
    }
  };

  const handleActivateStage = async () => {
    Alert.alert(
      `Activate Stage ${stage.id}`,
      `Set "${stage.name}" as your current active stage?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Activate',
          style: 'default',
          onPress: async () => {
            await setCurrentStage(stageId);
            setCurrentStageId(stageId);
          },
        },
      ]
    );
  };

  const presentCategories = CATEGORY_FILTERS.filter(
    (f) => f === 'All' || stage.exercises.some((e) => e.category === f)
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={[colors.primaryDark, colors.primary]} style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialCommunityIcons name="chevron-left" size={28} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerStageLabel}>Stage {stageId}</Text>
        </View>
        <Text style={styles.headerTitle}>{stage.name}</Text>
        <Text style={styles.headerSub}>{stage.subtitle}</Text>

        <View style={styles.progressRow}>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progressPercent * 100}%` }]} />
          </View>
          <Text style={styles.progressLabel}>
            {completedInStage.length}/{stage.exercises.length} today
          </Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Stage Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoDesc}>{stage.description}</Text>

          {!isCurrentStage && (
            <TouchableOpacity style={styles.activateBtn} onPress={handleActivateStage}>
              <MaterialCommunityIcons name="play-circle" size={18} color={colors.white} />
              <Text style={styles.activateBtnText}>Set as Active Stage</Text>
            </TouchableOpacity>
          )}
          {isCurrentStage && (
            <View style={styles.activeTag}>
              <MaterialCommunityIcons name="check-circle" size={16} color={colors.primary} />
              <Text style={styles.activeTagText}>Current Active Stage</Text>
            </View>
          )}
        </View>

        {/* Goals */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stage Goals</Text>
          <View style={styles.goalsCard}>
            {stage.goals.map((goal, i) => (
              <View key={i} style={styles.goalRow}>
                <MaterialCommunityIcons name="check-circle-outline" size={18} color={colors.primary} />
                <Text style={styles.goalText}>{goal}</Text>
              </View>
            ))}
          </View>
          <View style={styles.criteriaBox}>
            <MaterialCommunityIcons name="information-outline" size={16} color={colors.primaryLight} />
            <Text style={styles.criteriaText}><Text style={{ fontWeight: '700' }}>Unlock: </Text>{stage.unlockCriteria}</Text>
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Exercises</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            {presentCategories.map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.filterTab, filter === f && styles.filterTabActive]}
                onPress={() => setFilter(f)}
              >
                <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>
                  {f === 'All' ? 'All' : getCategoryLabel(f)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Exercise List */}
        <View style={styles.exerciseList}>
          {filteredExercises.map((exercise) => {
            const done = completedIds.includes(exercise.id);
            const catColor = colors.exerciseTypes[exercise.category] || colors.primary;
            return (
              <TouchableOpacity
                key={exercise.id}
                style={[styles.exerciseCard, done && styles.exerciseCardDone]}
                onPress={() =>
                  navigation.navigate('Exercise', { exerciseId: exercise.id, stageId })
                }
                activeOpacity={0.8}
              >
                <View style={[styles.exerciseCatBar, { backgroundColor: catColor }]} />
                <View style={styles.exerciseCardInner}>
                  <View style={styles.exerciseCardTop}>
                    <View style={styles.exerciseCardLeft}>
                      <View style={[styles.catIconWrap, { backgroundColor: catColor + '18' }]}>
                        <MaterialCommunityIcons
                          name={getCategoryIcon(exercise.category)}
                          size={18}
                          color={catColor}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.exerciseName, done && styles.exerciseNameDone]}>
                          {exercise.name}
                        </Text>
                        <Text style={styles.exerciseMeta}>
                          {getCategoryLabel(exercise.category)}
                          {exercise.sets ? ` · ${exercise.sets} sets` : ''}
                          {exercise.reps ? ` × ${exercise.reps}` : ''}
                          {exercise.duration ? ` · ${exercise.duration}` : ''}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => toggleComplete(exercise.id)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <MaterialCommunityIcons
                        name={done ? 'check-circle' : 'circle-outline'}
                        size={26}
                        color={done ? colors.success : colors.textMuted}
                      />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.exerciseDesc} numberOfLines={2}>
                    {exercise.description}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  backBtn: { marginRight: 8, marginLeft: -4 },
  headerStageLabel: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
  headerTitle: { fontSize: 26, fontWeight: '800', color: colors.white },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  progressRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 10 },
  progressBarBg: { flex: 1, height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3 },
  progressBarFill: { height: 6, backgroundColor: colors.white, borderRadius: 3 },
  progressLabel: { fontSize: 12, color: 'rgba(255,255,255,0.85)', fontWeight: '600', minWidth: 60, textAlign: 'right' },
  scroll: { flex: 1 },
  infoCard: {
    backgroundColor: colors.white,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  infoDesc: { fontSize: 14, color: colors.textSecondary, lineHeight: 21 },
  activateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginTop: 14,
    gap: 6,
    alignSelf: 'flex-start',
  },
  activateBtnText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  activeTag: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 6 },
  activeTagText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 10 },
  goalsCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  goalRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  goalText: { flex: 1, fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
  criteriaBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.primaryUltraLight,
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
    gap: 8,
  },
  criteriaText: { flex: 1, fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
  filterScroll: { marginBottom: 4 },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: colors.white,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterTabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterTabText: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
  filterTabTextActive: { color: colors.white },
  exerciseList: { paddingHorizontal: 16, marginTop: 8, gap: 10 },
  exerciseCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    overflow: 'hidden',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  exerciseCardDone: { opacity: 0.75 },
  exerciseCatBar: { width: 4 },
  exerciseCardInner: { flex: 1, padding: 14 },
  exerciseCardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  exerciseCardLeft: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  catIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  exerciseName: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, lineHeight: 20 },
  exerciseNameDone: { textDecorationLine: 'line-through', color: colors.textMuted },
  exerciseMeta: { fontSize: 11, color: colors.textMuted, marginTop: 2, fontWeight: '500' },
  exerciseDesc: { fontSize: 13, color: colors.textSecondary, marginTop: 8, lineHeight: 18 },
});
