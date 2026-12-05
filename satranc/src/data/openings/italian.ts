import { m } from '../helpers';
import type { Opening } from '../types';

const e4 = m('e4', 'Merkeze piyon sürerek d5 ve f5 karelerini kontrol edersin.', 'Merkezde alan kazanmak; vezire ve f1 filine yol açmak.', 'e5:Simetrik merkez, İtalyan yoluna götürür;c5:Sicilya Savunması;e6:Fransız Savunması;c6:Caro-Kann', 'f3:Şah kanadını zayıflatır, g1 atının en iyi karesini kapatır.;a4:Merkeze hiçbir etkisi yoktur.');
const e5 = m('e5', 'Siyah merkezde eşit pay ister.', 'd4 karesini tutmak ve beyazın serbestçe genişlemesini engellemek.', 'Nf3:En doğal hamle, e5\'e saldırır;Bc4:Fil Açılışı;Nc3:Viyana Oyunu');
const nf3 = m('Nf3', 'Atı geliştirirken e5 piyonuna saldırırsın.', 'Tempo kazanarak gelişmek ve kısa roka hazırlanmak.', 'Nc6:e5\'i doğal yoldan savunur;d6:Philidor Savunması;Nf6:Petroff Savunması', 'Qh5:Vezir erken çıkar; siyah Nc6 ve g6 ile tempo kazanır.;f4:Hazırlıksız Şah Gambiti, şahını açar.');
const nc6 = m('Nc6', 'e5 piyonu savunulur ve at merkeze bakar.', 'Gelişirken d4 karesini kontrol etmek.', 'Bc4:İtalyan Açılışı;Bb5:İspanyol Açılışı;d4:İskoç Oyunu');
const bc4 = m('Bc4', 'Fil, siyahın en zayıf noktası olan f7\'ye nişan alır.', 'Hızlı gelişim, kısa roka hazırlık ve ileride d4 kırışı.', 'Bc5:Giuoco Piano;Nf6:İki At Savunması;Be7:Macar Savunması', 'Bd3:Fil kendi d piyonunu kapatır ve gelişimin tıkanır.');
const bc5 = m('Bc5', 'Siyah da filini en aktif karesine koyar ve f2\'ye bakar.', 'd4 karesini baskı altında tutmak.', 'c3:d4\'ü hazırlar;d3:Sakin kurulum;b4:Evans Gambiti');
const nf6 = m('Nf6', 'At gelişir ve e4 piyonuna saldırır.', 'Beyazı hemen bir karar vermeye zorlamak.', 'd3:e4\'ü sağlamca korur;Ng5:f7\'ye keskin saldırı;d4:Açık oyun');
const base = [e4, e5, nf3, nc6, bc4];

