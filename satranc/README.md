# Açılış Akademisi

Satranç açılışlarını öğrenme, çalışma ve analiz sitesi. React, TypeScript, Tailwind CSS, chess.js, react-chessboard ve tarayıcıda çalışan Stockfish kullanır. Backend yoktur.

## Çalıştırma
Node 20.19+ veya 22.12+ gerekir.

```bash
npm install
npm run dev
npm run build
npm test
```

## Özellikler
- Açılış kütüphanesi ve hamle hamle öğrenme/antrenman akışı.
- Stockfish.js 19 Lite single-threaded motoruyla analiz tahtası.
- Lichess CC0 ECO kataloğunda A–E kodu, isim veya hamleyle arama.
- Mobilde açılır, masaüstünde sabit kenar çubuğu ve kullanıcıya özel yerel ilerleme.

## Yapı
- `src/data/openings/*.ts`: Açılış bilgileri ve ana varyantlar
- `src/data/extra.ts`: Ek teorik varyantlar
- `src/lib/theory.ts`: Pozisyon indeksi ve soru kartları
- `src/lib/explain.ts`: Yanlış hamle açıklamaları
- `src/lib/store.ts`: Kullanıcıya özel veri, aralıklı tekrar ve XP
- `src/pages/Analysis.tsx`: Analiz tahtası ve Stockfish istemcisi
- `src/pages/EcoExplorer.tsx`: ECO açılış kataloğu

## Stockfish ve veri kaynakları
- `npm install` sırasında Stockfish.js 19.0.1 Lite single-threaded JS/WASM dosyaları `public/engine/` içine indirilir. Worker ilk açılışta bu yerel dosyaları kullanır; SharedArrayBuffer gerektirmez.
- Stockfish.js GPL-3.0 lisanslıdır; lisans/kaynak bilgisi `public/engine/NOTICE.txt` içinde oluşturulur. Kaynak: https://github.com/nmrugg/stockfish.js
- ECO kataloğu Lichess `chess-openings` TSV A–E verilerinden tarayıcıda yüklenir ve 14 gün yerel önbelleğe alınır (CC0): https://github.com/lichess-org/chess-openings

## Bilinmesi gerekenler
- İlerleme yalnızca bu tarayıcıda saklanır. Profil sistemi parolasızdır ve güvenli kimlik doğrulama değildir.
- Teori hamleleri uygulama içi eğitim içindir; bir açılış veritabanına göre doğruluk garantisi sunmaz.
- ECO verisinin ilk indirilmesi için internet bağlantısı gerekir.
