import { m } from '../helpers';
import type { Opening } from '../types';

const d4 = m('d4', 'Merkeze piyon koyup e5 karesini kontrol edersin.', 'Sağlam bir merkez.', 'd5:Klasik;Nf6:Hint savunmaları', 'g4:Şah kanadını gereksiz yere açar.');
const d5 = m('d5', 'Siyah merkezi paylaşır.', 'e4\'ü engellemek.', 'Bf4:Londra Sistemi;c4:Vezir Gambiti');
const bf4 = m('Bf4', 'Fili e3\'ten önce zincirin dışına çıkarırsın.', 'e5 karesini kontrol etmek.', 'Nf6:Gelişim;c5:Merkeze vuruş', 'e3:Erken e3, c1 filini içeride bırakır.');
const nf6 = m('Nf6', 'Siyah atını geliştirir.', 'e4 karesini tutmak.', 'e3:Piramit kurulumu;Nf3:Gelişim');
const e3 = m('e3', 'd4\'ü destekler ve f1 filine yol açarsın.', 'Sağlam piyon piramidi.', 'c5:Merkeze baskı;e6:Sağlam;Bf5:Simetrik gelişim');
const c5 = m('c5', 'Siyah d4\'e baskı kurar.', 'Vezir kanadında oyun.', 'c3:d4\'ü sağlamlaştır;Nc3:Alternatif');
const c3 = m('c3', 'd4 piyonunu desteklersin.', 'Merkezi sarsılmaz yapmak.', 'Nc6:Baskıyı artırır;Qb6:b2\'yi hedefler', 'dxc5:Merkezi gereksiz yere teslim edersin.');
const nc6 = m('Nc6', 'd4\'e ek baskı.', 'Gelişim.', 'Nd2:Esnek at;Nf3:Gelişim');
const nd2 = m('Nd2', 'At c piyonunu kapatmadan gelişir.', 'g1 atına f3 karesini bırakıp e4 hazırlığı yapmak.', 'e6:Sağlam;Qb6:b2\'ye saldırı;cxd4:Merkez değişimi');

