import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Platform,
  Linking,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';

const TIPS = [
  {
    icon: 'snowflake',
    title: 'Icing Protocol',
    body: 'Ice for 15–20 minutes every 2–3 hours in the first 2 weeks. Always use a cloth barrier between ice and skin.',
    color: colors.accent,
  },
  {
    icon: 'pill',
    title: 'Pain Management',
    body: 'Take prescribed anti-inflammatories with food. Aim to keep pain below 4/10 during exercises. Pain above 4 means slow down.',
    color: colors.warning,
  },
  {
    icon: 'water',
    title: 'Hydration',
    body: 'Drink at least 2–3 litres of water per day. Hydration supports tendon and tissue healing.',
    color: colors.primaryLight,
  },
  {
    icon: 'food-apple',
    title: 'Nutrition',
    body: 'High protein diet (1.6–2g/kg bodyweight) supports muscle repair. Collagen + Vitamin C around exercise may help tendon healing.',
    color: colors.success,
  },
  {
    icon: 'sleep',
    title: 'Rest & Sleep',
    body: 'Aim for 8–9 hours of sleep. Most tissue repair happens during deep sleep. Avoid heavy training on consecutive days early on.',
    color: '#8E44AD',
  },
  {
    icon: 'brain',
    title: 'Mental Recovery',
    body: 'Fear of re-injury is normal and common. Speak to your physio about ACL-RSI scores and consider sports psychology if return-to-sport anxiety persists.',
    color: '#E67E22',
  },
];

const MILESTONES = [
  { week: 'Day 1–3', milestone: 'Weight bearing with crutches, ice every 2–3 hrs, begin ankle pumps' },
  { week: 'Week 1–2', milestone: 'Achieve full passive extension, begin quad sets and SLR' },
  { week: 'Week 2–6', milestone: 'Normal gait without crutches, ROM 0–120°+, begin closed-chain exercises' },
  { week: 'Week 6–12', milestone: 'Gym-based strengthening, single-leg balance, leg press and squats' },
  { week: 'Month 3–5', milestone: 'Plyometrics introduced, begin jogging programme' },
  { week: 'Month 5–9', milestone: 'Running, cutting, sport-specific drills, psychological readiness' },
  { week: 'Month 9+', milestone: 'Hop tests, Y-balance, isokinetic strength testing, return to competition' },
];

export default function InfoScreen() {
  return (
    <View style={styles.container}>
      <LinearGradient colors={[colors.primaryDark, colors.primary]} style={styles.header}>
        <Text style={styles.headerTitle}>Recovery Guide</Text>
        <Text style={styles.headerSub}>ACL Reconstruction Reference</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About This App</Text>
          <View style={styles.card}>
            <Text style={styles.body}>
              This app is designed to guide you through the six key stages of ACL reconstruction rehabilitation — from the acute post-surgical phase through to full return to sport.
            </Text>
            <Text style={[styles.body, { marginTop: 10 }]}>
              Each stage includes a curated set of evidence-based exercises spanning stretching, bodyweight movements, resistance band work, weight training, and functional assessments.
            </Text>
            <View style={styles.warningBox}>
              <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.warning} />
              <Text style={styles.warningText}>
                Always follow guidance from your surgeon and physiotherapist. This app is a reference tool, not a replacement for clinical care.
              </Text>
            </View>
          </View>
        </View>

        {/* Recovery Timeline */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recovery Timeline</Text>
          <View style={styles.card}>
            {MILESTONES.map((m, i) => (
              <View key={i} style={styles.timelineRow}>
                <View style={styles.timelineDotCol}>
                  <View style={styles.timelineDot} />
                  {i < MILESTONES.length - 1 && <View style={styles.timelineLine} />}
                </View>
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineWeek}>{m.week}</Text>
                  <Text style={styles.timelineMilestone}>{m.milestone}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Recovery Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recovery Tips</Text>
          {TIPS.map((tip, i) => (
            <View key={i} style={[styles.tipCard, { borderLeftColor: tip.color }]}>
              <View style={[styles.tipIcon, { backgroundColor: tip.color + '18' }]}>
                <MaterialCommunityIcons name={tip.icon} size={22} color={tip.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.tipTitle}>{tip.title}</Text>
                <Text style={styles.tipBody}>{tip.body}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Red Flags */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>When to Seek Help</Text>
          <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: colors.danger }]}>
            <Text style={styles.redFlagTitle}>Stop exercising and contact your surgeon if:</Text>
            {[
              'Sudden sharp pain during exercise',
              'Significant increase in swelling within hours',
              'Knee locks and won\'t straighten or bend',
              'A pop or crack during movement',
              'Pain above 7/10 at rest',
              'Fever or warmth with increased redness around the incision',
            ].map((flag, i) => (
              <View key={i} style={styles.redFlagRow}>
                <MaterialCommunityIcons name="alert" size={14} color={colors.danger} />
                <Text style={styles.redFlagText}>{flag}</Text>
              </View>
            ))}
          </View>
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
    paddingHorizontal: 24,
  },
  headerTitle: { fontSize: 28, fontWeight: '800', color: colors.white },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  scroll: { flex: 1 },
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
  body: { fontSize: 14, color: colors.textSecondary, lineHeight: 22 },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.warningLight,
    borderRadius: 10,
    padding: 12,
    marginTop: 14,
    gap: 8,
  },
  warningText: { flex: 1, fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
  timelineRow: { flexDirection: 'row', marginBottom: 0 },
  timelineDotCol: { width: 24, alignItems: 'center' },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
    marginTop: 4,
  },
  timelineLine: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: 4 },
  timelineContent: { flex: 1, paddingLeft: 12, paddingBottom: 16 },
  timelineWeek: { fontSize: 12, fontWeight: '700', color: colors.primary, marginBottom: 2 },
  timelineMilestone: { fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 4,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tipIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  tipTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  tipBody: { fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
  redFlagTitle: { fontSize: 14, fontWeight: '700', color: colors.danger, marginBottom: 12 },
  redFlagRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  redFlagText: { flex: 1, fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
});
