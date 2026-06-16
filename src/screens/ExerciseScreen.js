import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  TextInput,
  KeyboardAvoidingView,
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
  getNotes,
  saveNote,
} from '../data/storage';

const today = () => new Date().toISOString().split('T')[0];

export default function ExerciseScreen({ route, navigation }) {
  const { exerciseId, stageId } = route.params;
  const stage = stages.find((s) => s.id === stageId);
  const exercise = stage?.exercises.find((e) => e.id === exerciseId);

  const [isCompleted, setIsCompleted] = useState(false);
  const [note, setNote] = useState('');
  const [editingNote, setEditingNote] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [completed, notes] = await Promise.all([
          getCompletedForDate(today()),
          getNotes(),
        ]);
        setIsCompleted(completed.includes(exerciseId));
        setNote(notes[exerciseId] || '');
      })();
    }, [exerciseId])
  );

  if (!exercise || !stage) return null;

  const catColor = colors.exerciseTypes[exercise.category] || colors.primary;

  const toggleComplete = async () => {
    if (isCompleted) {
      await unmarkExerciseComplete(exerciseId, today());
      setIsCompleted(false);
    } else {
      await markExerciseComplete(exerciseId, today());
      setIsCompleted(true);
    }
  };

  const handleSaveNote = async () => {
    await saveNote(exerciseId, note);
    setEditingNote(false);
  };

  const currentIndex = stage.exercises.findIndex((e) => e.id === exerciseId);
  const prevExercise = currentIndex > 0 ? stage.exercises[currentIndex - 1] : null;
  const nextExercise = currentIndex < stage.exercises.length - 1 ? stage.exercises[currentIndex + 1] : null;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient
        colors={[catColor + 'DD', catColor]}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialCommunityIcons name="chevron-left" size={28} color={colors.white} />
          </TouchableOpacity>
          <View style={styles.catBadge}>
            <MaterialCommunityIcons name={getCategoryIcon(exercise.category)} size={14} color={colors.white} />
            <Text style={styles.catBadgeText}>{getCategoryLabel(exercise.category)}</Text>
          </View>
        </View>
        <Text style={styles.headerTitle}>{exercise.name}</Text>
        <Text style={styles.headerStage}>Stage {stageId}: {stage.name}</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Prescription */}
        <View style={styles.prescriptionRow}>
          {exercise.sets && (
            <View style={styles.prescriptionItem}>
              <MaterialCommunityIcons name="repeat" size={22} color={colors.primary} />
              <Text style={styles.prescriptionValue}>{exercise.sets}</Text>
              <Text style={styles.prescriptionLabel}>Sets</Text>
            </View>
          )}
          {exercise.reps && (
            <View style={styles.prescriptionItem}>
              <MaterialCommunityIcons name="counter" size={22} color={colors.primary} />
              <Text style={styles.prescriptionValue}>{exercise.reps}</Text>
              <Text style={styles.prescriptionLabel}>Reps</Text>
            </View>
          )}
          {exercise.duration && (
            <View style={styles.prescriptionItem}>
              <MaterialCommunityIcons name="timer-outline" size={22} color={colors.primary} />
              <Text style={[styles.prescriptionValue, { fontSize: 13 }]} numberOfLines={2}>
                {exercise.duration}
              </Text>
              <Text style={styles.prescriptionLabel}>Duration</Text>
            </View>
          )}
        </View>

        {/* Description */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Description</Text>
          <Text style={styles.descText}>{exercise.description}</Text>
        </View>

        {/* Coaching Cues */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Coaching Cues</Text>
          {exercise.cues.map((cue, i) => (
            <View key={i} style={styles.cueRow}>
              <View style={[styles.cueDot, { backgroundColor: catColor }]} />
              <Text style={styles.cueText}>{cue}</Text>
            </View>
          ))}
        </View>

        {/* Progression */}
        <View style={[styles.card, styles.progressionCard]}>
          <View style={styles.progressionHeader}>
            <MaterialCommunityIcons name="trending-up" size={20} color={colors.primary} />
            <Text style={styles.cardTitle}>Progression</Text>
          </View>
          <Text style={styles.progressionText}>{exercise.progression}</Text>
        </View>

        {/* Personal Notes */}
        <View style={styles.card}>
          <View style={styles.noteHeader}>
            <Text style={styles.cardTitle}>My Notes</Text>
            {!editingNote && (
              <TouchableOpacity onPress={() => setEditingNote(true)}>
                <MaterialCommunityIcons name="pencil-outline" size={20} color={colors.primary} />
              </TouchableOpacity>
            )}
          </View>
          {editingNote ? (
            <>
              <TextInput
                style={styles.noteInput}
                value={note}
                onChangeText={setNote}
                multiline
                placeholder="Add your personal notes, weights used, how it felt…"
                placeholderTextColor={colors.textMuted}
                autoFocus
              />
              <View style={styles.noteActions}>
                <TouchableOpacity style={styles.noteCancelBtn} onPress={() => setEditingNote(false)}>
                  <Text style={styles.noteCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.noteSaveBtn} onPress={handleSaveNote}>
                  <Text style={styles.noteSaveText}>Save Note</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <Text style={[styles.noteDisplay, !note && { color: colors.textMuted, fontStyle: 'italic' }]}>
              {note || 'Tap the pencil to add notes…'}
            </Text>
          )}
        </View>

        {/* Navigation */}
        <View style={styles.navRow}>
          <TouchableOpacity
            style={[styles.navBtn, !prevExercise && styles.navBtnDisabled]}
            onPress={() =>
              prevExercise &&
              navigation.replace('Exercise', { exerciseId: prevExercise.id, stageId })
            }
            disabled={!prevExercise}
          >
            <MaterialCommunityIcons name="chevron-left" size={20} color={prevExercise ? colors.primary : colors.textMuted} />
            <Text style={[styles.navBtnText, !prevExercise && { color: colors.textMuted }]}>Previous</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.navBtn, !nextExercise && styles.navBtnDisabled]}
            onPress={() =>
              nextExercise &&
              navigation.replace('Exercise', { exerciseId: nextExercise.id, stageId })
            }
            disabled={!nextExercise}
          >
            <Text style={[styles.navBtnText, !nextExercise && { color: colors.textMuted }]}>Next</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color={nextExercise ? colors.primary : colors.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Complete Button */}
      <View style={styles.completeContainer}>
        <TouchableOpacity
          style={[styles.completeBtn, isCompleted && styles.completeBtnDone]}
          onPress={toggleComplete}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons
            name={isCompleted ? 'check-circle' : 'circle-outline'}
            size={22}
            color={colors.white}
          />
          <Text style={styles.completeBtnText}>
            {isCompleted ? 'Completed Today!' : 'Mark as Complete'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  backBtn: { padding: 4, marginLeft: -4 },
  catBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
  },
  catBadgeText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  headerTitle: { fontSize: 24, fontWeight: '800', color: colors.white, lineHeight: 30 },
  headerStage: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  scroll: { flex: 1 },
  prescriptionRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  prescriptionItem: { flex: 1, alignItems: 'center', gap: 4 },
  prescriptionValue: { fontSize: 20, fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  prescriptionLabel: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, marginBottom: 10 },
  descText: { fontSize: 14, color: colors.textSecondary, lineHeight: 22 },
  cueRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8, gap: 10 },
  cueDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6, flexShrink: 0 },
  cueText: { flex: 1, fontSize: 14, color: colors.textSecondary, lineHeight: 21 },
  progressionCard: { borderLeftWidth: 3, borderLeftColor: colors.primary },
  progressionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  progressionText: { fontSize: 14, color: colors.textSecondary, lineHeight: 22 },
  noteHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  noteInput: {
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: colors.textPrimary,
    minHeight: 100,
    textAlignVertical: 'top',
    lineHeight: 21,
  },
  noteActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 10 },
  noteCancelBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, backgroundColor: colors.background },
  noteCancelText: { color: colors.textSecondary, fontWeight: '600', fontSize: 14 },
  noteSaveBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, backgroundColor: colors.primary },
  noteSaveText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  noteDisplay: { fontSize: 14, color: colors.textSecondary, lineHeight: 21 },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 16, marginTop: 16 },
  navBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 10 },
  navBtnDisabled: { opacity: 0.4 },
  navBtnText: { fontSize: 14, fontWeight: '600', color: colors.primary },
  completeContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    paddingTop: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 10,
  },
  completeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    gap: 10,
  },
  completeBtnDone: { backgroundColor: colors.success },
  completeBtnText: { fontSize: 16, fontWeight: '700', color: colors.white },
});