export const london: Opening = {
  id: 'london', name: 'Londra Sistemi', eco: 'D02 / A48', side: 'w',
  tagline: 'Her savunmaya karşı sağlam ve pratik kurulum',
  goal: 'd4, Bf4, e3, c3 ve Nf3 ile sağlam bir yapı kurup güvenli bir orta oyuna geçmek ve e5 karesinden saldırmak.',
  ideas: ['Fil e3\'ten önce dışarı çıkar', 'c3–d4–e3 piyon üçgeni', 'e5 karesine at yerleştirmek', 'Bd3 ile h7\'ye nişan'],
  pros: ['Az teori gerektirir', 'Çok sağlamdır', 'Siyahın çoğu kurulumuna uygulanabilir'],
  cons: ['Doğru oynayan siyah kolayca eşitleyebilir', 'Otomatik oynamak pratikte hataya yol açar'],
  mistakes: ['Rakibe bakmadan ezber sırayla oynamak', '...Qb6 sonrası b2 piyonunu unutmak', 'f4 filini gereksiz yere değiştirmek'],
  plans: ['Ne5, f4 ile şah kanadı saldırısı', 'e4 kırışı (dxe4 sonrası açık oyun)', '...c4 gelirse b3 veya e4 ile karşı vuruş'],
  keyMoves: [{ san: '2. Bf4', text: 'Londra fili.' }, { san: '4. c3', text: 'Piyon üçgeninin temeli.' }, { san: '7. Bg3', text: 'Fil değişimini kabul ederken h hattını hazırlar.' }],
  lines: [
    { id: 'main', name: '...d5 Ana Hat', level: 1, summary: 'Klasik piramit ve Ne5 planı.', plies: [
      d4, d5, bf4, nf6, e3, c5, c3, nc6, nd2,
      m('e6', 'd5 sağlamlaştırılır.', 'f8 filini açmak.', 'Ngf3:Gelişim'),
      m('Ngf3', 'Diğer atı geliştirir, e5\'i kontrol edersin.', 'Ne5 sıçramasını hazırlamak.', 'Bd6:Filleri karşılaştırır;Be7:Sakin'),
      m('Bd6', 'Siyah güçlü Londra filini değiştirmek ister.', 'e5 kontrolünü kırmak.', 'Bg3:Gerilimi koru;Bxd6:Basit değişim'),
      m('Bg3', 'Fili geri çekip değişimi siyaha bırakırsın.', '...Bxg3 olursa hxg3 ile h hattını açmak.', 'O-O:Rok;Bxg3:Değişim', 'Bg5:Fil e5 kontrolünü bırakır.'),
      m('O-O', 'Siyah şahını güvene alır.', 'Merkez planına geçmek.', 'Bd3:h7\'ye nişan'),
      m('Bd3', 'Fil en aktif köşegenine gelir.', 'h7 üzerinde baskı ve e4 desteği.', 'b6:Fianchetto;Qe7:...e5 hazırlığı'),
      m('b6', 'c8 filine b7\'de yer açar.', 'Uzun köşegen.', 'Ne5:Merkez atı;Qe2:e4 hazırlığı'),
      m('Ne5', 'At merkezin güçlü karesine yerleşir.', 'f4 ve vezir ile şah kanadında saldırı.', 'Bb7:Gelişim;Qc7:Atı sorgular'),
    ] },
    { id: 'kid-setup', name: 'Şah Hint Kurulumuna Karşı', level: 2, summary: 'Siyah ...g6 oynadığında sakin plan.', plies: [
      d4,
      m('Nf6', 'Siyah piyon oynamadan e4\'ü tutar.', 'Esnek kalmak.', 'Bf4:Londra;c4:Hint yapıları'),
      { ...bf4, replies: [{ san: 'g6', text: 'Fianchetto' }, { san: 'e6', text: 'Sağlam yapı' }, { san: 'd5', text: 'Klasik' }] },
      m('g6', 'Fianchetto hazırlığı.', 'd4\'e uzaktan baskı.', 'Nf3:Gelişim;e3:Yapı'),
      m('Nf3', 'Gelişip e5\'i kontrol edersin.', 'Erken ...e5 sürüşünü engellemek.', 'Bg7:Fianchetto'),
      m('Bg7', 'Fil uzun köşegene yerleşir.', 'Merkeze baskı.', 'e3:Yapıyı kur'),
      m('e3', 'd4\'ü destekler, f1 filine yol açarsın.', 'Sağlamlık.', 'O-O:Rok;d6:...e5 hazırlığı'),
      m('O-O', 'Siyah rok atar.', 'Şah güvenliği.', 'Be2:Sağlam fil karesi'),
      m('Be2', '...g6 yapısına karşı fil e2\'de daha güvenli durur.', 'Hızlı rok.', 'd6:...e5 planı;c5:Merkeze vuruş', 'Bd3:g6 piyonu köşegeni kapatır; ...e5 çatalı riski doğar.'),
      m('d6', '...e5 sürüşü hazırlanır.', 'Merkezde karşı oyun.', 'h3:File sığınak'),
      m('h3', 'f4 filine h2\'de kaçış karesi açarsın.', '...Nh5 ile fil değişimini önlemek.', 'c5:Karşı vuruş;Nbd7:...e5 hazırlığı'),
      m('c5', 'Siyah d4\'e vurur.', 'Vezir kanadında alan.', 'c3:Merkezi tut'),
      m('c3', 'd4\'ü sağlamlaştırırsın.', 'Merkezi sabit tutup gelişmek.', 'b6:Gelişim;Qb6:b2 baskısı'),
      m('b6', 'c8 filine yer hazırlar.', 'Çift fianchetto.', 'O-O:Rok'),
      m('O-O', 'Şahı güvene alırsın.', 'Nbd2 ve e4/a4 planlarına geçmek.', 'Bb7:Gelişim'),
      m('Bb7', 'Fil uzun köşegende.', 'e4 karesini tutmak.', 'Nbd2:Gelişim;Bh2:Tedbir'),
    ] },
    { id: 'qb6', name: 'Erken ...Qb6', level: 3, summary: 'b2 piyonunu savunmayı öğren.', plies: [
      d4, d5, bf4, nf6, e3, c5, c3, nc6, nd2,
      m('Qb6', 'Vezir, filin terk ettiği b2 piyonuna saldırır.', 'Beyazı savunmaya zorlamak.', 'Qb3:Vezir teklifi;Qc1:Pasif savunma'),
      m('Qb3', 'b2\'yi korurken vezir değişimi önerirsin.', 'Siyahın inisiyatifini söndürmek.', 'c4:Veziri iter;Qxb3:axb3 ile a hattı açılır', 'Ngf3:b2 piyonu ...Qxb2 ile düşer.'),
      m('c4', 'Siyah veziri kovalayarak alan kazanır.', 'Vezir kanadını sıkıştırmak.', 'Qc2:Doğru kare;Qxb6:Alternatif'),
      m('Qc2', 'Vezir geri çekilir ve e4\'ü hedefler.', 'e4 veya b3 ile zinciri kırmak.', 'Bf5:Veziri rahatsız eder;g6:Gelişim'),
      m('Bf5', 'Fil tempo ile gelişir.', 'e4 karesini almak.', 'Qc1:Veziri güvene al', ''),
      m('Qc1', 'Vezir güvenli kareye çekilirken b2\'yi korur.', 'Sonra b3 ile c4 zincirine saldırmak.', 'e6:Gelişim;h6:Tedbir'),
    ] },
  ],
};
