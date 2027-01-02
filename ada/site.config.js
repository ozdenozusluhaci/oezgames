// =====================================================================
//  ÖZDEN STUDIO ADASI · AYAR DOSYASI  (site.config.js)
//  Sitedeki isimler, başlıklar, yazılar, oyunlar, kitaplar ve vitrin
//  bu dosyadadır. Kodlara dokunmadan yalnızca bu dosyayı değiştirin.
//  Kural: tırnak işaretleri (' ') ve satır sonlarındaki virgüller kalmalı.
//  {brand} yazan yere otomatik olarak marka adı gelir.
// =====================================================================

// ---- 1. MARKA ----
export const BRAND = {
  name: 'Özden Studio',          // bulutlardan inerken büyük yazan ad, üst köşedeki ad
  owner: 'Özden Öz Uslu',       // adın altındaki küçük satır
  email: 'info@ozdenozuslu.com',
  copyright: '© 2026 Özden Öz Uslu'
};

// ---- 2. YAZILAR (Türkçe ve İngilizce) ----
// Durak adları: village, library, vitrin, stage, atelier, station
export const TEXTS = {
  tr: {
    skip: 'Geç ⏭', home: '🏠 İstasyon', soundOn: '🔊 Ses açık', soundOff: '🔈 Ses kapalı',
    board: 'Kalkışlar', platform: 'Peron', tour: 'Ada Turu',
    next: 'Sıradaki durak: {s}', arrived: '{s} durağına hoş geldiniz.',
    welcome: '{brand} istasyonuna hoş geldiniz. Kalkış tablosundan gitmek istediğiniz yeri seçin.',
    village: 'Oyunlar', library: 'Öğrenme Köyü', stage: 'Sahne', atelier: 'Studio', station: 'İstasyon',
    carHint: 'Bilet gişesine geldiniz. Soldaki pano aileler için, sağdaki gençler ve yetişkinler için.',
    schoolHint: 'Öğrenme Köyü. Dinlenirken düşünmek, eğlenirken öğrenmek. Köy arabasına geçtiniz: bir bina seçin, araba sizi kapısına götürsün.', stripSchool: 'Öğrenme Köyü · bir yer seçin',
    college: 'Akademi & Kütüphane', collegeHint: 'Kolej binasındasınız: seminerlerim, kitaplarım ve bilimsel yayınlarım burada.', kidsCorner: 'Aile Köşesi', eduApps: 'Eğitim Uygulamaları', appsHint: 'Eğitim için hazırladığım uygulamalar.', garden: 'Duyu Bahçesi', chalk: 'Kara Tahta', cinT: 'Sinema', cinD: 'Köyün tatlı sineması: çizgi filmlerimizi seçin, dilinize dokunun, YouTube’da izleyin.', cinGo: 'Sinemaya gir', actT: 'Aktivite Kartları', actD: 'Doğadan kil tabaklar: yaprak, deniz kabuğu, kozalak ve taşla ebeveynle birlikte yapılacak 5 duyusal etkinlik. Basılabilir PDF.', snailT: 'Salyangozun Yolu', snailD: 'Çimlerde sonsuzluk işareti: salyangozu parmağınla sekiz biçimindeki patikada gezdir. İnce motor ve iki yön koordinasyonu için.', sandT: 'Kum Saati', sandD: 'Sakin köşe için yavaş akan, renk değiştiren kum. Bekleme, sıra bekleme ve sakinleşme anlarında 1, 2, 3 ya da 5 dakika.', chalkD: 'Tebeşirle matematik: 1’den 9’a sayılarla toplama, çıkarma, çarpma ve bölme. İstediğin işlemleri seç; ekran okuyucuyla da oynanır.', open: '▶ Aç',
    gardenText: 'Dokunarak, dinleyerek ve koklayarak gezilen bir bahçe: engelli çocuklar, gençler ve yaşlılar için hazırladığım çalışmalar burada olacak. Herkes girebilir, herkes gezebilir.',
    hotel: '🏰 MDO Hotel ★★★★★', fireplace: 'Kütüphanenin şöminesi çıtır çıtır yanıyor',
    stageHint: 'Sahneye hoş geldiniz: geçmiş gösterilerim, videolarım ve şarkılarım.', tabShows: 'Geçmiş Gösteriler', tabVideos: 'Videolar', tabSongs: 'Şarkılarım', songCredit: 'Söz ve müzik', lyricsBtn: 'Şarkı sözleri', cinema: 'Sinemaya git: çizgi filmlerimiz', ytTitle: 'YouTube kanalımdaki videolar',
    audio: 'Sesli Kütüphane', audioHint: 'Kulaklığı tak: sesli kitaplarım ve rehberlerim burada.', listenBtn: '🎧 Dinle', readBtn: '📖 Oku', secFree: 'Ücretsiz Oku', freeHint: 'Bu kitapları burada ücretsiz okuyabilirsin.', linkSoon: 'Bağlantı yakında eklenecek.', colorT: "Sembol Bahçesi · Boyama", colorD: "Basılabilir 12 kalın çizgili yatay A4 boyama sayfası: ev, ağaç, dinozor, at, köprü, kaplumbağa ve daha fazlası. Yetişkinler için kısa bir not içerir.", animalT: "Hayvanlar Âlemi · Boyama", animalD: "18 basılabilir, iri ve kalın çizgili yatay A4 boyama sayfası: kara hayvanları, deniz canlıları ve kuşlar. Az gören çocuklar için ipuçları ve pastel boya önerisi içerir.", musicT: "Müzik Kutusu", musicD: "Melodiyi dinle, notaları aynı sırayla çal.", breathT: "Nefes Balonu", breathD: "Balonla birlikte nefes al, sakinleş.", soundT: "Bu Ses Ne?", soundD: "Sesi dinle, ne olduğunu tahmin et.", gardenMore: "Yakında: ücretsiz aktivite ve boyama sayfaları.", buy: '🛒 Satın al', chooseStore: 'Hangi ülkenin Amazon mağazası?', ticket: 'Bilet Gişesi', boardL: 'Aile', boardR: 'Gençler & Yetişkinler', backPark: '⟵ Panoya dön',
    cats: { art: 'Sanat & Boyama', sim: 'Simülasyon & Bakım', adv: 'Macera & Gizem', puzzle: 'Bulmaca & Beceri' }, ageTag: '{a} yaş ve üzeri', gamesCount: '{n} oyun',
    stripTitle: 'Oyunlar',
    play: '▶ Oyna', backVillage: '⟵ Köye dön', backStation: '🏠 İstasyona dön',
    badge: '◉ Ekran okuyucuyla oynanabilir',
    getOff: '⏏ Burada in', keepGoing: 'Devam et ⏭',
    soon: {
      library: 'Kitaplarım burada olacak: rafta dokunduğunuz kitap açılacak, özetini ve satın alma bağlantısını göreceksiniz.',
      stage: 'Stand-up gösterilerim burada: perde açılacak, kısa videolar ve bilet bağlantısı olacak.',
      atelier: 'Benim hikâyem: psikolog, yazar ve yapay zekâyla oyun geliştiren bir tasarımcı. İletişim bilgileri burada olacak.'
    },
    soonTag: 'Yakında', tourEnd: 'Ada turu bitti. İstasyona döndük.', arrivingAt: '{g} kapısına geldiniz.',
    vitrin: 'Vitrin', capsule: 'Kristal kapsüle geçtiniz; kürenin içine gidiyoruz.',
    vitrinTitle: 'Vitrin · kristal küre', vitrinHint: 'Bir peteğe dokunun, içindeki öne gelsin.',
    libHint: 'Dev kitap açıldı. Bir bölüm seçin.',
    secKids: 'Çocuk Kitapları', secAdult: 'Yetişkin Kitapları', secSci: 'Bilimsel Yayınlar',
    free: 'Ücretsiz', paid: 'Ücretli', pdf: '⬇ PDF indir', buyVitrin: '💎 Vitrin\'de satın al', amazon: 'Amazon\'da', listen: '🎧 Sesli kitabı dinle',
    listenSoon: 'Sesli kitap yakında.',
    sample: 'Ücretsiz PDF\'ler ve bilimsel yayınlar yakında eklenecek.',
    emptySection: 'Bu bölüm yakında dolacak.',
    store: 'Mağazada', soonShort: 'Yakında', close: 'Kapat', back: '⟵ Geri',
    tabStory: 'Hikâyem', tabAcademy: 'Akademi', tabMail: 'Mektup Kutusu', tabMaking: 'Nasıl Üretiyorum', tabLinks: 'Bağlantılar', tabNews: 'Duyurular', tabContact: 'İletişim',
    studioHint: 'Atölyeme hoş geldiniz. Her köşe bir bölüm: şövale hikâyem, tezgâh nasıl ürettiğim, daktilo Mektup Kutusu, mantar pano duyurular, telefon iletişim ve bağlantılar.',
    making: "Benim için gelişim, herkesi aynı kalıba sokmak değil; her insanın kendine özgü potansiyelini ortaya çıkarabileceği koşulları tasarlamaktır. Çalışmalarımın temelinde beş gelişim katmanı yer alıyor:\n1. Engelleri ve ayrımcılığı fark etmek.\n2. Kendini tanımak ve bireysel potansiyelini geliştirmek.\n3. İletişimi ve insan ilişkilerini güçlendirmek.\n4. Liderlik ve kariyer gelişimini desteklemek.\n5. Verimli, sürdürülebilir ve kapsayıcı sistemler tasarlamak.\n\nBir kurumun başarısını yalnızca çalışanlarının bireysel performansıyla değil, onlara sunduğu çalışma ortamıyla birlikte değerlendiriyorum. Kişilerin yeteneklerine uygun görevlerde bulunması, kendilerini ifade edebilmeleri, karar süreçlerine katılmaları ve geliştiklerini hissedebilmeleri, sürdürülebilir başarının temelini oluşturuyor.\n\nBu yaklaşımı üniversite derslerimde, kurumlara özel eğitim programlarımda ve The Psychological Architecture of the Workplace kitap dizimde geliştiriyorum. Çünkü insanı anlamadan insanı yönetmenin, insanı anlamadan geleceği tasarlamanın mümkün olmadığına inanıyorum.",
    contactText: 'İş birliği, eğitim talebi, röportaj ya da sadece bir merhaba için bana yazabilirsiniz.',
    story: "Yaşamak bir sanattır. Tasarım gerektirir.\n\nPsikolog, sosyal antropolog, eğitimci ve yazar olarak otuz yılı aşkın süredir insanı, ilişkilerini ve içinde bulunduğu sistemleri anlamaya çalışıyorum. Üniversite eğitiminden iş yaşamına, bireysel gelişimden kurumsal dönüşüme uzanan çalışmalarımda psikoloji ile antropolojinin birikimini tasarımın yaratıcı gücüyle buluşturuyorum.\n\nUzmanlık alanlarım arasında iş yeri psikolojisi, çalışanların kariyer planlaması, liderlik gelişimi, kurum içi eğitim, ekip yönetimi, iletişim, erişilebilirlik ve kapsayıcılık bulunuyor. Yöneticilerin, çalışanların ve kurumların kendi potansiyellerini keşfedebilecekleri gelişim programları tasarlıyorum.\n\nKitaplarım, oyunlarım, eğitimlerim ve sahne çalışmalarım farklı alanlarda görünse de hepsinin ortak bir amacı var: İnsanların kendilerini ve birbirlerini daha iyi anlayabilecekleri yeni yollar açmak. Özden Studio, bu yolculuğun yaratıcı dünyası.",
    academy: 'Seminerler ve eğitimler: Engeller ve Ayrımcılıkla Mücadele, iletişim, liderlik, verimlilik ve lider akademisyen / lider öğretmen eğitimleri. Kurumunuz için eğitim talebini Mektup Kutusu\'ndan iletebilirsiniz.',
    mailIntro: 'Yorumunuzu, önerinizi ya da eğitim talebinizi yazın; doğrudan bana ulaşır. Yanıt istiyorsanız e-posta adresinizi de ekleyin.',
    sentOk: 'Teşekkürler! Mesajınız bana ulaştı.', mailEmpty: 'Lütfen önce mesajınızı yazın.',
    fName: 'Adınız', fMail: 'E-posta adresiniz', fMsg: 'Mesajınız', send: '✉ Gönder',
    sentDemo: 'Mesaj şu an gönderilemedi. Lütfen info@ozdenozuslu.com adresine yazın.',
    stageText: 'Stand-up gösterilerim burada olacak: "Mükemmel Babandır" ve "Aşkın Kanunu". Perde açılınca kısa videolar ve bilet bağlantıları çıkacak.'
  },
  en: {
    skip: 'Skip ⏭', home: '🏠 Station', soundOn: '🔊 Sound on', soundOff: '🔈 Sound off',
    board: 'Departures', platform: 'Platform', tour: 'Island Tour',
    next: 'Next stop: {s}', arrived: 'Welcome to {s}.',
    welcome: 'Welcome to {brand} station. Choose where to go on the departure board.',
    village: 'Games', library: 'Learning Village', stage: 'Stage', atelier: 'Studio', station: 'Station',
    carHint: 'You are at the ticket booth. The left board is for families, the right one for teens and adults.',
    schoolHint: 'Learning Village. Thinking while resting, learning while having fun. You are in the village car: pick a place and the car takes you to its door.', stripSchool: 'Learning Village · pick a place',
    college: 'Academy & Library', collegeHint: 'You are at the college: my seminars, books and research papers live here.', kidsCorner: "Children's Corner", eduApps: 'Learning Apps', appsHint: 'Apps I made for learning.', garden: 'Sensory Garden', chalk: 'Chalkboard', cinT: 'Cinema', cinD: 'The village’s little picture house: pick one of our cartoons, tap your language and watch on YouTube.', cinGo: 'Enter the cinema', actT: 'Activity Cards', actD: 'Clay dishes from nature: 5 sensory activities with leaves, shells, pinecones and stones to do with a parent. Printable PDF.', snailT: 'Snail Trail', snailD: 'An infinity sign on the grass: guide the snail along the figure-eight path with your finger. For fine motor skills and crossing the midline.', sandT: 'Sand Timer', sandD: 'Slow, colour-changing sand for the calm corner. 1, 2, 3 or 5 minutes for waiting, taking turns or calming down.', chalkD: 'Chalk maths: adding, subtracting, multiplying and dividing with numbers from 1 to 9. Choose the operations you like; works with a screen reader.', open: '▶ Open',
    gardenText: 'A garden to explore by touch, sound and scent: my work for disabled children, young people and older adults will live here. Everyone is welcome.',
    hotel: '🏰 MDO Hotel ★★★★★', fireplace: 'The library fire is crackling',
    stageHint: 'Welcome to the stage: my past shows, my videos and my songs.', tabShows: 'Past Shows', tabVideos: 'Videos', tabSongs: 'My Songs', songCredit: 'Words and music', lyricsBtn: 'Lyrics', cinema: 'Go to the Cinema: our cartoons', ytTitle: 'Videos from my YouTube channel',
    audio: 'Audio Library', audioHint: 'Put on the headphones: my audiobooks and guides are here.', listenBtn: '🎧 Listen', readBtn: '📖 Read', secFree: 'Read for Free', freeHint: 'You can read these books here for free.', linkSoon: 'Link coming soon.', colorT: "Symbol Garden · Colouring", colorD: "12 printable thick-line landscape A4 colouring pages: house, tree, dinosaur, horse, bridge, turtle and more. Includes a short note for adults.", animalT: "Animal Kingdom · Colouring", animalD: "18 printable landscape A4 colouring pages with big, bold outlines: land animals, sea creatures and birds. Includes tips for children with low vision.", musicT: "Music Box", musicD: "Listen to the tune and play the notes in the same order.", breathT: "Breathing Bubble", breathD: "Breathe along with the bubble and calm down.", soundT: "What’s That Sound?", soundD: "Listen and guess what it is.", gardenMore: "Coming soon: free activity and colouring pages.", buy: '🛒 Buy', chooseStore: 'Which country’s Amazon store?', ticket: 'Ticket Booth', boardL: 'Family', boardR: 'Teens & Adults', backPark: '⟵ Back to the board',
    cats: { art: 'Art & Painting', sim: 'Simulation & Care', adv: 'Adventure & Mystery', puzzle: 'Puzzle & Skill' }, ageTag: 'Ages {a}', gamesCount: '{n} games',
    stripTitle: 'Games',
    play: '▶ Play', backVillage: '⟵ Back to village', backStation: '🏠 Back to station',
    badge: '◉ Playable with a screen reader',
    getOff: '⏏ Get off here', keepGoing: 'Keep going ⏭',
    soon: {
      library: 'My books will live here: tap a book on the shelf to open it, read a summary and find where to buy it.',
      stage: 'My stand-up shows: the curtain opens on short clips and ticket links.',
      atelier: 'My story: a psychologist, author and game designer who builds with AI. Contact details will be here.'
    },
    soonTag: 'Coming soon', tourEnd: 'The island tour is over. We are back at the station.', arrivingAt: 'You have arrived at {g}.',
    vitrin: 'Showcase', capsule: 'You are in the crystal capsule, heading into the dome.',
    vitrinTitle: 'Showcase · crystal dome', vitrinHint: 'Tap a cell to bring what is inside to the front.',
    libHint: 'The giant book has opened. Choose a section.',
    secKids: 'Children\'s Books', secAdult: 'Books for Adults', secSci: 'Research Papers',
    free: 'Free', paid: 'Paid', pdf: '⬇ Download PDF', buyVitrin: '💎 Buy in the Showcase', amazon: 'On Amazon', listen: '🎧 Listen to the audiobook',
    listenSoon: 'Audiobook coming soon.',
    sample: 'Free PDFs and research papers are coming soon.',
    emptySection: 'This section is coming soon.',
    store: 'In the store', soonShort: 'Soon', close: 'Close', back: '⟵ Back',
    tabStory: 'My story', tabAcademy: 'Academy', tabMail: 'Mailbox', tabMaking: 'How I make things', tabLinks: 'Links', tabNews: 'News', tabContact: 'Contact',
    studioHint: 'Welcome to my studio. Each corner is a section: the easel is my story, the workbench how I make things, the typewriter the Mailbox, the corkboard my news and the telephone how to reach me.',
    making: "For me, growth does not mean forcing everyone into the same mould; it means designing the conditions in which each person can bring out their own potential. My work rests on five layers of development:\n1. Noticing barriers and discrimination.\n2. Knowing yourself and developing your own potential.\n3. Strengthening communication and human relationships.\n4. Supporting leadership and career growth.\n5. Designing productive, sustainable and inclusive systems.\n\nI judge an organisation’s success not only by the individual performance of its people but also by the working environment it offers them. People being in roles that fit their abilities, being able to express themselves, taking part in decisions and feeling that they are growing: this is the foundation of lasting success.\n\nI develop this approach in my university courses, in training programmes tailored to organisations and in my book series The Psychological Architecture of the Workplace. Because I believe you cannot manage people, or design the future, without understanding people.",
    contactText: 'Write to me about a collaboration, a training request, an interview or just to say hello.',
    story: "Living is an art. It takes design.\n\nAs a psychologist, social anthropologist, educator and author, I have spent more than thirty years trying to understand people, their relationships and the systems they live in. From university teaching to working life, from personal growth to organisational change, my work brings together psychology, anthropology and the creative power of design.\n\nMy fields include workplace psychology, career planning for employees, leadership development, in-house training, team management, communication, accessibility and inclusion. I design development programmes in which managers, employees and organisations can discover their own potential.\n\nMy books, games, trainings and stage work may look like different worlds, but they share one aim: opening new ways for people to understand themselves and each other. Özden Studio is the creative world of that journey.",
    academy: 'Seminars and trainings: combating barriers and discrimination, communication, leadership, productivity, and leader-academic / leader-teacher programmes. Request a training for your organisation through the Mailbox.',
    mailIntro: 'Write your comment, idea or training request; it comes straight to me. Add your email if you would like a reply.',
    sentOk: 'Thank you! Your message has reached me.', mailEmpty: 'Please write your message first.',
    fName: 'Your name', fMail: 'Your email', fMsg: 'Your message', send: '✉ Send',
    sentDemo: 'The message could not be sent right now. Please write to info@ozdenozuslu.com.',
    stageText: 'My stand-up shows will be here: "Mükemmel Babandır" and "Aşkın Kanunu". When the curtain opens you will find short clips and ticket links.'
  }
};

