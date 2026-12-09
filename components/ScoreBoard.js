import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useGame } from '../context/GameContext';
import { colors } from '../theme';

export default function ScoreBoard() {
  const { score, playerName, feedback } = useGame();
  return (
    <View style={styles.box}>
      <View style={styles.row}>
        <Text style={styles.player}>👤 {playerName}</Text>
        <Text style={styles.score}>⭐ {score}</Text>
      </View>
      {feedback && (
        <Text style={[styles.fb, { color: feedback.type === 'ok' ? colors.ok : colors.bad }]}>
          {feedback.text}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.card, borderRadius: 12, padding: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  player: { color: colors.text, fontSize: 16 },
  score: { color: colors.warn, fontSize: 22, fontWeight: '700' },
  fb: { marginTop: 6, fontSize: 14, fontWeight: '600' },
});
