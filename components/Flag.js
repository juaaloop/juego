import React, { useEffect, useState } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { SvgUri } from 'react-native-svg';
import { useGame } from '../context/GameContext';
import { colors } from '../theme';

export default function Flag() {
  const { current } = useGame();
  const [pngFailed, setPngFailed] = useState(false);
  useEffect(() => setPngFailed(false), [current?.iso2]);
  if (!current) return null;

  const png = current.iso2
    ? `https://flagcdn.com/w640/${current.iso2.toLowerCase()}.png`
    : null;
  const isSvg = /\.svg/i.test(current.flag);

  let content;
  if (png && !pngFailed) {
    content = (
      <Image
        source={{ uri: png }}
        style={styles.img}
        resizeMode="contain"
        onError={() => setPngFailed(true)}
      />
    );
  } else if (isSvg) {
    content = <SvgUri uri={current.flag} width="100%" height="100%" />;
  } else {
    content = <Image source={{ uri: current.flag }} style={styles.img} resizeMode="contain" />;
  }

  return <View style={styles.box}>{content}</View>;
}

const styles = StyleSheet.create({
  box: {
    width: '100%', height: 190, backgroundColor: colors.card, borderRadius: 12,
    padding: 10, justifyContent: 'center', alignItems: 'center', overflow: 'hidden',
  },
  img: { width: '100%', height: '100%' },
});