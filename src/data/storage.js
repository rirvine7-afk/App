import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  PROGRESS: 'acl_rehab_progress',
  COMPLETED: 'acl_rehab_completed',
  CURRENT_STAGE: 'acl_rehab_current_stage',
  NOTES: 'acl_rehab_notes',
  START_DATE: 'acl_rehab_start_date',
};

export const saveProgress = async (exerciseId, date, data) => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.PROGRESS);
    const progress = raw ? JSON.parse(raw) : {};
    if (!progress[exerciseId]) progress[exerciseId] = {};
    progress[exerciseId][date] = data;
    await AsyncStorage.setItem(KEYS.PROGRESS, JSON.stringify(progress));
  } catch (_) {}
};

export const getProgress = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.PROGRESS);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
};

export const markExerciseComplete = async (exerciseId, date) => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.COMPLETED);
    const completed = raw ? JSON.parse(raw) : {};
    if (!completed[date]) completed[date] = [];
    if (!completed[date].includes(exerciseId)) {
      completed[date].push(exerciseId);
    }
    await AsyncStorage.setItem(KEYS.COMPLETED, JSON.stringify(completed));
  } catch (_) {}
};

export const unmarkExerciseComplete = async (exerciseId, date) => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.COMPLETED);
    const completed = raw ? JSON.parse(raw) : {};
    if (completed[date]) {
      completed[date] = completed[date].filter((id) => id !== exerciseId);
    }
    await AsyncStorage.setItem(KEYS.COMPLETED, JSON.stringify(completed));
  } catch (_) {}
};

export const getCompletedForDate = async (date) => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.COMPLETED);
    const completed = raw ? JSON.parse(raw) : {};
    return completed[date] || [];
  } catch (_) {
    return [];
  }
};

export const getAllCompleted = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.COMPLETED);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
};

export const getCurrentStage = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.CURRENT_STAGE);
    return raw ? parseInt(raw, 10) : 1;
  } catch (_) {
    return 1;
  }
};

export const setCurrentStage = async (stageId) => {
  try {
    await AsyncStorage.setItem(KEYS.CURRENT_STAGE, String(stageId));
  } catch (_) {}
};

export const getStartDate = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.START_DATE);
    if (raw) return raw;
    const today = new Date().toISOString().split('T')[0];
    await AsyncStorage.setItem(KEYS.START_DATE, today);
    return today;
  } catch (_) {
    return new Date().toISOString().split('T')[0];
  }
};

export const saveNote = async (exerciseId, note) => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.NOTES);
    const notes = raw ? JSON.parse(raw) : {};
    notes[exerciseId] = note;
    await AsyncStorage.setItem(KEYS.NOTES, JSON.stringify(notes));
  } catch (_) {}
};

export const getNotes = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.NOTES);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
};

export const resetAllData = async () => {
  try {
    await AsyncStorage.multiRemove(Object.values(KEYS));
  } catch (_) {}
};