// ---- 3. OYUNLAR, KİTAPLAR, VİTRİN ----
// Oyunlarda board: 'L' sol pano (Çocuk & Aile), 'R' sağ pano (Gençler & Yetişkinler);
// cat: GAME_CATS içindeki kategori kimliği (color, hands, pets, time, discover, brain, mystery); age: '16+' gibi yaş etiketi
// Kitaplarda price: 'free' = ücretsiz, 'paid' = ücretli, 'soon' = yakında
// links: satış bağlantıları; pdf: ücretsiz PDF dosyasının adresi
export const GAMES = [
  { f: 'shelter-knight', board: 'L', cat: 'pets',  n: 'Shelter Knight', c: '#e98a4a', roof: '#a8502a', cover: 'covers/shelter-knight.jpg', a11y: true, e: '🐶',
    tr: 'Barınaktan bir köpek sahiplen: besle, yıka, eğit, parkta oyna.', en: 'Adopt a shelter dog: feed, bathe, train and play in the park.' },
  { f: 'bao', board: 'L', cat: 'brain',  n: 'BAO’s Ice Cream Sort', c: '#ff9fc4', roof: '#e0608f', cover: 'covers/bao.jpg', a11y: true, e: '🍦',
    tr: 'Dondurma toplarını doğru külahlara diz; tatlı bir bulmaca.', en: 'Sort the scoops into the right cones — a sweet puzzle.' },
  { f: 'little-skipper', board: 'L', cat: 'discover', age: '6+', n: 'Little Skipper', c: '#7fd3ef', roof: '#2f7fa8', a11y: true, e: '⛵',
    tr: 'Optimist teknesiyle yelken açmayı, rüzgârı okumayı ve kıyıları tanımayı öğren; rozetleri topla.', en: 'Learn to sail an Optimist, read the wind and get to know coastlines; collect badges.' },
  { f: 'magic-fingers', board: 'L', cat: 'discover', age: '2+', n: 'Curio and Magic Fingers', c: '#e9d7a8', roof: '#1f3a6b', cover: 'covers/magic-fingers.jpg', e: '🌸',
    tr: 'Beyaz kedi Curio ile çiçek bahçesinde parmakla iz sür, dokun, nefes al ve keşfet. 21 sayfa.', en: 'Trace, tap, breathe and discover in the flower garden with Curio the white kitten. 21 pages.' },
  { f: 'nail-spa-salon', board: 'L', cat: 'hands', age: '6+', n: 'Glory Nail & Spa Salon', c: '#f2a7c3', roof: '#c9567f', cover: 'covers/nail-spa-salon.jpg', e: '💅',
    tr: 'Üç boyutlu salonunda müşterilerine manikür, pedikür ve jakuzi keyfi sun.', en: 'Treat your customers to manicures, pedicures and a jacuzzi in your 3D salon.' },
  { f: 'chiki', board: 'L', cat: 'pets',  n: 'Chiki – My Talking Parrot', c: '#5fc46a', roof: '#2f8f45', cover: 'covers/chiki.jpg', a11y: true, e: '🦜',
    tr: 'Papağanını besle, onunla oyna ve ona konuşmayı öğret.', en: 'Feed your parrot, play with it and teach it to talk.' },
  { f: 'wipe-and-wander', board: 'L', cat: 'hands',  n: 'Wipe & Wander', c: '#4a6fa5', roof: '#2e4a75', cover: 'covers/wipe-and-wander.jpg', a11y: true, e: '🧽',
    tr: 'Dünyanın şirin odaları: temizlik oyunu.', en: 'Cozy rooms of the world: a cleaning game.' },
  { f: 'mend-and-wander', board: 'L', cat: 'hands',  n: 'Mend & Wander', c: '#c4643a', roof: '#8a3f20', cover: 'covers/mend-and-wander.jpg', a11y: true, e: '🔨',
    tr: 'Dünya evleri: küçük tamirlerle odaları canlandır.', en: 'World homes: bring rooms back to life with small repairs.' },
  { f: 'arkeon', board: 'R', cat: 'mystery', age: '12+',  n: 'ARKEON', c: '#c9a46a', roof: '#8a6a3a', e: '🏺',
    tr: 'Kazı yap, eserleri onar, kayıp yazıları çöz: sekiz bölüm.', en: 'Dig, restore and decipher lost scripts: eight chapters.' },
  { f: 'misket-mahallesi', board: 'L', cat: 'brain',  n: 'Marble Lane', c: '#8fb8e8', roof: '#4f7fbf', e: '🔵',
    tr: 'Mahallede misket oyunu: nişan al, vur, kazan.', en: 'Marbles in the neighbourhood: aim, flick, win.' },
  { f: 'american-uniforms', board: 'L', cat: 'time',  n: 'American Battle Uniforms', c: '#6c84b8', roof: '#3f5a8a', a11y: true, e: '🎨',
    tr: 'Sayılarla boyama: tarih boyunca Amerikan üniformaları.', en: 'Paint by numbers: American uniforms through history.' },
  { f: 'british-uniforms', board: 'L', cat: 'time',  n: 'British Battle Uniforms', c: '#c0392b', roof: '#7d241b', a11y: true, e: '💂',
    tr: 'Sayılarla boyama: İngiliz ordusu üniformaları.', en: 'Paint by numbers: British Army uniforms.' },
  { f: 'radio-atelier', board: 'L', cat: 'hands',  n: 'Radio Atelier', c: '#7a4a2a', roof: '#3a2414', e: '📻',
    tr: 'Atölyede on eski radyoyu temizle, onar ve bir istasyon yakala.', en: 'Clean, repair and tune ten vintage radios in a cozy workshop.' },
  { f: 'turkish-battle-uniforms', board: 'L', cat: 'time',  n: 'Turkish Battle Uniforms', c: '#2f6f8f', roof: '#1d4a60', a11y: true, e: '🎖️',
    tr: 'Sayılarla boyama: 1513’ten bugüne Türk askerlerinin üniformaları.', en: 'Paint by numbers: Turkish soldiers’ uniforms from 1513 to today.' },
  { f: 'night-express', board: 'R', cat: 'mystery', age: '16+',  n: 'Night Express', c: '#5b6b8c', roof: '#323d57', e: '🚆',
    tr: 'Durmayan bir trende dedektiflik.', en: 'Detective work on a train that never stops.' },
  { f: 'jury-room', board: 'R', cat: 'mystery', age: '16+',  n: 'Jury Room', c: '#b08a5a', roof: '#6e5232', e: '⚖️',
    tr: 'Jüriyi delillerle ikna et.', en: 'Win over the jury with evidence.' },
  { f: 'flow-atelier', board: 'L', cat: 'color',  n: 'Flow Atelier', c: '#7fb3d5', roof: '#3f7aa1', e: '🎨',
    tr: 'Boyayı akıt, kendi tablonu yap.', en: 'Pour paint and make your own painting.' },
  { f: 'sevimli-balikci', board: 'L', cat: 'brain',  n: 'Tiny Fisher', c: '#6fbfb0', roof: '#2f8577', e: '🎣',
    tr: 'Huzurlu bir balık tutma oyunu.', en: 'A cozy fishing game (in Turkish).' },
  { f: 'prenses-giydir', board: 'L', cat: 'color',  n: 'Princess Dress-Up', c: '#f2a7c3', roof: '#c25b85', e: '👑',
    tr: 'Prensesi giydir, kendi tarzını yarat.', en: 'Dress up the princess in your own style.' }
];
// Game categories for the two boards. To split a crowded category later, add child categories with parent: '<id>'
// and move games to the children; the boards show the new level by themselves.
export const GAME_CATS = [
  { id: 'color',    e: '🎨', tr: 'Renk Atölyesi',      en: 'Colour Studio',      de: 'Farbatelier',         es: 'Taller de color',        fr: 'Atelier des couleurs', it: 'Atelier dei colori',    nl: 'Kleurenatelier' },
  { id: 'hands',    e: '🔧', tr: 'Usta Eller',         en: 'Skilled Hands',      de: 'Geschickte Hände',    es: 'Manos expertas',         fr: 'Mains habiles',        it: 'Mani esperte',          nl: 'Handige handen' },
  { id: 'pets',     e: '🐾', tr: 'Sevimli Dostlar',    en: 'Furry & Feathered Friends', de: 'Tierfreunde', es: 'Amigos peludos',         fr: 'Amis à poils et à plumes', it: 'Amici pelosi',      nl: 'Dierenvrienden' },
  { id: 'time',     e: '⏳', tr: 'Zaman Yolculuğu',    en: 'Time Travel',        de: 'Zeitreise',           es: 'Viaje en el tiempo',     fr: 'Voyage dans le temps', it: 'Viaggio nel tempo',     nl: 'Tijdreis' },
  { id: 'discover', e: '🔭', tr: 'Keşfet ve Öğren',    en: 'Discover & Learn',   de: 'Entdecken & Lernen',  es: 'Descubre y aprende',     fr: 'Découvrir et apprendre', it: 'Scopri e impara',     nl: 'Ontdek & leer' },
  { id: 'brain',    e: '🧩', tr: 'Akıl ve Beceri',     en: 'Brain & Skill',      de: 'Köpfchen & Geschick', es: 'Ingenio y habilidad',    fr: 'Astuce et adresse',    it: 'Ingegno e abilità',     nl: 'Slim & handig' },
  { id: 'mystery',  e: '🕵️', tr: 'Gizem ve Macera',    en: 'Mystery & Adventure', de: 'Rätsel & Abenteuer', es: 'Misterio y aventura',    fr: 'Mystère et aventure',  it: 'Mistero e avventura',   nl: 'Mysterie & avontuur' },
];
export const GAMES_ADDRESS = '/games/';
export const AMAZON_AUTHOR = 'https://www.amazon.com/Ozden-Oz-Uslu/e/B0H3249H7G';
// Amazon mağazaları (ülke kodu, alan adı). Yeni ülke eklemek için bir satır yeter.
export const AMAZON_STORES = [['US','amazon.com'],['GB','amazon.co.uk'],['DE','amazon.de'],['FR','amazon.fr'],['ES','amazon.es'],['IT','amazon.it'],['NL','amazon.nl'],['CA','amazon.ca'],['AU','amazon.com.au'],['JP','amazon.co.jp']];
// SESLİ KÜTÜPHANE (dijital dinleme köşesi): listen = sesli kitap bağlantısı, pdf = PDF bağlantısı.
// b: 'en' = İngilizce kitaplar rafı, 'tr' = Türkçe kitaplar rafı, 'es' = İspanyolca kitaplar rafı. Yeni İngilizce sesli kitaplar 'en' ile eklenir.
export const AUDIO_SHELVES = { tr: ['İngilizce kitaplar', 'Türkçe kitaplar', 'İspanyolca kitaplar'], en: ['Books in English', 'Books in Turkish', 'Books in Spanish'], de: ['Englische Bücher', 'Türkische Bücher', 'Spanische Bücher'], es: ['Libros en inglés', 'Libros en turco', 'Libros en español'], fr: ['Livres en anglais', 'Livres en turc', 'Livres en espagnol'], it: ['Libri in inglese', 'Libri in turco', 'Libri in spagnolo'], nl: ['Engelse boeken', 'Turkse boeken', 'Spaanse boeken'] };
export const AUDIOBOOKS = [
  { n: 'The Secret of Luma Reef', b: 'en', e: '🎧', c: '#0f7c86', cover: 'covers/the-secret-of-luma-reef-audiobook.jpg',
    listen: '/kitaplik/the-secret-of-luma-reef-audiobook/', same: true,
    tr: 'The Tideglow Chronicles, Birinci Kitap. Luma Resifi’nin Sırrı’nın İngilizce sesli kitabı: 19 bölüm, yaklaşık 4 saat 40 dakika, yumuşak deniz müziği eşliğinde. Birinci bölüm herkese açık.',
    en: 'The Tideglow Chronicles, Book One. A family audiobook: 19 chapters, about 4 hours 40 minutes, with soft sea music. The first chapter is open to everyone.' },
  { n: 'The Courage Shard', b: 'en', e: '🎧', c: '#0f7c86', cover: 'covers/the-courage-shard-audiobook.jpg',
    listen: '/kitaplik/the-courage-shard-audiobook/', same: true,
    tr: 'The Tideglow Chronicles, İkinci Kitap. Cesaret Kristali’nin İngilizce sesli kitabı: 16 bölüm, yaklaşık 4 saat, serinin yumuşak deniz müziği eşliğinde. İlk bölümler herkese açık.',
    en: 'The Tideglow Chronicles, Book Two. A family audiobook: 16 chapters, about 4 hours, with the series’ soft sea music. The first chapters are open to everyone.' },
  { n: 'The Wonder Shard', b: 'en', e: '🎧', c: '#3b3a8f', cover: 'covers/the-wonder-shard-audiobook.jpg',
    listen: '/kitaplik/the-wonder-shard-audiobook/', same: true,
    tr: 'The Tideglow Chronicles, Üçüncü Kitap. Harikalar Kristali’nin İngilizce sesli kitabı: 17 bölüm, yaklaşık 3 saat 40 dakika, tek anlatıcı, müziksiz. İlk bölümler herkese açık.',
    en: 'The Tideglow Chronicles, Book Three. A family audiobook: 17 chapters, about 3 hours 40 minutes, one narrator, no music. The first chapters are open to everyone.' },
  { n: 'There’s No Need to Be Stupid · Audiobook', b: 'en', e: '🎧', c: '#b0392b', cover: 'covers/there-is-no-need-to-be-stupid-audiobook.jpg', listen: '/kitaplik/there-is-no-need-to-be-stupid-audiobook/',
    tr: 'Aptallığın Lüzumu Yok’un İngilizce sesli kitabı: 22 kısa bölüm, arkada dalga, rüzgâr ve kuş sesli sakin bir sahil fonu.',
    en: 'The English audiobook: 22 short chapters with a calm seaside soundscape of waves, wind and birds.' },
  { n: 'Özden Studio Podcast · Why Do Smart People Do Stupid Things?', b: 'en', e: '🎙️', c: '#1d4fa8', cover: 'covers/podcast-why-do-smart-people.jpg', listen: '/kitaplik/podcast-why-do-smart-people/',
    tr: 'İngilizce podcast: Aptallığın Lüzumu Yok kitabı üzerine 8 konuda 32 dakikalık bir sohbet, tam metniyle. Neşeli 432 Hz müzik eşliğinde.',
    en: 'An English podcast: a 32-minute conversation about the book in eight topics, with a full transcript and light, cheerful 432 Hz music.' },
  { n: 'WAKE', b: 'en', e: '🎧', c: '#0b1330', cover: 'covers/wake-audiobook.jpg',
    listen: '/kitaplik/wake-audiobook/', same: true,
    tr: 'Uyanık Yaşam Üçlemesi, Birinci Kitap: UYAN’ın İngilizce sesli kitabı. 20 bölüm, alıştırmalar ve kapanış düşünceleriyle; yaklaşık 3 saat 40 dakika, sakin bir fon müziği ve kuş sesleri eşliğinde. İlk bölüm herkese açık.',
    en: 'Book One of the Awake Life Trilogy: seeing your life clearly, making choices and designing it. 20 chapters with practices and reflections, about 3 hours 40 minutes, with calm music and birdsong. The first chapter is open to everyone.' },
  { n: 'The Vanishing Painter', b: 'en', e: '🎧', c: '#8b3a2e', cover: 'covers/the-vanishing-painter-audiobook.jpg',
    listen: '/kitaplik/the-vanishing-painter-audiobook/', same: true,
    tr: 'Curio & Lamu: The Art of Wonder, Birinci Kitap. Kaybolan Ressam’ın İngilizce sesli kitabı: kedi Curio ile köpek Lamu’nun İtalya’daki gizemi. 14 bölüm, yaklaşık 2 saat 50 dakika, müzik eşliğinde. Birinci bölüm herkese açık.',
    en: 'Curio & Lamu: The Art of Wonder, Book One. A family Italian mystery with Curio the cat and Lamu the dog: 14 chapters, about 2 hours 50 minutes, with music. The first chapter is open to everyone.' },
  { n: 'Luma Resifi’nin Sırrı', b: 'tr', e: '🎧', c: '#0f7c86', cover: 'covers/luma-resifinin-sirri-sesli-kitap.jpg',
    listen: '/kitaplik/luma-resifinin-sirri-sesli-kitap/', same: true,
    tr: 'Işıldayan Deniz Günlükleri, Birinci Kitap. Türkçe sesli kitap: 19 bölüm, yaklaşık 5 saat, çizgi filmin deniz müziği eşliğinde. Birinci bölüm herkese açık.',
    en: 'Tideglow Book One in Turkish. A family audiobook: 19 chapters, about 5 hours 20 minutes, with the cartoon’s sea music. The first chapter is open to everyone.' },
  { n: 'Harikalar Kristali', b: 'tr', e: '🎧', c: '#3b3a8f', cover: 'covers/harikalar-kristali-sesli-kitap.jpg',
    listen: '/kitaplik/harikalar-kristali-sesli-kitap/', same: true,
    tr: 'Işıldayan Deniz Günlükleri, Üçüncü Kitap. Türkçe aile sesli kitabı: 17 bölüm, yaklaşık 4 saat, tek anlatıcı, müziksiz. İlk bölümler herkese açık.',
    en: 'The Tideglow Chronicles, Book Three, in Turkish (The Wonder Shard). A family audiobook: 17 chapters, about 4 hours, one narrator, no music.' },
];
// ÜCRETSİZ OKU (kütüphane): pdf = okunacak dosya ya da bağlantı (ör. 'books/kitap.pdf').
export const FREE_READS = [
  { n: 'Cesaret Kristali', b: 'tr', e: '🐠', c: '#0f7c86', cover: 'covers/cesaret-kristali.jpg',
    read: '/kitaplik/cesaret-kristali/',
    tr: 'Işıldayan Deniz Günlükleri, İkinci Kitap. Mira, Bloo, Otti ve Sefi cesaretin yavaş, küçük ve paylaşılan bir şey olabileceğini öğreniyor. Aile için, 16 bölüm. Online okunur; PDF ve EPUB olarak indirilebilir.',
    en: 'The Tideglow Chronicles, Book Two, in Turkish (The Courage Shard). For families, 16 chapters. Read online, or download the PDF and EPUB.' },
  { n: 'Harikalar Kristali', b: 'tr', e: '🐠', c: '#3b3a8f', cover: 'covers/harikalar-kristali.jpg',
    read: '/kitaplik/harikalar-kristali/',
    tr: 'Işıldayan Deniz Günlükleri, Üçüncü Kitap. Mira, Bloo, Otti ve Sefi haritaların ötesinden gelen bir çağrının peşinde: merak ve henüz cevabı olmayan sorular. Aile için, 17 bölüm. Online okunur; PDF ve EPUB olarak indirilebilir.',
    en: 'The Tideglow Chronicles, Book Three, in Turkish (The Wonder Shard). For families, 17 chapters. Read online, or download the PDF and EPUB.' },
  { n: 'Tasarımın Psikolojisi', b: 'tr', e: '🎨', c: '#b5543c', cover: 'covers/tasarimin-psikolojisi.jpg',
    read: '/kitaplik/tasarimin-psikolojisi/',
    tr: 'Gördüğümüz mü, görmek istediğimiz mi? Moda, tekstil ve tasarım için okuma ve çalışma kitabı: algı, dikkat, renk, Gestalt, öğrenme ve kişi algısı. 18 bölüm, atölyeler ve renk-ışık laboratuvarı. Online okunur; PDF ve EPUB olarak indirilebilir.',
    en: 'The Turkish edition of The Psychology of Design: a reading and workbook on perception, attention, colour, Gestalt, learning and person perception. 18 chapters with workshops. Read online, or download the PDF and EPUB.' },
  { n: 'The Psychology of Design', b: 'en', e: '🎨', c: '#b5543c', cover: 'covers/the-psychology-of-design.jpg',
    read: '/kitaplik/the-psychology-of-design/',
    tr: 'Tasarımın Psikolojisi’nin İngilizce genişletilmiş baskısı: moda, tekstil ve tasarım için okuma ve çalışma kitabı. 18 bölüm, atölyeler ve renk-ışık laboratuvarı. Online okunur; PDF ve EPUB olarak indirilebilir.',
    en: 'What we see, or what we want to see? A reading and workbook for fashion, textile and design: perception, attention, colour, Gestalt, learning and person perception. 18 chapters with workshops and a colour and light laboratory. Read online, or download the PDF and EPUB.' },
  { n: 'The Secret of Luma Reef', b: 'en', e: '🐠', c: '#0f7c86', cover: 'covers/the-secret-of-luma-reef.jpg',
    read: '/kitaplik/the-secret-of-luma-reef/',
    tr: 'The Tideglow Chronicles, Birinci Kitap (İngilizce: Luma Resifi’nin Sırrı). Aile için, 19 bölüm. Online okunur; PDF ve EPUB olarak indirilebilir.',
    en: 'The Tideglow Chronicles, Book One. Mira, Bloo, Otti and Sefi meet and discover that friendship makes the reef glow. For families, 19 chapters. Read online, or download the PDF and EPUB.' },
  { n: 'The Courage Shard', b: 'en', e: '🐠', c: '#0f7c86', cover: 'covers/the-courage-shard.jpg',
    read: '/kitaplik/the-courage-shard/',
    tr: 'The Tideglow Chronicles, İkinci Kitap (İngilizce). Mira, Bloo, Otti ve Sefi cesaretin yavaş, küçük ve paylaşılan bir şey olabileceğini öğreniyor. Aile için, 16 bölüm. Online okunur; PDF ve EPUB olarak indirilebilir.',
    en: 'The Tideglow Chronicles, Book Two. Mira, Bloo, Otti and Sefi learn that courage can be slow, small and shared. For families, 16 chapters. Read online, or download the PDF and EPUB.' },
  { n: 'The Wonder Shard', b: 'en', e: '🐠', c: '#3b3a8f', cover: 'covers/the-wonder-shard.jpg',
    read: '/kitaplik/the-wonder-shard/',
    tr: 'The Tideglow Chronicles, Üçüncü Kitap (İngilizce). Mira, Bloo, Otti ve Sefi haritaların ötesinden gelen bir çağrının peşinde: merak ve henüz cevabı olmayan sorular. Aile için, 17 bölüm. Online okunur; PDF ve EPUB olarak indirilebilir.',
    en: 'The Tideglow Chronicles, Book Three. Mira, Bloo, Otti and Sefi follow a call beyond the maps, toward wonder and questions that do not have an answer yet. For families, 17 chapters. Read online, or download the PDF and EPUB.' },
  { n: 'El secreto del arrecife de Luma', b: 'es', e: '🐠', c: '#0f7c86', cover: 'covers/el-secreto-del-arrecife-de-luma.jpg',
    read: '/kitaplik/el-secreto-del-arrecife-de-luma/',
    tr: 'Işıldayan Deniz Günlükleri, Birinci Kitap (İspanyolca: Luma Resifi’nin Sırrı). Aile için, 19 bölüm. Online okunur; PDF ve EPUB olarak indirilebilir.',
    en: 'The Tideglow Chronicles, Book One, in Spanish (The Secret of Luma Reef). For families, 19 chapters. Read online, or download the PDF and EPUB.',
    es: 'Crónicas del mar resplandeciente, libro primero. Mira, Bloo, Otti y Sefi se conocen y descubren que la amistad hace brillar el arrecife. Para toda la familia, 19 capítulos. Se lee en línea; también en PDF y EPUB.' },
  { n: 'El cristal del valor', b: 'es', e: '🐠', c: '#0f7c86', cover: 'covers/el-cristal-del-valor.jpg',
    read: '/kitaplik/el-cristal-del-valor/',
    tr: 'Işıldayan Deniz Günlükleri, İkinci Kitap (İspanyolca: Cesaret Kristali). Aile için, 16 bölüm. Online okunur; PDF ve EPUB olarak indirilebilir.',
    en: 'The Tideglow Chronicles, Book Two, in Spanish (The Courage Shard). For families, 16 chapters. Read online, or download the PDF and EPUB.',
    es: 'Crónicas del mar resplandeciente, libro segundo. Mira, Bloo, Otti y Sefi aprenden que el valor puede ser lento, pequeño y compartido. Para toda la familia, 16 capítulos. Se lee en línea; también en PDF y EPUB.' },
  { n: 'El cristal del asombro', b: 'es', e: '🐠', c: '#3b3a8f', cover: 'covers/el-cristal-del-asombro.jpg',
    read: '/kitaplik/el-cristal-del-asombro/',
    tr: 'Işıldayan Deniz Günlükleri, Üçüncü Kitap (İspanyolca: Harikalar Kristali). Aile için, 17 bölüm. Online okunur; PDF ve EPUB olarak indirilebilir.',
    en: 'The Tideglow Chronicles, Book Three, in Spanish (The Wonder Shard). For families, 17 chapters. Read online, or download the PDF and EPUB.',
    es: 'Crónicas del mar resplandeciente, libro tercero. Mira, Bloo, Otti y Sefi siguen una llamada más allá de los mapas, hacia el asombro y las preguntas que aún no tienen respuesta. Para toda la familia, 17 capítulos. Se lee en línea; también en PDF y EPUB.' },
  { n: 'THINK', b: 'en', e: '💭', c: '#0d1a33', cover: 'covers/think.jpg',
    read: '/kitaplik/think/',
    tr: 'Uyanık Yaşam Üçlemesi’nin ikinci kitabı (İngilizce): zihninin emin olduğu şeyleri sorgulamak. 20 bölüm, Think Lab çalışmaları ve pratikler. Online okunur, PDF olarak indirilebilir.',
    en: 'Book Two of The Awake Life Trilogy: questioning what your mind is certain about. 20 chapters with Think Labs and practices. Read online, or download the PDF.' },
  { n: 'There’s No Need to Be Stupid', b: 'en', e: '🧩', c: '#b0392b', cover: 'covers/there-is-no-need-to-be-stupid.jpg',
    read: '/kitaplik/there-is-no-need-to-be-stupid/',
    tr: 'Aptallığın Lüzumu Yok’un İngilizce çevirisi: istemek, seçmek ve kendi hayatını tasarlamak üzerine 22 kısa, esprili bölüm. Online okunur; PDF ve EPUB olarak da indirilebilir.',
    en: 'A short, witty book in 22 chapters about wanting, choosing and designing your own life. The English edition of Aptallığın Lüzumu Yok. Read online, or download the PDF and EPUB.' },
  { n: 'The Vanishing Painter', b: 'en', e: '🎨', c: '#8b3a2e', cover: 'covers/the-vanishing-painter.jpg',
    read: '/kitaplik/the-vanishing-painter/',
    tr: 'Curio & Lamu: The Art of Wonder, Birinci Kitap (İngilizce). Kedi Curio ile köpek Lamu, İtalya’da iz bırakmadan kaybolan bir ressamı arıyor. 14 bölüm, resimli; EPUB ve PDF olarak da indirilebilir.',
    en: 'Curio & Lamu: The Art of Wonder, Book One. Curio the cat and Lamu the dog search Italy for a painter who vanished without a trace. 14 illustrated chapters; also as EPUB and PDF.' },
  { n: 'The Map of Golden Dots', b: 'en', e: '🗺️', c: '#1c2d52', cover: 'covers/the-map-of-golden-dots.jpg',
    read: '/kitaplik/the-map-of-golden-dots/',
    tr: 'Curio & Lamu: The Art of Wonder, İkinci Kitap (İngilizce). Altın noktalı haritanın peşinde, kırmızı kubbenin altındaki sır. 20 bölüm, resimli; EPUB ve PDF olarak da indirilebilir.',
    en: 'Curio & Lamu: The Art of Wonder, Book Two. Following a map of golden dots to the secret beneath a red dome. 20 illustrated chapters; also as EPUB and PDF.' },
  { n: 'UYAN', b: 'tr', e: '🌅', c: '#13213a', cover: 'covers/uyan.jpg',
    read: '/kitaplik/uyan/',
    tr: 'Uyanık Yaşam Üçlemesi, Birinci Kitap. Hayatınızı daha berrak görmenin, seçim yapmanın ve tasarlamanın bir yolu. 20 bölüm, alıştırmalarıyla. (Türkçe)',
    en: 'The Turkish edition of WAKE, book one of the Wake Think Act series: seeing your life more clearly, making choices and designing it. 20 chapters with exercises (in Turkish).' },
  { n: 'Luma Resifi’nin Sırrı', e: '🐠', c: '#0f7c86', cover: 'covers/luma-resifinin-sirri.jpg',
    read: '/kitaplik/luma-resifinin-sirri/',
    tr: 'Işıldayan Deniz Günlükleri, Birinci Kitap. Kaplumbağa Mira, mavi balık Bloo, ahtapot Otti ve denizatı Sefi’nin Luma Resifi’ndeki macerası. Aile için, 19 bölüm. (Türkçe)',
    en: 'Tideglow Book One: Mira the turtle, Bloo the blue fish, Otti the octopus and Sefi the seahorse on an adventure in Luma Reef. For families, 19 chapters (in Turkish).' },
  { n: 'Adım Adım Bağımsızlığa', e: '🤝', c: '#3A5A9A', cover: 'covers/adim-adim-bagimsizliga.jpg',
    read: '/kitaplik/adim-adim-bagimsizliga/',
    tr: 'Görme engelli çocukların aileleri için günlük yaşam rehberi. Yedi gelişim alanı, gözlem cetvelleri ve küçük adımlarla bağımsızlık. "Her çocuk özeldir. Hiçbir zaman geç değildir." (Türkçe)',
    en: 'A daily-life guide for families of blind children: seven areas of development, observation charts and small steps towards independence (in Turkish).' },
  { n: 'Adım Adım Birlikte 1: Konuşmadan da Anlaşırız', e: '💬', c: '#1e6669', cover: 'covers/konusmadan-da-anlasiriz.jpg',
    read: '/kitaplik/konusmadan-da-anlasiriz/',
    tr: 'İletişim kurmak: Bakış, işaret, resim kartı ve ilk sözcükler. Otizmli ve çoklu engelli çocukların aileleri için ücretsiz el kitabı, serinin 1. kitabı. (Türkçe)',
    en: 'Step by Step Together, book 1: Communication without words: gaze, gestures, objects, picture cards and first words. A free handbook for families of autistic and multiply disabled children (in Turkish).' },
  { n: 'Adım Adım Birlikte 2: Her Gün Biraz Daha', e: '☀️', c: '#3A5A9A', cover: 'covers/her-gun-biraz-daha.jpg',
    read: '/kitaplik/her-gun-biraz-daha/',
    tr: 'Günlük rutinler: El yıkama, diş fırçalama, giyinme, tuvalet ve yemek. Otizmli ve çoklu engelli çocukların aileleri için ücretsiz el kitabı, serinin 2. kitabı. (Türkçe)',
    en: 'Step by Step Together, book 2: Daily routines: handwashing, toothbrushing, dressing, toileting and mealtimes. A free handbook for families of autistic and multiply disabled children (in Turkish).' },
  { n: 'Adım Adım Birlikte 3: Fırtınadan Sonra Liman', e: '⚓', c: '#b0553d', cover: 'covers/firtinadan-sonra-liman.jpg',
    read: '/kitaplik/firtinadan-sonra-liman/',
    tr: 'Duygular ve sakinleşme: Erken işaretler, sakin köşe, kriz anı ve sonrası. Otizmli ve çoklu engelli çocukların aileleri için ücretsiz el kitabı, serinin 3. kitabı. (Türkçe)',
    en: 'Step by Step Together, book 3: Emotions and calming: early signs, a calm corner, meltdowns and recovery. A free handbook for families of autistic and multiply disabled children (in Turkish).' },
  { n: 'Adım Adım Birlikte 4: Önceden Bilmek İyidir', e: '📖', c: '#6b4f9a', cover: 'covers/onceden-bilmek-iyidir.jpg',
    read: '/kitaplik/onceden-bilmek-iyidir/',
    tr: 'Sosyal hikâyeler ve hazırlık: Doktor, diş hekimi, berber, okul, misafir ve doğum günü. Otizmli ve çoklu engelli çocukların aileleri için ücretsiz el kitabı, serinin 4. kitabı. (Türkçe)',
    en: 'Step by Step Together, book 4: Social stories and preparation: doctor, dentist, barber, school, visitors and birthdays. A free handbook for families of autistic and multiply disabled children (in Turkish).' },
  { n: 'Adım Adım Birlikte 5: Dünyayı Birlikte Keşfedelim', e: '🔺', c: '#2f7d4f', cover: 'covers/dunyayi-birlikte-kesfedelim.jpg',
    read: '/kitaplik/dunyayi-birlikte-kesfedelim/',
    tr: 'Kavramlar: Renkler, sayılar, şekiller, vücudum, hayvanlar, meslekler ve güvenlik. Otizmli ve çoklu engelli çocukların aileleri için ücretsiz el kitabı, serinin 5. kitabı. (Türkçe)',
    en: 'Step by Step Together, book 5: Concepts: colours, numbers, shapes, my body, animals, jobs and safety. A free handbook for families of autistic and multiply disabled children (in Turkish).' },
  { n: 'Adım Adım Birlikte 6: Ben de Varım', e: '🔘', c: '#a1702a', cover: 'covers/ben-de-varim.jpg',
    read: '/kitaplik/ben-de-varim/',
    tr: 'Çoklu engel: Oyun, katılım ve erişim. Otizmli ve çoklu engelli çocukların aileleri için ücretsiz el kitabı, serinin 6. kitabı. (Türkçe)',
    en: 'Step by Step Together, book 6: Multiple disabilities: play, participation and access. A free handbook for families of autistic and multiply disabled children (in Turkish).' },
  { n: 'Aptallığın Lüzumu Yok', e: '🧩', c: '#d8402f', cover: 'covers/aptalligin-luzumu-yok.jpg',
    read: '/kitaplik/aptalligin-luzumu-yok/',
    tr: 'Kısa okuma sürümü, 22 bölüm. "Yaşamak bir sanattır. Tasarım gerektirir." (Türkçe)', en: 'Short reading edition, 22 chapters (in Turkish). "Living is an art. It takes design."' }
];
export const BOOKS = [
  // ÇOCUK KİTAPLARI (sec: 'kids')
  // Işıldayan Deniz Günlükleri / Tideglow — üç dilde üçer kitap (raflar dile göre ayrılır)
  { sec: 'kids', b: 'tr', n: 'Luma Resifi’nin Sırrı', e: '🐠', c: '#0f7c86', price: 'free', cover: 'covers/luma-resifinin-sirri.jpg', read: '/kitaplik/luma-resifinin-sirri/', listen: '/kitaplik/luma-resifinin-sirri-sesli-kitap/',
    tr: 'Işıldayan Deniz Günlükleri, Birinci Kitap (Türkçe). Mira, Bloo, Otti ve Sefi tanışıyor; dostluğun resifi nasıl ışıldattığını keşfediyorlar. Aile için, 19 bölüm. Ücretsiz okunur; PDF ve EPUB.', en: 'The Tideglow Chronicles, Book One (in Turkish). Mira, Bloo, Otti and Sefi meet and discover that friendship makes the reef glow. For families, 19 chapters. Free to read; PDF and EPUB.', es: 'Crónicas del mar resplandeciente, Libro primero. Para toda la familia, 19 capítulos. Lectura gratuita; PDF y EPUB.' },
  { sec: 'kids', b: 'tr', n: 'Cesaret Kristali', e: '🐠', c: '#0f7c86', price: 'free', cover: 'covers/cesaret-kristali.jpg', read: '/kitaplik/cesaret-kristali/',
    tr: 'Işıldayan Deniz Günlükleri, İkinci Kitap (Türkçe). Cesaretin yavaş, küçük ve paylaşılan bir şey olabileceğini öğreniyorlar. Aile için, 16 bölüm. Ücretsiz okunur; PDF ve EPUB.', en: 'The Tideglow Chronicles, Book Two (in Turkish). They learn that courage can be slow, small and shared. For families, 16 chapters. Free to read; PDF and EPUB.', es: 'Crónicas del mar resplandeciente, Libro segundo. Para toda la familia, 16 capítulos. Lectura gratuita; PDF y EPUB.' },
  { sec: 'kids', b: 'tr', n: 'Harikalar Kristali', e: '🐠', c: '#0f7c86', price: 'free', cover: 'covers/harikalar-kristali.jpg', read: '/kitaplik/harikalar-kristali/', listen: '/kitaplik/harikalar-kristali-sesli-kitap/',
    tr: 'Işıldayan Deniz Günlükleri, Üçüncü Kitap (Türkçe). Haritaların ötesinden gelen bir çağrının peşinde: merak ve cevabı olmayan sorular. Aile için, 17 bölüm. Ücretsiz okunur; PDF ve EPUB.', en: 'The Tideglow Chronicles, Book Three (in Turkish). They follow a call beyond the maps, toward wonder and unanswered questions. For families, 17 chapters. Free to read; PDF and EPUB.', es: 'Crónicas del mar resplandeciente, Libro tercero. Para toda la familia, 17 capítulos. Lectura gratuita; PDF y EPUB.' },
  { sec: 'kids', b: 'en', n: 'The Secret of Luma Reef', e: '🐠', c: '#0f7c86', price: 'free', cover: 'covers/the-secret-of-luma-reef.jpg', read: '/kitaplik/the-secret-of-luma-reef/', listen: '/kitaplik/the-secret-of-luma-reef-audiobook/',
    tr: 'Işıldayan Deniz Günlükleri, Birinci Kitap (İngilizce). Mira, Bloo, Otti ve Sefi tanışıyor; dostluğun resifi nasıl ışıldattığını keşfediyorlar. Aile için, 19 bölüm. Ücretsiz okunur; PDF ve EPUB.', en: 'The Tideglow Chronicles, Book One (in English). Mira, Bloo, Otti and Sefi meet and discover that friendship makes the reef glow. For families, 19 chapters. Free to read; PDF and EPUB.', es: 'Crónicas del mar resplandeciente, Libro primero. Para toda la familia, 19 capítulos. Lectura gratuita; PDF y EPUB.' },
  { sec: 'kids', b: 'en', n: 'The Courage Shard', e: '🐠', c: '#0f7c86', price: 'free', cover: 'covers/the-courage-shard.jpg', read: '/kitaplik/the-courage-shard/', listen: '/kitaplik/the-courage-shard-audiobook/',
    tr: 'Işıldayan Deniz Günlükleri, İkinci Kitap (İngilizce). Cesaretin yavaş, küçük ve paylaşılan bir şey olabileceğini öğreniyorlar. Aile için, 16 bölüm. Ücretsiz okunur; PDF ve EPUB.', en: 'The Tideglow Chronicles, Book Two (in English). They learn that courage can be slow, small and shared. For families, 16 chapters. Free to read; PDF and EPUB.', es: 'Crónicas del mar resplandeciente, Libro segundo. Para toda la familia, 16 capítulos. Lectura gratuita; PDF y EPUB.' },
  { sec: 'kids', b: 'en', n: 'The Wonder Shard', e: '🐠', c: '#0f7c86', price: 'free', cover: 'covers/the-wonder-shard.jpg', read: '/kitaplik/the-wonder-shard/', listen: '/kitaplik/the-wonder-shard-audiobook/',
    tr: 'Işıldayan Deniz Günlükleri, Üçüncü Kitap (İngilizce). Haritaların ötesinden gelen bir çağrının peşinde: merak ve cevabı olmayan sorular. Aile için, 17 bölüm. Ücretsiz okunur; PDF ve EPUB.', en: 'The Tideglow Chronicles, Book Three (in English). They follow a call beyond the maps, toward wonder and unanswered questions. For families, 17 chapters. Free to read; PDF and EPUB.', es: 'Crónicas del mar resplandeciente, Libro tercero. Para toda la familia, 17 capítulos. Lectura gratuita; PDF y EPUB.' },
  { sec: 'kids', b: 'es', n: 'El secreto del arrecife de Luma', e: '🐠', c: '#0f7c86', price: 'free', cover: 'covers/el-secreto-del-arrecife-de-luma.jpg', read: '/kitaplik/el-secreto-del-arrecife-de-luma/',
    tr: 'Işıldayan Deniz Günlükleri, Birinci Kitap (İspanyolca). Mira, Bloo, Otti y Sefi se conocen y descubren que la amistad hace brillar el arrecife. Aile için, 19 bölüm. Ücretsiz okunur; PDF ve EPUB.', en: 'The Tideglow Chronicles, Book One (in Spanish). Mira, Bloo, Otti y Sefi se conocen y descubren que la amistad hace brillar el arrecife. For families, 19 chapters. Free to read; PDF and EPUB.', es: 'Crónicas del mar resplandeciente, Libro primero. Para toda la familia, 19 capítulos. Lectura gratuita; PDF y EPUB.' },
  { sec: 'kids', b: 'es', n: 'El cristal del valor', e: '🐠', c: '#0f7c86', price: 'free', cover: 'covers/el-cristal-del-valor.jpg', read: '/kitaplik/el-cristal-del-valor/',
    tr: 'Işıldayan Deniz Günlükleri, İkinci Kitap (İspanyolca). Aprenden que el valor puede ser lento, pequeño y compartido. Aile için, 16 bölüm. Ücretsiz okunur; PDF ve EPUB.', en: 'The Tideglow Chronicles, Book Two (in Spanish). Aprenden que el valor puede ser lento, pequeño y compartido. For families, 16 chapters. Free to read; PDF and EPUB.', es: 'Crónicas del mar resplandeciente, Libro segundo. Para toda la familia, 16 capítulos. Lectura gratuita; PDF y EPUB.' },
  { sec: 'kids', b: 'es', n: 'El cristal del asombro', e: '🐠', c: '#0f7c86', price: 'free', cover: 'covers/el-cristal-del-asombro.jpg', read: '/kitaplik/el-cristal-del-asombro/',
    tr: 'Işıldayan Deniz Günlükleri, Üçüncü Kitap (İspanyolca). Siguen una llamada más allá de los mapas, hacia el asombro. Aile için, 17 bölüm. Ücretsiz okunur; PDF ve EPUB.', en: 'The Tideglow Chronicles, Book Three (in Spanish). Siguen una llamada más allá de los mapas, hacia el asombro. For families, 17 chapters. Free to read; PDF and EPUB.', es: 'Crónicas del mar resplandeciente, Libro tercero. Para toda la familia, 17 capítulos. Lectura gratuita; PDF y EPUB.' },
  { sec: 'kids', b: 'en', n: 'Curio and Magic Fingers', e: '🌸', c: '#ff9fc0', price: 'paid',
    tr: 'Çiçek bahçesinde geçen, dokunarak okunan resimli bir çocuk kitabı.', en: 'A touch-and-read picture book set in a flower garden.',
    links: [{ label: 'Amazon', url: AMAZON_AUTHOR }] },
  { sec: 'kids', b: 'en', n: 'Little Learners', e: '🖍', c: '#ffd25e', price: 'soon',
    tr: 'Yazdırılabilir boyama ve etkinlik sayfaları. Ücretsiz PDF hazırlanıyor.', en: 'Printable colouring and activity pages. Free PDF in preparation.' },
  // YETİŞKİN KİTAPLARI (sec: 'adult')
  { sec: 'adult', b: 'tr', n: 'Mükemmel Babandır!', e: '🎭', c: '#e4572e', price: 'paid',
    tr: 'İstek Yayınları’ndan çıkan kitabım.', en: 'My book published by İstek Yayınları (in Turkish).',
    links: [{ label: 'D&R', url: 'https://www.dr.com.tr/yazar/ozden-oz-uslu/s=10091950' }, { label: 'Kitapyurdu', url: 'https://www.kitapyurdu.com/index.php?route=product/search&filter_name=M%C3%BCkemmel%20Baband%C4%B1r' }] },
  // Amazon kitapları: asin yeterli; "Satın al" düğmesi ülke menüsünü kendisi kurar (AMAZON_STORES).
  { sec: 'adult', b: 'en', n: 'WAKE · Wake Think Act 1', e: '🌅', c: '#f2a65a', price: 'paid', asin: 'B0H7TCW8WP',
    tr: 'Wake Think Act serisinin ilk kitabı: uyanmak, kendini fark etmek.', en: 'Book one of the Wake Think Act series: waking up and noticing yourself.' },
  { sec: 'adult', b: 'en', n: 'THINK · Wake Think Act 2', e: '💭', c: '#7a9cc6', price: 'paid', asin: 'B0H7XF32XS',
    tr: 'Serinin ikinci kitabı: düşünmek, kendini ve insanları anlamak.', en: 'Book two: thinking, understanding yourself and other people.' },
  { sec: 'adult', b: 'en', n: 'ACT · Wake Think Act 3', e: '🚀', c: '#5fae7a', price: 'paid', asin: 'B0H8TL1P98',
    tr: 'Serinin üçüncü kitabı: harekete geçmek.', en: 'Book three: taking action.' },
  { sec: 'adult', b: 'any', n: 'Amazon’daki tüm kitaplarım', e: '📚', c: '#232f3e', price: 'paid',
    tr: 'Amazon’da yayımlanan bütün kitaplarımın listesi.', en: 'All my books published on Amazon.',
    links: [{ label: 'Amazon', url: AMAZON_AUTHOR }] },
  // BİLİMSEL YAYINLAR (sec: 'sci') — makaleleriniz buraya eklenecek
  { sec: 'sci', b: 'en', n: 'The Psychological Architecture of the Workplace', e: '🏛️', c: '#1C2B4B', price: 'paid',
    links: [{ label: 'Kitap sayfası · Book page', url: '/kitaplik/the-psychological-architecture-of-the-workplace/' }, { label: 'Örnek bölüm · Sample (PDF)', url: '/kitaplik/the-psychological-architecture-of-the-workplace/sample-chapter-1.pdf' }],
    tr: 'İş yeri psikolojisi serisinin 1. kitabı (İngilizce, 2026, 328 sayfa): güç, aidiyet, performans ve sağlıklı iş yerlerinin arkasındaki insan sistemleri. İşverenler, yöneticiler ve İK liderleri için uygulamalı rehber.',
    en: 'Book one of the workplace psychology series (2026, 328 pages): power, belonging, performance and the human systems behind healthy workplaces. A practical guide for employers, managers and HR leaders.' },
];
export const SHOWCASE = [
  // Satılık kitaplar: asin varsa vitrin kartında "Satın al" ülke menüsü çıkar.
  { n: 'WAKE', e: '🌅', c: '#f2a65a', kind: 'book', asin: 'B0H7TCW8WP', tr: 'Wake Think Act · 1. kitap · Amazon', en: 'Wake Think Act · book 1 · Amazon' },
  { n: 'THINK', e: '💭', c: '#7a9cc6', kind: 'book', asin: 'B0H7XF32XS', tr: 'Wake Think Act · 2. kitap · Amazon', en: 'Wake Think Act · book 2 · Amazon' },
  { n: 'ACT', e: '🚀', c: '#5fae7a', kind: 'book', asin: 'B0H8TL1P98', tr: 'Wake Think Act · 3. kitap · Amazon', en: 'Wake Think Act · book 3 · Amazon' },
  { n: 'The Team Lab', e: '🧩', c: '#6c84b8', kind: 'book', tr: 'İş yeri psikolojisi · yakında', en: 'Workplace psychology · coming soon' },
  { n: 'Curio and Magic Fingers', e: '🌸', c: '#ff9fc0', kind: 'book', tr: 'Ailece okunacak resimli kitap', en: 'Picture book for families' },
  { n: 'Little Learners PDF', e: '🖍', c: '#ffd25e', kind: 'pdf', tr: 'Etkinlik sayfaları paketi · PDF', en: 'Activity pages bundle · PDF' }
];

