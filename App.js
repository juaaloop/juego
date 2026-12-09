import React from 'react';
import {
  View, Text, ScrollView, ActivityIndicator, TouchableOpacity,
  StatusBar, Platform, KeyboardAvoidingView, StyleSheet,
} from 'react-native';
import { GameProvider, useGame } from './context/GameContext';
import Flag from './components/Flag';
import GuessForm from './components/GuessForm';
import ScoreBoard from './components/ScoreBoard';
import Timer from './components/Timer';
import Leaderboard from './components/Leaderboard';
import Hints from './components/Hints';
import PlayerSetup from './components/PlayerSetup';
import { colors } from './theme';

function Main() {
  const { loading, error, status, endGame, resetScore } = useGame();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.msg}>Cargando países...</Text>
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.msg}>⚠️ {error}</Text>
      </View>
    );
  }

  if (status === 'menu') {
    return (
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <PlayerSetup />
        <Leaderboard />
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ScoreBoard />
        <Timer />
        <Flag />
        <Hints />
        <GuessForm />
        <View style={styles.footer}>
          <TouchableOpacity style={styles.link} onPress={resetScore}>
            <Text style={styles.linkText}>Reiniciar puntaje</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.link} onPress={endGame}>
            <Text style={styles.linkText}>Terminar y guardar</Text>
          </TouchableOpacity>
        </View>
        <Leaderboard />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default function App() {
  return (
    <GameProvider>
      <View style={styles.root}>
        <StatusBar barStyle="light-content" />
        <Main />
      </View>
    </GameProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 50 },
  content: { padding: 16, gap: 14 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10 },
  msg: { color: colors.text, fontSize: 16 },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  link: { padding: 8 },
  linkText: { color: colors.muted, textDecorationLine: 'underline' },
});