export const italian: Opening = {
  id: 'italian', name: 'İtalyan Açılışı', eco: 'C50–C59', side: 'w',
  tagline: 'f7\'yi hedefleyen klasik ve öğretici açılış',
  goal: 'Taşları hızla ve doğal karelerine geliştirmek, f7 zayıflığına baskı kurmak ve uygun anda d4 ile merkezi ele geçirmek.',
  ideas: ['Bc4 ile f7\'ye baskı', 'c3 + d4 ile güçlü piyon merkezi', 'Erken kısa rok ve Re1', 'Sakin hatlarda Nbd2–f1–g3 manevrası'],
  pros: ['Öğrenmesi kolay, planları anlaşılır', 'Hem sakin hem keskin oynanabilir', 'Gelişim prensiplerini öğretir'],
  cons: ['Siyah doğru oynarsa kolayca eşitlik arayabilir', 'Keskin hatlarda kesin hesap gerekir'],
  mistakes: ['Gelişmeden Ng5 veya Bxf7+ ile saldırmak', 'Hazırlıksız d4 ile merkezde piyon kaybetmek', 'Rok atmayı geciktirmek', 'Veziri erken çıkarmak'],
  plans: ['Sakin plan: c3, d3, O-O, Re1, Nbd2–f1–g3, ardından d4', 'Aktif plan: c3 ve erken d4 ile açık merkez', 'Vezir kanadında a4 / b4 ile alan kazanmak'],
  keyMoves: [{ san: '3. Bc4', text: 'Açılışın kimlik hamlesi.' }, { san: '4. c3', text: 'd4 kırışının hazırlığı.' }, { san: '4. d3', text: 'Güvenli ve esnek merkez.' }],
  lines: [
    { id: 'piano', name: 'Giuoco Pianissimo', level: 1, summary: 'Sakin, manevraya dayalı ana kurulum.', plies: [
      ...base, bc5,
      m('c3', 'c3 piyonu d4 sürüşünü destekler.', 'İki piyonlu merkez kurmak ve file geri çekilme karesi açmak.', 'Nf6:e4\'e karşı saldırı;Qe7:e5\'i sağlamlaştırır;d6:Sağlam savunma', 'Ng5:Siyah vezir g5\'i görüyor; at bedavaya gider.'),
      nf6,
      m('d3', 'e4 piyonunu korur ve c1 filine yol açar.', 'Riski azaltıp yavaşça güç biriktirmek.', 'd6:Merkezi sağlamlaştırır;a6:File sığınak hazırlar;O-O:Şah güvenliği'),
      m('d6', 'e5 desteklenir ve c8 filinin yolu açılır.', 'Sağlam bir merkez kurmak.', 'O-O:Şahı güvene al;Bb3:Fili erken geri çek;Nbd2:At manevrası'),
      m('O-O', 'Şah güvene alınır, kale oyuna yaklaşır.', 'Merkez açılmadan önce şah güvenliğini sağlamak.', 'O-O:Doğal cevap;a6:c5 filine a7 karesi;h6:Bg5\'i engeller'),
      m('O-O', 'Siyah da şahını güvene alır.', 'Kaleleri bağlamaya hazırlanmak.', 'Re1:e4\'ü destekler;Bg5:f6 atını açmazlar;Nbd2:Manevraya başlar'),
      m('Re1', 'Kale e4\'ü destekler.', 'd4 kırışını hazırlamak ve f1 karesini at manevrasına boşaltmak.', 'a6:Fili korumaya hazırlık;Re8:Karşı baskı'),
      m('a6', 'c5 filine a7\'de güvenli bir kare açılır.', 'b4 ve d4 tehditlerine karşı fili korumak.', 'Bb3:Fili güvene al;h3:g4\'ü engelle;a4:Alan kazan'),
      m('Bb3', 'Fil, Na5 veya b5 ile rahatsız edilmeden köşegeninde kalır.', 'f7 üzerindeki baskıyı korumak.', 'Ba7:Fili geri çeker;h6:Bg5\'i engeller'),
      m('Ba7', 'Fil tehditlerden uzakta aynı köşegeni tutar.', 'd4 sürüşüne hazır beklemek.', 'h3:Açmazı önler;Nbd2:Manevraya devam'),
      m('h3', 'c8 filinin veya atın g4\'e gelmesini engeller.', 'Nbd2–f1–g3 manevrasını rahatça yapmak.', 'h6:Simetrik önlem;Be6:Filleri karşılaştırır'),
    ] },
    { id: 'two-knights', name: 'İki At Savunması (4.d3)', level: 2, summary: 'Siyah 3...Nf6 ile e4\'e saldırır; beyaz sağlam kalır.', plies: [
      ...base, nf6,
      m('d3', 'e4\'ü korur ve keskin hazırlıklardan kaçınır.', 'Uzun vadeli, stratejik bir oyun kurmak.', 'Be7:Sağlam gelişim;Bc5:Giuoco Piano\'ya geçiş;h6:Ng5\'i engeller', 'Nc3:Oynanabilir ama c2-c3 planını kapatır; bu hatta d3 çalışılıyor.'),
      m('Be7', 'Fil sakin bir kareye gelir ve rok hazırlanır.', 'Açmazlardan korunarak gelişmek.', 'O-O:Şahı güvene al;Bb3:Fili koru'),
      m('O-O', 'Gelişimini rok ile tamamlamaya başlarsın.', 'Şah güvenliği.', 'O-O:Doğal cevap;d6:Merkezi destekler'),
      m('O-O', 'Siyah şahını güvene alır.', 'd5 kırışına hazırlanmak.', 'Re1:e4\'ü destekle;Nc3:Gelişim'),
      m('Re1', 'e4 piyonuna ek destek verir.', 'd5 kırışına karşı hazır olmak.', 'd6:Sağlam;d5:Aktif kırış'),
      m('d6', 'e5 sağlamlaştırılır.', 'c8 filini geliştirmek ve Na5 planına hazırlanmak.', 'c3:Fil için c2 karesi;a4:b5\'i engelle'),
      m('c3', 'Fil için c2\'ye kaçış yolu açılır ve d4 hazırlanır.', 'Merkezde genişlemek.', 'Na5:Fili kovalar;Be6:Fil değişimi'),
      m('Na5', 'At, güçlü c4 filine saldırır.', 'Fil çiftini bozmak veya fili köşegenden uzaklaştırmak.', 'Bb5:Fili korur;Bb3:Değişime izin verir'),
      m('Bb5', 'Fil değişimden kaçarken aktif kalır.', 'Gerektiğinde a4–c2 yoluyla geri dönmek.', 'a6:Fili sorgular;c6:Fili iter'),
      m('a6', 'Siyah fili geri çekilmeye zorlar.', 'Vezir kanadında tempo kazanmak.', 'Ba4:Fili koru'),
      m('Ba4', 'Fil köşegeni korur.', 'c2 karesine yol hazır tutmak.', 'b5:Fili tekrar iter'),
      m('b5', 'Siyah vezir kanadında alan kazanır.', 'a5 atına ve c5 sürüşüne zemin hazırlamak.', 'Bc2:Tek mantıklı çekilme', ''),
      m('Bc2', 'Fil güvene geçer ve e4\'ü destekler.', 'd4 sürüşünü hazırlamak.', 'c5:Merkeze baskı;Re8:Hazırlık', 'Bb3:Siyah Nxb3 ile fil çiftini alır.'),
    ] },
    { id: 'moller', name: 'Giuoco Piano: Møller Atağı', level: 3, summary: 'Erken d4 ile keskin, piyon fedalı oyun.', plies: [
      ...base, bc5,
      m('c3', 'd4 için hazırlık yaparsın.', 'Güçlü merkez.', 'Nf6:e4\'e saldırı;Qe7:Savunma'),
      nf6,
      m('d4', 'Merkezi hemen açarsın.', 'Gelişim üstünlüğünü açık oyuna çevirmek.', 'exd4:Zorunlu sayılır;Bb6:Piyonu kaybettirir'),
      m('exd4', 'Siyah merkez piyonunu değiştirir.', 'Beyaz merkezini hedef haline getirmek.', 'cxd4:Merkezi geri al;e5:Alternatif keskin hat'),
      m('cxd4', 'İki piyonlu merkezi kurarsın.', 'Alan üstünlüğü.', 'Bb4+:Şah çekerek tempo;Bb6:Pasif, merkez güçlenir'),
      m('Bb4+', 'Fil şah çekerek geri çekilirken tempo kazanır.', 'e4 piyonuna karşı oyun yaratmak.', 'Nc3:Gambit devamı;Bd2:Sakin devam'),
      m('Nc3', 'Şahı kapatır ve piyon feda ederek gelişirsin.', 'İnisiyatifi ele almak.', 'Nxe4:Gambiti kabul eder;d5:Merkeze karşı vuruş', 'Kf1:Rok hakkını boş yere kaybedersin.'),
      m('Nxe4', 'Siyah piyonu alır.', 'Merkezi zayıflatmak.', 'O-O:Gelişim önceliği'),
      m('O-O', 'Malzemeyi umursamadan şahı güvene alırsın.', 'e hattı ve gelişim farkıyla saldırmak.', 'Bxc3:En kritik;Nxc3:Alternatif'),
      m('Bxc3', 'Siyah savunucu atı ortadan kaldırır.', 'Malzeme kazanmak.', 'd5:Møller vuruşu;bxc3:d5 ile siyah rahatlar'),
      m('d5', 'Fili hemen almak yerine c6 atını kovalarsın.', 'Siyahın koordinasyonunu bozmak.', 'Bf6:En iyi cevap;Ne5:Alternatif', 'bxc3:d5! ile siyah merkezi ele geçirir.'),
      m('Bf6', 'Fil geri dönerek şah kanadını korur.', 'e hattındaki baskıyı karşılamak.', 'Re1:Atı açmazlar'),
      m('Re1', 'e4 atını e hattında yakalarsın.', 'Taşı geri kazanmak.', 'Ne7:Atları korur;O-O:Piyon kaybeder'),
      m('Ne7', 'c6 atı geri çekilirken e4 savunması düzenlenir.', 'd6 ve O-O ile pozisyonu toparlamak.', 'Rxe4:Taşı geri al'),
      m('Rxe4', 'Atı geri alırsın.', 'Aktif kaleyle baskıyı sürdürmek.', 'd6:Sağlam toparlanma;O-O:Rok'),
      m('d6', 'e5 karesi tutulur ve c8 fili açılır.', 'Gelişimi tamamlamak.', 'Bg5:Savunucu fili değiştir;g4:Alan al'),
    ] },
  ],
};
