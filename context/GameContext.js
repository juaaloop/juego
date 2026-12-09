import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FLAGS_URL = 'https://countriesnow.space/api/v0.1/countries/flag/images';
const CAPITALS_URL = 'https://countriesnow.space/api/v0.1/countries/capital';
const ROUND_SECONDS = 15;
const STORAGE_KEY = '@flag_game_leaderboard';

const GameContext = createContext(null);

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame debe usarse dentro de <GameProvider>');
  return ctx;
};

export const normalize = (s = '') =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

export function GameProvider({ children }) {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [status, setStatus] = useState('menu'); // 'menu' | 'playing'
  const [mode, setMode] = useState('flag'); // 'flag' | 'capital'
  const [playerName, setPlayerName] = useState('');
  const [current, setCurrent] = useState(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [revealed, setRevealed] = useState([]); // índices de letras reveladas
  const [options, setOptions] = useState([]); // opciones de capital
  const [eliminated, setEliminated] = useState([]); // opciones descartadas
  const [feedback, setFeedback] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);

  const autoStage = useRef(0);

  // 1) Traer países (+ capitales) al montar
  useEffect(() => {
    (async () => {
      try {
        const [flagsRes, capRes] = await Promise.allSettled([
          fetch(FLAGS_URL).then((r) => r.json()),
          fetch(CAPITALS_URL).then((r) => r.json()),
        ]);
        if (flagsRes.status !== 'fulfilled' || !flagsRes.value?.data) {
          throw new Error('No se pudieron cargar las banderas');
        }
        const capitals = {};
        if (capRes.status === 'fulfilled' && capRes.value?.data) {
          capRes.value.data.forEach((c) => {
            if (c.capital) {
              capitals[(c.iso2 || '').toUpperCase()] = c.capital;
              capitals[normalize(c.name)] = c.capital;
            }
          });
        }
        const list = flagsRes.value.data
          .filter((c) => c.name && c.flag)
          .map((c) => ({
            name: c.name,
            flag: c.flag,
            iso2: c.iso2,
            capital: capitals[(c.iso2 || '').toUpperCase()] || capitals[normalize(c.name)] || null,
          }));
        setCountries(list);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Cargar ranking persistido
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => v && setLeaderboard(JSON.parse(v)))
      .catch(() => {});
  }, []);

  // 2) Elegir país al azar
  const nextCountry = useCallback(
    (m = mode) => {
      const pool = m === 'capital' ? countries.filter((c) => c.capital) : countries;
      if (!pool.length) return;
      let c;
      do {
        c = pool[Math.floor(Math.random() * pool.length)];
      } while (pool.length > 1 && c.name === current?.name);
      setCurrent(c);
      setRevealed([]);
      setEliminated([]);
      setTimeLeft(ROUND_SECONDS);
      autoStage.current = 0;
      if (m === 'capital') {
        const others = shuffle(pool.filter((p) => p.capital !== c.capital))
          .slice(0, 2)
          .map((p) => p.capital);
        setOptions(shuffle([c.capital, ...others]));
      }
    },
    [countries, current, mode]
  );

  // Timer: cuenta regresiva de 1s
  useEffect(() => {
    if (status !== 'playing' || !current) return;
    const id = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [status, current]);

  // Se acabó el tiempo: -1 y siguiente
  useEffect(() => {
    if (status === 'playing' && current && timeLeft === 0) {
      const answer = mode === 'capital' ? current.capital : current.name;
      setScore((s) => s - 1);
      setFeedback({ type: 'bad', text: `⏰ Tiempo agotado. Era ${answer} (-1)` });
      nextCountry();
    }
  }, [timeLeft]); // eslint-disable-line

  const removeOption = useCallback(() => {
    if (!current) return;
    setEliminated((prev) => {
      const candidates = options.filter((o) => o !== current.capital && !prev.includes(o));
      return candidates.length ? [...prev, candidates[0]] : prev;
    });
  }, [options, current]);

  // Modo capitales: se borra una opción cada 5s (a los 10s y 5s restantes)
  useEffect(() => {
    if (mode !== 'capital' || status !== 'playing' || !current) return;
    if (timeLeft <= 10 && autoStage.current < 1) {
      autoStage.current = 1;
      removeOption();
    } else if (timeLeft <= 5 && autoStage.current < 2) {
      autoStage.current = 2;
      removeOption();
    }
  }, [timeLeft]); // eslint-disable-line

  // 3) Arriesgar respuesta
  const guess = (value) => {
    if (!current || status !== 'playing') return false;
    const target = mode === 'capital' ? current.capital : current.name;
    const ok = normalize(value) === normalize(target);
    if (ok) {
      setScore((s) => s + 10 + timeLeft);
      setFeedback({ type: 'ok', text: `✅ ¡Correcto! +10 +${timeLeft} (tiempo)` });
      nextCountry();
    } else {
      setScore((s) => s - 1);
      setFeedback({ type: 'bad', text: '❌ Incorrecto (-1)' });
      if (mode === 'capital') setEliminated((p) => [...p, value]);
    }
    return ok;
  };

  // Pista: -2s
  const useHint = () => {
    if (!current || status !== 'playing') return;
    if (mode === 'capital') {
      removeOption();
    } else {
      const hidden = [...current.name]
        .map((ch, i) => ({ ch, i }))
        .filter(({ ch, i }) => /\S/.test(ch) && !revealed.includes(i));
      if (hidden.length <= 1) return; // dejar al menos una oculta
      const pick = hidden[Math.floor(Math.random() * hidden.length)];
      setRevealed((r) => [...r, pick.i]);
    }
    setTimeLeft((t) => Math.max(0, t - 2));
  };

  const maskedName = current
    ? [...current.name].map((ch, i) => (ch === ' ' ? '  ' : revealed.includes(i) ? ch : '_')).join(' ')
    : '';

  const resetScore = () => setScore(0);

  const startGame = (name, m) => {
    setPlayerName(name.trim());
    setMode(m);
    setScore(0);
    setFeedback(null);
    setStatus('playing');
    nextCountry(m);
  };

  const endGame = async () => {
    const prev = leaderboard.find((e) => e.name === playerName);
    const best = Math.max(score, prev?.score ?? -Infinity);
    const updated = [...leaderboard.filter((e) => e.name !== playerName), { name: playerName, score: best }]
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);
    setLeaderboard(updated);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {}
    setStatus('menu');
    setCurrent(null);
  };

  const value = {
    countries, loading, error,
    status, mode, playerName, current, score, timeLeft,
    options, eliminated, maskedName, feedback, leaderboard,
    ROUND_SECONDS,
    guess, nextCountry, resetScore, useHint, startGame, endGame,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
