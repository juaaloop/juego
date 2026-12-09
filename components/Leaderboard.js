import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useGame } from '../context/GameContext';
import { colors } from '../theme';

export default function Leaderboard() {
  const { leaderboard, status, playerName, score } = useGame();

  // En partida, se muestra el puntaje en vivo del jugador actual
  let rows = leaderboard;
  if (status === 'playing' && playerName) {
    const prev = leaderboard.find((e) => e.name === playerName);
    rows = [
      ...leaderboard.filter((e) => e.name !== playerName),
      { name: playerName, score: Math.max(score, prev?.score ?? -Infinity) },
    ].sort((a, b) => b.score - a.score);
  }

  return (
    <View style={styles.box}>
      <Text style={styles.title}>🏆 Ranking</Text>
      {rows.length === 0 && <Text style={styles.empty}>Todavía no hay puntajes</Text>}
      {rows.slice(0, 8).map((e, i) => (
        <View key={e.name} style={styles.row}>
          <Text style={styles.name}>{i + 1}. {e.name}</Text>
          <Text style={styles.pts}>{e.score}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.card, borderRadius: 12, padding: 12, gap: 6 },
  title: { color: colors.text, fontSize: 18, fontWeight: '700' },
  empty: { color: colors.muted },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { color: colors.text },
  pts: { color: colors.warn, fontWeight: '700' },
});
