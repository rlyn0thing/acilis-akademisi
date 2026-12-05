import { m } from '../helpers';
import type { Opening } from '../types';

const e4 = m('e4', 'Beyaz merkeze piyon sürer.', 'd5 kontrolü ve gelişim.', 'c5:Sicilya;e5:Açık oyun');
const c5 = m('c5', 'Kanat piyonuyla d4 karesini kontrol edersin.', 'Asimetrik bir yapı kurup kazanmak için oynamak.', 'Nf3:Açık Sicilya hazırlığı;c3:Alapin;Nc3:Kapalı Sicilya', 'f6:Şah kanadını zayıflatır ve atının karesini alır.');
const nf3 = m('Nf3', 'Beyaz d4 hazırlığı yapar.', 'Merkezi açmak.', 'd6:Najdorf/Ejderha yolu;Nc6:Klasik;e6:Taimanov/Kan');
const d6 = m('d6', 'e5 karesini kontrol eder, f6 atına zemin hazırlarsın.', 'e4-e5 sürüşünü önlemek.', 'd4:Merkezi açar;Bb5+:Moskova Varyantı');
const d4 = m('d4', 'Beyaz merkezi açar.', 'Gelişim üstünlüğü.', 'cxd4:Merkez piyonunu al');
const cxd4 = m('cxd4', 'Kanat piyonunu merkez piyonuyla değiştirirsin.', 'Merkez piyon çoğunluğu ve yarı açık c hattı.', 'Nxd4:Ana yol;Qxd4:Alternatif', 'Nf6:Beyaz dxc5 ile piyon alabilir; önce d4\'ü al.');
const nxd4 = m('Nxd4', 'At merkeze yerleşir.', 'Aktif taşlar.', 'Nf6:e4\'e saldır');
const nf6 = m('Nf6', 'e4\'e saldırarak gelişirsin.', 'Beyazı Nc3 oynamaya zorlayıp c4\'ü engellemek.', 'Nc3:e4\'ü korur');
const nc3 = m('Nc3', 'Beyaz e4\'ü korur.', 'Gelişim.', 'a6:Najdorf;g6:Ejderha;Nc6:Klasik;e6:Scheveningen');
const base = [e4, c5, nf3, d6, d4, cxd4, nxd4, nf6, nc3];

