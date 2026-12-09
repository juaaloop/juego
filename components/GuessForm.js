import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Keyboard } from 'react-native';
import { useGame, normalize } from '../context/GameContext';
import { colors } from '../theme';

export default function GuessForm() {
  const { mode, countries, options, eliminated, guess, current } = useGame();
  const [text, setText] = useState('');

  const suggestions = useMemo(() => {
    const q = normalize(text);
    if (!q) return [];
    return countries.filter((c) => normalize(c.name).includes(q)).slice(0, 5);
  }, [text, countries]);

  // Reinicia el input cuando cambia el país
  React.useEffect(() => setText(''), [current?.name]);

  if (mode === 'capital') {
    return (
      <View style={{ gap: 10 }}>
        <Text style={styles.q}>¿Cuál es la capital de este país?</Text>
        {options.map((opt) => {
          const gone = eliminated.includes(opt);
          return (
            <TouchableOpacity
              key={opt}
              disabled={gone}
              style={[styles.opt, gone && styles.optGone]}
              onPress={() => guess(opt)}
            >
              <Text style={[styles.optText, gone && { textDecorationLine: 'line-through' }]}>{opt}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }

  const submit = (value) => {
    if (!value.trim()) return;
    const ok = guess(value);
    Keyboard.dismiss();
    if (!ok) setText('');
  };

  return (
    <View style={{ gap: 8 }}>
      <TextInput
        style={styles.input}
        placeholder="¿De qué país es esta bandera?"
        placeholderTextColor={colors.muted}
        value={text}
        onChangeText={setText}
        autoCorrect={false}
        onSubmitEditing={() => submit(text)}
      />
      {suggestions.map((c) => (
        <TouchableOpacity key={c.name} style={styles.sug} onPress={() => submit(c.name)}>
          <Text style={styles.sugText}>{c.name}</Text>
        </TouchableOpacity>
      ))}
      <TouchableOpacity style={styles.btn} onPress={() => submit(text)}>
        <Text style={styles.btnText}>Adivinar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  q: { color: colors.text, fontSize: 16, textAlign: 'center' },
  input: { backgroundColor: colors.card, color: colors.text, padding: 12, borderRadius: 10, fontSize: 16 },
  sug: { backgroundColor: colors.card, padding: 10, borderRadius: 8, borderLeftWidth: 3, borderLeftColor: colors.primary },
  sugText: { color: colors.text },
  btn: { backgroundColor: colors.primary, padding: 14, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  opt: { backgroundColor: colors.primary, padding: 14, borderRadius: 10, alignItems: 'center' },
  optGone: { backgroundColor: colors.card, opacity: 0.4 },
  optText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
