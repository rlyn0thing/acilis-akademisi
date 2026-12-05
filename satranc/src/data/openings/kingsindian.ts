import { m } from '../helpers';
import type { Opening } from '../types';

const d4 = m('d4', 'Beyaz merkeze piyon sürer.', 'Alan.', 'Nf6:Hint savunmaları;d5:Klasik');
const nf6 = m('Nf6', 'e4\'ü engelleyip esnek kalırsın.', 'Piyon yapısını sonra belirlemek.', 'c4:Alan;Nf3:Gelişim;Bf4:Londra');
const c4 = m('c4', 'Beyaz vezir kanadında alan alır.', 'd5 kontrolü.', 'g6:Şah Hint/Grünfeld;e6:Nimzo');
const g6 = m('g6', 'Fil için g7 yolunu açarsın.', 'Uzun köşegeni kullanmak.', 'Nc3:e4 hazırlığı;Nf3:Gelişim', 'g5:Şah kanadını amaçsızca zayıflatır.');
const nc3 = m('Nc3', 'Beyaz e4 hazırlar.', 'Büyük merkez.', 'Bg7:Şah Hint;d5:Grünfeld');
const bg7 = m('Bg7', 'Fil uzun köşegene yerleşir.', 'Merkeze uzaktan baskı.', 'e4:Büyük merkez;Nf3:Sakin');
const e4 = m('e4', 'Beyaz büyük merkezi kurar.', 'Alan üstünlüğü.', 'd6:e5\'i engelle;O-O:Rok');
const d6 = m('d6', 'e4-e5 sürüşünü engellersin.', '...e5 veya ...c5 hazırlığı.', 'Nf3:Klasik;f3:Sämisch;f4:Dört Piyon', 'd5:Bu yapıda erken ...d5 piyon kaybettirir.');
const base = [d4, nf6, c4, g6, nc3, bg7, e4, d6];

