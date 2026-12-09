# Adiviná la bandera (React Native + Expo)

## Instalación
```bash
npx create-expo-app flag-game --template blank
cd flag-game
npx expo install react-native-svg @react-native-async-storage/async-storage
```
Copiá `App.js`, `theme.js`, `context/` y `components/` dentro del proyecto (reemplazando App.js).

## Correr en el celular físico
1. Instalá **Expo Go** (App Store / Play Store).
2. `npx expo start`
3. Escaneá el QR (cámara en iOS, Expo Go en Android). PC y celular en la misma WiFi
   (si no conecta: `npx expo start --tunnel`).

## Notas
- `localStorage` no existe en React Native: se usa AsyncStorage (equivalente móvil).
- Muchas banderas de la API son SVG: se renderizan con `react-native-svg` (`SvgUri`),
  con fallback a PNG de flagcdn.com si falla.
