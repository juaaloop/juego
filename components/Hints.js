import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useGame } from '../context/GameContext';
import { colors } from '../theme';

export default function Hints() {
  const { mode, maskedName, useHint } = useGame();
  return (
    <View style={styles.box}>
      {mode === 'flag' && <Text style={styles.mask}>{maskedName}</Text>}
      <TouchableOpacity style={styles.btn} onPress={useHint}>
        <Text style={styles.btnText}>💡 Pista (-2s)</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 8 },
  mask: { color: colors.text, fontSize: 22, letterSpacing: 2, textAlign: 'center' },
  btn: { backgroundColor: colors.warn, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 },
  btnText: { fontWeight: '700', color: '#000' },
});