export const kingsIndian: Opening = {
  id: 'kings-indian', name: 'Şah Hint Savunması', eco: 'E60–E99', side: 'b',
  tagline: 'Merkezi ver, sonra yık',
  goal: 'Beyazın büyük merkez kurmasına izin verip ...e5 veya ...c5 ile vurmak ve şah kanadında saldırmak.',
  ideas: ['g7 fianchetto fili', '...e5 / ...c5 merkez vuruşu', 'Kapalı merkezde ...f5–f4–g5', 'Dinamik karşı oyun'],
  pros: ['Kazanma şansı yüksek, dengesiz oyun', 'Farklı beyaz kurulumlarına uygulanabilir'],
  cons: ['Alan dezavantajı', 'Zamanlama hatası pasif pozisyona yol açar'],
  mistakes: ['Merkeze vurmayı geciktirmek', 'g7 filini kendi piyonlarıyla gömmek', 'Kapalı merkezde yanlış kanatta oynamak'],
  plans: ['Klasik: ...Nd7, ...f5–f4, ...g5–g4', 'Sämisch: ...c6 ve ...a6–b5', 'Dört Piyon: ...c5 ve e hattı baskısı'],
  keyMoves: [{ san: '3...Bg7', text: 'Savunmanın en önemli taşı.' }, { san: '...e5', text: 'Ana merkez vuruşu.' }, { san: '...f5', text: 'Şah kanadı saldırısının başlangıcı.' }],
  lines: [
    { id: 'classical', name: 'Klasik Varyant', level: 2, summary: 'Mar del Plata tipi şah saldırısı.', plies: [
      ...base,
      m('Nf3', 'Beyaz gelişir.', 'e5 kontrolü.', 'O-O:Rok'),
      m('O-O', 'Şahını güvene alırsın.', 'Merkez vuruşuna hazır olmak.', 'Be2:Gelişim'),
      m('Be2', 'Beyaz rok hazırlar.', 'Güvenli gelişim.', 'e5:Merkeze vur'),
      m('e5', 'Merkeze vurursun.', 'd4\'ü karar vermeye zorlamak.', 'O-O:Gerilimi korur;d5:Merkezi kapatır;dxe5:Değişim'),
      m('O-O', 'Beyaz rok atar.', 'Gerilimi korumak.', 'Nc6:Baskı;Nbd7:Sakin'),
      m('Nc6', 'd4\'e baskıyı artırırsın.', 'd5\'i davet edip merkezi kapatmak.', 'd5:Merkez kapanır;Be3:Gerilim'),
      m('d5', 'Beyaz atı kovalar.', 'Vezir kanadında alan.', 'Ne7:Şah kanadına geç'),
      m('Ne7', 'At şah kanadına yönelir.', '...f5 saldırısına katılmak.', 'Ne1:f3 ve Nd3 planı;b4:Hücum', 'Nb4:At vezir kanadında oyun dışı kalır.'),
      m('Ne1', 'Beyaz atı d3\'e yönlendirir.', 'c5 kırışını hazırlamak.', 'Nd7:...f5 hazırlığı'),
      m('Nd7', '...f5 için yolu boşaltırsın.', 'f piyonunu sürmek ve c5\'i tutmak.', 'Be3:c5 hazırlığı;Nd3:Manevra'),
      m('Be3', 'Beyaz c5\'e destek verir.', 'Vezir kanadı saldırısı.', 'f5:Saldırıyı başlat'),
      m('f5', 'Şah kanadında saldırıyı başlatırsın.', 'e4\'e baskı ve alan.', 'f3:e4\'ü tutar'),
      m('f3', 'Beyaz e4\'ü sağlamlaştırır.', 'Savunma duvarı.', 'f4:Alan kazan'),
      m('f4', 'Fili iterek şah kanadını kilitlersin.', '...g5–g4 piyon hücumu.', 'Bf2:Çekilir', 'fxe4:Gerilimi çözüp saldırı şansını kaybedersin.'),
      m('Bf2', 'Beyaz fili korur.', 'c5 hazırlığı.', 'g5:Hücuma devam'),
      m('g5', 'Piyon fırtınasını sürdürürsün.', '...g4 ile beyaz şahını açmak.', 'a4:Karşı hücum;Nd3:Manevra'),
    ] },
    { id: 'samisch', name: 'Sämisch Varyantı', level: 3, summary: 'Beyaz f3 ile kale gibi merkez kurar.', plies: [
      ...base,
      m('f3', 'Beyaz e4\'ü güçlendirir.', 'Be3, Qd2, O-O-O planı.', 'O-O:Rok;c5:Hemen vuruş'),
      m('O-O', 'Rok atarsın.', 'Merkez vuruşuna hazırlık.', 'Be3:Gelişim'),
      m('Be3', 'Beyaz gelişir.', 'd4 desteği.', 'e5:Merkez;c5:Gambit;Nc6:Panno'),
      m('e5', 'Merkeze vurursun.', 'd4\'ü zorlamak.', 'd5:Kapatır;Nge2:Gerilim'),
      m('d5', 'Beyaz merkezi kapatır.', 'Alan.', 'c6:Zincire vur;Nh5:...f5 hazırlığı'),
      m('c6', 'd5 zincirine vurursun.', 'c hattını açmak.', 'Qd2:Gelişim;Bd3:Gelişim'),
      m('Qd2', 'Beyaz uzun roka hazırlanır.', 'Bh6 fikri.', 'cxd5:Hattı aç'),
      m('cxd5', 'c hattını açarsın.', 'Vezir kanadında karşı oyun.', 'cxd5:Geri alış'),
      m('cxd5', 'Beyaz piyonla alır.', 'Merkez yapısını korumak.', 'a6:...b5 hazırlığı'),
      m('a6', '...b5 sürüşünü hazırlarsın.', 'Vezir kanadında alan ve karşı saldırı.', 'Bd3:Gelişim;g4:Alan'),
    ] },
    { id: 'four-pawns', name: 'Dört Piyon Saldırısı', level: 1, summary: 'Dev merkeze ...c5 ile karşılık.', plies: [
      ...base,
      m('f4', 'Beyaz dört piyonlu merkez kurar.', 'Siyahı ezmek.', 'O-O:Rok;c5:Hemen vuruş'),
      m('O-O', 'Önce şahını güvene alırsın.', 'Sonraki vuruşları güvenle yapmak.', 'Nf3:Gelişim', 'e5:fxe5 dxe5 d5 ile beyaz merkez kazanır; zamanı değil.'),
      m('Nf3', 'Beyaz gelişir.', 'd4 desteği.', 'c5:Merkeze vur'),
      m('c5', 'd4\'e saldırırsın.', 'Dev merkezi hedefe çevirmek.', 'd5:İlerler;dxc5:Alır', 'Nc6:d5 ile at kovulur; önce ...c5.'),
      m('d5', 'Beyaz ilerler.', 'Alan.', 'e6:Zincire vur'),
      m('e6', 'd5\'e vurursun.', 'e hattını açmak.', 'Be2:Gelişim;dxe6:Değişim'),
      m('Be2', 'Beyaz rok hazırlar.', 'Gelişim.', 'exd5:Hattı aç'),
      m('exd5', 'Merkezi değiştirirsin.', 'Yarı açık e hattı.', 'cxd5:Ana yol;exd5:Alternatif'),
      m('cxd5', 'Beyaz c piyonuyla alır.', 'Geniş merkez.', 'Re8:e4\'e baskı;Bg4:Açmaz'),
      m('Re8', 'e4 piyonunu hedeflersin.', 'Beyaz merkezini bağlamak.', 'Nd2:e4\'ü korur;e5:Kırış'),
    ] },
  ],
};
