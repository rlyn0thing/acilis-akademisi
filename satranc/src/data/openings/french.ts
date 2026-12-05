import { m } from '../helpers';
import type { Opening } from '../types';

const e4 = m('e4', 'Beyaz merkeze piyon sürer.', 'Alan.', 'e6:Fransız;c6:Caro-Kann');
const e6 = m('e6', '...d5 sürüşünü hazırlarsın.', 'Sağlam bir piyon zinciri.', 'd4:Tam merkez;d3:Sakin kurulum', 'f6:Şah köşegenini zayıflatır.');
const d4 = m('d4', 'Beyaz ideal merkezi kurar.', 'Alan üstünlüğü.', 'd5:Merkeze meydan oku');
const d5 = m('d5', 'e4\'e doğrudan saldırırsın.', 'Beyazı karar vermeye zorlamak.', 'e5:İlerleme;Nc3:Winawer/Klasik;Nd2:Tarrasch;exd5:Değişim', 'Nf6:Beyaz e5 ile atı kovar; önce ...d5 oyna.');
const base = [e4, e6, d4, d5];

export const french: Opening = {
  id: 'french', name: 'Fransız Savunması', eco: 'C00–C19', side: 'b',
  tagline: 'Sağlam zincir, sert karşı vuruş',
  goal: 'Sağlam bir piyon zinciri kurup beyazın merkezini ...c5 ve ...f6 vuruşlarıyla yıkmak.',
  ideas: ['...c5 ile d4\'e saldırı', 'Piyon zincirinin tabanını hedeflemek', '...f6 ile e5\'i kırmak', 'Sorunlu c8 filini çözmek'],
  pros: ['Çok sağlam', 'Planlar net: d4 hedeftir'],
  cons: ['c8 fili çoğu zaman pasiftir', 'Alan dezavantajı yaşanabilir'],
  mistakes: ['...c5 vuruşunu geciktirmek', 'c8 filini unutmak', 'Beyazın şah kanadı saldırısını hafife almak'],
  plans: ['İlerleme: ...c5, ...Nc6, ...Qb6 ile d4 baskısı', 'Winawer: c3 çift piyonlarını hedeflemek', 'Tarrasch: izole piyonla aktif taş oyunu'],
  keyMoves: [{ san: '2...d5', text: 'Merkez meydan okuması.' }, { san: '3...c5', text: 'Zincirin tabanına vuruş.' }, { san: '...Qb6', text: 'd4 ve b2 üzerinde çift baskı.' }],
  lines: [
    { id: 'advance', name: 'İlerleme Varyantı', level: 1, summary: 'd4\'e sistemli baskı.', plies: [
      ...base,
      m('e5', 'Beyaz alan kazanır.', 'Siyahı sıkıştırmak.', 'c5:Zincirin tabanına vur'),
      m('c5', 'd4\'e saldırırsın.', 'Piyon zincirini temelden sarsmak.', 'c3:d4\'ü destekler;Nf3:Gambit tarzı', 'Nf6:e5 piyonu bu kareyi alıyor; at bedavaya gider.'),
      m('c3', 'Beyaz d4\'ü destekler.', 'Zinciri korumak.', 'Nc6:Baskı;Qb6:Erken vezir'),
      m('Nc6', 'd4\'e ikinci saldırgan.', 'Baskıyı artırmak.', 'Nf3:Savunma'),
      m('Nf3', 'Beyaz d4\'ü korur.', 'Gelişim.', 'Qb6:Üçüncü saldırgan;Bd7:Sakin'),
      m('Qb6', 'Vezir d4 ve b2\'ye bakar.', 'Beyazın c1 filini bağlamak.', 'a3:b4 hazırlığı;Be2:Gelişim;Bd3:Gambit'),
      m('a3', 'Beyaz b4 ile alan almayı planlar.', '...c4 cevabına hazırlıklı olmak.', 'c4:Vezir kanadını kilitle;Nh6:At manevrası'),
      m('c4', 'b3 karesini ele geçirirsin.', 'Vezir kanadını kapatıp orada üstünlük kurmak.', 'Nbd2:b3\'ü korur'),
      m('Nbd2', 'Beyaz b3\'ü tutar.', 'Gelişim.', 'Na5:b3\'e baskı'),
      m('Na5', 'At zayıf b3 karesini hedefler.', 'Beyaz taşlarını bağlamak.', 'Rb1:b4 hazırlığı;g3:Fianchetto'),
    ] },
    { id: 'winawer', name: 'Winawer Varyantı', level: 3, summary: 'Zehirli piyon hattı, çok keskin.', plies: [
      ...base,
      m('Nc3', 'Beyaz e4\'ü savunur.', 'Gelişim.', 'Bb4:Winawer;Nf6:Klasik;dxe4:Rubinstein'),
      m('Bb4', 'c3 atını açmazlarsın.', 'e4 savunucusunu etkisizleştirmek.', 'e5:Ana yol;exd5:Değişim;Ne2:Alternatif'),
      m('e5', 'Beyaz alan kazanır.', 'Şah kanadında saldırı.', 'c5:d4\'e vur'),
      m('c5', 'Zincirin tabanına vurursun.', 'Merkezi sarsmak.', 'a3:Fili sorgular'),
      m('a3', 'Beyaz fili karar vermeye zorlar.', 'Fil çiftini almak.', 'Bxc3+:Yapıyı boz;Ba5:Alternatif'),
      m('Bxc3+', 'Atı alıp çift piyon yaratırsın.', 'Kalıcı hedefler oluşturmak.', 'bxc3:Zorunlu'),
      m('bxc3', 'Beyaz piyonla alır.', 'Fil çifti ve güçlü merkez.', 'Ne7:Esnek at;Qc7:Alternatif'),
      m('Ne7', 'At f5 ve g6 yoluna çıkar.', 'Şah kanadını desteklemek.', 'Qg4:g7\'ye saldırır;Nf3:Sakin', 'Nf6:e5 piyonu bu kareyi kontrol ediyor.'),
      m('Qg4', 'Beyaz zayıf g7\'ye saldırır.', 'İnisiyatif.', 'Qc7:Piyon feda eden ana yol;O-O:Rok'),
      m('Qc7', 'g7\'yi bırakıp merkeze saldırırsın.', 'e5 ve c3 üzerinden karşı oyun.', 'Qxg7:Piyonu alır;Bd3:Gelişim'),
      m('Qxg7', 'Beyaz zehirli piyonu alır.', 'h piyonunu geçer piyon yapmak.', 'Rg8:Veziri kov'),
      m('Rg8', 'Kale tempo ile açık hatta gelir.', 'g2 baskısı.', 'Qxh7:Tek mantıklı yol'),
      m('Qxh7', 'Beyaz ikinci piyonu alır.', 'Malzeme.', 'cxd4:Merkezi yık'),
      m('cxd4', 'Beyazın merkezini parçalarsın.', 'Açık hatlarda inisiyatif.', 'Ne2:Savunur'),
      m('Ne2', 'Beyaz c3 ve d4\'ü kontrol eder.', 'Gelişim.', 'Nbc6:e5\'e baskı'),
      m('Nbc6', 'Gelişip e5\'e saldırırsın.', 'Uzun roka hazırlanmak.', 'f4:e5\'i destekler'),
    ] },
    { id: 'tarrasch', name: 'Tarrasch Varyantı', level: 2, summary: '3...c5 ile açık ve aktif oyun.', plies: [
      ...base,
      m('Nd2', 'Beyaz açmaza girmeden e4\'ü korur.', '...Bb4\'ü etkisiz kılmak.', 'c5:Merkeze vur;Nf6:Kapalı yapı'),
      m('c5', 'd2 atı d4\'ü zayıf korurken vurursun.', 'Açık oyun.', 'exd5:Ana yol;Ngf3:Gelişim'),
      m('exd5', 'Beyaz merkezde değişim yapar.', 'Siyaha izole piyon vermek.', 'exd5:Aktif oyun;Qxd5:Alternatif'),
      m('exd5', 'Piyonla alırsın.', 'c8 filini serbest bırakmak.', 'Ngf3:Gelişim;Bb5+:Şah', ''),
      m('Ngf3', 'Beyaz gelişir.', 'd4 üzerinde kontrol.', 'Nc6:Gelişim'),
      m('Nc6', 'd4\'e baskı kurarsın.', 'Aktif taşlar.', 'Bb5:Açmaz'),
      m('Bb5', 'Beyaz atı açmazlar.', 'Hızlı rok.', 'Bd6:Aktif gelişim'),
      m('Bd6', 'Fil aktif kareye gelir.', 'Rok hazırlığı.', 'dxc5:İzole piyon yaratır;O-O:Rok'),
      m('dxc5', 'Beyaz d5\'i izole eder.', 'd5\'i bloke etmek.', 'Bxc5:Geri al'),
      m('Bxc5', 'Piyonu geri alırsın.', 'f2 yönüne aktif fil.', 'O-O:Rok'),
      m('O-O', 'Beyaz rok atar.', 'Nb3 ile d4 blokajı.', 'Ne7:Sağlam gelişim'),
      m('Ne7', 'At açmaza girmeden gelişir.', 'c6 atını desteklemek ve rok.', 'Nb3:Fili sorgular', 'Nf6:Oynanır ama Re1 ve Bg5 açmazları rahatsız eder.'),
    ] },
  ],
};