// ---- 4. EĞİTİM UYGULAMALARI (Öğrenme Köyü) ----
// link: varsa açılacak adres; yoksa "Yakında" görünür
export const EDU_APPS = [
  { n: 'Özel Eğitim Uygulaması', e: '🧩', c: '#ffd25e', tr: 'Otizmli ve çoklu engelli çocuklar için renkler, sayılar, giysiler ve meslekler.', en: 'Colours, numbers, clothes and jobs for autistic and multi-disabled children.' },
  { n: 'Senior Öz', e: '🌳', c: '#8fd16f', tr: 'Yaşlılar için çok dilli, kolay kullanılan bir uygulama.', en: 'An easy, multilingual app for older adults.' }
];

// ---- 5. BAĞLANTILAR (Studio · mantar pano) ----
// url boşsa "Yakında" görünür
export const SOCIAL = [
  { n: 'YouTube (Türkçe)', e: '▶️', c: '#ff5a5a', url: 'https://www.youtube.com/channel/UC6wkxqsQmjzJuPtkUa09w2g' },
  { n: 'YouTube (English)', e: '▶️', c: '#ff5a5a', url: 'https://www.youtube.com/@ozdenozusluenglish' },
  { n: 'Instagram', e: '📷', c: '#c49bff', url: 'https://www.instagram.com/ozdenozuslu/' },
  { n: 'LinkedIn', e: '💼', c: '#6fa8dc', url: 'https://www.linkedin.com/in/%C3%B6zden-%C3%B6z-uslu-bba0898a/' },
  { n: 'X', e: '✖️', c: '#2b2018', url: 'https://x.com/Ozdenozuslu' },
  { n: 'Amazon', e: '📚', c: '#232f3e', url: 'https://www.amazon.com/Ozden-Oz-Uslu/e/B0H3249H7G' }
];

