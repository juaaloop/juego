import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useGame } from '../context/GameContext';
import { colors } from '../theme';

export default function Timer() {
  const { timeLeft, ROUND_SECONDS } = useGame();
  const pct = (timeLeft / ROUND_SECONDS) * 100;
  const color = timeLeft <= 5 ? colors.bad : timeLeft <= 10 ? colors.warn : colors.ok;
  return (
    <View>
      <Text style={[styles.text, { color }]}>⏱ {timeLeft}s</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: 4 },
  track: { height: 8, backgroundColor: colors.card, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%' },
});
