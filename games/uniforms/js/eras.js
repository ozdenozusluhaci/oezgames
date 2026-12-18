/* Dönem içerikleri — TR / EN
   Yeni dil eklemek için her {tr, en} nesnesine aynı anahtarla metin ekleyin (ör. de: '...'). */
(function (global) {
  'use strict';
  var C = {
    navy: '#2c3f73', red: '#b33a3a', white: '#f4efe3', black: '#2b2b2e', buff: '#dcc38c',
    dnavy: '#26335e', sky: '#8fb3d9', drab: '#8e7f62', khaki: '#c7b27c', brown: '#7a4a2a',
    od: '#7b7449', dod: '#525a36', m42: '#a89f70', olive: '#74724a', helm: '#55603a',
    leaf: '#6f8a3e', og107: '#4e5c36', web: '#7a7a52', sand: '#d8c49a', tan: '#b08a5a',
    ocp: '#b3a884', ranger: '#5b5f45', coyote: '#8e7453', wood: '#9a6b3f', sky47: '#9ec3e6', gray: '#9aa0a8', wod: '#6f6c48', hose: '#c99a7a', ucp: '#a7a891', tanb: '#c9a36b'
  };

  var ERAS = [
    {
      id: 'e1779', year: '1779',
      name: { tr: 'Kıta Ordusu', en: 'Continental Army' },
      war: { tr: 'Amerikan Bağımsızlık Savaşı', en: 'American Revolutionary War' },
      ground: 'grass', props: 'camp1779', sky: ['#bfe3f2', '#f7f1e3'],
      skin: '#f0c7a0', hair: '#6b4426',
      parts: { hat: 'tricorne', jacket: 'coat1779', trousers: 'breeches', boots: ['shoes', 'buckle'], gear: ['crossbelts', 'full'] },
      palette: [
        { k: 'navy', hex: C.navy, n: { tr: 'Lacivert', en: 'Dark blue' } },
        { k: 'red', hex: C.red, n: { tr: 'Kırmızı', en: 'Red' } },
        { k: 'white', hex: C.white, n: { tr: 'Beyaz', en: 'White' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } },
        { k: 'wood', hex: C.wood, n: { tr: 'Ahşap kahvesi', en: 'Wood brown' } }
      ],
      roles: { hat: 'black', coat: 'navy', sleeve: 'navy', vest: 'white', lining: 'white', facing: 'red', cuff: 'red', trousers: 'white', gaiter: 'black', shoe: 'black', belt: 'white', box: 'black', canteen: 'wood' },
      pose: { stance: 'relaxR', arms: { L: { t: [150, 126], hand: 'open', th: -1 }, R: { t: [226, 240], hand: 'fist' } } },
      face: { hair: 'tied', eyes: 'big', brows: 'up', mouth: 'grin' },
      lime: {
        tr: 'Merhaba, ben Lime! 1779\'dayız ve Amerikan Bağımsızlık Savaşı sürüyor. Bu yıl General Washington, askerlerin ceketlerinin lacivert olmasını emretti. Hadi boyayalım!',
        en: 'Hi, I\'m Lime! It\'s 1779 and the American Revolutionary War is going on. This year General Washington ordered soldiers\' coats to be dark blue. Let\'s paint!'
      },
      social: {
        tr: 'Savaşın ilk yıllarında üniformalar standart değildi; birçok asker kahverengi ceketlerle ya da kendi sivil kıyafetleriyle savaştı. Kıta Ordusu\'nda yaklaşık 5.000 siyahi asker görev yaptı. Çok sayıda siyahi askerin bulunduğu 1. Rhode Island Alayı bunun en bilinen örneğidir.',
        en: 'In the early years of the war, uniforms were not standard; many soldiers fought in brown coats or their own civilian clothes. About 5,000 Black soldiers served in the Continental Army. The 1st Rhode Island Regiment, with many Black soldiers, is the best-known example.'
      },
      details: [
        { at: 'hat', tr: 'Üç köşeli şapka (tricorne): Kenarları yukarı kıvrılarak üç köşe oluşturulurdu. Kıvrık kenarlar yağmuru yüzden uzak tutmaya yardım ederdi.', en: 'Tricorne hat: its brim was turned up to form three corners, which helped keep rain off the face.' },
        { at: 'facing', tr: 'Kırmızı yaka ve kol ağızlarına "facing" denir. Renk, askerin hangi eyaletlerden geldiğini gösterirdi. Kırmızı; Pensilvanya, Delaware, Maryland ve Virginia birlikleri içindi. Aynı emre göre ceketin astarı ve düğmeleri beyazdı; eteklerin kıvrık uçlarında beyaz astar görünür.', en: 'The red collar, lapels and cuffs are called "facings". Their color showed which states a soldier came from. Red was for Pennsylvania, Delaware, Maryland and Virginia. By the same order, coat linings and buttons were white; you can see the white lining on the turned-back coat tails.' },
        { at: 'belt', tr: 'Çapraz beyaz kayışlar fişek kutusunu ve diğer teçhizatı taşırdı. Askerler onları beyaz kil tozuyla temizlerdi.', en: 'The white crossbelts carried the cartridge box and other gear. Soldiers cleaned them with white pipeclay.' },
        { at: 'canteen', tr: 'Matara ayrı bir kayışla taşınırdı. Kıta Ordusu askerleri tahta (fıçı biçimli) ya da teneke mataralar kullanırdı. Kalçadaki siyah deri kutu ise fişek kutusudur.', en: 'The canteen hung from its own strap. Continental soldiers used wooden (barrel-shaped) or tin canteens. The black leather box on the hip is the cartridge box.' }
      ],
      quiz: [
        { q: { tr: '1779 emrine göre ceketler hangi renkti?', en: 'By the 1779 order, what color were the coats?' },
          o: { tr: ['Lacivert', 'Kırmızı', 'Yeşil'], en: ['Dark blue', 'Red', 'Green'] }, a: 0,
          why: { tr: 'Lacivert ceket standart oldu; yaka rengi eyalete göre değişti.', en: 'The dark blue coat became standard; the facing color changed by state.' } },
        { q: { tr: '1777 Bayrak Kararı\'na göre bayrakta kaç yıldız vardı?', en: 'Under the 1777 Flag Resolution, how many stars were on the flag?' },
          o: { tr: ['13', '15', '50'], en: ['13', '15', '50'] }, a: 0,
          why: { tr: 'Her biri bir koloniyi temsil eden 13 yıldız ve 13 şerit vardı.', en: '13 stars and 13 stripes, one for each colony.' } },
        { q: { tr: 'Kırmızı yaka rengi neyi gösteriyordu?', en: 'What did the red facing color show?' },
          o: { tr: ['Askerin rütbesini', 'Askerin eyalet grubunu', 'Askerin yaşını'], en: ['The soldier\'s rank', 'The soldier\'s group of states', 'The soldier\'s age'] }, a: 1,
          why: { tr: 'Yaka renkleri eyalet gruplarına göre belirlendi.', en: 'Facing colors were assigned to groups of states.' } }
      ]
    },
    {
      id: 'e1813', year: '1813',
      name: { tr: 'Piyade', en: 'Infantry' },
      war: { tr: '1812 Savaşı', en: 'War of 1812' },
      ground: 'dirt', props: 'fort1812', sky: ['#c9e2ef', '#f4ecd8'],
      skin: '#c98e5f', hair: '#2e2016',
      parts: { hat: 'shako', jacket: 'coatee1813', trousers: 'straight', boots: 'shoes', gear: 'crossbelts' },
      palette: [
        { k: 'navy', hex: C.navy, n: { tr: 'Lacivert', en: 'Dark blue' } },
        { k: 'white', hex: C.white, n: { tr: 'Beyaz', en: 'White' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'black', visor: 'black', coat: 'navy', sleeve: 'navy', trousers: 'white', shoe: 'black', belt: 'white' },
      pose: { stance: 'apart', arms: { L: { t: [142, 146], hand: 'point', th: -1 }, R: { t: [231, 248], hand: 'relax' } } },
      face: { hair: 'short', eyes: 'open', brows: 'determined', mouth: 'smile', extra: ['sparkle'] },
      lime: {
        tr: '1812 Savaşı\'na hoş geldin! Uzun, dik şapkaya dikkat et: Adı "shako". Askerin daha uzun ve heybetli görünmesini sağlardı.',
        en: 'Welcome to the War of 1812! Look at the tall hat: it\'s called a "shako". It made soldiers look taller and more impressive.'
      },
      social: {
        tr: 'Savaş sırasında kumaş sıkıntısı yaşandı. 1814\'te General Winfield Scott\'ın tugayı, lacivert kumaş bulunamadığı için gri üniformalar giydi. Geleneğe göre West Point askeri akademisi öğrencilerinin gri üniformaları bu askerleri anar.',
        en: 'There was a cloth shortage during the war. In 1814, General Winfield Scott\'s brigade wore gray because blue cloth could not be found. By tradition, the gray uniforms of West Point cadets honor these soldiers.'
      },
      details: [
        { at: 'hat', tr: '1813 model deri shako: Önü düz ve yüksekti; bu yüzden "mezar taşı" (tombstone) shako diye anılır.', en: 'The 1813 leather shako had a tall, flat front, so it is nicknamed the "tombstone" shako.' },
        { at: 'coat', tr: 'Kısa ceket "coatee": Önü belden kesik, arkası kısa etekliydi. Masrafı azaltmak için süslemeleri kaldırıldı.', en: 'The short "coatee" was cut at the waist in front with short tails. Its decorations were removed to save money.' },
        { at: 'trousers', tr: 'Yazın beyaz, hafif kumaştan; kışın yünden pantolon giyilirdi.', en: 'Soldiers wore light white trousers in summer and wool ones in winter.' }
      ],
      quiz: [
        { q: { tr: 'Uzun, dik şapkanın adı nedir?', en: 'What is the tall hat called?' },
          o: { tr: ['Shako', 'Kask', 'Bere'], en: ['Shako', 'Helmet', 'Beret'] }, a: 0,
          why: { tr: 'Shako, 1800\'lerin başında birçok orduda kullanıldı.', en: 'The shako was used by many armies in the early 1800s.' } },
        { q: { tr: 'Scott\'ın tugayı 1814\'te neden gri giydi?', en: 'Why did Scott\'s brigade wear gray in 1814?' },
          o: { tr: ['Gri daha şık bulunduğu için', 'Lacivert kumaş bulunamadığı için', 'Kamuflaj için'], en: ['Gray looked smarter', 'Blue cloth could not be found', 'For camouflage'] }, a: 1,
          why: { tr: 'Kumaş sıkıntısı yüzünden gri kullanıldı.', en: 'A cloth shortage led to gray.' } },
        { q: { tr: 'Geleneğe göre hangi okulun öğrencileri gri üniformayla bu askerleri anar?', en: 'By tradition, which school\'s cadets honor them with gray uniforms?' },
          o: { tr: ['West Point', 'Harvard', 'Oxford'], en: ['West Point', 'Harvard', 'Oxford'] }, a: 0,
          why: { tr: 'West Point, ABD Askeri Akademisi\'dir.', en: 'West Point is the U.S. Military Academy.' } }
      ]
    },
    {
      id: 'e1847', year: '1847',
      name: { tr: 'Piyade', en: 'Infantry' },
      war: { tr: 'Meksika-Amerikan Savaşı', en: 'Mexican–American War' },
      ground: 'dirt', props: 'mexico1847', sky: ['#bfe0f0', '#fbefd6'],
      skin: '#f2c6a4', hair: '#b5532a',
      parts: { hat: 'forage1839', jacket: 'shell1847', trousers: 'straight', boots: 'shoes', gear: ['crossbelts', 'box'] },
      palette: [
        { k: 'sky47', hex: C.sky47, n: { tr: 'Gökyüzü mavisi', en: 'Sky blue' } },
        { k: 'dnavy', hex: C.dnavy, n: { tr: 'Koyu lacivert', en: 'Dark navy' } },
        { k: 'white', hex: C.white, n: { tr: 'Beyaz', en: 'White' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'dnavy', visor: 'black', coat: 'sky47', sleeve: 'sky47', cuff: 'sky47', trousers: 'sky47', shoe: 'black', belt: 'white', box: 'black' },
      pose: { arms: { L: { t: [193, 248], behind: true }, R: { t: [207, 248], behind: true } } },
      face: { hair: 'short', eyes: 'happy', brows: 'up', mouth: 'grin', freckles: true },
      lime: {
        tr: '1847\'deyiz, Meksika-Amerikan Savaşı sürüyor. Er askerler gökyüzü mavisi ceket ve pantolon, başlarında koyu mavi bir kep giyerdi. Bu asker "rahat" duruşta, elleri arkasında. Hadi boyayalım!',
        en: 'It\'s 1847 and the Mexican–American War is going on. Enlisted soldiers wore sky-blue jackets and trousers with a dark blue cap. This soldier stands "at ease" with his hands behind his back. Let\'s paint!'
      },
      social: {
        tr: 'ABD ordusu bu savaşa girdiğinde askerlerin yaklaşık yüzde 40\'ı göçmendi; birçoğu İrlanda ve Almanya\'dan gelmişti. İleride İç Savaş\'ta karşı karşıya gelecek Ulysses S. Grant ve Robert E. Lee, bu savaşta aynı orduda genç subay olarak görev yaptı.',
        en: 'When the U.S. Army entered this war, about 40 percent of its soldiers were immigrants, many from Ireland and Germany. Ulysses S. Grant and Robert E. Lee, who would later face each other in the Civil War, served in the same army here as young officers.'
      },
      details: [
        { at: 'hat', tr: '1839 model kep (forage cap): koyu mavi kumaştan, deri siperlikli yumuşak bir şapkaydı. Generaller dışında herkes bu kepi giyerdi.', en: 'The 1839 forage cap was a soft dark blue cap with a leather visor. Everyone except some generals wore it.' },
        { at: 'coat', tr: 'Belde biten kısa ceketin adı "shell" cekettir. Gökyüzü mavisi kalın yünden yapılır ve sahada giyilirdi.', en: 'The short jacket that ends at the waist is called a "shell jacket". It was made of thick sky-blue wool and worn in the field.' },
        { at: 'belt', tr: 'Beyaz çapraz kayışlar siyah fişek kutusunu taşırdı. Göğüsteki yuvarlak pirinç plaka kayışı süslerdi.', en: 'White crossbelts carried the black cartridge box. The round brass plate on the chest decorated the belt.' }
      ],
      quiz: [
        { q: { tr: 'Er askerlerin ceket ve pantolonu hangi renkti?', en: 'What color were the enlisted soldiers\' jacket and trousers?' },
          o: { tr: ['Gökyüzü mavisi', 'Kırmızı', 'Siyah'], en: ['Sky blue', 'Red', 'Black'] }, a: 0,
          why: { tr: 'Daha koyu lacivert, subaylar ve astsubaylar içindi.', en: 'Darker navy blue was for officers and sergeants.' } },
        { q: { tr: 'Bu savaşta hangi iki gelecekteki general aynı orduda genç subaydı?', en: 'Which two future generals served as young officers in this war?' },
          o: { tr: ['Grant ve Lee', 'Washington ve Lafayette', 'Patton ve Eisenhower'], en: ['Grant and Lee', 'Washington and Lafayette', 'Patton and Eisenhower'] }, a: 0,
          why: { tr: 'İkisi 14 yıl sonra İç Savaş\'ta karşı taraflarda komutan oldu.', en: 'Fourteen years later they led opposite sides in the Civil War.' } },
        { q: { tr: 'Belde biten kısa ceketin adı nedir?', en: 'What is the short waist-length jacket called?' },
          o: { tr: ['Shell ceket', 'Pelerin', 'Yağmurluk'], en: ['Shell jacket', 'Cape', 'Raincoat'] }, a: 0,
          why: { tr: 'Kısa olduğu için yürürken ve çalışırken rahattı.', en: 'Being short, it was comfortable for marching and work.' } }
      ]
    },
    {
      id: 'e1863', year: '1863',
      name: { tr: 'Birlik Piyadesi', en: 'Union Infantry' },
      war: { tr: 'Amerikan İç Savaşı', en: 'American Civil War' },
      ground: 'grass', props: 'camp1863', sky: ['#cfe0ea', '#f2ead8'],
      skin: '#7a4a2e', hair: '#1c140e',
      parts: { hat: 'kepi', jacket: 'sack1863', trousers: 'straight', boots: 'shoes', gear: 'waistbelt' },
      palette: [
        { k: 'dnavy', hex: C.dnavy, n: { tr: 'Koyu lacivert', en: 'Dark navy' } },
        { k: 'sky', hex: C.sky, n: { tr: 'Gökyüzü mavisi', en: 'Sky blue' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'dnavy', visor: 'black', coat: 'dnavy', sleeve: 'dnavy', trousers: 'sky', shoe: 'black', belt: 'black' },
      pose: { prop: 'letter', arms: { L: { e: [168, 222], t: [180, 214], hand: 'hold', th: 1 }, R: { e: [232, 222], t: [220, 214], hand: 'hold', th: -1 } } },
      face: { hair: 'short', eyes: 'down', brows: 'up', mouth: 'soft', beard: true },
      lime: {
        tr: '1863, Amerikan İç Savaşı. Kuzey\'in (Birlik) askerleri lacivert ceket ve gökyüzü mavisi pantolon giyerdi. Başındaki şapkanın adı "kepi".',
        en: '1863, the American Civil War. Soldiers of the North (the Union) wore dark blue coats and sky-blue trousers. The cap on his head is a "kepi".'
      },
      social: {
        tr: 'Yaklaşık 179.000 siyahi asker, Birleşik Devletler Renkli Birlikleri (USCT) adlı birliklerde Birlik ordusu için savaştı. Başlangıçta beyaz askerlerden daha az maaş aldılar; 1864\'te maaşlar eşitlendi.',
        en: 'About 179,000 Black soldiers fought for the Union Army in the United States Colored Troops (USCT). At first they were paid less than white soldiers; pay was made equal in 1864.'
      },
      details: [
        { at: 'hat', tr: 'Kepi (forage cap): Tepesi öne doğru eğik, siperlikli yumuşak bir şapka.', en: 'The kepi (forage cap) was a soft cap with a visor and a top that tilted forward.' },
        { at: 'coat', tr: 'Dört düğmeli "sack coat" (çuval ceket): Bol kesimliydi ve milyonlarca adet hızlıca üretilebildi.', en: 'The four-button "sack coat" was loose-fitting and could be made quickly by the millions.' },
        { at: 'trousers', tr: 'Gökyüzü mavisi yün pantolon, piyadelerin standart pantolonuydu.', en: 'Sky-blue wool trousers were standard for infantry.' }
      ],
      quiz: [
        { q: { tr: 'Birlik askerlerinin pantolonu hangi renkti?', en: 'What color were Union soldiers\' trousers?' },
          o: { tr: ['Gökyüzü mavisi', 'Gri', 'Siyah'], en: ['Sky blue', 'Gray', 'Black'] }, a: 0,
          why: { tr: 'Ceket koyu lacivert, pantolon açık maviydi.', en: 'The coat was dark navy and the trousers light blue.' } },
        { q: { tr: 'Siperlikli yumuşak şapkanın adı nedir?', en: 'What is the soft cap with a visor called?' },
          o: { tr: ['Kepi', 'Tricorne', 'Shako'], en: ['Kepi', 'Tricorne', 'Shako'] }, a: 0,
          why: { tr: 'Kepi, İç Savaş\'ın simgesi haline geldi.', en: 'The kepi became a symbol of the Civil War.' } },
        { q: { tr: 'Siyahi askerlerin maaşları hangi yıl eşitlendi?', en: 'In which year was Black soldiers\' pay made equal?' },
          o: { tr: ['1861', '1864', '1900'], en: ['1861', '1864', '1900'] }, a: 1,
          why: { tr: 'Kongre 1864\'te eşit maaşa karar verdi.', en: 'Congress approved equal pay in 1864.' } }
      ]
    },
    {
      id: 'e1898', year: '1898',
      name: { tr: 'Piyade', en: 'Infantry' },
      war: { tr: 'İspanyol-Amerikan Savaşı', en: 'Spanish–American War' },
      ground: 'tropic', props: 'cuba1898', sky: ['#9fd6ee', '#fbf0cf'],
      skin: '#5c3a26', hair: '#16100b',
      parts: { hat: 'campaign', jacket: 'shirt1898', trousers: 'leggings', boots: 'shoes', gear: 'millsbelt' },
      palette: [
        { k: 'drab', hex: C.drab, n: { tr: 'Toprak grisi', en: 'Drab' } },
        { k: 'navy', hex: C.navy, n: { tr: 'Lacivert', en: 'Dark blue' } },
        { k: 'sky', hex: C.sky, n: { tr: 'Gökyüzü mavisi', en: 'Sky blue' } },
        { k: 'khaki', hex: C.khaki, n: { tr: 'Haki', en: 'Khaki' } },
        { k: 'brown', hex: C.brown, n: { tr: 'Kahverengi', en: 'Brown' } }
      ],
      roles: { hat: 'drab', band: 'brown', coat: 'navy', sleeve: 'navy', trousers: 'sky', gaiter: 'khaki', belt: 'khaki', shoe: 'brown' },
      pose: { stance: 'relaxL', prop: 'hanky', arms: { L: { e: [150, 160], t: [174, 112], hand: 'fist' }, R: { t: [232, 248], hand: 'relax' } } },
      face: { hair: 'curly', eyes: 'squint', brows: 'worried', mouth: 'wavy', mustache: true, hot: true, extra: ['sweat'] },
      lime: {
        tr: '1898, İspanyol-Amerikan Savaşı! Askerler Küba\'nın sıcağında kalın, yün lacivert gömlekler giydi. Uff, ne kadar sıcak!',
        en: '1898, the Spanish–American War! Soldiers wore thick dark blue wool shirts in the heat of Cuba. Phew, so hot!'
      },
      social: {
        tr: '"Buffalo Soldiers" olarak bilinen siyahi alaylar (9. ve 10. Süvari, 24. ve 25. Piyade), Küba\'daki San Juan ve El Caney çatışmalarında önemli rol oynadı.',
        en: 'Black regiments known as the "Buffalo Soldiers" (9th and 10th Cavalry, 24th and 25th Infantry) played an important role in the fighting at San Juan and El Caney in Cuba.'
      },
      details: [
        { at: 'hat', tr: 'Geniş kenarlı "kampanya şapkası" askeri güneşten korurdu.', en: 'The wide-brimmed "campaign hat" protected soldiers from the sun.' },
        { at: 'coat', tr: 'Lacivert yün flanel gömlek tropik sıcak için çok kalındı. Hafif, haki pamuklu üniformalar ancak savaşın sonlarına doğru gelebildi.', en: 'The dark blue wool flannel shirt was far too thick for the tropics. Light khaki cotton uniforms only arrived near the end of the war.' },
        { at: 'belt', tr: 'Dokuma "Mills" kemeri deri yerine kanvastan yapılmıştı; daha hafifti ve fişekleri ilmeklerde taşırdı.', en: 'The woven "Mills" belt was made of canvas instead of leather; it was lighter and held cartridges in loops.' }
      ],
      quiz: [
        { q: { tr: '1898 askerlerinin gömleği neden sorun oldu?', en: 'Why was the 1898 soldiers\' shirt a problem?' },
          o: { tr: ['Çok kalın yündü', 'Çok inceydi', 'Çok parlaktı'], en: ['It was thick wool', 'It was too thin', 'It was too shiny'] }, a: 0,
          why: { tr: 'Yün, Küba\'nın sıcağında çok bunaltıcıydı.', en: 'Wool was stifling in Cuba\'s heat.' } },
        { q: { tr: '"Buffalo Soldiers" kimlerdi?', en: 'Who were the "Buffalo Soldiers"?' },
          o: { tr: ['Siyahi askerlerden oluşan alaylar', 'Bir spor takımı', 'Denizciler'], en: ['Regiments of Black soldiers', 'A sports team', 'Sailors'] }, a: 0,
          why: { tr: 'Süvari ve piyade alaylarında görev yaptılar.', en: 'They served in cavalry and infantry regiments.' } },
        { q: { tr: 'Geniş kenarlı şapkanın adı nedir?', en: 'What is the wide-brimmed hat called?' },
          o: { tr: ['Kampanya şapkası', 'Kepi', 'Bere'], en: ['Campaign hat', 'Kepi', 'Beret'] }, a: 0,
          why: { tr: 'Bu şapkanın biçimi günümüzde eğitim çavuşlarının şapkasında yaşıyor.', en: 'Its shape lives on in today\'s drill sergeant hat.' } }
      ]
    },
    {
      id: 'e1918', year: '1918',
      name: { tr: 'Doughboy', en: 'Doughboy' },
      war: { tr: 'Birinci Dünya Savaşı', en: 'World War I' },
      ground: 'mud', props: 'trench1918', sky: ['#cfd3d6', '#ece6d8'],
      skin: '#a8714a', hair: '#2a1d13',
      parts: { hat: 'brodie', jacket: 'tunic1918', trousers: 'puttees', boots: 'shoes', gear: 'webbelt' },
      palette: [
        { k: 'dod', hex: C.dod, n: { tr: 'Koyu zeytin', en: 'Dark olive' } },
        { k: 'od', hex: C.od, n: { tr: 'Zeytin yeşili (OD)', en: 'Olive drab' } },
        { k: 'khaki', hex: C.khaki, n: { tr: 'Haki', en: 'Khaki' } },
        { k: 'brown', hex: C.brown, n: { tr: 'Kahverengi', en: 'Brown' } }
      ],
      roles: { hat: 'dod', coat: 'od', sleeve: 'od', trousers: 'od', gaiter: 'od', belt: 'khaki', shoe: 'brown' },
      pose: { stance: 'apart', arms: { L: { t: [174, 240], hand: 'fist' }, R: { t: [226, 240], hand: 'fist' } } },
      face: { hair: 'short', eyes: 'wink', brows: 'up', mouth: 'grin' },
      lime: {
        tr: '1918, Birinci Dünya Savaşı. Amerikan askerlerine "Doughboy" denirdi. Tabak gibi yassı kaska bak!',
        en: '1918, World War I. American soldiers were called "Doughboys". Look at that flat, plate-like helmet!'
      },
      social: {
        tr: 'Siyahi askerlerden oluşan 369. Piyade Alayı "Harlem Hellfighters" adıyla tanındı. Fransız ordusuyla birlikte savaştı; alayın bandosu caz müziğini Fransa\'ya tanıtmaya yardım etti.',
        en: 'The 369th Infantry Regiment, made up of Black soldiers, became known as the "Harlem Hellfighters". It fought alongside the French army, and its band helped introduce jazz to France.'
      },
      details: [
        { at: 'hat', tr: 'M1917 kaskı İngiliz Brodie kaskından uyarlanmıştı; geniş kenarı yukarıdan düşen parçalara karşı korurdu.', en: 'The M1917 helmet was based on the British Brodie helmet; its wide brim protected against falling debris.' },
        { at: 'coat', tr: 'Dik yakalı yün ceket zeytin yeşili (olive drab) renkteydi. Yakadaki yuvarlak rozetler birliği gösterirdi.', en: 'The standing-collar wool tunic was olive drab. The round discs on the collar showed the unit.' },
        { at: 'gaiter', tr: 'Bacaklara sarılan uzun kumaş şeritlere "dolak" (puttee) denir; çamurlu siperlerde bacakları korurdu.', en: 'The long cloth strips wound around the legs are called "puttees"; they protected the legs in muddy trenches.' }
      ],
      quiz: [
        { q: { tr: 'Birinci Dünya Savaşı\'ndaki Amerikan askerlerinin lakabı neydi?', en: 'What was the nickname of American soldiers in WWI?' },
          o: { tr: ['Doughboy', 'Redcoat', 'GI Joe'], en: ['Doughboy', 'Redcoat', 'GI Joe'] }, a: 0,
          why: { tr: '"GI" lakabı daha çok İkinci Dünya Savaşı\'nda yaygınlaştı.', en: 'The "GI" nickname became common later, in WWII.' } },
        { q: { tr: 'Bacağa sarılan kumaş şeritlerin adı nedir?', en: 'What are the cloth strips wound around the legs called?' },
          o: { tr: ['Dolak (puttee)', 'Çorap', 'Pelerin'], en: ['Puttees', 'Socks', 'Capes'] }, a: 0,
          why: { tr: 'Dolaklar bacağı destekler ve çamurdan korurdu.', en: 'Puttees supported the legs and kept mud out.' } },
        { q: { tr: 'Harlem Hellfighters\'ın bandosu hangi müziği Fransa\'ya tanıtmaya yardım etti?', en: 'Which music did the Harlem Hellfighters\' band help introduce to France?' },
          o: { tr: ['Caz', 'Rock', 'Opera'], en: ['Jazz', 'Rock', 'Opera'] }, a: 0,
          why: { tr: 'Bando şefi James Reese Europe\'du.', en: 'The bandleader was James Reese Europe.' } }
      ]
    },
    {
      id: 'e1918n', year: '1918',
      name: { tr: 'Ordu Hemşiresi', en: 'Army Nurse' },
      war: { tr: 'Birinci Dünya Savaşı', en: 'World War I' },
      ground: 'grass', props: 'hospital1918', sky: ['#d3e3ec', '#f5f0e4'],
      skin: '#f3d0b5', hair: '#7a4a2a',
      parts: { hat: 'nursecap', jacket: 'nurse1918', trousers: 'longskirt', boots: 'shoes', gear: 'none' },
      palette: [
        { k: 'gray', hex: C.gray, n: { tr: 'Gri', en: 'Gray' } },
        { k: 'white', hex: C.white, n: { tr: 'Beyaz', en: 'White' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'white', veil: 'white', coat: 'gray', sleeve: 'gray', collar: 'white', cuff: 'white', apron: 'white', trousers: 'gray', gaiter: 'black', shoe: 'black' },
      pose: { stance: 'stand', prop: 'chart', arms: { L: { t: [177, 236], hand: 'hold', th: 1 }, R: { t: [250, 128], hand: 'open', th: 1 } } },
      face: { hair: 'bun', eyes: 'open', brows: 'up', mouth: 'smile', lashes: true },
      lime: {
        tr: 'Birinci Dünya Savaşı\'nda binlerce Amerikalı hemşire, Fransa\'daki hastanelerde yaralı ve hasta askerlere baktı. Bu Ordu hemşiresinin elbisesini, önlüğünü ve başlığını boyayalım!',
        en: 'In World War I, thousands of American nurses cared for wounded and sick soldiers in hospitals in France. Let\'s paint this Army nurse\'s dress, apron and cap!'
      },
      social: {
        tr: 'Savaşın sonunda Ordu Hemşire Birliği\'nde 21.000\'den fazla hemşire vardı; 10.000\'den fazlası yurt dışında görev yaptı. Üç hemşire, ordunun en yüksek cesaret madalyalarından Seçkin Hizmet Haçı ile ödüllendirildi. Savaştan sonra Julia Stimson, ABD Ordusu\'nda binbaşı rütbesine yükselen ilk kadın oldu.',
        en: 'By the end of the war, the Army Nurse Corps had more than 21,000 nurses, and over 10,000 served overseas. Three nurses received the Distinguished Service Cross, one of the Army\'s highest awards for bravery. After the war, Julia Stimson became the first woman to reach the rank of major in the U.S. Army.'
      },
      details: [
        { at: 'hat', tr: 'Beyaz başlık ve arkaya sarkan tül, hemşirenin saçını hastanede toplu ve temiz tutardı.', en: 'The white cap and the veil hanging down the back kept the nurse\'s hair neat and clean in the hospital.' },
        { at: 'coat', tr: 'Hemşireler önce beyaz pamuklu elbiseler giydi ama savaş koşullarında pratik değildi. Daha sıcak ve dayanıklı gri krep, sonra gri örgü (jersey) elbiselere geçtiler.', en: 'Nurses first wore white cotton dresses, but these were impractical in wartime. They switched to warmer, tougher gray crepe and then gray jersey dresses.' },
        { at: 'apron', tr: 'Beyaz önlük elbiseyi korur, kolayca çıkarılıp yıkanabilirdi.', en: 'The white apron protected the dress and could easily be taken off and washed.' }
      ],
      quiz: [
        { q: { tr: 'Hemşireler beyaz elbiseden hangi renk elbiseye geçti?', en: 'Nurses switched from white dresses to what color?' },
          o: { tr: ['Gri', 'Kırmızı', 'Sarı'], en: ['Gray', 'Red', 'Yellow'] }, a: 0,
          why: { tr: 'Gri elbiseler daha sıcak ve dayanıklıydı.', en: 'Gray dresses were warmer and tougher.' } },
        { q: { tr: 'Savaşın sonunda Ordu Hemşire Birliği\'nde kaç hemşire vardı?', en: 'How many nurses were in the Army Nurse Corps by the end of the war?' },
          o: { tr: ['21.000\'den fazla', 'Yaklaşık 500', '1 milyon'], en: ['More than 21,000', 'About 500', '1 million'] }, a: 0,
          why: { tr: 'Savaştan önce sadece birkaç yüz Ordu hemşiresi vardı.', en: 'Before the war there were only a few hundred Army nurses.' } },
        { q: { tr: 'ABD Ordusu\'nda binbaşı olan ilk kadın kimdir?', en: 'Who was the first woman to become a major in the U.S. Army?' },
          o: { tr: ['Julia Stimson', 'Florence Nightingale', 'Clara Barton'], en: ['Julia Stimson', 'Florence Nightingale', 'Clara Barton'] }, a: 0,
          why: { tr: 'Florence Nightingale İngiliz bir hemşireydi; Clara Barton Amerikan Kızılhaçı\'nı kurdu.', en: 'Florence Nightingale was a British nurse; Clara Barton founded the American Red Cross.' } }
      ]
    },
    {
      id: 'e1943', year: '1943',
      name: { tr: 'Kadın Ordu Birliği (WAC)', en: 'Women\'s Army Corps' },
      war: { tr: 'İkinci Dünya Savaşı', en: 'World War II' },
      ground: 'concrete', props: 'post1943', sky: ['#d2e2ec', '#f3eee2'],
      skin: '#6e4630', hair: '#1a120c',
      parts: { hat: 'hobby', jacket: 'wac1943', trousers: 'skirt', boots: 'shoes', gear: 'none' },
      palette: [
        { k: 'wod', hex: C.wod, n: { tr: 'Zeytin yeşili', en: 'Olive drab' } },
        { k: 'khaki', hex: C.khaki, n: { tr: 'Haki', en: 'Khaki' } },
        { k: 'dod', hex: C.dod, n: { tr: 'Koyu zeytin', en: 'Dark olive' } },
        { k: 'hose', hex: C.hose, n: { tr: 'Çorap rengi', en: 'Stocking tan' } },
        { k: 'brown', hex: C.brown, n: { tr: 'Kahverengi', en: 'Brown' } }
      ],
      roles: { hat: 'wod', visor: 'wod', coat: 'wod', sleeve: 'wod', collar: 'wod', pocket: 'wod', belt: 'wod', vest: 'khaki', tie: 'dod', trousers: 'wod', gaiter: 'hose', shoe: 'brown' },
      pose: { prop: 'mail', arms: { L: { e: [170, 224], t: [183, 228], hand: 'hold', th: 1 }, R: { e: [230, 224], t: [217, 228], hand: 'hold', th: -1 } } },
      face: { hair: 'bun', eyes: 'happy', brows: 'up', mouth: 'grin', lashes: true },
      lime: {
        tr: '1943! Bu yıl kadınlar Kadın Ordu Birliği (WAC) ile ordunun tam üyesi oldu. Bu askerin kucağındaki mektuplara bak, cephedeki askerlere gidiyorlar!',
        en: '1943! This year women became full members of the Army in the Women\'s Army Corps (WAC). Look at the letters in her arms, they are going to soldiers at the front!'
      },
      social: {
        tr: 'İkinci Dünya Savaşı\'nda 150.000\'den fazla kadın WAAC ve WAC\'ta görev yaptı. Siyahi kadın askerlerden oluşan 6888. Merkez Posta Taburu ("Six Triple Eight"), Avrupa\'da birikmiş yaklaşık 17 milyon parça mektup ve paketi askerlere ulaştırdı.',
        en: 'More than 150,000 women served in the WAAC and WAC during World War II. The 6888th Central Postal Directory Battalion ("Six Triple Eight"), made up of Black women, delivered about 17 million pieces of backlogged mail to soldiers in Europe.'
      },
      details: [
        { at: 'hat', tr: 'Bu şapkaya, birliğin ilk müdürü Oveta Culp Hobby\'nin adından "Hobby şapkası" denirdi.', en: 'This cap was called the "Hobby hat", after the corps\' first director, Oveta Culp Hobby.' },
        { at: 'coat', tr: 'Kışın zeytin yeşili yün ceket ve etek, yazın haki pamuklu üniforma giyilirdi. Altında haki gömlek ve kravat vardı.', en: 'In winter they wore an olive drab wool jacket and skirt, in summer a khaki cotton uniform, with a khaki shirt and tie underneath.' },
        { at: 'collar', tr: 'Birliğin rozetinde bilgelik ve zaferi simgeleyen Yunan tanrıçası Pallas Athena vardı.', en: 'The corps insignia showed Pallas Athena, the Greek goddess who stood for wisdom and victory.' }
      ],
      quiz: [
        { q: { tr: '"Hobby şapkası" adını nereden aldı?', en: 'Where did the "Hobby hat" get its name?' },
          o: { tr: ['Birliğin ilk müdürü Oveta Culp Hobby\'den', 'Bir şehirden', 'Bir kuştan'], en: ['From the first director, Oveta Culp Hobby', 'From a city', 'From a bird'] }, a: 0,
          why: { tr: 'Oveta Culp Hobby 1942\'de birliğin başına geçti.', en: 'Oveta Culp Hobby became the corps\' leader in 1942.' } },
        { q: { tr: '"Six Triple Eight" taburu ne yaptı?', en: 'What did the "Six Triple Eight" battalion do?' },
          o: { tr: ['Milyonlarca mektubu askerlere ulaştırdı', 'Uçak uçurdu', 'Köprü inşa etti'], en: ['Delivered millions of letters to soldiers', 'Flew airplanes', 'Built bridges'] }, a: 0,
          why: { tr: 'Evden gelen mektuplar askerlerin moralini yükseltiyordu.', en: 'Letters from home lifted soldiers\' spirits.' } },
        { q: { tr: 'WAAC ve WAC\'ta kaç kadın görev yaptı?', en: 'How many women served in the WAAC and WAC?' },
          o: { tr: ['150.000\'den fazla', 'Yaklaşık 500', '10'], en: ['More than 150,000', 'About 500', '10'] }, a: 0,
          why: { tr: 'Başlangıçta hedef sadece 25.000 gönüllüydü.', en: 'The original goal was only 25,000 volunteers.' } }
      ]
    },
    {
      id: 'e1944', year: '1944',
      name: { tr: 'Paraşütçü', en: 'Paratrooper' },
      war: { tr: 'İkinci Dünya Savaşı', en: 'World War II' },
      ground: 'grass', props: 'drop1944', sky: ['#b9d8ec', '#f3eedf'],
      skin: '#6b4430', hair: '#1a120c',
      parts: { hat: 'm1', jacket: 'jump1944', trousers: 'cargo', boots: 'high', gear: ['webbelt', 'susp'] },
      palette: [
        { k: 'm42', hex: C.m42, n: { tr: 'Açık haki-yeşil', en: 'Light khaki-green' } },
        { k: 'helm', hex: C.helm, n: { tr: 'Zeytin yeşili (OD)', en: 'Olive drab' } },
        { k: 'brown', hex: C.brown, n: { tr: 'Kahverengi', en: 'Brown' } }
      ],
      roles: { hat: 'helm', coat: 'm42', sleeve: 'm42', trousers: 'm42', belt: 'helm', shoe: 'brown' },
      pose: { stance: 'relaxR', arms: { L: { e: [168, 223], t: [183, 204], hand: 'thumb', th: 1 }, R: { t: [232, 248], hand: 'relax' } } },
      face: { hair: 'short', eyes: 'happy', brows: 'proud', mouth: 'grin' },
      patterns: { hat: 'net' },
      lime: {
        tr: '1944, İkinci Dünya Savaşı. Bu bir paraşütçü! Uçaktan atladıktan sonra yerde giydiği kıyafeti görüyorsun. Arkada paraşütü duruyor.',
        en: '1944, World War II. This is a paratrooper! You\'re seeing what he wore on the ground after jumping. His parachute lies behind him.'
      },
      social: {
        tr: 'O yıllarda ordu ırka göre ayrılmıştı. İlk siyahi paraşütçü birliği 555. Paraşüt Piyade Taburu\'ydu ("Triple Nickles"). 1945\'te ABD\'nin batısında orman yangınlarıyla mücadele eden "duman atlayıcıları" oldular.',
        en: 'In those years the Army was segregated by race. The first Black paratrooper unit was the 555th Parachute Infantry Battalion (the "Triple Nickles"). In 1945 they became "smoke jumpers", fighting forest fires in the western U.S.'
      },
      details: [
        { at: 'hat', tr: 'M2 kaskı, atlarken yerinde kalsın diye özel bir çene kayışına sahipti. Üzerine dal ve yaprak takmak için file geçirilirdi.', en: 'The M2 helmet had a special chin strap so it stayed on during the jump. A net was added to hold leaves and twigs.' },
        { at: 'coat', tr: 'M1942 atlama ceketi ve pantolonu aynı renkteydi; büyük cepler çok malzeme taşımak içindi. Koldaki bayrak 1944\'te takılırdı.', en: 'The M1942 jump jacket and trousers were the same color; the big pockets carried lots of supplies. The flag on the sleeve was worn in 1944.' },
        { at: 'shoe', tr: 'Yüksek bağcıklı "atlama botları" iniş sırasında bileği korurdu. Paraşütçüler bu botlarla gurur duyardı.', en: 'High-laced "jump boots" protected the ankles on landing. Paratroopers were proud of them.' }
      ],
      quiz: [
        { q: { tr: 'Paraşütçünün ceketi ve pantolonu nasıldı?', en: 'How were the paratrooper\'s jacket and trousers?' },
          o: { tr: ['Aynı renkteydi', 'Farklı renkteydi', 'Çizgiliydi'], en: ['The same color', 'Different colors', 'Striped'] }, a: 0,
          why: { tr: 'M1942 takımı tek renk olarak üretildi.', en: 'The M1942 suit was made in one color.' } },
        { q: { tr: 'Triple Nickles birliği 1945\'te neyle mücadele etti?', en: 'What did the Triple Nickles fight in 1945?' },
          o: { tr: ['Orman yangınları', 'Sel', 'Kar fırtınası'], en: ['Forest fires', 'Floods', 'Blizzards'] }, a: 0,
          why: { tr: 'Paraşütle yangın bölgelerine atladılar.', en: 'They parachuted into fire zones.' } },
        { q: { tr: 'Yüksek bağcıklı botların amacı neydi?', en: 'What were the high-laced boots for?' },
          o: { tr: ['Bileği korumak', 'Hızlı koşmak', 'Süs'], en: ['Protecting ankles', 'Running fast', 'Decoration'] }, a: 0,
          why: { tr: 'İniş anında bilekler çok zorlanır.', en: 'Landing puts a lot of strain on the ankles.' } }
      ]
    },
    {
      id: 'e1951', year: '1951',
      name: { tr: 'Piyade', en: 'Infantry' },
      war: { tr: 'Kore Savaşı', en: 'Korean War' },
      ground: 'snow', props: 'korea1951', sky: ['#d7e3ee', '#f5f7fa'],
      skin: '#e8b890', hair: '#8a5a32',
      parts: { hat: 'm1', jacket: 'field1951', trousers: ['cargo', 0.8], boots: ['high', 0.76, 'buckle'], gear: ['webbelt', 'susp'] },
      palette: [
        { k: 'helm', hex: C.helm, n: { tr: 'Kask yeşili', en: 'Helmet green' } },
        { k: 'olive', hex: C.olive, n: { tr: 'Zeytin yeşili', en: 'Olive' } },
        { k: 'khaki', hex: C.khaki, n: { tr: 'Haki', en: 'Khaki' } },
        { k: 'brown', hex: C.brown, n: { tr: 'Kahverengi', en: 'Brown' } }
      ],
      roles: { hat: 'helm', coat: 'olive', sleeve: 'olive', trousers: 'olive', belt: 'khaki', shoe: 'brown' },
      pose: { prop: 'cup', arms: { L: { e: [170, 224], t: [189, 212], hand: 'hold', th: 1 }, R: { e: [230, 224], t: [211, 212], hand: 'hold', th: -1 } } },
      face: { hair: 'short', eyes: 'open', brows: 'worried', mouth: 'chatter', rednose: true, freckles: true, extra: ['breath', 'shiver'] },
      lime: {
        tr: '1951, Kore Savaşı. Kore kışları çok soğuktu! Askerler katman katman giyinerek ısınmaya çalıştı. Kar yağıyor, üşümeden boyayalım!',
        en: '1951, the Korean War. Korean winters were bitterly cold! Soldiers wore many layers to keep warm. It\'s snowing, let\'s paint before we freeze!'
      },
      social: {
        tr: 'Başkan Truman 1948\'de 9981 sayılı Başkanlık Kararnamesi ile orduda ırk ayrımının kaldırılmasını emretti. Kore Savaşı sırasında birlikler karma hale getirildi.',
        en: 'In 1948, President Truman ordered the end of racial segregation in the military with Executive Order 9981. During the Korean War, units were integrated.'
      },
      details: [
        { at: 'hat', tr: 'M1 kaskı: İkinci Dünya Savaşı\'ndan beri kullanılan çelik kaskın içinde ayrı bir iç başlık vardı.', en: 'The M1 helmet, used since WWII, was a steel shell with a separate liner inside.' },
        { at: 'coat', tr: 'M1951 arazi ceketinin altına sıcak iç katmanlar giyilebiliyordu. Buna "katmanlı giyim sistemi" denir.', en: 'Warm layers could be worn under the M1951 field jacket. This is called a "layering system".' },
        { at: 'shoe', tr: 'Bu dönemin kahverengi botları, üstte iki tokalı bir manşetle kapanırdı.', en: 'The brown boots of this period closed with a two-buckle cuff at the top.' }
      ],
      quiz: [
        { q: { tr: 'Orduda ırk ayrımını kaldıran kararname hangi yıl imzalandı?', en: 'In which year was the order ending military segregation signed?' },
          o: { tr: ['1948', '1918', '1965'], en: ['1948', '1918', '1965'] }, a: 0,
          why: { tr: 'Başkanlık Kararnamesi 9981, 1948.', en: 'Executive Order 9981, 1948.' } },
        { q: { tr: 'Soğuğa karşı askerler nasıl giyindi?', en: 'How did soldiers dress against the cold?' },
          o: { tr: ['Katman katman', 'Tek kalın montla', 'Şortla'], en: ['In layers', 'In one thick coat', 'In shorts'] }, a: 0,
          why: { tr: 'Katmanlar arasındaki hava ısıyı tutar.', en: 'Air between layers holds in warmth.' } },
        { q: { tr: 'Bu dönemin botlarının üstü nasıl kapanırdı?', en: 'How did the top of these boots close?' },
          o: { tr: ['İki tokalı manşetle', 'Fermuarla', 'Cırt cırtla'], en: ['With a two-buckle cuff', 'With a zipper', 'With Velcro'] }, a: 0,
          why: { tr: 'Bu botlara "çift tokalı bot" denir.', en: 'They are called "double-buckle boots".' } }
      ]
    },
    {
      id: 'e1968', year: '1968',
      name: { tr: 'Piyade', en: 'Infantry' },
      war: { tr: 'Vietnam Savaşı', en: 'Vietnam War' },
      ground: 'jungle', props: 'jungle1968', sky: ['#b6dcc9', '#eef3df'],
      skin: '#d7a57c', hair: '#1c1510',
      parts: { hat: ['m1', 'mitchell'], jacket: 'jungle1968', trousers: 'cargo', boots: ['high', 0.78, 'jungle'], gear: ['webbelt', 'susp'] },
      palette: [
        { k: 'leaf', hex: C.leaf, n: { tr: 'Yaprak yeşili', en: 'Leaf green' } },
        { k: 'og107', hex: C.og107, n: { tr: 'Orman yeşili', en: 'Jungle green' } },
        { k: 'web', hex: C.web, n: { tr: 'Haki yeşil', en: 'Khaki green' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'leaf', coat: 'og107', sleeve: 'og107', trousers: 'og107', belt: 'web', shoe: 'black' },
      pose: { prop: 'map', stance: 'apart', arms: { L: { e: [166, 226], t: [172, 230], hand: 'hold', th: 1 }, R: { e: [234, 226], t: [228, 230], hand: 'hold', th: -1 } } },
      face: { hair: 'short', eyes: 'down', brows: 'raise', mouth: 'o' },
      patterns: { hat: 'mitchell' },
      lime: {
        tr: '1968, Vietnam Savaşı. Sıcak ve nemli ormanlar için hafif bir "orman üniforması" geliştirildi. Yağmur çiseliyor!',
        en: '1968, the Vietnam War. A light "jungle uniform" was made for hot, humid forests. It\'s drizzling!'
      },
      social: {
        tr: 'Vietnam, evlerde televizyondan geniş biçimde izlenen ilk savaş olarak bilinir. Yaklaşık 11.000 Amerikalı kadın bu savaşta, çoğu hemşire olarak görev yaptı.',
        en: 'Vietnam is known as the first war widely watched on television at home. About 11,000 American women served there, most of them as nurses.'
      },
      details: [
        { at: 'hat', tr: 'M1 kaskının üzerine bir yüzü yeşil, diğer yüzü kahverengi olan çift yüzlü bir kılıf takılırdı.', en: 'The M1 helmet wore a reversible cover: one side green, the other brown.' },
        { at: 'coat', tr: 'Orman ceketi hafif pamuklu kumaştandı ve göğüs cepleri eğikti; böylece teçhizat takılıyken bile açılabiliyordu.', en: 'The jungle jacket was light cotton with slanted chest pockets, easy to reach even while wearing gear.' },
        { at: 'shoe', tr: 'Orman botlarının yanları kanvastı ve suyu dışarı atan küçük delikleri vardı; böylece çabuk kururlardı.', en: 'Jungle boots had canvas sides and small drain holes, so they dried quickly.' }
      ],
      quiz: [
        { q: { tr: 'Orman botlarının kanvas yanları ne işe yarıyordu?', en: 'What were the canvas sides of jungle boots for?' },
          o: { tr: ['Çabuk kurumaya', 'Isınmaya', 'Ağır olmaya'], en: ['Drying quickly', 'Keeping warm', 'Being heavy'] }, a: 0,
          why: { tr: 'Deriye göre kanvas daha çabuk kurur.', en: 'Canvas dries faster than leather.' } },
        { q: { tr: 'Kask kılıfının özelliği neydi?', en: 'What was special about the helmet cover?' },
          o: { tr: ['Çift yüzlüydü', 'Işık saçıyordu', 'Metaldi'], en: ['It was reversible', 'It glowed', 'It was metal'] }, a: 0,
          why: { tr: 'Bir yüzü yeşil, diğer yüzü kahverengiydi.', en: 'One side was green, the other brown.' } },
        { q: { tr: 'Vietnam\'da görev yapan Amerikalı kadınların çoğu hangi görevdeydi?', en: 'What job did most American women in Vietnam do?' },
          o: { tr: ['Hemşire', 'Pilot', 'Aşçı'], en: ['Nurse', 'Pilot', 'Cook'] }, a: 0,
          why: { tr: 'Çoğu askeri hastanelerde çalıştı.', en: 'Most worked in military hospitals.' } }
      ]
    },
    {
      id: 'e1991', year: '1991',
      name: { tr: 'Çöl Askeri', en: 'Desert Soldier' },
      war: { tr: 'Körfez Savaşı', en: 'Gulf War' },
      ground: 'sand', props: 'desert1991', sky: ['#f5d7a1', '#fbeed6'],
      skin: '#8a5a3c', hair: '#1c140e', female: true,
      parts: { hat: 'pasgt', jacket: 'dbdu1991', trousers: 'cargo', boots: ['high', 0.78], gear: 'lbe' },
      palette: [
        { k: 'sand', hex: C.sand, n: { tr: 'Çöl kumu', en: 'Desert sand' } },
        { k: 'helm', hex: C.helm, n: { tr: 'Zeytin yeşili', en: 'Olive drab' } },
        { k: 'tan', hex: C.tan, n: { tr: 'Açık kahve', en: 'Tan' } }
      ],
      roles: { hat: 'sand', coat: 'sand', sleeve: 'sand', trousers: 'sand', belt: 'helm', shoe: 'tan' },
      patterns: { hat: 'chocchip', coat: 'chocchip', sleeve: 'chocchip', trousers: 'chocchip' },
      pose: { stance: 'relaxL', arms: { L: { e: [146, 150], t: [174, 118], hand: 'flat', rot: -98, th: -1 }, R: { t: [232, 248], hand: 'relax' } } },
      face: { hair: 'bun', eyes: 'far', brows: 'flat', mouth: 'smirk', lashes: true },
      lime: {
        tr: '1991, Körfez Savaşı (Çöl Fırtınası Harekâtı). Çölde göze batmamak için kum renkli, desenli üniformalar giyildi. Boyamayı bitirince deseni göreceksin!',
        en: '1991, the Gulf War (Operation Desert Storm). Sand-colored patterned uniforms helped soldiers blend into the desert. Finish painting to see the pattern!'
      },
      social: {
        tr: 'Bu harekâtta 40.000\'den fazla kadın asker görev aldı. Bu, o güne kadarki en büyük kadın asker katılımlarından biriydi.',
        en: 'More than 40,000 women served in this operation, one of the largest deployments of women soldiers up to that time.'
      },
      details: [
        { at: 'hat', tr: 'PASGT kaskı "Kevlar" adlı çok güçlü bir malzemeden yapılmıştı ve çelik kasklardan daha iyi koruyordu.', en: 'The PASGT helmet was made of a very strong material called Kevlar and protected better than steel helmets.' },
        { at: 'coat', tr: 'Altı renkli çöl deseni, üzerindeki küçük siyah-beyaz lekeler yüzünden "çikolata parçacıklı" diye anıldı.', en: 'The six-color desert pattern was nicknamed "chocolate chip" because of its small black-and-white spots.' },
        { at: 'shoe', tr: 'Kum renkli çöl botları sıcak iklim için daha hafif ve havadardı.', en: 'Tan desert boots were lighter and cooler for hot climates.' }
      ],
      quiz: [
        { q: { tr: 'Altı renkli çöl deseninin lakabı neydi?', en: 'What was the six-color desert pattern\'s nickname?' },
          o: { tr: ['Çikolata parçacıklı', 'Kaplan', 'Kar tanesi'], en: ['Chocolate chip', 'Tiger', 'Snowflake'] }, a: 0,
          why: { tr: 'Küçük siyah-beyaz lekeler çikolata parçalarına benziyordu.', en: 'The small black-and-white spots looked like chocolate chips.' } },
        { q: { tr: 'PASGT kaskı hangi malzemedendi?', en: 'What was the PASGT helmet made of?' },
          o: { tr: ['Kevlar', 'Tahta', 'Alüminyum'], en: ['Kevlar', 'Wood', 'Aluminum'] }, a: 0,
          why: { tr: 'Kevlar hafif ama çok dayanıklı bir liftir.', en: 'Kevlar is a light but very strong fiber.' } },
        { q: { tr: 'Üniforma neden kum rengindeydi?', en: 'Why was the uniform sand-colored?' },
          o: { tr: ['Çevreye uyum sağlamak için', 'Moda olduğu için', 'Ucuz olduğu için'], en: ['To blend in with the surroundings', 'Because it was fashionable', 'Because it was cheap'] }, a: 0,
          why: { tr: 'Kamuflaj, çevreyle uyumlu renk ve desen demektir.', en: 'Camouflage means colors and patterns that match the surroundings.' } }
      ]
    },
    {
      id: 'e2007', year: '2007',
      name: { tr: 'Piyade', en: 'Infantry' },
      war: { tr: 'Irak ve Afganistan', en: 'Iraq and Afghanistan' },
      ground: 'sand', props: 'fob2007', sky: ['#f2dcae', '#fbf1dc'],
      skin: '#b07850', hair: '#20160f',
      parts: { hat: 'ach', jacket: 'acu2007', trousers: 'cargo', boots: ['high', 0.78], gear: 'iotv' },
      palette: [
        { k: 'ucp', hex: C.ucp, n: { tr: 'Gri-yeşil (UCP)', en: 'Gray-green (UCP)' } },
        { k: 'tanb', hex: C.tanb, n: { tr: 'Çöl kumu', en: 'Desert tan' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'ucp', coat: 'ucp', sleeve: 'ucp', collar: 'ucp', pocket: 'ucp', trousers: 'ucp', tpocket: 'ucp', vest: 'ucp', shoe: 'tanb', pad: 'black' },
      patterns: { hat: 'ucp', coat: 'ucp', sleeve: 'ucp', collar: 'ucp', pocket: 'ucp', trousers: 'ucp', tpocket: 'ucp', vest: 'ucp', vcollar: 'ucp', pouch: 'ucp' },
      pose: { stance: 'relaxR', arms: { L: { t: [168, 248], hand: 'relax' }, R: { t: [252, 128], hand: 'open', th: 1 } } },
      face: { hair: 'short', eyes: 'open', brows: 'up', mouth: 'smile' },
      lime: {
        tr: '2007! Askerler bilgisayarla tasarlanmış, küçük karelerden (piksellerden) oluşan desenli bir üniforma giyiyor: ACU. Gri, yeşil ve kum renklerini görüyor musun?',
        en: '2007! Soldiers wear a computer-designed pattern made of tiny squares (pixels): the ACU. Can you spot the gray, green and sand colors?'
      },
      social: {
        tr: 'UCP deseni çölde, ormanda ve şehirde aynı anda işe yarasın diye "evrensel" olarak tasarlandı ve içinde hiç siyah yoktu. Ancak testlerde ve sahada iyi gizlemediği görüldü. Ordu 2014\'te yerine OCP desenini seçti; UCP üniformaların kullanımı 2019\'da sona erdi.',
        en: 'The UCP pattern was designed to be "universal", working in desert, forest and city at once, and it had no black in it. But tests and field use showed it did not hide soldiers well. In 2014 the Army chose the OCP pattern to replace it, and UCP uniforms were retired in 2019.'
      },
      details: [
        { at: 'hat', tr: 'Gelişmiş Savaş Kaskı (ACH), üniformayla aynı desende bir kılıfla kaplanırdı.', en: 'The Advanced Combat Helmet (ACH) was covered with a cloth cover in the same pattern as the uniform.' },
        { at: 'pocket', tr: 'ACU\'da kol cepleri, isim bantları ve yamalar cırt cırtla (Velcro) takılırdı. Omuzdaki bayrak yaması ters durur; asker ilerlerken rüzgârda dalgalanıyormuş gibi görünsün diye.', en: 'On the ACU, sleeve pockets, name tapes and patches attached with hook-and-loop (Velcro). The shoulder flag faces backward, as if waving in the wind as the soldier moves forward.' },
        { at: 'vest', tr: 'Geliştirilmiş Dış Taktik Yelek (IOTV) 2007\'de kullanılmaya başlandı. Göğsü, sırtı, yanları ve boynu korurdu. Dizlerde de dizlik var.', en: 'The Improved Outer Tactical Vest (IOTV) came into use in 2007. It protected the chest, back, sides and neck. There are knee pads too.' }
      ],
      quiz: [
        { q: { tr: 'UCP deseninde hangi renk hiç yoktu?', en: 'Which color was missing from the UCP pattern?' },
          o: { tr: ['Siyah', 'Yeşil', 'Gri'], en: ['Black', 'Green', 'Gray'] }, a: 0,
          why: { tr: 'Tasarımcılar siyahın doğada az bulunduğunu düşündü.', en: 'The designers thought black is rarely found in nature.' } },
        { q: { tr: 'ACU\'da yamalar nasıl takılırdı?', en: 'How were patches attached on the ACU?' },
          o: { tr: ['Cırt cırtla', 'Zımbayla', 'Yapıştırıcıyla'], en: ['With Velcro', 'With staples', 'With glue'] }, a: 0,
          why: { tr: 'Cırt cırt sayesinde yamalar kolayca değiştirilebiliyordu.', en: 'Velcro made patches easy to change.' } },
        { q: { tr: 'UCP\'nin yerini hangi desen aldı?', en: 'Which pattern replaced UCP?' },
          o: { tr: ['OCP', 'Çikolata parçacıklı', 'Mitchell'], en: ['OCP', 'Chocolate chip', 'Mitchell'] }, a: 0,
          why: { tr: 'OCP bugün de kullanılıyor; oyunun son dönemine bak!', en: 'OCP is still used today; see the last era of the game!' } }
      ]
    },
    {
      id: 'e2020', year: '2020+',
      name: { tr: 'Günümüz Askeri', en: 'Today\'s Soldier' },
      war: { tr: 'Günümüz', en: 'Today' },
      ground: 'concrete', props: 'base2020', sky: ['#c4dbee', '#f3f1ea'],
      skin: '#c48a62', hair: '#2a1a10', female: true,
      parts: { hat: 'ach', jacket: 'ocp', trousers: 'cargo', boots: ['high', 0.78], gear: 'platecarrier' },
      palette: [
        { k: 'ocp', hex: C.ocp, n: { tr: 'OCP bej-yeşil', en: 'OCP tan-green' } },
        { k: 'ranger', hex: C.ranger, n: { tr: 'Ranger yeşili', en: 'Ranger green' } },
        { k: 'coyote', hex: C.coyote, n: { tr: 'Çakal kahvesi (coyote)', en: 'Coyote brown' } }
      ],
      roles: { hat: 'ocp', coat: 'ocp', sleeve: 'ocp', trousers: 'ocp', vest: 'ranger', shoe: 'coyote' },
      patterns: { hat: 'ocp', coat: 'ocp', sleeve: 'ocp', trousers: 'ocp' },
      pose: { arms: { L: { t: [180, 122], hand: 'flat' }, R: { t: [232, 248], hand: 'relax' } } },
      face: { hair: 'bun', eyes: 'open', brows: 'proud', mouth: 'smile', lashes: true, extra: ['sparkle'] },
      lime: {
        tr: 'Ve günümüz! Bugünün askerleri OCP adlı desenli üniformayı giyiyor. Bu desen ormanda da çölde de işe yarayacak şekilde tasarlandı.',
        en: 'And today! Soldiers now wear a patterned uniform called OCP. It was designed to work in both forests and deserts.'
      },
      social: {
        tr: '2016\'dan beri ABD ordusunda tüm görevler kadınlara açık. Üniformalar da artık farklı vücut yapılarına uygun kesimlerle üretiliyor.',
        en: 'Since 2016, all roles in the U.S. military have been open to women. Uniforms now also come in cuts for different body shapes.'
      },
      details: [
        { at: 'hat', tr: 'Gelişmiş savaş kaskının önündeki küçük bağlantı parçasına gece görüş cihazı takılabilir.', en: 'A night-vision device can be attached to the small mount on the front of the advanced combat helmet.' },
        { at: 'coat', tr: 'OCP (Operasyonel Kamuflaj Deseni) 2015\'te kabul edildi ve 2019\'dan itibaren tüm Kara Kuvvetleri\'nde standart oldu. Omuzdaki bayrak ters yönde durur, sanki ileri doğru dalgalanıyormuş gibi.', en: 'OCP (Operational Camouflage Pattern) was adopted in 2015 and became standard across the Army in 2019. The shoulder flag faces backward, as if waving forward.' },
        { at: 'vest', tr: 'Plaka taşıyıcı yelek koruyucu plakaları ve cepleri taşır. Üzerindeki şeritlere istenen cep takılabilir.', en: 'The plate carrier holds protective plates and pouches. Pouches can be attached to its webbing rows.' }
      ],
      quiz: [
        { q: { tr: 'Günümüz üniformasının desen adı nedir?', en: 'What is today\'s uniform pattern called?' },
          o: { tr: ['OCP', 'Mitchell', 'Çikolata parçacıklı'], en: ['OCP', 'Mitchell', 'Chocolate chip'] }, a: 0,
          why: { tr: 'Operasyonel Kamuflaj Deseni.', en: 'Operational Camouflage Pattern.' } },
        { q: { tr: 'Kaskın önündeki bağlantı ne için?', en: 'What is the mount on the front of the helmet for?' },
          o: { tr: ['Gece görüş cihazı', 'Fener', 'Anten'], en: ['Night-vision device', 'Flashlight', 'Antenna'] }, a: 0,
          why: { tr: 'Karanlıkta görmeyi sağlayan cihaz buraya takılır.', en: 'The device for seeing in the dark attaches here.' } },
        { q: { tr: 'OCP hangi yıldan itibaren tüm Kara Kuvvetleri\'nde standart oldu?', en: 'From which year was OCP standard across the Army?' },
          o: { tr: ['2019', '1991', '1944'], en: ['2019', '1991', '1944'] }, a: 0,
          why: { tr: '2015\'te kabul edildi, 2019\'da herkes için zorunlu oldu.', en: 'Adopted in 2015, required for everyone in 2019.' } }
      ]
    }
  ];

  // Yakından Bak noktalarının varsayılan konumları
  var HOT_POS = {
    hat: [200, 104], coat: [224, 212], vest: [196, 236], facing: [166, 245], belt: [218, 236],
    trousers: [212, 290], gaiter: [211, 328], shoe: [214, 362]
  };

  global.ERAS = ERAS;
  global.HOT_POS = HOT_POS;
})(window);