// ---- 6. DUYURULAR (Studio · mantar pano) — en yeni en üstte; panoda ilk 4'ü görünür ----
export const NEWS = [
  { date: '1 Ocak 2027', tr: 'Işıldayan Deniz Günlükleri’nin dokuz kitabı (Türkçe, İngilizce, İspanyolca) son sürümleri ve yeni kapaklarıyla yenilendi; İngilizce birinci kitap The Secret of Luma Reef artık okunabiliyor.', en: 'All nine Tideglow books (Turkish, English, Spanish) now have their final versions and new covers; Book One in English, The Secret of Luma Reef, can now be read online.', de: 'Alle neun Tideglow-Bücher (Türkisch, Englisch, Spanisch) jetzt in der Endfassung mit neuen Covern.', es: 'Los nueve libros de Crónicas del mar resplandeciente (turco, inglés y español) ya tienen su versión final y portadas nuevas.', fr: 'Les neuf livres Tideglow (turc, anglais, espagnol) ont maintenant leur version finale et de nouvelles couvertures.', it: 'I nove libri Tideglow (turco, inglese, spagnolo) ora hanno la versione finale e nuove copertine.', nl: 'Alle negen Tideglow-boeken (Turks, Engels, Spaans) hebben nu hun definitieve versie en nieuwe omslagen.' },
  { date: '1 Ocak 2027', tr: 'İspanyolca raf tamamlandı: Işıldayan Deniz Günlükleri’nin üç kitabı da artık İspanyolca.', en: 'The Spanish shelf is complete: all three Tideglow books are now in Spanish.', de: 'Das spanische Regal ist komplett: alle drei Tideglow-Bücher jetzt auf Spanisch.', es: 'La estantería en español está completa: los tres libros de Crónicas del mar resplandeciente ya están en español.', fr: 'L’étagère espagnole est complète : les trois livres Tideglow sont maintenant en espagnol.', it: 'Lo scaffale spagnolo è completo: i tre libri Tideglow ora sono in spagnolo.', nl: 'De Spaanse plank is compleet: alle drie Tideglow-boeken nu in het Spaans.' },
  { date: '1 Ocak 2027', tr: 'Üniforma oyunlarının yeni sürümü: Türk, İngiliz ve Amerikan askerleri artık ekran okuyucuyla da oynanıyor; zorluk seçimi, serbest boya ve rozetler eklendi.', en: 'New version of the uniform games: Turkish, British and American soldiers can now be played with a screen reader too, with difficulty levels, free painting and badges.', de: 'Neue Version der Uniform-Spiele: jetzt auch mit Screenreader spielbar, mit Schwierigkeitsstufen, freiem Malen und Abzeichen.', es: 'Nueva versión de los juegos de uniformes: ahora también se juegan con lector de pantalla, con niveles de dificultad, pintura libre e insignias.', fr: 'Nouvelle version des jeux d’uniformes : jouables aussi avec un lecteur d’écran, avec niveaux de difficulté, peinture libre et badges.', it: 'Nuova versione dei giochi delle uniformi: ora giocabili anche con lettore di schermo, con livelli di difficoltà, pittura libera e distintivi.', nl: 'Nieuwe versie van de uniformspellen: nu ook speelbaar met een schermlezer, met moeilijkheidsniveaus, vrij schilderen en badges.' },
  { date: '1 Ocak 2027', tr: 'Yeni sesli kitaplar: Harikalar Kristali (Türkçe) ve The Wonder Shard (İngilizce).', en: 'New audiobooks: The Wonder Shard (English) and Harikalar Kristali (Turkish).', de: 'Neue Hörbücher: The Wonder Shard (Englisch) und Harikalar Kristali (Türkisch).', es: 'Nuevos audiolibros: The Wonder Shard (inglés) y Harikalar Kristali (turco).', fr: 'Nouveaux livres audio : The Wonder Shard (anglais) et Harikalar Kristali (turc).', it: 'Nuovi audiolibri: The Wonder Shard (inglese) e Harikalar Kristali (turco).', nl: 'Nieuwe luisterboeken: The Wonder Shard (Engels) en Harikalar Kristali (Turks).' },
  { date: '1 Ocak 2027', tr: 'Yeni kitap: El cristal del asombro, Işıldayan Deniz Günlükleri’nin üçüncü kitabı İspanyolca. Üç dilde de yeni gözden geçirilmiş baskı.', en: 'New book: El cristal del asombro, the Spanish edition of The Wonder Shard. Revised editions in all three languages.', de: 'Neues Buch: El cristal del asombro, die spanische Ausgabe von The Wonder Shard.', es: 'Nuevo libro: El cristal del asombro, el tercer libro de Crónicas del mar resplandeciente, ya en español.', fr: 'Nouveau livre : El cristal del asombro, l’édition espagnole de The Wonder Shard.', it: 'Nuovo libro: El cristal del asombro, l’edizione spagnola di The Wonder Shard.', nl: 'Nieuw boek: El cristal del asombro, de Spaanse uitgave van The Wonder Shard.' },
  { date: '28 Aralık 2026', tr: 'Öğrenme Köyü’nde sinema açıldı: çizgi filmlerimiz.', en: 'A cinema opened in the Learning Village: our cartoons.', de: 'Im Lerndorf hat ein Kino eröffnet: unsere Zeichentrickfilme.', es: 'Abrió un cine en la Aldea del Saber: nuestros dibujos.', fr: 'Un cinéma a ouvert au Village du Savoir : nos dessins animés.', it: 'Al Villaggio del Sapere ha aperto un cinema: i nostri cartoni.', nl: 'In het Leerdorp is een bioscoop geopend: onze tekenfilms.' },
  { date: '28 Aralık 2026', tr: 'Yeni sesli kitaplar: Luma Resifi’nin Sırrı ve The Vanishing Painter.', en: 'New audiobooks: The Secret of Luma Reef and The Vanishing Painter.', de: 'Neue Hörbücher: Luma Reef und The Vanishing Painter.', es: 'Nuevos audiolibros: Luma Reef y The Vanishing Painter.', fr: 'Nouveaux livres audio : Luma Reef et The Vanishing Painter.', it: 'Nuovi audiolibri: Luma Reef e The Vanishing Painter.', nl: 'Nieuwe luisterboeken: Luma Reef en The Vanishing Painter.' },
  { date: 'Aralık 2026', tr: 'Öz Club açıldı: e-postanla ücretsiz üye ol.', en: 'Öz Club is open: join free with your email.', de: 'Der Öz Club ist offen: kostenlos per E-Mail beitreten.', es: 'Öz Club abrió: únete gratis con tu correo.', fr: 'L’Öz Club est ouvert : inscription gratuite par e-mail.', it: 'L’Öz Club è aperto: iscriviti gratis con l’e-mail.', nl: 'Öz Club is open: word gratis lid met je e-mail.' },
  { date: '31 Aralık 2026', tr: 'Yeni kitap: Harikalar Kristali, Işıldayan Deniz Günlükleri’nin üçüncü kitabı.', en: 'New book: Harikalar Kristali, the Turkish edition of The Wonder Shard.', de: 'Neues Buch: Harikalar Kristali, die türkische Ausgabe von The Wonder Shard.', es: 'Nuevo libro: Harikalar Kristali, la edición turca de The Wonder Shard.', fr: 'Nouveau livre : Harikalar Kristali, l’édition turque de The Wonder Shard.', it: 'Nuovo libro: Harikalar Kristali, l’edizione turca di The Wonder Shard.', nl: 'Nieuw boek: Harikalar Kristali, de Turkse uitgave van The Wonder Shard.' },
  { date: '31 Aralık 2026', tr: 'Yeni kitap: The Wonder Shard, Tideglow serisinin üçüncü kitabı (İngilizce).', en: 'New book: The Wonder Shard, Book Three of The Tideglow Chronicles.', de: 'Neues Buch: The Wonder Shard, Band drei der Tideglow-Chroniken (Englisch).', es: 'Nuevo libro: The Wonder Shard, tercer libro de las Crónicas de Tideglow (en inglés).', fr: 'Nouveau livre : The Wonder Shard, tome trois des Chroniques de Tideglow (en anglais).', it: 'Nuovo libro: The Wonder Shard, terzo libro delle Cronache di Tideglow (in inglese).', nl: 'Nieuw boek: The Wonder Shard, deel drie van de Tideglow-kronieken (Engels).' },
  { date: '31 Aralık 2026', tr: 'Yeni oyun: Radio Atelier. On eski radyoyu temizleyin, onarın ve istasyon yakalayın.', en: 'New game: Radio Atelier. Clean, repair and tune ten vintage radios.', de: 'Neues Spiel: Radio Atelier. Zehn alte Radios säubern, reparieren und einen Sender finden.', es: 'Nuevo juego: Radio Atelier. Limpia, repara y sintoniza diez radios antiguas.', fr: 'Nouveau jeu : Radio Atelier. Nettoie, répare et règle dix radios anciennes.', it: 'Nuovo gioco: Radio Atelier. Pulisci, ripara e sintonizza dieci radio d’epoca.', nl: 'Nieuw spel: Radio Atelier. Maak tien oude radio’s schoon, repareer en stem ze af.' },
  { date: '31 Aralık 2026', tr: 'Yeni oyun: Turkish Battle Uniforms. 1513’ten bugüne 16 dönemde Türk askerlerinin üniformalarını boyayın.', en: 'New game: Turkish Battle Uniforms. Paint Turkish soldiers’ uniforms across 16 eras, from 1513 to today.', de: 'Neues Spiel: Turkish Battle Uniforms. Male die Uniformen türkischer Soldaten in 16 Epochen, von 1513 bis heute.', es: 'Nuevo juego: Turkish Battle Uniforms. Pinta los uniformes de soldados turcos en 16 épocas, de 1513 a hoy.', fr: 'Nouveau jeu : Turkish Battle Uniforms. Peins les uniformes des soldats turcs à travers 16 époques, de 1513 à nos jours.', it: 'Nuovo gioco: Turkish Battle Uniforms. Colora le uniformi dei soldati turchi in 16 epoche, dal 1513 a oggi.', nl: 'Nieuw spel: Turkish Battle Uniforms. Schilder de uniformen van Turkse soldaten in 16 tijdperken, van 1513 tot nu.' },
  { date: 'Aralık 2026', tr: 'Oyun parkında artık 19 oyun var.', en: 'The Games park now has 19 games.', de: 'Im Spielepark gibt es jetzt 19 Spiele.', es: 'El parque de juegos ya tiene 19 juegos.', fr: 'Le parc de jeux compte désormais 19 jeux.', it: 'Il parco giochi ora ha 19 giochi.', nl: 'Het spelpark heeft nu 19 spellen.' },
  { date: 'Aralık 2026', tr: 'Öğrenme Köyü’ne Kara Tahta, Kum Saati, Salyangozun Yolu ve Aktivite Kartları eklendi.', en: 'The Learning Village got a Chalkboard, a Sand Timer, the Snail Trail and Activity Cards.' },
  { date: 'Aralık 2026', tr: 'Kütüphaneye ücretsiz kitaplar eklendi: Luma Resifi’nin Sırrı ve Adım Adım Birlikte serisi.', en: 'Free books added to the library: The Secret of Luma Reef and the Step by Step Together series.' },
  { date: 'Aralık 2026', tr: 'ozdenozuslu.com açıldı: adaya hoş geldiniz!', en: 'ozdenozuslu.com is open: welcome to the island!' }
];

