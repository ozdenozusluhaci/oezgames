/* Dönem içerikleri — TR / EN  (Uniform Color: British Army History)
   Yeni dil eklemek için her {tr, en} nesnesine aynı anahtarla metin ekleyin (ör. de: '...'). */
(function (global) {
  'use strict';
  var C = {
    red: '#b33a3a', royal: '#2f4a8a', navy: '#2c3f73', white: '#f4efe3', black: '#2b2b2e', gray: '#9aa0a8', buff: '#dcc38c',
    wood: '#9a6b3f', yellow: '#e0b84a', wool: '#ddd2b6', greatcoat: '#7d8590', charcoal: '#45474f', tea: '#c8a46a',
    green: '#3f7a4a', dnavy: '#26335e', khaki: '#c7b27c', drab: '#8e7f62', sd: '#8a7b58', brown: '#7a4a2a', greyback: '#a8a294',
    helm: '#55603a', web: '#a39a6e', bd: '#8a7650', olive: '#74724a', rmgreen: '#3d6b45', dpm: '#8c8a5c',
    sand: '#d8c49a', tan: '#b08a5a', mtp: '#a59a72', coyote: '#8e7453'
  };

  var ERAS = [
    {
      id: 'b1704', year: '1704',
      name: { tr: 'Grenadiyer', en: 'Grenadier' },
      war: { tr: 'İspanya Veraset Savaşı', en: 'War of the Spanish Succession' },
      ground: 'grass', props: 'blenheim1704', sky: ['#bfe3f2', '#f7f1e3'],
      skin: '#f0c7a0', hair: '#4a3020',
      parts: { hat: 'mitre', jacket: 'coat1704', trousers: 'stockings', boots: ['shoes', 'buckle'], gear: ['crossbelts', 'box'] },
      palette: [
        { k: 'red', hex: C.red, n: { tr: 'Kırmızı', en: 'Red' } },
        { k: 'royal', hex: C.royal, n: { tr: 'Kraliyet mavisi', en: 'Royal blue' } },
        { k: 'white', hex: C.white, n: { tr: 'Beyaz', en: 'White' } },
        { k: 'gray', hex: C.gray, n: { tr: 'Gri', en: 'Gray' } },
        { k: 'buff', hex: C.buff, n: { tr: 'Güderi sarısı', en: 'Buff' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'royal', band: 'red', flap: 'red', tie: 'white', coat: 'red', pocket: 'red', sleeve: 'red', cuff: 'royal', trousers: 'royal', gaiter: 'gray', shoe: 'black', belt: 'buff', box: 'black' },
      pose: { stance: 'stand', arms: { L: { t: [182, 238], hand: 'fist' }, R: { t: [232, 248], hand: 'relax' } } },
      face: { hair: 'tied', eyes: 'open', brows: 'proud', mouth: 'smile' },
      lime: {
        tr: 'Merhaba, ben Lime! 1704\'teyiz, Blenheim Muharebesi\'nin yılı. İngiliz askerleri büyük kol kapaklı uzun kırmızı ceketler giyerdi. Bu grenadiyerin başındaki uzun bez şapkaya "mitre şapka" denir. Hadi boyayalım!',
        en: 'Hi, I\'m Lime! It\'s 1704, the year of the Battle of Blenheim. British soldiers wore long red coats with big cuffs. The tall cloth cap on this grenadier is called a "mitre cap". Let\'s paint!'
      },
      social: {
        tr: 'Bavyera\'daki Blenheim\'da Marlborough Dükü ve müttefiki Savoy Prensi Eugene büyük bir zafer kazandı. Kraliçe Anne, Marlborough\'ya bir saray yaptırması için arazi verdi; Dük sarayın adını Blenheim Sarayı koydu. Winston Churchill 1874\'te bu sarayda doğdu.',
        en: 'At Blenheim, in Bavaria, the Duke of Marlborough and his ally Prince Eugene of Savoy won a great victory. Queen Anne gave Marlborough land to build a palace, and he named it Blenheim Palace. Winston Churchill was born there in 1874.'
      },
      details: [
        { at: 'hat', tr: 'Mitre şapka: Grenadiyerler geniş kenarlı şapka yerine bu uzun bez şapkayı giyerdi. Geniş kenarın işlerine engel olduğu söylenir. Ön yüzü alayın renklerini taşırdı.', en: 'Mitre cap: grenadiers wore this tall cloth cap instead of a wide-brimmed hat. It is often said that a wide brim got in the way of their work. The front showed the regiment\'s colors.' },
        { at: 'cuff', tr: 'Büyük, geri kıvrık kol kapakları dönemin modasıydı. Rengi çoğu zaman ceketin astarıyla aynıydı ve alayları birbirinden ayırmaya yardım ederdi.', en: 'Big turned-back cuffs were the fashion of the time. Their color often matched the coat\'s lining, and it helped tell regiments apart.' },
        { at: 'coat', tr: 'Kırmızı ceket uzundu, neredeyse dizlere kadar inerdi. İngiliz askerleri 1645\'teki Yeni Model Ordu\'dan beri kırmızı giyiyordu; bu yüzden sonradan "redcoats" (kırmızı ceketliler) diye anıldılar.', en: 'The red coat was long, reaching almost to the knees. British soldiers had worn red since the New Model Army of 1645, which is why they were later nicknamed "redcoats".' }
      ],
      quiz: [
        { q: { tr: 'Grenadiyerin uzun bez şapkasının adı nedir?', en: 'What is the grenadier\'s tall cloth cap called?' },
          o: { tr: ['Mitre şapka', 'Bere', 'Kepi'], en: ['Mitre cap', 'Beret', 'Kepi'] }, a: 0,
          why: { tr: 'Mitre şapka, grenadiyerlerin kendine özgü şapkasıydı.', en: 'The mitre cap was the grenadiers\' special cap.' } },
        { q: { tr: 'Hangi saray bu muharebenin adını taşır?', en: 'Which palace is named after this battle?' },
          o: { tr: ['Blenheim Sarayı', 'Buckingham Sarayı', 'Topkapı Sarayı'], en: ['Blenheim Palace', 'Buckingham Palace', 'Topkapı Palace'] }, a: 0,
          why: { tr: 'Winston Churchill bu sarayda doğdu.', en: 'Winston Churchill was born there.' } },
        { q: { tr: 'Kırmızı ceketleri yüzünden İngiliz askerlerine sonradan hangi lakap takıldı?', en: 'Because of their red coats, what nickname did British soldiers later get?' },
          o: { tr: ['Redcoats (kırmızı ceketliler)', 'Bluecoats (mavi ceketliler)', 'Greencoats (yeşil ceketliler)'], en: ['Redcoats', 'Bluecoats', 'Greencoats'] }, a: 0,
          why: { tr: 'Kırmızı ceket, iki yüz yıldan uzun süre İngiliz askerinin simgesi oldu.', en: 'The red coat was the symbol of the British soldier for more than 200 years.' } }
      ]
    },
    {
      id: 'b1776', year: '1776',
      name: { tr: 'Redcoat', en: 'Redcoat' },
      war: { tr: 'Amerikan Bağımsızlık Savaşı', en: 'American War of Independence' },
      ground: 'grass', props: 'colony1776', sky: ['#c3e2f0', '#f6f0e2'],
      skin: '#f3cfae', hair: '#b5532a',
      parts: { hat: 'tricorne', jacket: 'coat1779', trousers: 'breeches', boots: 'shoes', gear: ['crossbelts', 'full'] },
      palette: [
        { k: 'red', hex: C.red, n: { tr: 'Kırmızı', en: 'Red' } },
        { k: 'navy', hex: C.navy, n: { tr: 'Lacivert', en: 'Dark blue' } },
        { k: 'white', hex: C.white, n: { tr: 'Beyaz', en: 'White' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } },
        { k: 'wood', hex: C.wood, n: { tr: 'Ahşap kahvesi', en: 'Wood brown' } }
      ],
      roles: { hat: 'black', coat: 'red', sleeve: 'red', vest: 'white', lining: 'white', facing: 'navy', cuff: 'navy', trousers: 'white', gaiter: 'black', shoe: 'black', belt: 'white', box: 'black', canteen: 'wood' },
      pose: { stance: 'relaxR', arms: { L: { t: [150, 126], hand: 'open', th: -1 }, R: { t: [226, 240], hand: 'fist' } } },
      face: { hair: 'tied', eyes: 'big', brows: 'up', mouth: 'grin', freckles: true },
      lime: {
        tr: '1776\'dayız ve Amerikan Bağımsızlık Savaşı başladı. İngiliz askerlerine parlak kırmızı ceketleri yüzünden "redcoat" (kırmızı ceketli) denirdi. Bu kez savaşın İngiliz tarafındayız. Hadi boyayalım!',
        en: 'It\'s 1776 and the American War of Independence has begun. British soldiers were called "redcoats" because of their bright red coats. This time we\'re on the British side. Let\'s paint!'
      },
      social: {
        tr: '1775\'te Virginia\'nın İngiliz valisi Lord Dunmore, isyancıların köleleştirdiği insanlardan İngiliz tarafına katılanlara özgürlük sözü verdi. Binlerce siyahi "Sadık" (Black Loyalist) İngiliz hatlarına kaçtı. Savaştan sonra birçoğu Kanada\'nın Nova Scotia bölgesine yerleşti; bazıları daha sonra Sierra Leone\'de Freetown şehrinin kurulmasına yardım etti.',
        en: 'In 1775, Virginia\'s British governor, Lord Dunmore, promised freedom to people enslaved by the rebels if they joined the British side. Thousands of Black Loyalists escaped to the British lines. After the war, many settled in Nova Scotia in Canada, and some later helped found the city of Freetown in Sierra Leone.'
      },
      details: [
        { at: 'hat', tr: 'Üç köşeli şapkanın (tricorne) kenarları beyaz şeritle süslenirdi. Yandaki siyah kurdele rozeti (kokart), İngiliz askerinin işaretiydi.', en: 'The edges of the tricorne hat were trimmed with white tape. The black ribbon rosette (cockade) on the side was the sign of a British soldier.' },
        { at: 'facing', tr: 'Yaka, göğüs kapakları ve kol ağızları alayın "facing" rengindeydi. Lacivert, "Kraliyet" unvanlı alayların rengiydi. Her alayın kendine özgü düğme ve şerit deseni de vardı.', en: 'The collar, lapels and cuffs were in the regiment\'s "facing" color. Dark blue was worn by regiments with the title "Royal". Each regiment also had its own button and lace pattern.' },
        { at: 'gaiter', tr: 'Siyah tozluklar ayakkabıdan dizin altına kadar düğmelenirdi. Uzun yürüyüşlerde çamurun ve taşların ayakkabıya girmesini önlerdi.', en: 'Black gaiters were buttoned from the shoe up to below the knee. They kept mud and stones out of the shoes on long marches.' }
      ],
      quiz: [
        { q: { tr: 'İngiliz askerlerine neden "redcoat" denirdi?', en: 'Why were British soldiers called "redcoats"?' },
          o: { tr: ['Kırmızı ceketleri yüzünden', 'Kızıl saçları yüzünden', 'Kırmızı bayrakları yüzünden'], en: ['Because of their red coats', 'Because of their red hair', 'Because of their red flags'] }, a: 0,
          why: { tr: 'Kırmızı ceket uzaktan bile tanınırdı.', en: 'The red coat could be recognized even from far away.' } },
        { q: { tr: '"Kraliyet" unvanlı alayların facing rengi neydi?', en: 'What was the facing color of "Royal" regiments?' },
          o: { tr: ['Lacivert', 'Sarı', 'Yeşil'], en: ['Dark blue', 'Yellow', 'Green'] }, a: 0,
          why: { tr: 'Diğer alaylar sarı, yeşil, güderi sarısı gibi renkler kullanırdı.', en: 'Other regiments used colors such as yellow, green or buff.' } },
        { q: { tr: 'Siyahi Sadıklar, Sierra Leone\'de hangi şehrin kurulmasına yardım etti?', en: 'Black Loyalists helped found which city in Sierra Leone?' },
          o: { tr: ['Freetown', 'Londra', 'Boston'], en: ['Freetown', 'London', 'Boston'] }, a: 0,
          why: { tr: 'Freetown, "özgür şehir" anlamına gelir ve bugün Sierra Leone\'nin başkentidir.', en: 'Freetown means "free town", and today it is the capital of Sierra Leone.' } }
      ]
    },
    {
      id: 'b1815', year: '1815',
      name: { tr: 'Hat Piyadesi', en: 'Line Infantry' },
      war: { tr: 'Napolyon Savaşları (Waterloo)', en: 'Napoleonic Wars (Waterloo)' },
      ground: 'grass', props: 'waterloo1815', sky: ['#c9e2ef', '#f4ecd8'],
      skin: '#e8b890', hair: '#6b4426',
      parts: { hat: 'belgic', jacket: 'coatee1815', trousers: 'straight', boots: 'shoes', gear: 'crossbelts' },
      palette: [
        { k: 'red', hex: C.red, n: { tr: 'Kırmızı', en: 'Red' } },
        { k: 'yellow', hex: C.yellow, n: { tr: 'Sarı', en: 'Yellow' } },
        { k: 'gray', hex: C.gray, n: { tr: 'Gri', en: 'Gray' } },
        { k: 'white', hex: C.white, n: { tr: 'Beyaz', en: 'White' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'black', visor: 'black', plume: 'white', coat: 'red', tail: 'red', sleeve: 'red', collar: 'yellow', cuff: 'yellow', trousers: 'gray', shoe: 'black', belt: 'white' },
      pose: { arms: { L: { t: [193, 248], behind: true }, R: { t: [207, 248], behind: true } } },
      face: { hair: 'short', eyes: 'open', brows: 'determined', mouth: 'smile', extra: ['sparkle'] },
      lime: {
        tr: '18 Haziran 1815, Belçika\'daki Waterloo Muharebesi! Wellington Dükü\'nün ordusu ve Prusya ordusu Napolyon\'u yendi. Bu asker "rahat" duruşta. Uzun ön yüzlü şapkasına bak!',
        en: '18 June 1815, the Battle of Waterloo in Belgium! The Duke of Wellington\'s army and the Prussian army defeated Napoleon. This soldier stands "at ease". Look at his shako with its tall front!'
      },
      social: {
        tr: 'Waterloo\'da Wellington\'ın ordusunun yalnızca üçte biri kadarı İngilizdi; geri kalanı Hollanda, Belçika ve Hannover, Braunschweig, Nassau gibi Alman devletlerinden geliyordu. Savaştan sonra orada savaşan her İngiliz askerine Waterloo Madalyası verildi. Bu, tüm rütbelere verilen ilk İngiliz madalyasıydı.',
        en: 'Only about a third of Wellington\'s army at Waterloo was British. The rest came from the Netherlands, Belgium and German states such as Hanover, Brunswick and Nassau. After the battle, every British soldier who fought there received the Waterloo Medal, the first British medal given to soldiers of every rank.'
      },
      details: [
        { at: 'hat', tr: '1812 model "Belgic" shako\'nun yüksek, sahte bir ön yüzü, pirinç bir plakası ve süs kordonları vardı. Fransız shako\'larından farklı olduğu için askerlerin ayırt edilmesini kolaylaştırdığı söylenir.', en: 'The 1812 "Belgic" shako had a tall false front, a brass plate and decorative cords. It is said that its different shape made British soldiers easier to tell apart from the French.' },
        { at: 'coat', tr: 'Kısa kırmızı cekete "coatee" denirdi. Göğüsteki beyaz şerit ilikler, her alayda farklı bir düzende dizilirdi.', en: 'The short red jacket was called a "coatee". The white lace loops across the chest were arranged in a different pattern in each regiment.' },
        { at: 'trousers', tr: 'Seferde askerler beyaz dizlik yerine gri pantolon giyerdi. Gri pantolon daha sıcak tutar ve kiri daha az gösterirdi.', en: 'On campaign, soldiers wore gray trousers instead of white breeches. They were warmer and did not show dirt so easily.' }
      ],
      quiz: [
        { q: { tr: 'Waterloo\'da İngiliz liderliğindeki orduyu kim yönetti?', en: 'Who led the British-led army at Waterloo?' },
          o: { tr: ['Wellington Dükü', 'Amiral Nelson', 'Kral Arthur'], en: ['The Duke of Wellington', 'Admiral Nelson', 'King Arthur'] }, a: 0,
          why: { tr: 'Yağmur çizmelerine İngilizcede onun adından "Wellington" denir!', en: 'Rain boots called "wellingtons" are named after him!' } },
        { q: { tr: 'Waterloo\'da savaşan tüm İngiliz askerlerine hangi madalya verildi?', en: 'Which medal was given to every British soldier who fought at Waterloo?' },
          o: { tr: ['Waterloo Madalyası', 'Viktorya Haçı', 'Nobel Ödülü'], en: ['The Waterloo Medal', 'The Victoria Cross', 'The Nobel Prize'] }, a: 0,
          why: { tr: 'Viktorya Haçı ancak 1856\'da kuruldu.', en: 'The Victoria Cross was not created until 1856.' } },
        { q: { tr: 'Seferde askerlerin pantolonu hangi renkti?', en: 'What color were the soldiers\' trousers on campaign?' },
          o: { tr: ['Gri', 'Pembe', 'Altın sarısı'], en: ['Gray', 'Pink', 'Gold'] }, a: 0,
          why: { tr: 'Gri yün pantolon, yıpranmaya ve kire daha dayanıklıydı.', en: 'Gray wool trousers coped better with wear and dirt.' } }
      ]
    },
    {
      id: 'b1854', year: '1854',
      name: { tr: 'Kaputlu Piyade', en: 'Infantry in Greatcoat' },
      war: { tr: 'Kırım Savaşı', en: 'Crimean War' },
      ground: 'snow', props: 'crimea1854', sky: ['#d7e3ee', '#f5f7fa'],
      skin: '#eec09a', hair: '#5a3a22',
      parts: { hat: 'balaclava', jacket: 'greatcoat1854', trousers: 'straight', boots: 'shoes', gear: 'crossbelts' },
      palette: [
        { k: 'wool', hex: C.wool, n: { tr: 'Krem yün', en: 'Cream wool' } },
        { k: 'greatcoat', hex: C.greatcoat, n: { tr: 'Kaput grisi', en: 'Greatcoat gray' } },
        { k: 'charcoal', hex: C.charcoal, n: { tr: 'Koyu gri', en: 'Dark gray' } },
        { k: 'white', hex: C.white, n: { tr: 'Beyaz', en: 'White' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'wool', coat: 'greatcoat', collar: 'greatcoat', sleeve: 'greatcoat', cuff: 'greatcoat', trousers: 'charcoal', shoe: 'black', belt: 'white' },
      pose: { prop: 'cup', arms: { L: { e: [170, 224], t: [189, 212], hand: 'hold', th: 1 }, R: { e: [230, 224], t: [211, 212], hand: 'hold', th: -1 } } },
      face: { hair: 'short', eyes: 'open', brows: 'worried', mouth: 'soft', beard: true, rednose: true, extra: ['breath', 'shiver'] },
      lime: {
        tr: '1854 kışı, Kırım\'dayız. İngiltere, Fransa ve Osmanlı Devleti, Rusya\'ya karşı müttefikti. Hava o kadar soğuktu ki askerler kalın kaputlar ve örgü başlıklar giydi, sakal bırakmalarına da izin verildi!',
        en: 'It\'s the winter of 1854 in Crimea. Britain, France and the Ottoman Empire were allies against Russia. It was so cold that soldiers wore thick greatcoats and knitted hoods, and they were even allowed to grow beards!'
      },
      social: {
        tr: 'Florence Nightingale ve hemşireleri, İstanbul Üsküdar\'daki Selimiye Kışlası\'nda hasta ve yaralı askerlere baktı. Geceleri elinde lambayla koğuşları dolaştığı için "Lambalı Kadın" diye anıldı. Jamaikalı hemşire ve iş kadını Mary Seacole da cepheye yakın bir yerde askerlerle ilgilendi.',
        en: 'Florence Nightingale and her nurses cared for sick and wounded soldiers at the Selimiye Barracks in Scutari (Üsküdar), Istanbul. She walked the wards at night with a lamp and became known as "The Lady with the Lamp". Mary Seacole, a Jamaican nurse and businesswoman, also looked after soldiers near the front.'
      },
      details: [
        { at: 'hat', tr: 'İngiltere\'deki aileler askerler için sıcak başlıklar ördü. Yıllar sonra bu örgü başlıklara, 1854\'teki Balaklava Muharebesi\'nden dolayı "balaklava" adı verildi.', en: 'Families in Britain knitted warm head coverings for the soldiers. Years later, knitted hoods like this were named "balaclavas" after the Battle of Balaclava in 1854.' },
        { at: 'coat', tr: 'Gri kaput askerin hem paltosu hem de geceleri battaniyesiydi. 1854-55\'in sert kışında herkese yetecek kadar sıcak giysi yoktu.', en: 'The gray greatcoat was the soldier\'s overcoat, and at night it was also his blanket. In the harsh winter of 1854–55, there were not enough warm clothes for everyone.' },
        { at: 'sleeve', tr: 'Bu savaştan kalan kelimeler: "Hırka" anlamındaki "cardigan" Lord Cardigan\'ın, omuz dikişsiz "raglan" kol da Lord Raglan\'ın adını taşır. İkisi de Kırım\'daki İngiliz komutanlardı.', en: 'Words from this war: the "cardigan" is named after Lord Cardigan, and the "raglan" sleeve after Lord Raglan. Both were British commanders in Crimea.' }
      ],
      quiz: [
        { q: { tr: 'Florence Nightingale hastane çalışmalarını nerede yaptı?', en: 'Where did Florence Nightingale do her hospital work?' },
          o: { tr: ['Üsküdar\'daki Selimiye Kışlası\'nda', 'Paris\'te', 'Moskova\'da'], en: ['At the Selimiye Barracks in Üsküdar', 'In Paris', 'In Moscow'] }, a: 0,
          why: { tr: 'Kışlada bugün onun adını taşıyan bir müze bulunur.', en: 'Today the barracks has a museum named after her.' } },
        { q: { tr: 'Lord Cardigan\'ın adını ne taşır?', en: 'What is named after Lord Cardigan?' },
          o: { tr: ['Örgü hırka (cardigan)', 'Bir gemi', 'Bir pasta'], en: ['A knitted jacket (cardigan)', 'A ship', 'A cake'] }, a: 0,
          why: { tr: 'Önü düğmeli örgü hırkaya İngilizcede "cardigan" denir.', en: 'A knitted jacket that buttons at the front is called a cardigan.' } },
        { q: { tr: 'Askerlerin sakal bırakmasına neden izin verildi?', en: 'Why were soldiers allowed to grow beards?' },
          o: { tr: ['Soğuğa karşı korunmak için', 'Bir yarışma için', 'Usturalar yasaklandığı için'], en: ['To protect against the cold', 'For a contest', 'Because razors were banned'] }, a: 0,
          why: { tr: 'Sakal yüzü dondurucu rüzgârdan korurdu.', en: 'A beard protected the face from freezing wind.' } }
      ]
    },
    {
      id: 'b1879', year: '1879',
      name: { tr: 'Piyade', en: 'Infantry' },
      war: { tr: 'İngiliz-Zulu Savaşı', en: 'Anglo-Zulu War' },
      ground: 'dirt', props: 'zulu1879', sky: ['#a9d8ee', '#fbefd2'],
      skin: '#d9a074', hair: '#3a2616',
      parts: { hat: ['pith', 'spike'], jacket: 'frock1879', trousers: 'leggings', boots: 'shoes', gear: ['webbelt', 'susp'] },
      palette: [
        { k: 'tea', hex: C.tea, n: { tr: 'Çay rengi', en: 'Tea brown' } },
        { k: 'red', hex: C.red, n: { tr: 'Kırmızı', en: 'Red' } },
        { k: 'green', hex: C.green, n: { tr: 'Yeşil', en: 'Green' } },
        { k: 'dnavy', hex: C.dnavy, n: { tr: 'Koyu lacivert', en: 'Dark navy' } },
        { k: 'white', hex: C.white, n: { tr: 'Beyaz', en: 'White' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'tea', visor: 'tea', band: 'tea', coat: 'red', sleeve: 'red', collar: 'green', cuff: 'green', trousers: 'dnavy', gaiter: 'black', shoe: 'black', belt: 'white', susp: 'white', pouch: 'white' },
      pose: { stance: 'relaxL', prop: 'hanky', arms: { L: { e: [150, 160], t: [174, 112], hand: 'fist' }, R: { t: [232, 248], hand: 'relax' } } },
      face: { hair: 'short', eyes: 'squint', brows: 'worried', mouth: 'wavy', mustache: 'walrus', hot: true, extra: ['sweat'] },
      lime: {
        tr: '1879, güney Afrika. Bu sıcakta İngiliz askerleri hâlâ kırmızı ceket giyiyordu! Beyaz kaskları güneşte parladığı için askerler onları çayla açık kahverengiye boyadı. Uff, ne sıcak!',
        en: 'It\'s 1879 in southern Africa. Even in this heat, British soldiers still wore red jackets! Their white helmets shone in the sun, so soldiers dyed them light brown with tea. Phew, it\'s hot!'
      },
      social: {
        tr: 'Kral Cetshwayo\'nun yönettiği Zulu Krallığı topraklarını cesurca savundu. İsandlwana\'da Zulu savaşçıları büyük bir İngiliz birliğini yendi. Aynı gün yaklaşık 150 asker Rorke\'s Drift\'teki küçük karakolu savundu ve bu savunma için 11 Viktorya Haçı verildi.',
        en: 'The Zulu Kingdom, led by King Cetshwayo, bravely defended its land. At Isandlwana, Zulu warriors defeated a large British force. On the same day, about 150 soldiers defended the small post at Rorke\'s Drift, and 11 Victoria Crosses were awarded for it.'
      },
      details: [
        { at: 'hat', tr: 'Beyaz "Dış Görev" kaskı başı güneşten korurdu. Uzaktan daha az görünsün diye askerler onu çayla açık kahverengiye boyardı.', en: 'The white Foreign Service helmet protected the head from the sun. To make it harder to see from far away, soldiers dyed it light brown with tea.' },
        { at: 'coat', tr: 'Kırmızı yün "frock" ceket, tören ceketinden daha bol ve sadeydi. Bu savaş, kırmızı ceketle yapılan son seferlerden biriydi; kırmızı ceketle yapılan son muharebe 1885\'teki Ginnis Muharebesi\'ydi.', en: 'The red wool "frock" was looser and plainer than a parade tunic. This was one of the last campaigns fought in red coats; the last battle in red coats was Ginnis in 1885.' },
        { at: 'trousers', tr: 'Pantolon, yanında ince kırmızı bir şerit olan koyu laciverttendi. Siyah deri tozluklar bacakları dikenlerden ve taşlardan korurdu.', en: 'The trousers were dark navy with a thin red stripe down the side. Black leather leggings protected the legs from thorns and stones.' }
      ],
      quiz: [
        { q: { tr: 'Askerler beyaz kaskları nasıl daha az görünür yaptı?', en: 'How did soldiers make their white helmets harder to see?' },
          o: { tr: ['Çayla boyayarak', 'Altına boyayarak', 'Çiçeklerle süsleyerek'], en: ['By dyeing them with tea', 'By painting them gold', 'By covering them with flowers'] }, a: 0,
          why: { tr: 'Açık kahverengi, kuru otların ve toprağın rengine benzer.', en: 'Light brown looks like dry grass and earth.' } },
        { q: { tr: 'Rorke\'s Drift savunması için kaç Viktorya Haçı verildi?', en: 'How many Victoria Crosses were awarded for Rorke\'s Drift?' },
          o: { tr: ['11', '1', '100'], en: ['11', '1', '100'] }, a: 0,
          why: { tr: 'Viktorya Haçı, İngiliz ordusunun en yüksek cesaret nişanıdır.', en: 'The Victoria Cross is the British Army\'s highest award for bravery.' } },
        { q: { tr: '1860\'tan 1916\'ya kadar İngiliz askerleri ne bırakmak zorundaydı?', en: 'From 1860 to 1916, what did British soldiers have to grow?' },
          o: { tr: ['Bıyık', 'Uzun saç', 'Uzun tırnak'], en: ['A moustache', 'Long hair', 'Long fingernails'] }, a: 0,
          why: { tr: 'Yönetmeliğe göre çene tıraş edilir ama üst dudak tıraş edilmezdi!', en: 'The rules said the chin was shaved, but not the upper lip!' } }
      ]
    },
    {
      id: 'b1899', year: '1899',
      name: { tr: 'Hakili Piyade', en: 'Infantry in Khaki' },
      war: { tr: 'İkinci Boer Savaşı', en: 'Second Boer War' },
      ground: 'dirt', props: 'veld1899', sky: ['#b3dbef', '#fbf0d6'],
      skin: '#f0c39a', hair: '#8a5a32',
      parts: { hat: 'pith', jacket: 'frock1899', trousers: 'puttees', boots: 'shoes', gear: 'bandolier' },
      palette: [
        { k: 'khaki', hex: C.khaki, n: { tr: 'Haki', en: 'Khaki' } },
        { k: 'drab', hex: C.drab, n: { tr: 'Toprak grisi', en: 'Drab' } },
        { k: 'buff', hex: C.buff, n: { tr: 'Güderi sarısı', en: 'Buff' } },
        { k: 'brown', hex: C.brown, n: { tr: 'Kahverengi', en: 'Brown' } }
      ],
      roles: { hat: 'khaki', visor: 'khaki', band: 'drab', coat: 'khaki', collar: 'khaki', pocket: 'khaki', sleeve: 'khaki', trousers: 'khaki', gaiter: 'drab', shoe: 'brown', belt: 'buff', bandolier: 'brown' },
      pose: { stance: 'relaxL', arms: { L: { e: [146, 150], t: [174, 118], hand: 'flat', rot: -98, th: -1 }, R: { t: [232, 248], hand: 'relax' } } },
      face: { hair: 'short', eyes: 'squint', brows: 'flat', mouth: 'smirk', mustache: 'handlebar' },
      lime: {
        tr: '1899, Güney Afrika. Hoşça kal kırmızı ceket, merhaba haki! Haki renkli üniformalar tozlu toprakla kaynaşıyordu. Bu asker parlak güneşte elini gözüne siper etmiş.',
        en: '1899, South Africa. Goodbye red coats, hello khaki! Khaki uniforms blended in with the dusty ground. This soldier is shading his eyes from the bright sun.'
      },
      social: {
        tr: 'O yıllarda Güney Afrika\'da genç bir avukat olan Mahatma Gandhi, yaralı askerleri sedyeyle taşıyan yaklaşık 1.100 Hintli gönüllüden oluşan bir ambulans birliği örgütledi. Mafeking kuşatmasında Robert Baden-Powell, yerel gençleri haberci olarak görevlendirdi; bu deneyim ona daha sonra İzcilik hareketini kurmak için ilham verdi.',
        en: 'Mahatma Gandhi, then a young lawyer in South Africa, organized an ambulance corps of about 1,100 Indian volunteers who carried wounded soldiers on stretchers. During the Siege of Mafeking, Robert Baden-Powell used local boys as messengers; this later inspired him to start the Scout movement.'
      },
      details: [
        { at: 'coat', tr: '"Haki" kelimesi Farsça ve Urduca "toz, toprak" anlamına gelen "hâk" sözcüğünden gelir. İngiliz askerleri hakiyi daha önce Hindistan\'da kullanmıştı; bu savaşta herkesin üniforması oldu.', en: 'The word "khaki" comes from a Persian and Urdu word meaning "dust" or "earth". British troops had used khaki in India before; in this war it became everyone\'s uniform.' },
        { at: 'hat', tr: 'Dış Görev kaskı haki bir kılıfla örtülürdü. Etrafına "puggaree" denen bir kumaş şerit sarılırdı.', en: 'The Foreign Service helmet wore a khaki cover. A cloth band called a "puggaree" was wound around it.' },
        { at: 'gaiter', tr: 'Bacaklara sarılan uzun yün şeritlere "puttee" (dolak) denir. Bu kelime Hintçede "bant, sargı" anlamına gelen "patti" sözcüğünden gelir.', en: 'The long wool strips wound around the legs are called "puttees". The word comes from the Hindi word "patti", meaning "bandage".' }
      ],
      quiz: [
        { q: { tr: '"Haki" kelimesinin asıl anlamı nedir?', en: 'What does the word "khaki" originally mean?' },
          o: { tr: ['Toz, toprak', 'Çimen', 'Kar'], en: ['Dust or earth', 'Grass', 'Snow'] }, a: 0,
          why: { tr: 'Haki, toprak rengine benzediği için bu adı aldı.', en: 'Khaki got its name because it looks like the color of earth.' } },
        { q: { tr: 'Gandhi\'nin gönüllüleri ne yaptı?', en: 'What did Gandhi\'s volunteers do?' },
          o: { tr: ['Yaralıları sedyeyle taşıdı', 'Saray inşa etti', 'Tren kullandı'], en: ['Carried the wounded on stretchers', 'Built a palace', 'Drove trains'] }, a: 0,
          why: { tr: 'Sedyeciler yaralıları savaş alanından tedavi yerine taşırdı.', en: 'Stretcher-bearers carried the wounded from the battlefield to where they could be treated.' } },
        { q: { tr: 'Baden-Powell daha sonra hangi hareketi kurdu?', en: 'Which movement did Baden-Powell later start?' },
          o: { tr: ['İzcilik', 'Olimpiyatlar', 'Kızılhaç'], en: ['The Scouts', 'The Olympics', 'The Red Cross'] }, a: 0,
          why: { tr: 'Kızılhaç\'ı 1863\'te Henry Dunant kurmuştu.', en: 'The Red Cross was founded by Henry Dunant in 1863.' } }
      ]
    },
    {
      id: 'b1915', year: '1915',
      name: { tr: 'Yaz Üniformalı Piyade', en: 'Infantry in Summer Kit' },
      war: { tr: 'Çanakkale Savaşı', en: 'Gallipoli Campaign' },
      ground: 'dirt', props: 'gallipoli1915', sky: ['#a7d6f0', '#fbf1d8'],
      skin: '#d89a6a', hair: '#2a1d13',
      parts: { hat: 'sdcap', jacket: 'shirt1915', trousers: 'shorts', boots: 'shoes', gear: 'webbelt' },
      palette: [
        { k: 'khaki', hex: C.khaki, n: { tr: 'Haki', en: 'Khaki' } },
        { k: 'greyback', hex: C.greyback, n: { tr: 'Gri flanel', en: 'Gray flannel' } },
        { k: 'drab', hex: C.drab, n: { tr: 'Toprak grisi', en: 'Drab' } },
        { k: 'web', hex: C.web, n: { tr: 'Açık haki', en: 'Pale khaki' } },
        { k: 'brown', hex: C.brown, n: { tr: 'Kahverengi', en: 'Brown' } }
      ],
      roles: { hat: 'khaki', flap: 'khaki', visor: 'brown', coat: 'greyback', collar: 'greyback', sleeve: 'greyback', cuff: 'greyback', trousers: 'khaki', gaiter: 'drab', shoe: 'brown', belt: 'web', pouch: 'web' },
      pose: { prop: 'letter', arms: { L: { e: [168, 222], t: [180, 214], hand: 'hold', th: 1 }, R: { e: [232, 222], t: [220, 214], hand: 'hold', th: -1 } } },
      face: { hair: 'short', eyes: 'down', brows: 'up', mouth: 'soft', mustache: true, hot: true, extra: ['sweat'] },
      lime: {
        tr: '1915, Gelibolu Yarımadası. İngiliz ve müttefik askerler buraya çıkarma yaptı; Osmanlı askerleri de vatanlarını savundu. Yaz sıcağında pek çok İngiliz askeri gömlekle dolaştı ve pantolonunu keserek şort yaptı! Bu asker evden gelen mektubunu okuyor.',
        en: '1915, the Gallipoli Peninsula. British and Allied soldiers landed here, and Ottoman soldiers defended their homeland. In the summer heat, many British soldiers wore just their shirts and cut their trousers into shorts! This soldier is reading a letter from home.'
      },
      social: {
        tr: 'Avustralya ve Yeni Zelanda (ANZAC), Hindistan, Newfoundland ve Fransa\'dan askerler de savaştı. Mustafa Kemal gibi komutanların bulunduğu Osmanlı ordusu saldırıyı durdurdu ve müttefikler Ocak 1916\'da yarımadadan çekildi. Türkiye her yıl 18 Mart\'ı, Avustralya ve Yeni Zelanda 25 Nisan\'ı anar. Bugün bu topraklar barışın ve anmanın simgesidir.',
        en: 'Soldiers from Australia and New Zealand (the ANZACs), India, Newfoundland and France also fought here. The Ottoman army, with commanders such as Mustafa Kemal, stopped the attack, and the Allies left the peninsula in January 1916. Every year Turkey remembers 18 March, and Australia and New Zealand remember 25 April. Today the battlefields are a place of peace and remembrance.'
      },
      details: [
        { at: 'hat', tr: 'Askerler, enselerini güneşten korumak için yumuşak hizmet kepinin arkasına bir kumaş parçası dikerdi.', en: 'Soldiers sewed a piece of cloth to the back of their soft service cap to shade their necks from the sun.' },
        { at: 'coat', tr: 'Birçok asker kalın yün ceketini çıkarıp ordu flanel gömleğiyle, kolları sıvanmış olarak dolaşırdı.', en: 'Many soldiers took off their thick wool tunics and wore their army flannel shirts with the sleeves rolled up.' },
        { at: 'trousers', tr: 'Yün pantolonlar çok sıcak geldiği için askerler onları keserek şort yaptı. İçme suyu azdı ve gemilerle getirilmesi gerekiyordu.', en: 'Wool trousers were far too hot, so soldiers cut them into shorts. Drinking water was scarce and had to be brought in by ship.' }
      ],
      quiz: [
        { q: { tr: 'Askerler pantolonlarından ne yaptı?', en: 'What did soldiers make from their trousers?' },
          o: { tr: ['Şort', 'Şapka', 'Çanta'], en: ['Shorts', 'Hats', 'Bags'] }, a: 0,
          why: { tr: 'Gelibolu\'nun yaz sıcağı çok bunaltıcıydı.', en: 'The Gallipoli summer heat was exhausting.' } },
        { q: { tr: 'Müttefikler Gelibolu\'dan ne zaman ayrıldı?', en: 'When did the Allies leave Gallipoli?' },
          o: { tr: ['Ocak 1916', 'Haziran 1915', 'Aralık 1920'], en: ['January 1916', 'June 1915', 'December 1920'] }, a: 0,
          why: { tr: 'Çıkarmadan yaklaşık sekiz buçuk ay sonra çekildiler.', en: 'They left about eight and a half months after the landings.' } },
        { q: { tr: 'Türkiye Çanakkale Deniz Zaferi\'ni hangi gün anar?', en: 'On which day does Turkey remember the naval victory at Çanakkale?' },
          o: { tr: ['18 Mart', '1 Ocak', '23 Nisan'], en: ['18 March', '1 January', '23 April'] }, a: 0,
          why: { tr: '18 Mart 1915\'te müttefik donanması Çanakkale Boğazı\'nı geçemedi. 23 Nisan ise Ulusal Egemenlik ve Çocuk Bayramı\'dır!', en: 'On 18 March 1915, the Allied fleet failed to break through the Dardanelles strait. (23 April is Turkey\'s Children\'s Day!)' } }
      ]
    },
    {
      id: 'b1916', year: '1916',
      name: { tr: 'Tommy', en: 'Tommy' },
      war: { tr: 'Birinci Dünya Savaşı (Somme)', en: 'World War I (the Somme)' },
      ground: 'mud', props: 'somme1916', sky: ['#cfd3d6', '#ece6d8'],
      skin: '#6b4430', hair: '#1a120c',
      parts: { hat: 'brodie', jacket: 'sd1902', trousers: 'puttees', boots: 'shoes', gear: 'p08' },
      palette: [
        { k: 'helm', hex: C.helm, n: { tr: 'Kask yeşili', en: 'Helmet green' } },
        { k: 'sd', hex: C.sd, n: { tr: 'Haki yün', en: 'Khaki wool' } },
        { k: 'web', hex: C.web, n: { tr: 'Açık haki', en: 'Pale khaki' } },
        { k: 'brown', hex: C.brown, n: { tr: 'Kahverengi', en: 'Brown' } }
      ],
      roles: { hat: 'helm', coat: 'sd', collar: 'sd', pocket: 'sd', patch: 'sd', sleeve: 'sd', trousers: 'sd', gaiter: 'sd', belt: 'web', susp: 'web', pouch: 'web', shoe: 'brown' },
      pose: { stance: 'relaxR', arms: { L: { e: [168, 223], t: [183, 204], hand: 'thumb', th: 1 }, R: { t: [232, 248], hand: 'relax' } } },
      face: { hair: 'short', eyes: 'wink', brows: 'up', mouth: 'grin', mustache: 'small' },
      lime: {
        tr: '1916, Fransa\'daki Somme Muharebesi. İngiliz askerlerine "Tommy" lakabı takılmıştı. Çelik kaska bak: 1915\'te İngiltere\'de tasarlanan Brodie kaskı!',
        en: '1916, the Battle of the Somme in France. British soldiers were nicknamed "Tommies". Look at the steel helmet: it\'s the Brodie helmet, designed in Britain in 1915!'
      },
      social: {
        tr: 'Profesyonel futbolcu Walter Tull, Somme\'da savaştı ve 1917\'de İngiliz Ordusu\'ndaki ilk siyahi piyade subaylarından biri oldu. Hindistan, Karayipler, Afrika, Kanada, Avustralya ve Yeni Zelanda gibi İngiliz İmparatorluğu\'nun dört bir yanından askerler Birinci Dünya Savaşı\'nda görev yaptı.',
        en: 'Walter Tull, a professional footballer, fought at the Somme, and in 1917 he became one of the first Black infantry officers in the British Army. Soldiers from all over the British Empire, including India, the Caribbean, Africa, Canada, Australia and New Zealand, served in the First World War.'
      },
      details: [
        { at: 'hat', tr: 'Brodie kaskının patenti 1915\'te John Leopold Brodie tarafından alındı. Askerler ona "teneke şapka" derdi. Nisan 1916\'da ilk kez bir muharebede bütün askerler tarafından giyildi.', en: 'The Brodie helmet was patented by John Leopold Brodie in 1915. Soldiers called it the "tin hat". In April 1916, it was worn by every soldier in a battle for the first time.' },
        { at: 'coat', tr: '1902 Hizmet Üniforması haki yündendi; dört cebi ve aşağı kıvrık bir yakası vardı. Omuzlardaki ek kumaş parçaları ceketin daha uzun dayanmasını sağlardı.', en: 'The 1902 Service Dress was made of khaki wool, with four pockets and a fold-down collar. Extra cloth patches on the shoulders made it last longer.' },
        { at: 'pouch', tr: '1908 model teçhizat deri değil, dokuma pamuktan yapılmıştı. Bu yüzden daha hafifti ve ağırlığı vücuda daha iyi dağıtıyordu.', en: 'The 1908 pattern equipment was made of woven cotton, not leather. This made it lighter, and it spread the weight across the body better.' }
      ],
      quiz: [
        { q: { tr: 'Birinci Dünya Savaşı\'nda İngiliz askerlerinin lakabı neydi?', en: 'What were British soldiers nicknamed in World War I?' },
          o: { tr: ['Tommy', 'Doughboy', 'Poilu'], en: ['Tommies', 'Doughboys', 'Poilus'] }, a: 0,
          why: { tr: '"Doughboy" Amerikan, "Poilu" ise Fransız askerlerinin lakabıydı.', en: '"Doughboys" were American soldiers and "Poilus" were French soldiers.' } },
        { q: { tr: 'Çelik kaskı kim tasarladı?', en: 'Who designed the steel helmet?' },
          o: { tr: ['John Leopold Brodie', 'Florence Nightingale', 'Walter Tull'], en: ['John Leopold Brodie', 'Florence Nightingale', 'Walter Tull'] }, a: 0,
          why: { tr: 'Kask, yukarıdan düşen parçalara karşı başı korurdu.', en: 'The helmet protected the head from things falling from above.' } },
        { q: { tr: 'Zorunlu bıyık kuralı ne zaman kaldırıldı?', en: 'When did the moustache rule end?' },
          o: { tr: ['Ekim 1916', '1700', '2000'], en: ['October 1916', '1700', '2000'] }, a: 0,
          why: { tr: 'Emri General Macready imzaladı; anlatılana göre aynı akşam berbere gidip bıyığını kestirdi.', en: 'The order was signed by General Macready, who reportedly went to the barber that same evening.' } }
      ]
    },
    {
      id: 'b1944', year: '1944',
      name: { tr: 'Piyade', en: 'Infantry' },
      war: { tr: 'İkinci Dünya Savaşı (D-Day)', en: 'World War II (D-Day)' },
      ground: 'grass', props: 'normandy1944', sky: ['#b9d8ec', '#f3eedf'],
      skin: '#f2c6a4', hair: '#c9a060',
      parts: { hat: 'mk3', jacket: 'bd1937', trousers: 'bd', boots: 'anklets', gear: 'p37' },
      palette: [
        { k: 'helm', hex: C.helm, n: { tr: 'Kask yeşili', en: 'Helmet green' } },
        { k: 'bd', hex: C.bd, n: { tr: 'Battledress hakisi', en: 'Battledress khaki' } },
        { k: 'web', hex: C.web, n: { tr: 'Açık haki', en: 'Pale khaki' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'helm', coat: 'bd', collar: 'bd', pocket: 'bd', sleeve: 'bd', trousers: 'bd', tpocket: 'bd', belt: 'web', susp: 'web', pouch: 'web', gaiter: 'web', shoe: 'black' },
      patterns: { hat: 'net' },
      pose: { stance: 'apart', arms: { L: { t: [142, 146], hand: 'point', th: -1 }, R: { t: [231, 248], hand: 'relax' } } },
      face: { hair: 'short', eyes: 'open', brows: 'determined', mouth: 'smile' },
      lime: {
        tr: '6 Haziran 1944, D-Day! İngiliz askerleri Fransa\'nın Normandiya kıyısında Gold ve Sword adlı plajlara çıktı. Üzerindeki üniformanın adı "battledress", yani savaş elbisesi.',
        en: '6 June 1944, D-Day! British soldiers landed on beaches called Gold and Sword in Normandy, France. The uniform he is wearing is called "battledress".'
      },
      social: {
        tr: 'Kanadalı askerler, iki İngiliz plajının arasındaki Juno plajına çıktı. Sword plajında gaydacı Bill Millin, komandolar kıyıya çıkarken gayda çaldı. 1945\'te Prenses Elizabeth, yani geleceğin Kraliçe II. Elizabeth\'i, kadınlardan oluşan Yardımcı Bölge Hizmeti\'nde (ATS) şoför ve tamirci olarak eğitim aldı.',
        en: 'Canadian soldiers landed at Juno Beach, between the two British beaches. On Sword Beach, piper Bill Millin played the bagpipes as commandos came ashore. In 1945, Princess Elizabeth, the future Queen Elizabeth II, trained as a driver and mechanic in the women\'s Auxiliary Territorial Service (ATS).'
      },
      details: [
        { at: 'hat', tr: 'D-Day\'de bazı askerler "kaplumbağa" lakaplı yeni Mk III kaskı giydi; birçoğu hâlâ daha yassı Mk II kaskı kullanıyordu. Üstündeki fileye kamuflaj için yaprak ve ot takılırdı.', en: 'On D-Day, some soldiers wore the new Mk III helmet, nicknamed the "turtle"; many still wore the flatter Mk II. Leaves and grass were tucked into the net for camouflage.' },
        { at: 'coat', tr: 'Battledress bluzu kısaydı, belde biterdi; böylece teçhizat üstüne düzgünce otururdu. Kalın ve sıcak yünden yapılmıştı.', en: 'The battledress blouse was short and ended at the waist, so equipment fitted neatly over it. It was made of thick, warm wool.' },
        { at: 'pouch', tr: '1937 model teçhizatta göğüste iki büyük "temel cep" (basic pouch) vardı. Pantolonun sol uyluğunda da büyük bir harita cebi bulunurdu.', en: 'The 1937 pattern equipment had two large "basic pouches" on the chest. The trousers had a big map pocket on the left thigh.' }
      ],
      quiz: [
        { q: { tr: 'D-Day\'deki İngiliz plajlarının adları neydi?', en: 'What were the British D-Day beaches called?' },
          o: { tr: ['Gold ve Sword', 'Omaha ve Utah', 'Kırmızı ve Mavi'], en: ['Gold and Sword', 'Omaha and Utah', 'Red and Blue'] }, a: 0,
          why: { tr: 'Omaha ve Utah Amerikan plajlarıydı.', en: 'Omaha and Utah were the American beaches.' } },
        { q: { tr: 'Bill Millin hangi çalgıyı çaldı?', en: 'Which instrument did Bill Millin play?' },
          o: { tr: ['Gayda', 'Piyano', 'Davul'], en: ['Bagpipes', 'Piano', 'Drums'] }, a: 0,
          why: { tr: 'Gayda, İskoçya\'nın geleneksel çalgısıdır.', en: 'The bagpipes are Scotland\'s traditional instrument.' } },
        { q: { tr: 'İngiliz savaş üniformasının adı neydi?', en: 'What was the British combat uniform called?' },
          o: { tr: ['Battledress', 'Eşofman', 'Toga'], en: ['Battledress', 'Tracksuit', 'Toga'] }, a: 0,
          why: { tr: 'Battledress 1930\'ların sonundan 1960\'lara kadar kullanıldı.', en: 'Battledress was worn from the late 1930s into the 1960s.' } }
      ]
    },
    {
      id: 'b1951', year: '1951',
      name: { tr: 'Piyade', en: 'Infantry' },
      war: { tr: 'Kore Savaşı', en: 'Korean War' },
      ground: 'snow', props: 'korea1951', sky: ['#d7e3ee', '#f5f7fa'],
      skin: '#e8b890', hair: '#8a5a32',
      parts: { hat: 'coldcap', jacket: ['smock', 'hood'], trousers: 'bd', boots: 'anklets', gear: 'p37' },
      palette: [
        { k: 'olive', hex: C.olive, n: { tr: 'Zeytin yeşili', en: 'Olive' } },
        { k: 'brown', hex: C.brown, n: { tr: 'Kahverengi', en: 'Brown' } },
        { k: 'web', hex: C.web, n: { tr: 'Açık haki', en: 'Pale khaki' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'olive', visor: 'olive', flap: 'brown', hood: 'olive', coat: 'olive', collar: 'olive', pocket: 'olive', sleeve: 'olive', trousers: 'olive', tpocket: 'olive', belt: 'web', susp: 'web', pouch: 'web', gaiter: 'web', shoe: 'black' },
      pose: { prop: 'map', stance: 'apart', arms: { L: { e: [166, 226], t: [172, 230], hand: 'hold', th: 1 }, R: { e: [234, 226], t: [228, 230], hand: 'hold', th: -1 } } },
      face: { hair: 'short', eyes: 'down', brows: 'worried', mouth: 'chatter', rednose: true, freckles: true, extra: ['breath', 'shiver'] },
      lime: {
        tr: '1951, Kore Savaşı. İlk kış dondurucu soğuktu ve İngiliz askerlerinin henüz yeterli kışlık giysisi yoktu. Amerikalı müttefikler onlara bunun gibi kulaklıklı sıcak şapkalar verdi. Brrr!',
        en: '1951, the Korean War. The first winter was freezing, and British soldiers did not yet have enough winter clothing. Their American allies gave them warm caps with ear flaps like this one. Brrr!'
      },
      social: {
        tr: 'Kore\'de birçok ülkeden askerler Birleşmiş Milletler bayrağı altında görev yaptı. Türkiye de cesaretiyle ünlenen bir tugay gönderdi. Nisan 1951\'de Gloucestershire Alayı ("Glosters") İmjin Nehri Muharebesi\'nde üç gün boyunca direndi.',
        en: 'Soldiers from many countries served in Korea under the flag of the United Nations. Turkey sent a brigade that became famous for its courage. In April 1951, the Gloucestershire Regiment ("the Glosters") held out for three days at the Battle of the Imjin River.'
      },
      details: [
        { at: 'flap', tr: 'Soğuk hava şapkasının kürklü kulaklıkları kulakları sıcak tutmak için aşağı indirilirdi. İlk kış Amerikalılar İngiliz askerlerine böyle şapkalar verdi.', en: 'The fur-lined flaps of the cold-weather cap folded down to keep the ears warm. In the first winter, the Americans supplied British soldiers with caps like this.' },
        { at: 'coat', tr: 'Rüzgâr geçirmez önlük (smock), kazak gibi sıcak katmanların üstüne giyilirdi. Katmanların arasında kalan hava vücut ısısını tutar.', en: 'The windproof smock was worn over warm layers such as jumpers. The air trapped between the layers holds in body heat.' },
        { at: 'gaiter', tr: 'Kısa kanvas tozluklar (anklet) botların üstüne iki kayışla bağlanır, kar ve çamurun içeri girmesini önlerdi.', en: 'Short canvas anklets were fastened over the boots with two straps, keeping snow and mud out.' }
      ],
      quiz: [
        { q: { tr: 'Kore\'de birçok ülke hangi bayrak altında savaştı?', en: 'Under which flag did many countries serve in Korea?' },
          o: { tr: ['Birleşmiş Milletler bayrağı', 'Olimpiyat bayrağı', 'Korsan bayrağı'], en: ['The United Nations flag', 'The Olympic flag', 'A pirate flag'] }, a: 0,
          why: { tr: 'Birleşmiş Milletler 1945\'te kuruldu.', en: 'The United Nations was founded in 1945.' } },
        { q: { tr: 'Hangi ülke Kore\'ye ünlü bir tugay gönderdi?', en: 'Which country sent a famous brigade to Korea?' },
          o: { tr: ['Türkiye', 'İzlanda', 'İsviçre'], en: ['Turkey', 'Iceland', 'Switzerland'] }, a: 0,
          why: { tr: 'Türk Tugayı Kunuri gibi muharebelerde büyük cesaret gösterdi.', en: 'The Turkish Brigade showed great courage in battles such as Kunu-ri.' } },
        { q: { tr: 'Kat kat giyinmek neden sıcak tutar?', en: 'Why do layers of clothing keep you warm?' },
          o: { tr: ['Aralarındaki hava ısıyı tutar', 'Ağır oldukları için', 'Renkli oldukları için'], en: ['The air between them holds the heat', 'Because they are heavy', 'Because they are colorful'] }, a: 0,
          why: { tr: 'Hava iyi bir yalıtkandır.', en: 'Air is a good insulator.' } }
      ]
    },
    {
      id: 'b1982', year: '1982',
      name: { tr: 'Deniz Komandosu', en: 'Royal Marine Commando' },
      war: { tr: 'Falkland Savaşı', en: 'Falklands War' },
      ground: 'grass', props: 'falklands1982', sky: ['#c4d6e2', '#eef1ee'],
      skin: '#f0c7a0', hair: '#3a2616',
      parts: { hat: 'beret', jacket: 'smock', trousers: 'cargo', boots: ['anklets', 'puttee'], gear: ['webbelt', 'susp'] },
      palette: [
        { k: 'rmgreen', hex: C.rmgreen, n: { tr: 'Komando yeşili', en: 'Commando green' } },
        { k: 'dpm', hex: C.dpm, n: { tr: 'DPM yeşili', en: 'DPM green' } },
        { k: 'olive', hex: C.olive, n: { tr: 'Zeytin yeşili', en: 'Olive' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'rmgreen', band: 'black', coat: 'dpm', collar: 'dpm', pocket: 'dpm', sleeve: 'dpm', trousers: 'dpm', tpocket: 'dpm', belt: 'olive', susp: 'olive', pouch: 'olive', gaiter: 'olive', shoe: 'black' },
      patterns: { coat: 'dpm', collar: 'dpm', pocket: 'dpm', sleeve: 'dpm', trousers: 'dpm', tpocket: 'dpm' },
      pose: { stance: 'apart', arms: { L: { t: [174, 240], hand: 'fist' }, R: { t: [226, 240], hand: 'fist' } } },
      face: { hair: 'short', eyes: 'open', brows: 'determined', mouth: 'grin', rednose: true },
      lime: {
        tr: '1982, soğuk Güney Atlantik\'teki Falkland Adaları. Kraliyet Deniz Piyadeleri ve paraşütçüler ağır yüklerle yaklaşık 90 kilometreyi üç günde yürüdü. Deniz piyadeleri bu yürüyüşe "yomp" der!',
        en: '1982, the Falkland Islands in the cold South Atlantic. Royal Marines and paratroopers marched about 90 kilometers in three days, carrying heavy loads. The Marines call this kind of march a "yomp"!'
      },
      social: {
        tr: 'Arjantin ile Birleşik Krallık arasındaki savaş Nisan\'dan Haziran 1982\'ye kadar 74 gün sürdü. İki taraftan da askerler ve üç Falkland Adalı hayatını kaybetti. Askerler gemilerle yaklaşık 13.000 kilometre yol aldı; bazıları Canberra gibi yolcu gemileriyle gitti.',
        en: 'The war between Argentina and the United Kingdom lasted 74 days, from April to June 1982. Soldiers on both sides, and three Falkland Islanders, lost their lives. Troops travelled about 13,000 kilometers by ship, some of them on passenger liners such as the Canberra.'
      },
      details: [
        { at: 'hat', tr: 'Kraliyet Deniz Piyadeleri yeşil bereyi ancak zorlu komando kursunu geçince kazanır. Bere rozeti sol gözün üstüne gelecek şekilde takılır.', en: 'Royal Marines earn their green beret only after passing the tough commando course. The badge is worn above the left eye.' },
        { at: 'coat', tr: 'DPM (Disruptive Pattern Material) kamuflajı 1960\'larda kullanılmaya başlandı. Avrupa kırsalına uyan siyah, kahverengi, yeşil ve kum rengi lekelerden oluşur.', en: 'DPM (Disruptive Pattern Material) camouflage came into use in the 1960s. It has black, brown, green and sand-colored patches that match the European countryside.' },
        { at: 'gaiter', tr: 'Botların bileklerine kısa dolaklar sarılırdı. Islak ve bataklık topraklarda ayakları kuru tutmak çok zordu.', en: 'Short puttees were wrapped around the tops of the boots. On the wet, boggy ground, keeping feet dry was very hard.' }
      ],
      quiz: [
        { q: { tr: 'Deniz piyadeleri ağır yükle uzun yürüyüşe ne der?', en: 'What do Royal Marines call a long march carrying heavy kit?' },
          o: { tr: ['Yomp', 'Jog', 'Skip'], en: ['A yomp', 'A jog', 'A skip'] }, a: 0,
          why: { tr: 'İngiliz Ordusu\'nun diğer birlikleri aynı yürüyüşe "tab" der.', en: 'Other parts of the British Army call the same kind of march a "tab".' } },
        { q: { tr: 'Falkland Savaşı ne kadar sürdü?', en: 'How long did the Falklands War last?' },
          o: { tr: ['74 gün', '7 yıl', '1 gün'], en: ['74 days', '7 years', '1 day'] }, a: 0,
          why: { tr: 'Savaş 2 Nisan\'da başlayıp 14 Haziran 1982\'de sona erdi.', en: 'It began on 2 April and ended on 14 June 1982.' } },
        { q: { tr: 'Deniz piyadeleri yeşil bereyi kazanmak için neyi geçmelidir?', en: 'What must Royal Marines pass to earn the green beret?' },
          o: { tr: ['Komando kursunu', 'Yemek sınavını', 'Yüzme yarışını'], en: ['The commando course', 'A cooking test', 'A swimming race'] }, a: 0,
          why: { tr: 'Kurs aylarca süren zorlu bir eğitimdir.', en: 'The course is months of tough training.' } }
      ]
    },
    {
      id: 'b1991', year: '1991',
      name: { tr: 'Çöl Faresi', en: 'Desert Rat' },
      war: { tr: 'Körfez Savaşı', en: 'Gulf War' },
      ground: 'sand', props: 'desert1991', sky: ['#f5d7a1', '#fbeed6'],
      skin: '#c48a62', hair: '#2a1a10', female: true,
      parts: { hat: 'pasgt', jacket: 'dpm1991', trousers: 'cargo', boots: ['high', 0.8], gear: 'lbe' },
      palette: [
        { k: 'sand', hex: C.sand, n: { tr: 'Çöl kumu', en: 'Desert sand' } },
        { k: 'olive', hex: C.olive, n: { tr: 'Zeytin yeşili', en: 'Olive' } },
        { k: 'tan', hex: C.tan, n: { tr: 'Açık kahve', en: 'Tan' } }
      ],
      roles: { hat: 'sand', coat: 'sand', collar: 'sand', pocket: 'sand', sleeve: 'sand', trousers: 'sand', tpocket: 'sand', belt: 'olive', susp: 'olive', pouch: 'olive', shoe: 'tan' },
      patterns: { hat: 'ddpm', coat: 'ddpm', collar: 'ddpm', pocket: 'ddpm', sleeve: 'ddpm', trousers: 'ddpm', tpocket: 'ddpm' },
      pose: { stance: 'relaxR', arms: { L: { t: [168, 248], hand: 'relax' }, R: { e: [254, 150], t: [226, 118], hand: 'flat', rot: 98, th: 1 } } },
      face: { hair: 'bun', eyes: 'open', brows: 'proud', mouth: 'smile', lashes: true },
      lime: {
        tr: '1991, Körfez Savaşı. "Çöl Fareleri" lakaplı İngiliz 7. Zırhlı Tugayı, Kuveyt\'in kurtarılmasına yardım etti. Rozetlerinde uzağa zıplayabilen küçük bir çöl hayvanı, jerboa (araptavşanı) var!',
        en: '1991, the Gulf War. Britain\'s 7th Armoured Brigade, nicknamed the "Desert Rats", helped free Kuwait. Their badge shows a jerboa, a little desert animal that can jump very far!'
      },
      social: {
        tr: '"Çöl Fareleri" lakabı İkinci Dünya Savaşı\'nda Kuzey Afrika\'da doğdu. 1991\'de kadın askerler Körfez\'de sağlıkçı, şoför ve muhabere uzmanı gibi pek çok görevde bulundu. İngiliz harekâtının adı Granby Harekâtı\'ydı.',
        en: 'The "Desert Rats" got their nickname in North Africa during the Second World War. In 1991, women served in the Gulf in many roles, such as medics, drivers and signallers. The British operation was called Operation Granby.'
      },
      details: [
        { at: 'hat', tr: 'Mk 6 kaskı çelikten değil, çok güçlü naylon liflerden yapılmıştı ve 1980\'lerde kullanılmaya başlandı. Üstüne çöl renginde bir kılıf geçirilirdi.', en: 'The Mk 6 helmet was made of very strong nylon fibers instead of steel and came into service in the 1980s. A desert-colored cover went over it.' },
        { at: 'coat', tr: 'Çöl DPM deseninde yalnızca iki renk vardı: kum zemin üzerinde açık kahverengi. Daha önceki dört renkli çöl deseni, bölgedeki bazı orduların da benzerini kullanması nedeniyle bırakılmıştı.', en: 'Desert DPM used just two colors: light brown on sand. An earlier four-color desert pattern was dropped, partly because some other armies in the region used similar ones.' },
        { at: 'sleeve', tr: 'Koldaki armada bir jerboa var. Jerboa, Kuzey Afrika\'da yaşayan, geceleri ortaya çıkan küçük bir kemirgendir. Tugayın jerboası yeşildir.', en: 'The badge on the sleeve shows a jerboa, a small rodent from North Africa that comes out at night. The brigade\'s jerboa is green.' }
      ],
      quiz: [
        { q: { tr: '"Çöl Fareleri"nin rozetinde hangi hayvan var?', en: 'Which animal is on the Desert Rats\' badge?' },
          o: { tr: ['Jerboa (araptavşanı)', 'Aslan', 'Kartal'], en: ['A jerboa', 'A lion', 'An eagle'] }, a: 0,
          why: { tr: 'Jerboa, uzun arka bacaklarıyla kanguru gibi zıplar.', en: 'With its long back legs, a jerboa hops like a kangaroo.' } },
        { q: { tr: '1991\'deki çöl deseninde kaç renk vardı?', en: 'How many colors did the 1991 desert pattern have?' },
          o: { tr: ['İki', 'On', 'Bir'], en: ['Two', 'Ten', 'One'] }, a: 0,
          why: { tr: 'Kum zemin ve açık kahverengi lekeler.', en: 'A sand background with light brown patches.' } },
        { q: { tr: 'İngiltere\'nin Körfez\'deki harekâtının adı neydi?', en: 'What was Britain\'s operation in the Gulf called?' },
          o: { tr: ['Granby Harekâtı', 'Çaydanlık Harekâtı', 'Gökkuşağı Harekâtı'], en: ['Operation Granby', 'Operation Teapot', 'Operation Rainbow'] }, a: 0,
          why: { tr: 'Adını 18. yüzyıldaki bir İngiliz komutandan, Granby Markisi\'nden alır.', en: 'It is named after an 18th-century British commander, the Marquess of Granby.' } }
      ]
    },
    {
      id: 'b2010', year: '2010',
      name: { tr: 'Gurka Piyadesi', en: 'Gurkha Rifleman' },
      war: { tr: 'Afganistan Savaşı', en: 'War in Afghanistan' },
      ground: 'sand', props: 'fob2007', sky: ['#f2dcae', '#fbf1dc'],
      skin: '#c9946a', hair: '#16100b',
      parts: { hat: 'ach', jacket: 'mtp2010', trousers: 'cargo', boots: ['high', 0.78], gear: 'iotv' },
      palette: [
        { k: 'mtp', hex: C.mtp, n: { tr: 'MTP bej-yeşil', en: 'MTP tan-green' } },
        { k: 'tan', hex: C.tan, n: { tr: 'Açık kahve', en: 'Tan' } },
        { k: 'black', hex: C.black, n: { tr: 'Siyah', en: 'Black' } }
      ],
      roles: { hat: 'mtp', coat: 'mtp', sleeve: 'mtp', collar: 'mtp', pocket: 'mtp', trousers: 'mtp', tpocket: 'mtp', vest: 'mtp', vcollar: 'mtp', pouch: 'mtp', shoe: 'tan', pad: 'black' },
      patterns: { hat: 'mtp', coat: 'mtp', sleeve: 'mtp', collar: 'mtp', pocket: 'mtp', trousers: 'mtp', tpocket: 'mtp', vest: 'mtp', vcollar: 'mtp', pouch: 'mtp' },
      pose: { stance: 'relaxR', arms: { L: { t: [168, 248], hand: 'relax' }, R: { t: [252, 128], hand: 'open', th: 1 } } },
      face: { hair: 'short', eyes: 'happy', brows: 'up', mouth: 'grin' },
      lime: {
        tr: '2010, Afganistan. Bu asker Nepalli bir Gurka. Bu yıl İngiliz askerlerine hem yeşil hem kumlu yerlerde işe yarayan yeni bir kamuflaj verilmeye başlandı: MTP. Bize el sallıyor!',
        en: '2010, Afghanistan. This soldier is a Gurkha from Nepal. This year British soldiers began to receive a new camouflage that works in both green and sandy places: MTP. He\'s waving at us!'
      },
      social: {
        tr: 'Nepalli Gurkalar 1815\'ten beri, yani 200 yılı aşkın süredir İngiliz Kraliyeti\'ne hizmet ediyor ve cesaretleriyle ünlüler. Fiji gibi Commonwealth (İngiliz Milletler Topluluğu) ülkelerinden gelen askerler de İngiliz Ordusu\'nda görev yapıyor.',
        en: 'Gurkhas from Nepal have served the British Crown since 1815, for more than 200 years, and they are famous for their courage. Soldiers from Commonwealth countries such as Fiji also serve in the British Army.'
      },
      details: [
        { at: 'coat', tr: 'MTP (Multi-Terrain Pattern, Çok Araziye Uygun Desen) ilk kez Mart 2010\'da Afganistan\'a giden askerlere verildi. MultiCam adlı bir Amerikan deseni temel alınarak geliştirildi.', en: 'MTP (Multi-Terrain Pattern) was first issued in March 2010 to soldiers going to Afghanistan. It was developed from an American pattern called MultiCam.' },
        { at: 'vest', tr: 'Osprey zırh yeleği göğsü ve sırtı sert plakalarla korurdu. Dizlikler de kayalık zeminde diz çökerken dizleri korurdu.', en: 'Osprey body armor protected the chest and back with hard plates. Knee pads protected the knees when kneeling on rocky ground.' },
        { at: 'pocket', tr: 'Kol cepleri, zırh yeleği giyilirken bile kolayca ulaşılabilsin diye üst kollara yerleştirilmişti.', en: 'The pockets were placed on the upper arms so they were easy to reach even when wearing body armor.' }
      ],
      quiz: [
        { q: { tr: 'Gurkalar hangi ülkeden gelir?', en: 'Which country do Gurkhas come from?' },
          o: { tr: ['Nepal', 'Norveç', 'Peru'], en: ['Nepal', 'Norway', 'Peru'] }, a: 0,
          why: { tr: 'Nepal, Himalaya dağlarında bir ülkedir.', en: 'Nepal is a country in the Himalaya mountains.' } },
        { q: { tr: '2010\'da gelen yeni kamuflajın adı nedir?', en: 'What is the new camouflage from 2010 called?' },
          o: { tr: ['MTP', 'DPM', 'Ekose'], en: ['MTP', 'DPM', 'Tartan'] }, a: 0,
          why: { tr: 'MTP, eski DPM desenlerinin yerini aldı.', en: 'MTP replaced the older DPM patterns.' } },
        { q: { tr: 'Gurkalar hangi yıldan beri İngiliz Kraliyeti\'ne hizmet ediyor?', en: 'Since which year have Gurkhas served the British Crown?' },
          o: { tr: ['1815', '1990', '1066'], en: ['1815', '1990', '1066'] }, a: 0,
          why: { tr: '2015\'te hizmetlerinin 200. yılı kutlandı.', en: 'Their 200th anniversary of service was celebrated in 2015.' } }
      ]
    },
    {
      id: 'b2020', year: '2020+',
      name: { tr: 'Günümüz Askeri', en: 'Today\'s Soldier' },
      war: { tr: 'Günümüz', en: 'Today' },
      ground: 'concrete', props: 'base2020', sky: ['#c4dbee', '#f3f1ea'],
      skin: '#6e4630', hair: '#1a120c', female: true,
      parts: { hat: 'ach', jacket: 'mtp2010', trousers: 'cargo', boots: ['high', 0.78], gear: 'platecarrier' },
      palette: [
        { k: 'mtp', hex: C.mtp, n: { tr: 'MTP bej-yeşil', en: 'MTP tan-green' } },
        { k: 'coyote', hex: C.coyote, n: { tr: 'Çakal kahvesi (coyote)', en: 'Coyote brown' } },
        { k: 'brown', hex: C.brown, n: { tr: 'Kahverengi', en: 'Brown' } }
      ],
      roles: { hat: 'mtp', coat: 'mtp', sleeve: 'mtp', collar: 'mtp', pocket: 'mtp', trousers: 'mtp', tpocket: 'mtp', vest: 'mtp', pouch: 'coyote', shoe: 'brown' },
      patterns: { hat: 'mtp', coat: 'mtp', sleeve: 'mtp', collar: 'mtp', pocket: 'mtp', trousers: 'mtp', tpocket: 'mtp', vest: 'mtp' },
      pose: { arms: { L: { t: [168, 248], hand: 'relax' }, R: { e: [232, 223], t: [217, 204], hand: 'thumb', th: -1 } } },
      face: { hair: 'bun', eyes: 'happy', brows: 'proud', mouth: 'grin', lashes: true, extra: ['sparkle'] },
      lime: {
        tr: 'Ve günümüz! İngiliz askerleri hâlâ MTP desenli üniforma giyiyor. Seller gibi acil durumlarda kendi ülkelerinde insanlara yardım da ediyorlar. Benimle zamanda yolculuk yaptığın için teşekkürler!',
        en: 'And today! British soldiers still wear the MTP pattern. They also help people at home in emergencies such as floods. Thank you for travelling through time with me!'
      },
      social: {
        tr: '2018\'den beri İngiliz Ordusu\'ndaki tüm görevler kadınlara açık. Askerler Birleşmiş Milletler\'in barışı koruma görevlerinde de yer alıyor.',
        en: 'Since 2018, every role in the British Army has been open to women. Soldiers also take part in United Nations peacekeeping missions.'
      },
      details: [
        { at: 'hat', tr: 'Bugünün kaskları hafif ama çok dayanıklı malzemelerden yapılır ve üniformayla aynı desende bir kumaş kılıfla örtülür.', en: 'Today\'s helmets are made of light but very strong materials and are covered with a cloth cover in the same pattern as the uniform.' },
        { at: 'vest', tr: 'Virtus, daha hafif yeni bir zırh ve yük taşıma sistemidir. Cepler her görevin ihtiyacına göre yer değiştirebilir.', en: 'Virtus is a newer, lighter system for body armor and carrying equipment. Its pouches can be moved around to suit each job.' },
        { at: 'shoe', tr: '2012\'den beri İngiliz askerleri siyah yerine kahverengi muharebe botları giyiyor.', en: 'Since 2012, British soldiers have worn brown combat boots instead of black ones.' }
      ],
      quiz: [
        { q: { tr: 'İngiliz Ordusu\'ndaki tüm görevler hangi yıldan beri kadınlara açık?', en: 'Since which year has every British Army role been open to women?' },
          o: { tr: ['2018', '1815', '1944'], en: ['2018', '1815', '1944'] }, a: 0,
          why: { tr: 'Son açılan görevler piyade ve Kraliyet Deniz Piyadeleri\'ydi.', en: 'The last roles to open were the infantry and the Royal Marines.' } },
        { q: { tr: 'Bugünkü İngiliz muharebe botları hangi renk?', en: 'What color are today\'s British combat boots?' },
          o: { tr: ['Kahverengi', 'Pembe', 'Beyaz'], en: ['Brown', 'Pink', 'White'] }, a: 0,
          why: { tr: 'Kahverengi botlar MTP desenine daha iyi uyar.', en: 'Brown boots go better with the MTP pattern.' } },
        { q: { tr: 'İngiliz askerleri bugün hangi kamuflajı giyiyor?', en: 'Which camouflage do British soldiers wear today?' },
          o: { tr: ['MTP', 'Çikolata parçacıklı', 'Ekose'], en: ['MTP', 'Chocolate chip', 'Tartan'] }, a: 0,
          why: { tr: 'MTP, 2010\'dan beri kullanılıyor.', en: 'MTP has been used since 2010.' } }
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
