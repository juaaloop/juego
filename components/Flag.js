import React, { useEffect, useState } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { SvgUri } from 'react-native-svg';
import { useGame } from '../context/GameContext';
import { colors } from '../theme';

export default function Flag() {
  const { current } = useGame();
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [current?.flag]);
  if (!current) return null;

  const isSvg = /\.svg/i.test(current.flag);
  const fallback = current.iso2
    ? `https://flagcdn.com/w640/${current.iso2.toLowerCase()}.png`
    : current.flag;

  return (
    <View style={styles.box}>
      {isSvg && !failed ? (
        <SvgUri uri={current.flag} width="100%" height="100%" onError={() => setFailed(true)} />
      ) : (
        <Image source={{ uri: isSvg ? fallback : current.flag }} style={styles.img} resizeMode="contain" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: '100%', height: 190, backgroundColor: colors.card, borderRadius: 12,
    padding: 10, justifyContent: 'center', alignItems: 'center', overflow: 'hidden',
  },
  img: { width: '100%', height: '100%' },
});