// ---- 7. SAHNE: geçmiş gösteriler (afişler ada/posters klasöründe) ve YouTube ----
export const SHOWS = [
  { title: 'Psikomedi · Mükemmel Babandır', img: 'posters/mukemmel-babandir-ark-2022.jpg', ratio: 1,
    tr: 'Stand-up gösterisi · ARK Music & Gigs · 6 Temmuz 2022', en: 'Stand-up show · ARK Music & Gigs · 6 July 2022',
    alt: { tr: 'Afiş: mavi sahne perdesi önünde güneş gözlüklü, gülümseyen Özden Öz Uslu; üstte Psikomedi, Mükemmel Babandır, Stand Up Show yazıyor.', en: 'Poster: Özden Öz Uslu smiling in sunglasses in front of a blue stage curtain, with the words Psikomedi, Mükemmel Babandır, Stand Up Show.' } },
  { title: 'Psikomedi · Mükemmel Babandır', img: 'posters/mukemmel-babandir-if-2019.jpg', ratio: 1.39,
    tr: 'Stand-up gösterisi · IF Performance Hall Ataşehir · 19 Kasım 2019', en: 'Stand-up show · IF Performance Hall Ataşehir · 19 November 2019',
    alt: { tr: 'Afiş: elinde mikrofonla gülen, güneş gözlüklü Özden Öz Uslu; yanında Psikomedi Mükemmel Babandır, Stand Up Show, 19 Kasım yazıyor.', en: 'Poster: Özden Öz Uslu laughing with a microphone, in sunglasses, beside the words Psikomedi Mükemmel Babandır, Stand Up Show, 19 November.' } }
];
export const YT = {
  uploads: 'UU6wkxqsQmjzJuPtkUa09w2g', // Türkçe kanalın tüm videoları (kanal kimliği UC... → UU...)
  channels: [
    { url: 'https://www.youtube.com/channel/UC6wkxqsQmjzJuPtkUa09w2g', tr: 'Türkçe kanal', en: 'Turkish channel' },
    { url: 'https://www.youtube.com/@ozdenozusluenglish', tr: 'İngilizce kanal', en: 'English channel' }
  ]
};