export const sicilian: Opening = {
  id: 'sicilian', name: 'Sicilya Savunması', eco: 'B20–B99', side: 'b',
  tagline: 'e4\'e karşı en dinamik cevap',
  goal: 'Asimetrik yapı kurarak kazanma şansı aramak: yarı açık c hattında ve vezir kanadında karşı oyun yaratmak.',
  ideas: ['d4\'ü c piyonuyla değiştirmek', 'Yarı açık c hattını kullanmak', '...d5 kurtuluş sürüşü', '...a6 ve ...b5 ile vezir kanadı oyunu'],
  pros: ['Kazanmaya oynamak için ideal', 'Zengin ve dinamik pozisyonlar'],
  cons: ['Teori çok geniştir', 'Beyazın şah saldırıları tehlikelidir'],
  mistakes: ['Gelişimi ihmal edip piyon oynamak', 'Ejderhada ...Ng4 tuzaklarını hesaplamadan oynamak', 'd5 karesindeki deliği umursamamak'],
  plans: ['Najdorf: ...e5 veya ...e6, ...b5, ...Bb7', 'Ejderha: g7 fili ve c hattı, ...Ne5–c4', 'Alapin\'de: d4 piyonunu hedeflemek'],
  keyMoves: [{ san: '1...c5', text: 'Sicilya hamlesi.' }, { san: '5...a6', text: 'Najdorf: b5 karesini alır.' }, { san: '5...g6', text: 'Ejderha fianchettosu.' }],
  lines: [
    { id: 'najdorf', name: 'Najdorf (6.Be3)', level: 2, summary: 'Esnek ve en popüler ana yol.', plies: [
      ...base,
      m('a6', 'b5 karesini beyaz taşlarına kapatırsın.', '...e5 ve ...b5 planlarını hazırlamak.', 'Be3:İngiliz Atağı;Bg5:Keskin ana hat;Be2:Sakin'),
      m('Be3', 'Beyaz uzun rok planlar.', 'Qd2 ve f3 ile saldırı.', 'e5:Atı kovar;e6:Scheveningen tarzı;Ng4:Fili hedefler'),
      m('e5', 'Atı d4\'ten kovup merkezde alan alırsın.', 'f4 ve d4 karelerini kontrol etmek.', 'Nb3:Ana çekilme;Nf3:Alternatif', 'b5:Erken olabilir; önce merkezi netleştir.'),
      m('Nb3', 'Beyaz atı güvene alır.', 'd5 karesini hedeflemek.', 'Be6:d5\'i koru;Be7:Gelişim'),
      m('Be6', 'Fil kritik d5 karesini korur.', '...d5 sürüşünü hazırlamak.', 'f3:Yapıyı kurar;Qd2:Gelişim'),
      m('f3', 'Beyaz e4\'ü korur ve g4 hazırlar.', '...Ng4\'ü engellemek.', 'Be7:Gelişim;Nbd7:Gelişim'),
      m('Be7', 'Rok hazırlığı yaparsın.', 'Şah güvenliği.', 'Qd2:Uzun rok hazırlığı'),
      m('Qd2', 'Beyaz uzun roka hazırlanır.', 'Karşılıklı saldırı.', 'O-O:Rok;Nbd7:...b5 hazırlığı'),
      m('O-O', 'Şahını güvene alırsın.', '...Nbd7 ve ...b5 ile karşı saldırı.', 'O-O-O:Keskin oyun;g4:Piyon fırtınası'),
    ] },
    { id: 'dragon', name: 'Ejderha: Yugoslav Atağı', level: 3, summary: 'Karşılıklı rok, yarış zamanı.', plies: [
      ...base,
      m('g6', 'Filini g7\'de uzun köşegene hazırlarsın.', 'd4 ve b2\'ye baskı.', 'Be3:Yugoslav hazırlığı;Be2:Klasik'),
      m('Be3', 'Beyaz d4 atını korur.', 'Uzun rok.', 'Bg7:Fianchetto'),
      m('Bg7', 'Ejderha fili yerine gelir.', 'Uzun köşegen hakimiyeti.', 'f3:...Ng4\'ü engeller', 'Ng4:Zamansız; Bb5+ siyaha ciddi sorun çıkarır.'),
      m('f3', 'Beyaz ...Ng4\'ü keser.', 'g4–h4 hazırlığı.', 'O-O:Rok;Nc6:Gelişim'),
      m('O-O', 'Rok atarsın.', 'Kaleyi c hattına hazırlamak.', 'Qd2:Bh6 hazırlığı'),
      m('Qd2', 'Beyaz Bh6 ile fil değişimi planlar.', 'Şahını açmak.', 'Nc6:Gelişim'),
      m('Nc6', 'd4 atına baskıyı artırırsın.', '...Ne5 veya ...d5 hazırlığı.', 'Bc4:Ana yol;O-O-O:Alternatif'),
      m('Bc4', 'Beyaz ...d5\'i engeller.', 'f7\'ye bakmak.', 'Bd7:Kaleyi hazırla;Nxd4:Değişim'),
      m('Bd7', 'Fil gelişir, c8 kaleye boşalır.', 'c hattında baskı.', 'O-O-O:Uzun rok'),
      m('O-O-O', 'Beyaz uzun rok atar.', 'h4–h5 saldırısı.', 'Rc8:c hattı;Qa5:Alternatif'),
      m('Rc8', 'Kale yarı açık hatta geçer.', 'c3 ve c4 üzerinden karşı saldırı.', 'Bb3:Fili çeker'),
      m('Bb3', 'Beyaz fili tehditten çıkarır.', 'd5\'i kontrolde tutmak.', 'Ne5:c4\'e yürü'),
      m('Ne5', 'At merkezden c4\'ü hedefler.', 'Güçlü b3 filini değiştirmek.', 'h4:Saldırı;Kb1:Tedbir'),
    ] },
    { id: 'alapin', name: 'Alapin (2.c3)', level: 1, summary: 'Beyaz güçlü merkez ister; sen hemen saldır.', plies: [
      e4, c5,
      m('c3', 'Beyaz d4 ile iki piyonlu merkez hedefler.', 'Açık Sicilya teorisinden kaçmak.', 'Nf6:e4\'e saldır;d5:Doğrudan merkez'),
      m('Nf6', 'c3, atın en iyi karesini aldığı için e4\'e hemen saldırırsın.', 'e4-e5\'i davet edip ileri piyonu hedef yapmak.', 'e5:Atı kovar;Bd3:Pasif', 'Nc6:Beyaz d4 ile rahatça istediği merkezi kurar.'),
      m('e5', 'Beyaz atı kovalar.', 'Alan kazanmak.', 'Nd5:Güçlü merkez karesi'),
      m('Nd5', 'At merkeze yerleşir.', 'c3 yüzünden Nc3 ile kovulamaz.', 'd4:Merkez;Nf3:Gelişim', 'Ng8:Gelişimi geri alırsın.'),
      m('d4', 'Beyaz merkezi kurar.', 'Alan.', 'cxd4:Merkezi boz'),
      m('cxd4', 'Merkez gerilimini çözersin.', 'Beyaz piyonlarını hedefe dönüştürmek.', 'Nf3:Gambit tarzı;cxd4:Geri alış;Qxd4:Alternatif'),
      m('Nf3', 'Beyaz geri almayı erteler.', 'Gelişim.', 'Nc6:Baskı;e6:Sağlam'),
      m('Nc6', 'e5 ve d4\'e baskı kurarsın.', 'Merkezi kuşatmak.', 'cxd4:Piyonu al;Bc4:Ata saldır'),
      m('cxd4', 'Beyaz piyonu geri alır.', 'Merkez.', 'd6:e5\'e vur'),
      m('d6', 'İleri e5 piyonuna saldırırsın.', 'Beyaz merkezini parçalamak.', 'Bc4:Ata saldırır;Nc3:Gelişim'),
      m('Bc4', 'Beyaz d5 atını sorgular.', 'Aktif gelişim.', 'Nb6:Fili kovala'),
      m('Nb6', 'At çekilirken file saldırır.', 'Tempo kazanmak.', 'Bb5:Ana kare;Bb3:Sakin'),
      m('Bb5', 'Beyaz c6 atını açmazlar.', 'd4–e5 merkezini korumak.', 'dxe5:Gerilimi çöz;Bd7:Açmazı kır'),
    ] },
  ],
};
