import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useGame } from '../context/GameContext';
import { colors } from '../theme';

export default function PlayerSetup() {
  const { startGame, playerName } = useGame();
  const [name, setName] = useState(playerName);
  const [mode, setMode] = useState('flag');

  return (
    <View style={{ gap: 12 }}>
      <Text style={styles.title}>🌍 Adiviná la bandera</Text>
      <TextInput
        style={styles.input}
        placeholder="Tu nombre"
        placeholderTextColor={colors.muted}
        value={name}
        onChangeText={setName}
      />
      <View style={styles.modes}>
        {[['flag', '🏳️ Banderas'], ['capital', '🏛️ Capitales']].map(([m, label]) => (
          <TouchableOpacity
            key={m}
            style={[styles.mode, mode === m && styles.modeOn]}
            onPress={() => setMode(m)}
          >
            <Text style={styles.modeText}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity
        disabled={!name.trim()}
        style={[styles.play, !name.trim() && { opacity: 0.4 }]}
        onPress={() => startGame(name, mode)}
      >
        <Text style={styles.playText}>▶ Jugar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 28, fontWeight: '800', textAlign: 'center' },
  input: { backgroundColor: colors.card, color: colors.text, padding: 12, borderRadius: 10, fontSize: 16 },
  modes: { flexDirection: 'row', gap: 10 },
  mode: { flex: 1, backgroundColor: colors.card, padding: 12, borderRadius: 10, alignItems: 'center' },
  modeOn: { backgroundColor: colors.primary },
  modeText: { color: colors.text, fontWeight: '600' },
  play: { backgroundColor: colors.ok, padding: 14, borderRadius: 10, alignItems: 'center' },
  playText: { color: '#000', fontWeight: '800', fontSize: 18 },
});