// Şarkılarım: sahnedeki 'Şarkılar' sekmesi. Söz ve müzik Özden Öz Uslu'ya aittir.
export const SONGS = [
  { title: 'Dünya Gibi', alt: 'Beynimin Kararları', src: '/ada/songs/beynimin-kararlari.mp3', youtube: 'g-sFt6TCZm8', poster: '/ada/songs/dunya-gibi-kapak.jpg?v=2', lang: 'tr', dur: '4:15',
    tr: 'Yaklaşık 30 yıl önce sözlerini yazıp bestelediğim Dünya Gibi, yıllar sonra kendi sesimden yola çıkarak yapay zekâ desteğiyle şarkıya dönüştü; klibi de yapay zekâ destekli bir animasyonla hazırlandı. Söz ve müzik: Özden Öz Uslu.', en: 'I wrote the words and music of Dünya Gibi (“Like the World”, in Turkish) about 30 years ago; years later, starting from my own voice, it became a song with the help of AI, and its video was made as an AI-assisted animation. Words and music: Özden Öz Uslu.',
    lyrics: "Beynimin kararları\nKıtalar kadar ayrı\nKalbim okyanus sanki\nDert kumu dolu dibi\nYalnızım dünya kadar yalnızım dünya gibi\nYalnızım dünya kadar yalnızım dünya gibi\n\nAy soğuk, güneş yakar\nDört yanımda insan var\nAy soğuk, güneş yakar\nHer tarafta insanlar\nYalnızım dünya gibi yalnızım dünya kadar\nYalnızım dünya gibi yalnızım dünya kadar\n\nRuhumda dönen rüzgar\nBazen yağmur, bazen kar\nDizili sıra dağlar\nİçinde volkanlar patlar\nAy soğuk, güneş yakar\nDört yanımda insan var\nAy soğuk, güneş yakar\nÇok uzakta yıldızlar\nAy soğuk, güneş yakar\nHer tarafta insanlar\nYalnızım dünya gibi yalnızım dünya kadar\nYalnızım dünya gibi yalnızım dünya kadar\n\nDünya gibi evrende\nDönüyorum çevremde\nBiliyorum her evde ben gibi birisi var\nBiliyorum, her yerde çok yalnız birisi var\nAy soğuk, güneş yakar\nHer tarafta insanlar\nYalnızım dünya gibi dünya kadar\nÖzgürüm dünya gibi özgürüm dünya kadar\n\nÖzgürüm kadar özgürüm gibi\nYalnızım dünya gibi yalnızım dünya kadar\n\nAy soğuk, güneş yakar\nÇok uzakta yıldızlar\nAy soğuk, güneş yakar\nHer tarafta insanlar\nYalnızlık özgürlüktür\nÖzgürüm dünya kadar\nYalnızlık özgürlüktür\nÖzgürüm dünya kadar\n\nYalnızım dünya kadar yalnızım dünya gibi\nYalnızım dünya gibi yalnızım dünya kadar" },
  { title: 'Sansar ile Kaz', src: '/ada/songs/sansar-ile-kaz.mp3', lang: 'tr', dur: '0:40', family: true,
    tr: 'Aile şarkısı. Geleneksel çocuk şarkısı, Özden Studio yorumu.', en: 'Family song (in Turkish). A traditional children’s song, Özden Studio version.',
    lyrics: "Sansar kazı nerden çaldın onu bana ver\nOnu bana ver\nAvcıya söylersem yandın o da sana hırsız der\nAvcıya söylersem yandın sana hırsız der\n\nAvcı uzun çiftesini sana dikerse\nSana dikerse\nKana boyar tüylerini kızıp ateş ederse\nKana boyar tüylerini ateş ederse" },
  { title: 'Kara Kedi Mırnav', src: '/ada/songs/kara-kedi.mp3', lang: 'tr', dur: '0:44', family: true,
    tr: 'Aile şarkısı. Geleneksel çocuk şarkısı, Özden Studio yorumu.', en: 'Family song (in Turkish). A traditional children’s song, Özden Studio version.',
    lyrics: "Dolaştım bodrum kiler bulamadım tek bir av\nAç kaldı bizimkiler mır mır mır mır nav\n\nAramızdan çekil git kara kedi mırnav pis\nÜstü başı pis mi pis kara kedi mırnav pis\n\nEğer köpek olsaydım havlardım hav hav hav\nÜstüme varmayın pek mır mır mır mır nav" }
];
