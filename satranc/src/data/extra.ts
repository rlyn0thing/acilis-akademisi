import type { Level, Line, Opening, Ply } from './types';

/** Ek teorik varyantlar. Biçim: her satır "hamle|neden|amaç". İlk `keep` yarım hamle `from` varyantından alınır. */
function line(o: Opening, id: string, name: string, level: Level, summary: string, from: string, keep: number, text: string): Line {
  const base = o.lines.find((l) => l.id === from)!.plies.slice(0, keep);
  const rest: Ply[] = text.trim().split('\n').map((row) => {
    const [san, why, aim] = row.trim().split('|');
    return { san, why, aim, replies: [], bad: [] };
  });
  return { id, name, level, summary, plies: [...base, ...rest] };
}

export function addExtraLines(openings: Opening[]) {
  const get = (id: string) => openings.find((o) => o.id === id)!;
  const add = (oid: string, ...args: [string, string, Level, string, string, number, string]) => {
    const o = get(oid);
    o.lines.push(line(o, ...args));
  };

  add('italian', 'evans', 'Evans Gambiti', 3, 'b4 piyon fedasıyla hızlı merkez.', 'piano', 6, `
b4|Bir kanat piyonu feda ederek fili saptırırsın.|c3 ve d4'ü tempo kazanarak oynamak.
Bxb4|Siyah gambiti kabul eder.|Malzeme kazanmak.
c3|File tempo ile saldırırsın.|d4'ü hazırlamak.
Ba5|Fil çekilirken c3'ü açmazda tutmayı sürdürür.|d4'ü zorlaştırmak.
d4|Merkezi hemen açarsın.|Gelişim üstünlüğünü kullanmak.
exd4|Siyah merkez piyonunu alır.|Beyazın merkezini azaltmak.
O-O|Piyonu geri almadan şahını güvene alırsın.|e hattını ve inisiyatifi kullanmak.
Nge7|At e7'den gelişir.|...d5 karşı vuruşunu hazırlamak.
cxd4|Merkezi geri kurarsın.|Alan ve açık hatlar.
d5|Siyah piyonu geri vererek merkeze vurur.|Gelişimini rahatlatmak.
exd5|Piyonu alırsın.|Hatları açmak.
Nxd5|At merkeze gelir.|Merkezde blokaj kurmak.
Ba3|Fil, siyahın rok yolunu keser.|Şahı merkezde tutmak.
Be6|Siyah d5 atını destekler.|Uzun roka veya savunmaya hazırlanmak.`);

  add('italian', 'ng5', 'İki At: 4.Ng5', 3, 'f7\'ye doğrudan saldırı.', 'two-knights', 6, `
Ng5|At ve fil birlikte f7'ye saldırır.|Siyahı kesin savunmaya zorlamak.
d5|Fil köşegeni kapatılır.|f7 tehdidini merkezden karşılamak.
exd5|Piyonu alırsın.|c6 atını da hedeflemek.
Na5|Siyah filine saldırır (Polerio Savunması).|Piyon karşılığında inisiyatif almak.
Bb5+|Şah çekerek fili kurtarırsın.|Tempo kazanmak.
c6|Şah kapatılır.|Piyon verip gelişim üstünlüğü almak.
dxc6|İkinci piyonu alırsın.|Malzeme üstünlüğü.
bxc6|Siyah yarı açık b hattı elde eder.|File tempo ile saldırmak.
Be2|Fili güvenli kareye çekersin.|Malzemeyi koruyarak rok hazırlamak.
h6|g5 atı kovalanır.|Tempo kazanmak.
Nf3|At merkeze döner.|Şah kanadını korumak.
e4|Piyon atı tekrar iter.|Alan kazanmak.
Ne5|At aktif bir kareye sıçrar.|Merkezi tutmak.
Bd6|Siyah atı sorgular.|Gelişim ve baskı.
d4|Atı desteklersin.|c1 filine yol açmak.
exd3|Geçerken alarak merkez çözülür.|Aktif taş oyunu.
Nxd3|Atla geri alırsın.|Sağlam bir savunma ve fazla piyon.
Qc7|Vezir h2'ye bakar.|Gelişim ve saldırı.`);

  add('italian', 'hungarian', 'Macar Savunmasına Karşı', 1, 'Siyah pasif 3...Be7 oynar.', 'piano', 5, `
Be7|Siyah sakin ve sağlam gelişir.|Keskin f7 temalarından kaçınmak.
d4|Pasif oyuna merkezle cevap verirsin.|Alan üstünlüğü.
d6|e5 desteklenir.|Merkezi tutmak.
Nc3|Doğal gelişim.|d4 ve e4'ü sağlamlaştırmak.
Nf6|Siyah e4'e bakar.|Rok hazırlığı.
h3|...Bg4 açmazını önlersin.|Merkezi korumak.
O-O|Siyah rok atar.|Şah güvenliği.
O-O|Sen de rok atarsın.|Alan üstünlüğüyle orta oyuna geçmek.`);

  add('ruy', 'open', 'Açık İspanyol', 3, '5...Nxe4 ile aktif taş oyunu.', 'closed', 9, `
Nxe4|Siyah e4 piyonunu alır.|Taşlarını aktifleştirmek.
d4|Merkezi açarsın.|e hattında inisiyatif.
b5|Siyah fili iter.|d5'i oynayabilmek.
Bb3|Fil d5'e bakar.|Merkeze baskı.
d5|Siyah atını destekler.|Sağlam merkez.
dxe5|Piyonu geri alırsın.|Alan kazanmak.
Be6|d5 korunur.|Gelişim.
c3|d4 karesini ve c2 yolunu hazırlarsın.|Fili korumak.
Be7|Siyah gelişir.|Rok hazırlığı.
Nbd2|e4 atını sorgularsın.|Güçlü atı değiştirmek.
O-O|Siyah rok atar.|Şah güvenliği.
Bc2|e4'e baskıyı artırırsın.|Atı karar vermeye zorlamak.
f5|Siyah atını piyonla destekler.|e4'te kalmak.`);

  add('ruy', 'marshall', 'Marshall Atağı', 3, 'Siyahın ünlü piyon fedası.', 'closed', 13, `
O-O|Siyah ...d6 yerine rok atar.|...d5 gambitini hazırlamak.
c3|d4 planını sürdürürsün.|Merkez kurmak.
d5|Marshall hamlesi.|Piyon verip saldırı almak.
exd5|Piyonu alırsın.|e5'i de hedeflemek.
Nxd5|At merkeze gelir.|e5'i bilerek bırakmak.
Nxe5|Gambit piyonunu alırsın.|Malzeme kazanmak.
Nxe5|Siyah at değiştirir.|Kaleyi öne çekmek.
Rxe5|Kaleyle geri alırsın.|d5'e baskı.
c6|d5 atı desteklenir.|Saldırıyı kurmak.
d4|Gelişimine yol açarsın.|c1 filini oyuna almak.
Bd6|Fil kaleyi kovalar.|Şah kanadına yönelmek.
Re1|Kaleyi geri çekersin.|Savunmaya hazır tutmak.
Qh4|h2'ye mat tehdidi.|g3'ü zorlamak.
g3|Mat tehdidini engellersin.|Savunmayı kurmak.
Qh3|Vezir zayıflayan kareleri işgal eder.|Uzun vadeli baskı.`);

  add('ruy', 'steinitz', 'Ertelenmiş Steinitz', 1, '4...d6 ile sağlam kurulum.', 'closed', 7, `
d6|Siyah e5'i hemen sağlamlaştırır.|Sade ve güvenli bir yapı.
c3|d4 hazırlarsın.|Merkez.
Bd7|c6 açmazı çözülür.|Gelişim.
d4|Merkezi kurarsın.|Alan üstünlüğü.
g6|Fil fianchetto edilir.|e5'i desteklemek.
O-O|Şahını güvene alırsın.|Re1 ve Nbd2 planı.
Bg7|Fil uzun köşegene gelir.|d4'e baskı.`);

  add('london', 'bf5', 'Simetrik ...Bf5', 2, 'c4 ve Qb3 ile b7 baskısı.', 'main', 5, `
Bf5|Siyah da filini zincir dışına çıkarır.|Beyazın planını aynalamak.
c4|Merkeze vurursun.|Vezir kanadında baskı.
e6|d5 desteklenir.|f8 filini açmak.
Nc3|d5'e baskıyı artırırsın.|Gelişim.
c6|Merkez sağlamlaştırılır.|d5'i tutmak.
Qb3|b7'ye saldırırsın.|f5 filinin ayrıldığı kareyi hedeflemek.
Qb6|Siyah b7'yi korur.|Vezir değişimi önermek.
c5|Vezire saldırarak alan alırsın.|Oyun sonunda baskı.
Qxb3|Siyah vezirleri değiştirir.|Sadeleşmek.
axb3|a hattını açarak alırsın.|b4–b5 azınlık atağı.`);

  add('london', 'exchange', '...Bd6 Değişim Yapısı', 2, 'Fil değişimi ve merkez sadeleşmesi.', 'kid-setup', 3, `
e6|Siyah klasik yapı seçer.|...c5 ve ...Bd6 hazırlığı.
e3|d4'ü desteklersin.|Piramit.
c5|d4'e vurur.|Vezir kanadı oyunu.
c3|Merkezi tutarsın.|Sağlamlık.
Nc6|Baskı artar.|Gelişim.
Nd2|Esnek gelişirsin.|e4 hazırlığı.
d5|Siyah merkezi alır.|e4'ü engellemek.
Ngf3|e5'i kontrol edersin.|Ne5 planı.
Bd6|Londra filine meydan okur.|e5'i ele geçirmek.
Bg3|Gerilimi korursun.|h hattı olasılığı.
O-O|Siyah rok atar.|Şah güvenliği.
Bd3|h7'ye nişan alırsın.|Saldırı.
Qe7|...e5 hazırlanır.|Merkez kırışı.
Ne5|e5'i işgal ederek ...e5'i durdurursun.|Merkez kontrolü.
Nd7|Siyah güçlü atı sorgular.|Değişim.
Nxd7|Atı değiştirirsin.|Basit pozisyon.
Bxd7|Fille geri alır.|Gelişim.
Bxd6|Filleri değiştirirsin.|Vezirin yerini bozmak.
Qxd6|Vezirle alır.|Merkezi tutmak.
dxc5|Merkez gerilimini çözersin.|d4 karesini taşlara açmak.
Qxc5|Piyon geri alınır.|Dengeli oyun.`);

  add('london', 'b6', '...b6 Kurulumuna Karşı', 1, 'Vezir fianchettosu.', 'kid-setup', 3, `
e6|Siyah esnek başlar.|Fil gelişimine hazırlık.
e3|Yapını kurarsın.|d4 desteği.
b6|Vezir fianchettosu hazırlanır.|e4'ü kontrol etmek.
Nf3|Gelişirsin.|e5 kontrolü.
Bb7|Fil uzun köşegende.|e4'e baskı.
h3|f4 filine sığınak açarsın.|...Nh5'e hazırlık.
Be7|Sakin gelişim.|Rok.
Bd3|Aktif fil.|h7 ve e4.
O-O|Siyah rok atar.|Şah güvenliği.
O-O|Şahını güvene alırsın.|c3, Nbd2 ve e4.
c5|Siyah merkeze vurur.|Karşı oyun.
c3|d4'ü sağlamlaştırırsın.|Merkez.`);

  add('queens', 'exchange', 'QGD Değişim Varyantı', 2, 'Azınlık atağının klasik yapısı.', 'qgd', 6, `
cxd5|Merkezi erken değiştirirsin.|Yapıyı sabitlemek.
exd5|c8 filini açarak alır.|Sağlam d5.
Bg5|f6'yı açmazlarsın.|d5 savunucusunu zayıflatmak.
c6|d5 desteklenir.|Sağlam yapı.
e3|f1 filini açarsın.|Gelişim.
Be7|Açmaz çözülür.|Rok.
Bd3|Fil h7'ye bakar.|Aktif gelişim.
Nbd7|Siyah gelişir.|f8 üzerinden savunma.
Qc2|Vezir h7 baskısını destekler.|Uzun veya kısa rok seçeneği.
O-O|Siyah rok atar.|Güvenlik.
Nf3|Gelişimi sürdürürsün.|e5 kontrolü.
Re8|e hattına kale.|...Nf8 manevrası.
O-O|Şahını güvene alırsın.|Rab1 ve b4–b5.
Nf8|At savunmaya gelir.|h7'yi korumak.`);

  add('queens', 'meran', 'Yarı Slav: Meran', 3, 'Keskin merkez savaşı.', 'slav', 7, `
e6|Siyah Yarı Slav kurar.|d5'i iki piyonla tutmak.
e3|c4'ü koruyup keskin hatlardan kaçınırsın.|Sağlam gelişim.
Nbd7|At gelişir.|...dxc4 ve ...b5 hazırlığı.
Bd3|Fil gelişir.|e4 hazırlığı.
dxc4|Meran fikri başlar.|File tempo ile saldırmak.
Bxc4|Piyonu geri alırsın.|Aktif fil.
b5|Fili kovalar.|Vezir kanadında alan.
Bd3|Fil e4'ü destekler.|Merkez kırışı.
a6|...c5 hazırlanır.|b5'i korumak.
e4|Merkezde ilerlersin.|İnisiyatif.
c5|Siyah karşı vuruş yapar.|Merkezi parçalamak.`);

  add('queens', 'albin', 'Albin Karşı Gambiti', 1, 'Siyah 2...e5 ile karşı vurur.', 'qgd', 3, `
e5|Siyah karşı gambit sunar.|d4'e ileri piyon yerleştirmek.
dxe5|Piyonu alırsın.|Malzeme.
d4|İleri piyon gelişimini zorlaştırır.|Baskı.
Nf3|d4'e saldırarak gelişirsin.|Güvenli yol.
Nc6|d4 korunur.|e5'i hedeflemek.
g3|Fianchetto hazırlarsın.|d4 ve b7'ye uzun vadeli baskı.
Be6|c4'e saldırır.|Uzun rok.
Nbd2|c4'ü korursun.|Gelişim.
Qd7|Uzun rok hazırlığı.|...Bh3 ile fil değişimi.
Bg2|Fil uzun köşegende.|Vezir kanadı baskısı.`);

  add('sicilian', 'sveshnikov', 'Sveşnikov', 3, 'd5 deliği karşılığında dinamizm.', 'najdorf', 3, `
Nc6|Atla d4'ü kontrol edersin.|Esnek gelişim.
d4|Beyaz merkezi açar.|Aktif oyun.
cxd4|Merkez piyonunu alırsın.|Yarı açık c hattı.
Nxd4|Beyaz atla alır.|Merkez.
Nf6|e4'e saldırırsın.|Nc3'ü zorlamak.
Nc3|e4 korunur.|Gelişim.
e5|Atı kovup alan alırsın.|Tempo.
Ndb5|Beyaz d6'yı hedefler.|Zayıf kareleri kullanmak.
d6|d6'ya sızmayı önlersin.|Yapıyı korumak.
Bg5|f6'yı açmazlar.|d5 kontrolü.
a6|b5 atını kovarsın.|Atı kenara göndermek.
Na3|At a3'e çekilir.|c2–e3 yolu.
b5|Alan alıp a3 atını kısıtlarsın.|Vezir kanadı.
Nd5|Beyaz güçlü kareyi işgal eder.|Baskı.
Be7|Açmazı karşılarsın.|f6'yı korumak.
Bxf6|Beyaz atı değiştirir.|d5 kontrolü.
Bxf6|Fille geri alırsın.|Fil çifti.
c3|a3 atına yol açar.|Nc2.
O-O|Rok atarsın.|...Bg5 ve ...f5 planı.
Nc2|At oyuna döner.|a4 hazırlığı.
Bg5|Fil aktif köşegene geçer.|e3 karesini tutmak.`);

  add('sicilian', 'najdorf-bg5', 'Najdorf 6.Bg5', 3, 'En keskin Najdorf yolu.', 'najdorf', 10, `
Bg5|Beyaz f6 atını açmazlar.|Keskin saldırı.
e6|Merkezi sağlamlaştırıp açmazı karşılarsın.|d5 kontrolü.
f4|Beyaz alan alır.|e5 sürüşü.
Be7|Açmazı kırarsın.|Güvenli gelişim.
Qf3|Uzun rok hazırlığı.|Saldırı.
Qc7|e5'i kontrol edersin.|c hattı.
O-O-O|Beyaz uzun rok atar.|g4 hücumu.
Nbd7|c5'e yol alacak atı geliştirirsin.|f6'yı desteklemek.
g4|Piyon hücumu başlar.|g5.
b5|Karşı hücumu başlatırsın.|b4 ile c3 atını kovmak.
Bxf6|Beyaz savunucuyu alır.|g5'i hızlandırmak.
Nxf6|Atla geri alırsın.|Savunmayı korumak.
g5|Atı kovar.|Saldırı.
Nd7|At geri çekilir.|c5'e hazırlanmak.`);

  add('sicilian', 'closed', 'Kapalı Sicilya', 1, '2.Nc3 ve g3\'e karşı.', 'najdorf', 2, `
Nc3|Beyaz merkezi açmadan gelişir.|Şah kanadı planı.
Nc6|d4'ü kontrol edersin.|Gelişim.
g3|Beyaz fianchetto hazırlar.|d5 kontrolü.
g6|Sen de fianchetto yaparsın.|d4 baskısı.
Bg2|Fil uzun köşegende.|e4 desteği.
Bg7|Filin yerine gelir.|Merkez.
d3|Beyaz yapıyı kurar.|c1 filini açmak.
d6|e5'i kontrol edersin.|Sağlamlık.
Be3|Gelişim.|Qd2 ve Bh6.
e5|d4'ü kalıcı olarak tutarsın.|Merkez kontrolü.
Qd2|Fil değişimi hazırlığı.|Bh6.
Nge7|At f3 ve f5'i açık bırakarak gelişir.|...Nd4 ve rok.`);

  add('sicilian', 'rossolimo', 'Rossolimo (3.Bb5)', 2, 'Beyaz açık Sicilya\'dan kaçınır.', 'najdorf', 3, `
Nc6|Doğal gelişim.|d4 kontrolü.
Bb5|Beyaz atına baskı kurar.|Hızlı rok.
g6|Fianchetto seçersin.|Fil g7'den merkeze baksın.
O-O|Beyaz rok atar.|Re1.
Bg7|Fil gelişir.|d4 baskısı.
Re1|e4 desteklenir.|c3 ve d4.
e5|d4'ü engellersin.|Merkezi tutmak.
c3|Beyaz d4 hazırlar.|Merkez.
Nge7|c6'yı destekleyerek gelişirsin.|Çift piyondan kaçınmak.
d4|Beyaz merkezi açar.|İnisiyatif.
cxd4|Piyonu alırsın.|Merkezi çözmek.
cxd4|Beyaz geri alır.|Merkez.
exd4|İkinci merkez piyonunu da alırsın.|g7 filini açmak.`);

  add('french', 'classical', 'Klasik Varyant', 2, '3...Nf6 ve zincir savaşı.', 'winawer', 5, `
Nf6|e4'e ikinci kez saldırırsın.|Beyazı karar vermeye zorlamak.
Bg5|Beyaz atını açmazlar.|e5.
Be7|Açmazı kırarsın.|Sağlam gelişim.
e5|Beyaz atı kovar.|Alan.
Nfd7|At geri çekilir.|...c5 hazırlığı.
Bxe7|Beyaz filleri değiştirir.|Pozisyonu netleştirmek.
Qxe7|Vezirle alırsın.|Gelişim.
f4|e5 desteklenir.|Şah kanadı.
O-O|Rok atarsın.|...c5.
Nf3|Beyaz gelişir.|d4 desteği.
c5|Merkeze vurursun.|Zincirin tabanı.
Qd2|Uzun rok hazırlığı.|Saldırı.
Nc6|d4'e baskı.|Gelişim.
O-O-O|Beyaz uzun rok atar.|Karşılıklı saldırı.`);

  add('french', 'exchange', 'Değişim Varyantı', 1, 'Simetrik ve açık yapı.', 'advance', 4, `
exd5|Beyaz merkezi değiştirir.|Basit oyun.
exd5|c8 filin serbest kalır.|Eşitlik.
Nf3|Beyaz gelişir.|e5 kontrolü.
Nf6|Gelişirsin.|e4 kontrolü.
Bd3|Aktif fil.|h7.
Bd6|Fil aktif kareye.|h2.
O-O|Beyaz rok atar.|Güvenlik.
O-O|Rok atarsın.|Güvenlik.
Bg5|Atını açmazlar.|Baskı.
Bg4|Sen de açmazla karşılık verirsin.|Aktif taşlar.`);

  add('french', 'rubinstein', 'Rubinstein Varyantı', 1, '3...dxe4 ile sade oyun.', 'winawer', 5, `
dxe4|Merkezi hemen netleştirirsin.|Sade pozisyon.
Nxe4|Beyaz atla alır.|Merkez atı.
Nd7|...Ngf6 hazırlarsın.|Çift piyonsuz at değişimi.
Nf3|Beyaz gelişir.|e5.
Ngf6|e4 atını sorgularsın.|Sadeleştirmek.
Nxf6+|Beyaz değiştirir.|Tempo.
Nxf6|Diğer atla alırsın.|Sağlam yapı.
Bd3|Fil gelişir.|Rok.
c5|d4'e vurursun.|c8 filine alan.
dxc5|Beyaz alır.|Açık hatlar.
Bxc5|Aktif fille geri alırsın.|Eşit oyun.`);

  add('caro', 'karpov', 'Karpov Varyantı (4...Nd7)', 3, 'e6 tuzaklarına dikkat.', 'classical', 7, `
Nd7|...Ngf6 ile at değişimine hazırlanırsın.|Sağlam yapı.
Bc4|Beyaz f7'ye bakar.|Ng5 fikri.
Ngf6|e4 atını sorgularsın.|Gelişim.
Ng5|f7'ye saldırır.|Taktik baskı.
e6|f7 yolunu kapatırsın.|d5'i kontrol etmek.
Qe2|e6 üzerinde tuzak kurar.|Nxf7 tehdidi.
Nb6|File saldırıp tehdide karşı önlem alırsın.|d5 kontrolü.
Bd3|Fil çekilir.|h7.
h6|g5 atını kovarsın.|Tempo.
N5f3|At geri döner.|Ne5.
c5|Merkeze vurursun.|d4'ü hedeflemek.`);

  add('caro', 'tartakower', 'Tartakower (4...Nf6)', 2, 'exf6 ile asimetrik yapı.', 'classical', 7, `
Nf6|e4 atına meydan okursun.|Dengesiz yapıya razı olmak.
Nxf6+|Beyaz değiştirir.|Piyon yapını bozmak.
exf6|e piyonuyla alırsın.|f8 filini ve e hattını açmak.
c3|d4 sağlamlaşır.|Bd3.
Bd6|Aktif gelişim.|h2.
Bd3|Fil gelişir.|h7.
O-O|Rok atarsın.|Re8.
Qc2|h7'ye baskı.|Uzun rok.
Re8+|Şah çekerek tempo alırsın.|e hattı.
Ne2|Beyaz şahı kapatır.|Rok.
h6|h7 tehdidini giderirsin.|Güvenlik.`);

  add('caro', 'two-knights', 'İki At (2.Nc3 3.Nf3)', 2, '...Bg4 ile atı değiştir.', 'classical', 2, `
Nc3|Beyaz d4'ü erteler.|Esnek gelişim.
d5|Merkeze vurursun.|e4'ü sorgulamak.
Nf3|Beyaz gelişir.|Hızlı rok.
Bg4|f3 atını açmazlarsın.|Fili zincir dışında tutmak.
h3|File niyetini sorar.|Fil çifti.
Bxf3|Atı değiştirirsin.|Sağlam yapı.
Qxf3|Vezirle alır.|Gelişim.
e6|Yapını kurarsın.|Güvenlik.
d4|Beyaz merkez alır.|Alan.
Nf6|e4'e baskı.|Gelişim.
Bd3|e4 desteklenir.|Rok.
dxe4|Merkezi netleştirirsin.|Açık oyun.
Nxe4|Beyaz atla alır.|Merkez.`);

  add('caro', 'exchange', 'Değişim Varyantı', 1, 'Karlsbad tipi yapı.', 'panov', 6, `
Bd3|Beyaz sakin gelişir.|f5'i kontrol etmek.
Nc6|d4'e baskı.|Gelişim.
c3|d4 desteklenir.|Sağlam yapı.
Nf6|Gelişirsin.|e4 kontrolü.
Bf4|Aktif fil.|e5.
Bg4|Fili zincir dışına çıkarırsın.|Vezire saldırmak.
Qb3|b7 ve d5'i hedefler.|Baskı.
Qd7|b7'yi korursun.|Koordinasyon.
Nd2|At gelişir.|Ngf3.
e6|Yapını tamamlarsın.|f8 filini açmak.
Ngf3|Gelişim tamamlanır.|Rok.`);

  add('kings-indian', 'fianchetto', 'Fianchetto Varyantı', 2, 'Beyaz g3 ile sağlam oynar.', 'classical', 4, `
Nf3|Beyaz gelişir.|Fianchetto hazırlığı.
Bg7|Fil yerine gelir.|d4 baskısı.
g3|Beyaz da fianchetto yapar.|Sağlam şah.
O-O|Rok atarsın.|Güvenlik.
Bg2|Fil uzun köşegende.|d5.
d6|...e5 veya ...c5 hazırlığı.|Merkez.
O-O|Beyaz rok atar.|Güvenlik.
Nc6|d4'e baskı kurarsın.|Panno kurulumu.
Nc3|Gelişim.|d5 ve e4.
a6|...b5 hazırlarsın.|Vezir kanadı oyunu.
d5|Beyaz atı kovar.|Alan.
Na5|c4'e saldırırsın.|Beyazı bağlamak.
Nd2|c4 korunur.|Qc2 ve b3.
c5|a5 atına dönüş yolu bırakır, merkezi tutarsın.|...b5.`);

  add('kings-indian', 'exchange', 'Klasik: Değişim (7.dxe5)', 1, 'Vezirsiz orta oyun.', 'classical', 12, `
dxe5|Beyaz merkezi değiştirir.|Sade pozisyon.
dxe5|Piyonla alırsın.|d4 karesine bakmak.
Qxd8|Vezirleri değiştirir.|Karşı saldırını azaltmak.
Rxd8|Kaleyle alırsın.|d hattı.
Bg5|Atı açmazlar.|Nd5 fikri.
Re8|Açmaz ve kale tehdidine karşı hazırlanırsın.|e5'i korumak.
Nd5|At merkeze sıçrar.|f6 baskısı.
Nxd5|Atı değiştirirsin.|Baskıyı kaldırmak.
cxd5|Beyaz alır.|Geçer piyon.
c6|d5'e vurursun.|c hattı.`);

  add('kings-indian', 'petrosian', 'Petrosian Sistemi (7.d5)', 3, 'Erken merkez kapanışı.', 'classical', 12, `
d5|Beyaz merkezi kapatır.|Alan.
a5|c5 karesini güvenceye alırsın.|...Na6–c5.
Bg5|Atını açmazlar.|...Ne8 ve ...f5'i engellemek.
h6|File niyetini sorarsın.|Açmazı gevşetmek.
Bh4|Açmaz sürer.|Baskı.
Na6|At c5'e yönelir.|e4 baskısı.`);

  add('kings-indian', 'averbakh', 'Averbakh Varyantı', 2, '6.Bg5\'e karşı ...c5.', 'classical', 8, `
Be2|Beyaz fil geliştirir.|Bg5.
O-O|Rok atarsın.|Güvenlik.
Bg5|Erken ...e5'i zorlaştırır.|Şah kanadı baskısı.
c5|...e5 yerine c piyonuyla vurursun.|Benoni yapısı.
d5|Beyaz ilerler.|Alan.
h6|Fili sorgularsın.|Açmazı kaldırmak.
Be3|Fil çekilir.|Qd2.
e6|d5'e vurursun.|Hatları açmak.`);
}
