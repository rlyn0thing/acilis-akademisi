import { m } from '../helpers';
import type { Opening } from '../types';

const e4 = m('e4', 'Merkezi ele geçirir, vezir ve file yol açarsın.', 'Merkez kontrolü.', 'e5:Açık oyun;c5:Sicilya', 'f3:Şahını zayıflatır.');
const e5 = m('e5', 'Siyah merkezi paylaşır.', 'd4 karesini tutmak.', 'Nf3:e5\'e saldırı');
const nf3 = m('Nf3', 'e5 piyonuna saldırarak gelişirsin.', 'Tempolu gelişim.', 'Nc6:Savunma;Nf6:Petroff', 'Qh5:Erken vezir çıkışı tempo kaybettirir.');
const nc6 = m('Nc6', 'e5\'i savunur.', 'Merkezi korumak.', 'Bb5:İspanyol;Bc4:İtalyan');
const bb5 = m('Bb5', 'e5\'in savunucusu olan ata baskı kurarsın.', 'Uzun vadeli merkez baskısı ve hızlı rok.', 'a6:Morphy Savunması;Nf6:Berlin;d6:Steinitz', 'Bd3:d piyonunu kapatır.');
const a6 = m('a6', 'File niyetini sorar.', 'Gerektiğinde b5 ile açmazdan kurtulmak.', 'Ba4:Baskıyı korur;Bxc6:Değişim Varyantı');
const base = [e4, e5, nf3, nc6, bb5];

