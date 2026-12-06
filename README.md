# Açılış Akademisi

Satranç açılışları öğrenme ve antrenman sitesi. React, TypeScript, Tailwind CSS, chess.js, react-chessboard. Backend yok.

## Çalıştırma
Node 20.19+ veya 22.12+ gerekir.

    npm install
    npm run dev      # geliştirme sunucusu
    npm run build    # tek dosyalık çıktı: dist/index.html (çift tıklayarak açılır)
    npm test         # açılış verisi ve mantık testleri

## Yapı
    src/data/openings/*.ts  Açılış bilgileri ve ana varyantlar
    src/data/extra.ts       Ek teorik varyantlar
    src/lib/theory.ts       Pozisyon indeksi ve soru kartları
    src/lib/explain.ts      Yanlış hamle açıklamaları (kural tabanlı)
    src/lib/store.ts        Kullanıcıya özel veri, aralıklı tekrar, XP
    src/lib/users.ts        Yerel profiller (güvenli kimlik doğrulama değildir)
    src/lib/game.ts         Seviye, görev, rozet, ustalık, kilit kuralları
    src/lib/prefs.ts        Temalar, tahta ve vurgu renkleri
    src/lib/sound.ts        Web Audio ile üretilen sesler
    src/lib/keys.ts         Klavye kısayolları
    src/lib/router.ts       Hash yönlendirme
    src/components/         Tahta ve ortak arayüz parçaları
    src/pages/              Sayfalar

## Varyant ekleme
`src/data/extra.ts` içinde `add(açılış, id, ad, zorluk, özet, kaynakVaryant, kaçYarımHamle, satırlar)` çağrısı ekleyin.
Her satır `hamle|neden|amaç` biçimindedir. Ardından `npm test` hamlelerin yasallığını denetler.

## Bilinmesi gerekenler
- Yanlış hamle açıklamaları satranç motoru kullanmaz: elle yazılmış notlar, teori indeksi, basit taş kaybı/mat kontrolü ve açılış prensipleri.
- Teori hatları elle yazıldı; testler yasallığı denetler, bir açılış veri tabanıyla karşılaştırılmadı.
- İlerleme yalnızca bu tarayıcıda saklanır. Profil sistemi parolasızdır; aynı tarayıcıyı kullanan herkes her profile girebilir.

## Klavye
← → hamle, Home/End baş/son, ↑ ↓ varyant, F tahtayı çevir, ? yardım.
