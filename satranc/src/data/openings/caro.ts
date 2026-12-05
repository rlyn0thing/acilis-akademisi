import { m } from '../helpers';
import type { Opening } from '../types';

const e4 = m('e4', 'Beyaz merkeze piyon sürer.', 'Alan.', 'c6:Caro-Kann;c5:Sicilya');
const c6 = m('c6', '...d5\'i piyon desteğiyle hazırlarsın.', 'c8 filini kapatmadan merkeze meydan okumak.', 'd4:Ana yol;Nc3:İki At;c4:Alternatif', 'f5:Şah kanadını ciddi şekilde zayıflatır.');
const d4 = m('d4', 'Beyaz tam merkezi kurar.', 'Alan üstünlüğü.', 'd5:Merkeze vur');
const d5 = m('d5', 'e4\'e saldırırsın.', 'Merkezde dengelemek.', 'Nc3:Klasik;e5:İlerleme;exd5:Değişim/Panov');
const base = [e4, c6, d4, d5];

export const caro: Opening = {
  id: 'caro', name: 'Caro-Kann Savunması', eco: 'B10–B19', side: 'b',
  tagline: 'Sağlamlıktan ödün vermeyen savunma',
  goal: 'Fransız gibi ...d5 oynarken c8 filini zincirin dışına çıkarıp sağlam, zayıflıksız bir yapı elde etmek.',
  ideas: ['c8 filini ...e6\'dan önce çıkarmak', '...c5 ile gecikmeli merkez vuruşu', 'Sağlam piyon yapısıyla oyun sonu'],
  pros: ['Çok güvenli', 'İyi oyun sonları verir', 'c8 fili aktif olur'],
  cons: ['Gelişim biraz yavaştır', 'İnisiyatif başta beyazdadır'],
  mistakes: ['...e6\'yı filden önce oynamak', '4...Nd7 hattında e7\'yi kapatıp Nd6# tuzağına düşmek', 'h4–h5 sürüşüne ...h6 ile hazırlanmamak'],
  plans: ['...e6, ...Nd7, ...Ngf6, rok', '...c5 vuruşuyla d4\'ü hedeflemek', 'İzole piyona karşı d5 blokajı'],
  keyMoves: [{ san: '1...c6', text: 'd5 hazırlığı.' }, { san: '4...Bf5', text: 'Sorunsuz fil gelişimi.' }, { san: '6...h6', text: 'File h7 sığınağı.' }],
  lines: [
    { id: 'classical', name: 'Klasik Varyant', level: 2, summary: '4...Bf5 ile ana yol.', plies: [
      ...base,
      m('Nc3', 'Beyaz e4\'ü korur.', 'Gelişim.', 'dxe4:Merkezi netleştir'),
      m('dxe4', 'Merkez piyonunu değiştirirsin.', 'Fil için açık köşegen.', 'Nxe4:Tek mantıklı'),
      m('Nxe4', 'Beyaz atla geri alır.', 'Merkez atı.', 'Bf5:Klasik;Nd7:Karpov;Nf6:Tartakower'),
      m('Bf5', 'Fil tempo ile ve zincirin dışında gelişir.', 'e4 atını sorgulamak.', 'Ng3:Fili hedefler', 'e6:c8 filini içeride bırakırsın.'),
      m('Ng3', 'Beyaz atı çekerken file saldırır.', 'h4 planı.', 'Bg6:Köşegeni koru'),
      m('Bg6', 'Fili aynı köşegende tutarsın.', 'b1–h7 hattını korumak.', 'h4:Alan kazanır;Nf3:Gelişim', 'Be6:e piyonunu kapatır.'),
      m('h4', 'Beyaz fili tuzağa düşürmek ister.', 'h5 sürüşü.', 'h6:Sığınak aç'),
      m('h6', 'File h7 karesini açarsın.', 'Fil tuzağını önlemek.', 'Nf3:Gelişim;h5:Hemen sürer', 'e6:h5 ile filin yakalanır.'),
      m('Nf3', 'Beyaz gelişir.', 'Ne5 hazırlığı.', 'Nd7:Ne5\'i engelle'),
      m('Nd7', 'e5 karesini kontrol edersin.', 'Ne5\'i önlemek.', 'h5:Alan'),
      m('h5', 'Beyaz alan kazanır.', 'Fili geri itmek.', 'Bh7:Sığınağa çekil'),
      m('Bh7', 'Hazırladığın kareye çekilirsin.', 'Fili yaşatmak.', 'Bd3:Fil değişimi'),
      m('Bd3', 'Beyaz aktif filini değiştirir.', 'Uzun rok hazırlığı.', 'Bxd3:Değiş'),
      m('Bxd3', 'Filleri değiştirirsin.', 'Sadeleşme.', 'Qxd3:Geri alış'),
      m('Qxd3', 'Beyaz vezirle alır.', 'Bf4 ve O-O-O.', 'e6:Yapıyı tamamla;Ngf6:Gelişim'),
      m('e6', 'Fil artık dışarıdayken yapını kurarsın.', 'f8 filini ve rok yolunu açmak.', 'Bf4:Gelişim;Bd2:Uzun rok'),
    ] },
    { id: 'advance', name: 'İlerleme Varyantı', level: 1, summary: '3...Bf5 ve ardından ...c5.', plies: [
      ...base,
      m('e5', 'Beyaz alan kazanır.', 'Siyahı sıkıştırmak.', 'Bf5:Fili çıkar;c5:Hemen vuruş'),
      m('Bf5', 'Fili zincir kapanmadan çıkarırsın.', 'Caro-Kann\'ın en büyük artısını kullanmak.', 'Nf3:Sakin;h4:Keskin;Nc3:g4 planı', 'e6:Fil içeride kalır; Fransız\'a döner.'),
      m('Nf3', 'Beyaz sakin gelişir.', 'Rok.', 'e6:Zinciri kur'),
      m('e6', 'Fil dışarıdayken zinciri kurarsın.', '...c5 hazırlığı.', 'Be2:Gelişim'),
      m('Be2', 'Beyaz rok hazırlar.', 'Güvenli gelişim.', 'c5:Merkeze vur;Nd7:Hazırlık'),
      m('c5', 'd4\'e vurursun.', 'Beyaz zincirini sarsmak.', 'Be3:d4\'ü korur;O-O:Rok'),
      m('Be3', 'Beyaz d4\'ü destekler.', 'Merkez.', 'cxd4:Gerilimi çöz;Qb6:Baskı'),
      m('cxd4', 'Merkezi değiştirirsin.', 'c hattını açmak.', 'Nxd4:Geri alış'),
      m('Nxd4', 'Beyaz atla alır.', 'f5 filine saldırı.', 'Ne7:Gelişim ve savunma'),
      m('Ne7', 'At c6 yolunda gelişir.', 'f5 filini desteklemek.', 'O-O:Rok;c4:Merkez'),
    ] },
    { id: 'panov', name: 'Panov Saldırısı', level: 3, summary: 'İzole piyon yapıları.', plies: [
      ...base,
      m('exd5', 'Beyaz merkezi değiştirir.', 'Açık yapı.', 'cxd5:Geri al'),
      m('cxd5', 'Merkez piyonunu korursun.', 'Sağlam yapı.', 'c4:Panov;Bd3:Değişim hattı'),
      m('c4', 'Beyaz d5\'e saldırır.', 'Aktif taş oyunu.', 'Nf6:d5\'i destekle'),
      m('Nf6', 'd5\'i savunup gelişirsin.', 'Merkez kontrolü.', 'Nc3:Baskı'),
      m('Nc3', 'Beyaz baskıyı artırır.', 'Gelişim.', 'e6:Sağlam;Nc6:Aktif;g6:Fianchetto'),
      m('e6', 'd5\'i sağlamlaştırırsın.', 'Hızlı rok.', 'Nf3:Gelişim'),
      m('Nf3', 'Beyaz gelişir.', 'e5 kontrolü.', 'Bb4:Açmaz;Be7:Sakin'),
      m('Bb4', 'c3 atını açmazlarsın.', 'd5 ve e4 üzerinde kontrol.', 'cxd5:Merkez;Bd3:Gelişim'),
      m('cxd5', 'Beyaz merkezi netleştirir.', 'İzole d piyonu yapısı.', 'Nxd5:Atla al'),
      m('Nxd5', 'Atı merkeze koyarsın.', 'd4 önünde blokaj.', 'Bd2:Açmazı çözer;Qc2:Alternatif', 'exd5:Oynanır ama d5 atı blokajı daha güçlüdür.'),
      m('Bd2', 'Beyaz c3 atını korur.', 'Rok hazırlığı.', 'Nc6:d4\'e baskı'),
      m('Nc6', 'İzole piyona saldırırsın.', 'd4\'ü kuşatmak.', 'Bd3:Gelişim'),
      m('Bd3', 'Beyaz h7\'ye bakar.', 'Saldırı kurmak.', 'O-O:Rok;Be7:Geri çekil'),
      m('O-O', 'Şahını güvene alırsın.', 'Kaleleri c ve d hatlarına getirmek.', 'O-O:Rok'),
    ] },
  ],
};
