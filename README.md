# Bussola

Você sabe onde quer ir, mas descobre o caminho. Digite um endereço e a agulha da bússola aponta para ele, com a distância atualizando enquanto você anda.

Feito com Expo (React Native + TypeScript), roda em iOS e Android com o mesmo código.

## Rodando no celular

1. Instale o Node.js LTS e, no celular, o app **Expo Go** (App Store ou Play Store).
2. Na pasta do projeto:
   ```bash
   npm install
   npx expo install <package>   # ALWAYS use instead of npm install <pkg>: resolves SDK-compatible versions
   npm run typecheck            # tsc --noEmit
   npm test                     # jest (jest-expo preset)
   npm run lint                 # eslint
   npx expo start               # Expo Go: no notification listener, no widgets
   npx expo run:android --device  # dev build, needed for the native module
   npx expo-doctor              # diagnose dependency and config issues
   ```
3. Escaneie o QR code que aparece no terminal (câmera no iPhone, app Expo Go no Android). Computador e celular precisam estar na mesma rede Wi-Fi; se não funcionar, use `npx expo start --tunnel`.

A bússola precisa de um celular de verdade: simuladores e emuladores não têm magnetômetro.

### Build nativo no Windows (`npx expo run:android`)

O build C++ de `react-native-safe-area-context` e `react-native-svg` gera caminhos com mais de 260 caracteres, e o ninja do CMake 3.22.1 (padrão do SDK) não aceita. Use o CMake 4.1.0 do SDK em `android/local.properties`:

```properties
sdk.dir=C\:\\Users\\<usuario>\\AppData\\Local\\Android\\Sdk
cmake.dir=C\:\\Users\\<usuario>\\AppData\\Local\\Android\\Sdk\\cmake\\4.1.0
```

`android/` é gerada pelo `expo prebuild` e não vai para o git: recrie esse arquivo depois de `npx expo prebuild --clean`.

## Como funciona

- **Sugestões enquanto digita** (`src/lib/placeSearch.ts`): usa o [Photon](https://github.com/komoot/photon), geocodificador do OpenStreetMap feito para autocompletar. O Nominatim público proíbe autocompletar na [política de uso](https://operations.osmfoundation.org/policies/nominatim/), por isso não é usado aqui. As sugestões ficam restritas ao país onde você está (detectado pelo GPS) e priorizam lugares perto de você. O servidor público `photon.komoot.io` serve só para uso ocasional e não tem garantia de disponibilidade: antes de publicar o app, troque `PHOTON_BASE_URL` por uma instância própria ou outro provedor.
- **Posição e direção**: `watchPositionAsync` (GPS) e `watchHeadingAsync` (bússola, usando norte verdadeiro quando disponível).
- **Cálculos** (`src/lib/geo.ts`): distância pela fórmula de Haversine e rumo inicial até o destino. A agulha gira por `rumo − direção do celular`, então ela sempre aponta para o destino.
- **Suavização**: o sinal da bússola oscila, então cada leitura é suavizada (`SMOOTHING_FACTOR` em `src/hooks/useDeviceHeading.ts`). Valor menor deixa a agulha mais estável e mais lenta.
- **Chegada**: considera que você chegou abaixo de 15 m ou do raio de precisão do GPS, o que for maior (`ARRIVAL_RADIUS_METERS` em `src/screens/CompassScreen.tsx`).

## Estrutura

```
App.tsx                     fluxo: permissão → endereço → bússola
src/lib/geo.ts              distância, rumo, ângulos e formatação
src/lib/geocoding.ts        tipo do destino escolhido
src/lib/placeSearch.ts      sugestões de endereço (Photon)
src/hooks/                  permissão, GPS, bússola e animação da agulha
src/components/             bússola (SVG) e cartões de informação
src/screens/                telas de permissão, endereço e bússola
```

## Scripts

```bash
npm test            # testes das fórmulas
npm run typecheck   # checagem de tipos
npx expo start      # servidor de desenvolvimento
```