export const ruy: Opening = {
  id: 'ruy', name: 'İspanyol Açılışı (Ruy Lopez)', eco: 'C60–C99', side: 'w',
  tagline: 'Uzun vadeli baskının en köklü okulu',
  goal: 'c6 atı üzerinden e5\'e dolaylı baskı kurmak, güçlü bir merkez (c3–d4) oluşturmak ve uzun vadeli üstünlük aramak.',
  ideas: ['c6 atına baskı', 'c3 ile d4 hazırlığı', 'Fili b3/c2 üzerinden korumak', 'Nbd2–f1–g3/e3 manevrası'],
  pros: ['Beyaza kalıcı baskı verir', 'En üst düzeyde sınanmıştır', 'Stratejik anlayışı geliştirir'],
  cons: ['Teorisi çok geniştir', 'Planlar uzun vadelidir; sabır ister'],
  mistakes: ['Bxc6 ile e5 piyonunu hemen kazanacağını sanmak (siyah ...Qd4 ile geri alır)', 'h3 oynamadan d4 sürüp açmaza düşmek', 'İspanyol filini gereksiz değiştirmek veya kaybetmek'],
  plans: ['Merkez planı: c3, h3, d4', 'At turu: Nbd2–f1–g3 ve şah kanadı baskısı', 'Değişim Varyantı: piyon yapısı üstünlüğüyle oyun sonuna gitmek'],
  keyMoves: [{ san: '3. Bb5', text: 'İspanyol filinin çıkışı.' }, { san: '6. Re1', text: 'e4\'ü koruyarak b5 sonrası oyunu mümkün kılar.' }, { san: '9. h3', text: 'd4 öncesi g4 açmazını önler.' }],
  lines: [
    { id: 'closed', name: 'Kapalı Varyant', level: 2, summary: 'İspanyol\'un ana yolu: manevra ve merkez savaşı.', plies: [
      ...base, a6,
      m('Ba4', 'Fili geri çekip atın üzerindeki baskıyı sürdürürsün.', 'Gerilimi korumak.', 'Nf6:Ana hamle;b5:Fili iter;d6:Modern Steinitz', 'Bc4:Tempo kaybıyla İtalyan benzeri bir konuma düşersin.'),
      m('Nf6', 'e4\'e karşı saldırı ile gelişim.', 'Beyazı e4 savunmasıyla meşgul etmek.', 'O-O:e4\'ü şimdilik bırak;d3:Sakin'),
      m('O-O', 'e4\'ü hemen korumadan rok atarsın.', 'Siyah e4\'ü alırsa açık hattan geri kazanmak.', 'Be7:Kapalı Varyant;Nxe4:Açık İspanyol', 'Nc3:Oynanır fakat c3 planını engeller.'),
      m('Be7', 'e hattındaki olası açmazı önler.', 'Sağlam gelişim ve rok.', 'Re1:e4\'ü koru'),
      m('Re1', 'e4 piyonunu korursun.', 'Artık Bxc6 + Nxe5 gerçek bir tehdit olur.', 'b5:Tehdidi giderir;d6:Savunma'),
      m('b5', 'Fil kovalanır, e5 baskısı biter.', 'Vezir kanadında alan.', 'Bb3:f7\'ye bakan köşegen'),
      m('Bb3', 'Fil yeni ve güçlü köşegenine yerleşir.', 'd5 ve f7 üzerinde etki.', 'd6:Sağlam;O-O:Marshall\'a kapı'),
      m('d6', 'e5 sağlamlaşır.', 'c8 filine yol açmak.', 'c3:d4 hazırlığı'),
      m('c3', 'd4 sürüşünü ve fil için c2 karesini hazırlarsın.', 'Güçlü merkez.', 'O-O:Rok;Na5:Fili hedefler', 'd4:Hemen d4 sonrası ...Bg4 açmazı rahatsız eder.'),
      m('O-O', 'Siyah şahını güvene alır.', 'Vezir kanadı planına geçmek.', 'h3:g4\'ü engelle;d4:Hemen merkez'),
      m('h3', '...Bg4 açmazını engellersin.', 'd4\'ü rahatça oynamak.', 'Na5:Chigorin;Nb8:Breyer;Bb7:Zaitsev', 'd4:...Bg4 ile f3 atı açmaza girer.'),
      m('Na5', 'At b3 filine saldırır ve c piyonunu serbest bırakır.', '...c5 ile merkeze baskı.', 'Bc2:Fili sakla'),
      m('Bc2', 'Önemli fili korursun.', 'e4\'ü destekleyip şah kanadını hedeflemek.', 'c5:Merkez savaşı', 'Bd5:Nxd5 sonrası fil çiftini kaybedersin.'),
      m('c5', 'd4 karesine baskı kurar.', 'Vezir kanadında inisiyatif.', 'd4:Merkezi al'),
      m('d4', 'Hazırladığın merkez sürüşünü yaparsın.', 'Alan üstünlüğü ve aktif taşlar.', 'Qc7:e5\'i destekler;cxd4:Gerilimi çözer'),
    ] },
    { id: 'exchange', name: 'Değişim Varyantı', level: 1, summary: 'Piyon yapısını bozup oyun sonu üstünlüğü ara.', plies: [
      ...base, a6,
      m('Bxc6', 'Atı değiştirip siyaha çift piyon verirsin.', 'Şah kanadında sağlıklı piyon çoğunluğu elde etmek.', 'dxc6:Fil ve vezire yol açar;bxc6:Daha zayıf'),
      m('dxc6', 'Merkezden uzağa alarak vezir ve fili açar.', 'Fil çiftini kullanmak.', 'O-O:Esnek devam', ''),
      m('O-O', 'e5\'i hemen almak yerine rok atarsın.', 'e5\'i gerçek bir hedef haline getirmek.', 'f6:Sağlam;Bg4:Aktif', 'Nxe5:...Qd4 çifte saldırıyla piyonu geri alır.'),
      m('f6', 'e5 piyonunu korur.', 'Merkezi sağlam tutmak.', 'd4:Merkezi aç'),
      m('d4', 'Merkezi açarsın.', 'Vezir değişimine ve avantajlı oyun sonuna yürümek.', 'exd4:Ana yol;Bg4:Açmaz'),
      m('exd4', 'Siyah gerilimi çözer.', 'Filleri için açık hatlar.', 'Nxd4:Merkez atı;Qxd4:Hemen değişim'),
      m('Nxd4', 'At güçlü bir merkez karesine gelir.', 'Gelişim ve kontrol.', 'c5:Atı kovar'),
      m('c5', 'Atı geri iter.', 'Vezir değişimiyle oyunu sadeleştirmek.', 'Nb3:Aktif geri çekilme;Ne2:Alternatif'),
      m('Nb3', 'At c5\'e baskı kurarak çekilir.', 'Vezir değişimini davet etmek.', 'Qxd1:Vezir değişimiyle oyun sonu'),
      m('Qxd1', 'Siyah vezirleri değiştirir.', 'Fil çiftiyle oyun sonuna girmek.', 'Rxd1:Kale hattı alır'),
      m('Rxd1', 'Kale açık d hattını ele geçirir.', '4\'e 3 şah kanadı çoğunluğunu kullanmak.', 'Bg4:Kaleyi rahatsız eder;Bd6:Gelişim'),
    ] },
    { id: 'berlin', name: 'Berlin Savunması', level: 3, summary: 'Ünlü Berlin oyun sonu.', plies: [
      ...base,
      m('Nf6', 'Siyah doğrudan e4\'e saldırır.', 'Sağlam ve sade bir yapı kurmak.', 'O-O:Ana devam;d3:Sakin'),
      m('O-O', 'e4\'ü bırakıp rok atarsın.', 'Gelişim önceliği ve e hattı.', 'Nxe4:Berlin ana yolu;Bc5:Klasik yapı'),
      m('Nxe4', 'Siyah piyonu alır.', 'Beyazı geri kazanmaya zorlamak.', 'd4:Merkezi aç;Re1:Alternatif'),
      m('d4', 'Merkezi açarak atı sorgularsın.', 'Gelişim üstünlüğü.', 'Nd6:Fili sorgular;Be7:Alternatif', 'Qe2:Oynanabilir ama ana yol d4.'),
      m('Nd6', 'At geri çekilirken file saldırır.', 'Yapıyı sadeleştirmek.', 'Bxc6:Değişim'),
      m('Bxc6', 'Atı değiştirirsin.', 'Siyahın piyon yapısını bozmak.', 'dxc6:Doğru geri alış'),
      m('dxc6', 'Fil ve vezire yol açarak alır.', 'Fil çifti.', 'dxe5:Atı kovala'),
      m('dxe5', 'Piyonu geri alıp ata saldırırsın.', 'Alan üstünlüğü.', 'Nf5:En iyi kare'),
      m('Nf5', 'At sağlam bir kareye geçer.', 'Piyon zincirini bloke etmek.', 'Qxd8+:Vezir değişimi'),
      m('Qxd8+', 'Siyahın rok hakkını yok edersin.', 'Oyun sonunda piyon çoğunluğunu kullanmak.', 'Kxd8:Zorunlu'),
      m('Kxd8', 'Şah almak zorundadır.', 'Fil çiftiyle savunmak.', 'Nc3:Gelişim;h3:g4 hazırlığı'),
      m('Nc3', 'Hızla gelişirsin.', 'Kaleleri d hattına getirmek.', 'Ke8:Şahı çeker;h6:g5\'i engeller'),
    ] },
  ],
};
