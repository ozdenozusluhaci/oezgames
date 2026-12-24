/* ============================================================
   İÇERİK DOSYASI — Sitedeki her şeyi buradan değiştirirsin.
   Kurallar:
   - Metinler tırnak içinde: 'metin'
   - Her öğenin sonunda virgül olsun.
   - Çok dilli alanlar: { tr: '...', en: '...', de: '...', es: '...', fr: '...', it: '...' }
     Bir dil eksikse İngilizcesi gösterilir.
   ============================================================ */

window.SITE = {
  name: 'Özden Studio',
  owner: 'Özden Öz Uslu',
  email: 'ozdenozuslu@gmail.com',          // iletişim e-postan

  // Boş bırakılan sosyal medya simgeleri sitede görünmez.
  social: {
    youtube:   '',
    instagram: '',
    facebook:  '',
    linkedin:  ''
  },

  // ---- 30 saniyede ben ----
  about: {
    photo: '',                            // örn: 'images/ben.jpg' (boşsa yer tutucu görünür)
    bio: {
      tr: 'İnsanı anlamaya otuz yılı aşkın bir süre önce başladım: bir psikoloğun dinleyen kulağıyla, bir antropoloğun meraklı gözüyle. Yeditepe Üniversitesi’nde öğrencilere ve binlerce çalışana dokundum, engelleri ve ayrımcılığı konuşulur kıldım, kitaplar yazdım, sahnede güldürdüm. Şimdi bu birikimi Özden Studio’da oyunlara dönüştürüyorum. Her oyun küçük bir davet: biraz dinlen, biraz düşün, biraz gül ve kendinden bir parça bul.',
      en: 'I began trying to understand people more than thirty years ago, with a psychologist’s listening ear and an anthropologist’s curious eye. At Yeditepe University I worked with students and thousands of staff, opened conversations about barriers and discrimination, wrote books and made audiences laugh on stage. Now I turn all of this into games at Özden Studio. Each game is a small invitation: rest a little, think a little, laugh a little, and find a piece of yourself.',
      de: 'Vor mehr als dreißig Jahren habe ich begonnen, Menschen zu verstehen: mit dem zuhörenden Ohr einer Psychologin und dem neugierigen Blick einer Anthropologin. An der Yeditepe-Universität habe ich mit Studierenden und Tausenden Beschäftigten gearbeitet, Barrieren und Diskriminierung zur Sprache gebracht, Bücher geschrieben und auf der Bühne Menschen zum Lachen gebracht. Heute verwandle ich all das bei Özden Studio in Spiele. Jedes Spiel ist eine kleine Einladung: ein wenig ausruhen, ein wenig nachdenken, ein wenig lachen und ein Stück von sich selbst finden.',
      es: 'Empecé a intentar comprender a las personas hace más de treinta años, con el oído atento de una psicóloga y la mirada curiosa de una antropóloga. En la Universidad Yeditepe trabajé con estudiantes y miles de empleados, abrí conversaciones sobre las barreras y la discriminación, escribí libros e hice reír desde el escenario. Ahora convierto todo eso en juegos en Özden Studio. Cada juego es una pequeña invitación: descansa un poco, piensa un poco, ríe un poco y encuentra un pedazo de ti.',
      fr: 'J’ai commencé à chercher à comprendre les gens il y a plus de trente ans, avec l’oreille attentive d’une psychologue et le regard curieux d’une anthropologue. À l’Université Yeditepe, j’ai travaillé avec des étudiants et des milliers de salariés, j’ai fait parler des obstacles et de la discrimination, j’ai écrit des livres et fait rire sur scène. Aujourd’hui, je transforme tout cela en jeux chez Özden Studio. Chaque jeu est une petite invitation : se reposer un peu, réfléchir un peu, rire un peu, et trouver un morceau de soi.',
      it: 'Ho iniziato a cercare di capire le persone più di trent’anni fa, con l’orecchio attento di una psicologa e lo sguardo curioso di un’antropologa. All’Università Yeditepe ho lavorato con studenti e migliaia di dipendenti, ho dato voce a barriere e discriminazione, ho scritto libri e ho fatto ridere dal palco. Oggi trasformo tutto questo in giochi con Özden Studio. Ogni gioco è un piccolo invito: riposati un po’, pensa un po’, ridi un po’ e ritrova un pezzo di te.'
    },
    stats: { books: 6, games: 16, countries: 30, shows: 2 },
    cvPdf: 'pdf/ozgecmis.pdf',
    timeline: [
      { year: '2026', text: {
        tr: 'Özden Öz Uslu kurucusu; “The Psychological Architecture of the Workplace” 1. kitap yayımlandı; İstanbul Medeniyet Üniversitesi Hukuk Fakültesi',
        en: 'Founder of Özden Öz Uslu; “The Psychological Architecture of the Workplace”, Book 1, published; law studies at Istanbul Medeniyet University',
        de: 'Gründerin von Özden Öz Uslu; „The Psychological Architecture of the Workplace“, Band 1, erschienen; Jurastudium an der Istanbul-Medeniyet-Universität',
        es: 'Fundadora de Özden Öz Uslu; publicado el libro 1 de «The Psychological Architecture of the Workplace»; estudios de Derecho en la Universidad Medeniyet de Estambul',
        fr: 'Fondatrice de Özden Öz Uslu ; parution du tome 1 de « The Psychological Architecture of the Workplace » ; études de droit à l’Université Medeniyet d’Istanbul',
        it: 'Fondatrice di Özden Öz Uslu; pubblicato il volume 1 di «The Psychological Architecture of the Workplace»; studi di Giurisprudenza all’Università Medeniyet di Istanbul' } },
      { year: '2023–2026', text: {
        tr: 'İstanbul Büyükşehir Belediyesi Toplum Ruh Sağlığı Bilimsel Danışma Kurulu üyesi',
        en: 'Member, Community Mental Health Scientific Advisory Board, Istanbul Metropolitan Municipality',
        de: 'Mitglied des Wissenschaftlichen Beirats für psychische Gesundheit der Stadtverwaltung Istanbul',
        es: 'Miembro del Consejo Científico Asesor de Salud Mental Comunitaria del Ayuntamiento Metropolitano de Estambul',
        fr: 'Membre du Conseil scientifique consultatif de santé mentale communautaire de la Municipalité métropolitaine d’Istanbul',
        it: 'Membro del Comitato scientifico consultivo per la salute mentale di comunità del Comune metropolitano di Istanbul' } },
      { year: '2010–2019', text: {
        tr: 'Yeditepe Üniversitesi Engelli Öğrenci Birimi danışman yardımcısı; 2012’den itibaren üniversitenin ve dokuz İSTEK okulunun tüm çalışanlarının eğitim koordinatörü',
        en: 'Deputy Advisor, Disability Unit, Yeditepe University; from 2012 also Training Coordinator for all staff of the university and nine İSTEK schools',
        de: 'Stellvertretende Beraterin der Beratungsstelle für Studierende mit Behinderung, Yeditepe-Universität; ab 2012 zudem Weiterbildungskoordinatorin für alle Beschäftigten der Universität und neun İSTEK-Schulen',
        es: 'Asesora adjunta de la Unidad de Discapacidad de la Universidad Yeditepe; desde 2012, también coordinadora de formación de todo el personal de la universidad y de nueve escuelas İSTEK',
        fr: 'Conseillère adjointe du service handicap de l’Université Yeditepe ; à partir de 2012, aussi coordinatrice de la formation de tout le personnel de l’université et de neuf écoles İSTEK',
        it: 'Consulente aggiunta dell’Unità per la disabilità dell’Università Yeditepe; dal 2012 anche coordinatrice della formazione di tutto il personale dell’università e di nove scuole İSTEK' } },
      { year: '2001', text: {
        tr: 'Yeditepe Üniversitesi’nde psikolog; 2003’ten bu yana öğretim görevlisi',
        en: 'Psychologist at Yeditepe University; adjunct lecturer since 2003',
        de: 'Psychologin an der Yeditepe-Universität; seit 2003 Lehrbeauftragte',
        es: 'Psicóloga en la Universidad Yeditepe; profesora asociada desde 2003',
        fr: 'Psychologue à l’Université Yeditepe ; chargée de cours depuis 2003',
        it: 'Psicologa all’Università Yeditepe; docente a contratto dal 2003' } },
      { year: '1994', text: {
        tr: 'Orta Doğu Teknik Üniversitesi (ODTÜ), Psikoloji lisans',
        en: 'BSc Psychology, Middle East Technical University (METU)',
        de: 'BSc Psychologie, Technische Universität des Nahen Ostens (METU)',
        es: 'Grado en Psicología, Universidad Técnica de Oriente Medio (METU)',
        fr: 'Licence de psychologie, Université technique du Moyen-Orient (METU)',
        it: 'Laurea in Psicologia, Università Tecnica del Medio Oriente (METU)' } }
    ]
  },

  // ---- Kitaplar ----
  // buyUrl: satış sayfası (Amazon vb.). note: satış bağlantısı yoksa gösterilecek kısa not.
  // Hem buyUrl hem note boşsa "Yakında" yazar.
  books: [
    { title: 'The Psychological Architecture of the Workplace', color: '#1C2B4B', ink: '#F6EFE0',
      tag: { tr: 'İş yeri psikolojisi, 1. kitap', en: 'Workplace psychology, book 1', de: 'Arbeitspsychologie, Band 1', es: 'Psicología del trabajo, libro 1', fr: 'Psychologie du travail, tome 1', it: 'Psicologia del lavoro, volume 1' },
      note: { tr: 'Yayımlandı, 2026', en: 'Published 2026', de: 'Erschienen 2026', es: 'Publicado en 2026', fr: 'Paru en 2026', it: 'Pubblicato nel 2026' },
      price: '', buyUrl: '', freePdf: '' },
    { title: 'The Team Lab', color: '#2E4A6B', ink: '#F6EFE0',
      tag: { tr: 'İş yeri psikolojisi, 2. kitap', en: 'Workplace psychology, book 2', de: 'Arbeitspsychologie, Band 2', es: 'Psicología del trabajo, libro 2', fr: 'Psychologie du travail, tome 2', it: 'Psicologia del lavoro, volume 2' },
      price: '', buyUrl: '', freePdf: '' },
    { title: 'Wake Think Act', color: '#E0A23B', ink: '#121D36',
      tag: { tr: 'Uyan, Düşün, Harekete Geç: kendini tanıma üçlemesi', en: 'A three-book series on knowing yourself and understanding people', de: 'Dreiteilige Reihe über Selbsterkenntnis und Menschenverständnis', es: 'Trilogía para conocerse a uno mismo y entender a los demás', fr: 'Trilogie pour se connaître et comprendre les autres', it: 'Trilogia per conoscere sé stessi e capire gli altri' },
      note: { tr: 'Amazon’da', en: 'On Amazon', de: 'Bei Amazon', es: 'En Amazon', fr: 'Sur Amazon', it: 'Su Amazon' },
      price: '', buyUrl: '', freePdf: '' },
    { title: 'Die Sozialpsychologie', color: '#7A3B2E', ink: '#F6EFE0',
      tag: { tr: 'Almanca sosyal psikoloji kitabı', en: 'Social psychology, in German', de: 'Lehrbuch der Sozialpsychologie', es: 'Psicología social, en alemán', fr: 'Psychologie sociale, en allemand', it: 'Psicologia sociale, in tedesco' },
      note: { tr: 'Yeditepe Üniversitesi Yayınları, 2006', en: 'Yeditepe University Press, 2006', de: 'Yeditepe University Press, 2006', es: 'Yeditepe University Press, 2006', fr: 'Yeditepe University Press, 2006', it: 'Yeditepe University Press, 2006' },
      price: '', buyUrl: '', freePdf: '' },
    { title: 'Engelli Kişilerle İletişim Rehberi', color: '#4F6B4A', ink: '#F6EFE0',
      tag: { tr: 'Engelli kişilerle iletişim rehberi', en: 'Guide to communicating with persons with disabilities', de: 'Leitfaden zur Kommunikation mit Menschen mit Behinderung', es: 'Guía para comunicarse con personas con discapacidad', fr: 'Guide de communication avec les personnes handicapées', it: 'Guida alla comunicazione con le persone con disabilità' },
      note: { tr: 'Yeditepe Üniversitesi Yayınları, 2005', en: 'Yeditepe University Press, 2005', de: 'Yeditepe University Press, 2005', es: 'Yeditepe University Press, 2005', fr: 'Yeditepe University Press, 2005', it: 'Yeditepe University Press, 2005' },
      price: '', buyUrl: '', freePdf: '' },
    { title: 'Little Learners', color: '#F2C46D', ink: '#121D36',
      tag: { tr: 'Çocuk etkinlik kitapları', en: 'Kids activity books', de: 'Aktivitätsbücher für Kinder', es: 'Libros de actividades para niños', fr: 'Cahiers d’activités pour enfants', it: 'Libri di attività per bambini' },
      price: '', buyUrl: '', freePdf: '' }
  ],

  // ---- Oyunlar ----
  // Her oyunun dosyalarını games/<klasör>/ içine koy. index.html o klasörde olmalı.
  // cat: 'kids' (Çocuklar için), 'all' (Herkes için), 'teen' (Gençler ve yetişkinler için)
  // Dosyası yüklenmemiş bir oyunu (örn. doga-evim) listeye ancak yükledikten sonra ekle.
  games: [
    { folder: 'arkeon', cat: 'teen', name: 'ARKEON: Tarihin İzinde', screen: '#2A2650', art: 'tablet',
      tag: { tr: 'Kaz, onar, çöz: Mısır, Roma, Sümer, Aztek', en: 'Dig, restore, decipher: Egypt, Rome, Sumer, Aztec', de: 'Graben, restaurieren, entziffern: Ägypten, Rom, Sumer, Azteken', es: 'Excava, restaura, descifra: Egipto, Roma, Sumer, aztecas', fr: 'Fouiller, restaurer, déchiffrer : Égypte, Rome, Sumer, Aztèques', it: 'Scava, restaura, decifra: Egitto, Roma, Sumer, Aztechi' } },
    { folder: 'night-express', cat: 'teen', name: 'Night Express', screen: '#C9D2E3', art: 'train',
      tag: { tr: 'Durmayan trende dedektiflik', en: 'Detective work on a train that never stops', de: 'Ermitteln im Zug, der nie hält', es: 'Detectives en un tren que nunca para', fr: 'Enquête dans un train qui ne s’arrête jamais', it: 'Indagini su un treno che non si ferma mai' } },
    { folder: 'jury-room', cat: 'teen', name: 'Jury Room', screen: '#D8C3A5', art: 'gavel',
      tag: { tr: 'Jüriyi delillerle ikna et', en: 'Win over the jury with evidence', de: 'Die Jury mit Beweisen überzeugen', es: 'Convence al jurado con pruebas', fr: 'Convaincre le jury avec des preuves', it: 'Convinci la giuria con le prove' } },
    { folder: 'american-uniforms', cat: 'all', name: 'American Battle Uniforms', screen: '#F2C46D', art: 'soldier',
      tag: { tr: 'ABD ordusu üniformaları, 1779’dan bugüne sayılarla boyama', en: 'Paint U.S. Army uniforms by numbers, 1779 to today', de: 'US-Armee-Uniformen nach Zahlen malen, 1779 bis heute', es: 'Pinta por números uniformes del Ejército de EE. UU., de 1779 a hoy', fr: 'Peindre par numéros les uniformes de l’armée américaine, de 1779 à nos jours', it: 'Dipingi con i numeri le uniformi dell’esercito USA, dal 1779 a oggi' } },
    { folder: 'british-uniforms', cat: 'all', name: 'British Battle Uniforms', screen: '#F2C46D', art: 'redcoat',
      tag: { tr: 'İngiliz ordusu üniformaları, sayılarla boyama', en: 'Paint British Army uniforms by numbers', de: 'Uniformen der britischen Armee nach Zahlen malen', es: 'Pinta por números uniformes del Ejército británico', fr: 'Peindre par numéros les uniformes de l’armée britannique', it: 'Dipingi con i numeri le uniformi dell’esercito britannico' } },
    { folder: 'misket-mahallesi', cat: 'all', name: 'Misket Mahallesi', screen: '#BFE3D0', art: 'marbles',
      tag: { tr: 'Mahallede misket: nişan al, vur, kazan', en: 'Marble Lane: aim, flick and win marbles', de: 'Murmelgasse: zielen, schnippen, gewinnen', es: 'Calle de las canicas: apunta, lanza y gana', fr: 'La ruelle aux billes : vise, tire et gagne', it: 'Vicolo delle biglie: mira, colpisci e vinci' } },
    { folder: 'bao', cat: 'all', name: 'BAO’s Ice Cream Sort', screen: '#F2D6DD', art: 'icecream', cover: 'games/bao/cover-1200x900.jpg', a11y: true,
      tag: { tr: 'Dondurma sıralama bulmacası', en: 'Ice-cream sorting puzzle', de: 'Eis-Sortierpuzzle', es: 'Puzle de ordenar helados', fr: 'Puzzle de tri de glaces', it: 'Puzzle per ordinare i gelati' } },
    { folder: 'flow-atelier', cat: 'all', name: 'Flow Atelier', screen: '#DCE6EE', art: 'paint',
      tag: { tr: 'Boyayı akıt, tablonu yap', en: 'Pour paint, make your own painting', de: 'Farbe gießen, eigenes Bild schaffen', es: 'Vierte pintura y crea tu cuadro', fr: 'Verser la peinture, créer son tableau', it: 'Versa il colore, crea il tuo quadro' } },
    { folder: 'wipe-and-wander', cat: 'all', name: 'Wipe & Wander', screen: '#2E3A4A', art: 'paint', cover: 'games/wipe-and-wander/cover-1200x900.jpg', a11y: true,
      tag: { tr: 'Dünyanın şirin odaları: temizlik oyunu', en: 'Cozy rooms of the world: a cleaning game', de: 'Gemütliche Zimmer der Welt: ein Putzspiel', es: 'Habitaciones acogedoras del mundo: juego de limpieza', fr: 'Chambres douillettes du monde : jeu de ménage', it: 'Stanze accoglienti del mondo: gioco di pulizia' } },
    { folder: 'mend-and-wander', cat: 'all', name: 'Mend & Wander', screen: '#F3EADF', art: 'paint', cover: 'games/mend-and-wander/cover-1200x900.jpg', a11y: true,
      tag: { tr: 'Dünya evleri: küçük tamirlerle odaları canlandır', en: 'World homes: bring rooms back to life with small repairs', de: 'Häuser der Welt: Zimmer mit kleinen Reparaturen neu beleben', es: 'Casas del mundo: revive habitaciones con pequeñas reparaciones', fr: 'Maisons du monde : redonne vie aux pièces par de petites réparations', it: 'Case del mondo: ridai vita alle stanze con piccole riparazioni' } },
    { folder: 'shelter-knight', cat: 'kids', name: 'Shelter Knight', screen: '#FFD7A8', art: 'paint', cover: 'games/shelter-knight/cover-1200x900.jpg', a11y: true,
      tag: { tr: 'Barınaktan köpeğini sahiplen: besle, yıka, eğit, parkta oyna', en: 'Adopt a shelter dog: feed, bathe, train and play in the park', de: 'Adoptiere einen Tierheimhund: füttern, baden, trainieren, spielen', es: 'Adopta un perro del refugio: aliméntalo, báñalo, entrénalo y juega', fr: 'Adopte un chien du refuge : nourris, lave, dresse et joue', it: 'Adotta un cane del rifugio: nutrilo, lavalo, addestralo e gioca' } },
    { folder: 'chiki', cat: 'kids', name: 'Chiki – My Talking Parrot', screen: '#F6E2C2', art: 'bird', cover: 'games/chiki/kapak/chiki-kart-1200x900.jpg', a11y: true,
      tag: { tr: 'Konuşan papağanım Chiki: besle, oyna, konuşmayı öğret', en: 'Chiki, my talking parrot: feed, play and teach it to talk', de: 'Chiki, mein sprechender Papagei: füttern, spielen, sprechen lehren', es: 'Chiki, mi loro parlanchín: aliméntalo, juega y enséñale a hablar', fr: 'Chiki, mon perroquet qui parle : nourris-le, joue et apprends-lui à parler', it: 'Chiki, il mio pappagallo parlante: nutrilo, gioca e insegnagli a parlare' } },
    { folder: 'sevimli-balikci', cat: 'kids', name: 'Sevimli Balıkçı', screen: '#BFD3CF', art: 'fish',
      tag: { tr: 'Huzurlu balık tutma', en: 'Cozy fishing (in Turkish)', de: 'Gemütliches Angeln (auf Türkisch)', es: 'Pesca tranquila (en turco)', fr: 'Pêche paisible (en turc)', it: 'Pesca rilassante (in turco)' } },
    { folder: 'prenses-giydir', cat: 'kids', name: 'Prenses Giydir', screen: '#F4E3C3', art: 'crown',
      tag: { tr: 'Prenses giydirme', en: 'Dress up the princess', de: 'Prinzessin einkleiden', es: 'Viste a la princesa', fr: 'Habiller la princesse', it: 'Vesti la principessa' } }
  ],

  // ---- Sahne ----
  // YouTube video kimliği: youtube.com/watch?v=BURADAKI_KISIM  (boşsa aşağıdaki gösteriler listelenir)
  videos: [ '', '', '' ],
  photos: [ '', '', '', '', '' ],        // örn: 'images/sahne1.jpg' (boşsa görünmez)
  shows: [
    { title: 'Mükemmel Babandır', text: {
      tr: 'Stand-up gösterim, 2019’dan beri sahnede.',
      en: 'My stand-up show, on stage since 2019.',
      de: 'Meine Stand-up-Show, seit 2019 auf der Bühne.',
      es: 'Mi espectáculo de stand-up, en escena desde 2019.',
      fr: 'Mon spectacle de stand-up, sur scène depuis 2019.',
      it: 'Il mio spettacolo di stand-up, in scena dal 2019.' } },
    { title: 'Aşkın Kanunu', text: {
      tr: 'Stand-up gösterim. Gösterilerim yardım amaçlı da sahnelendi: Antalya’da ÇYDD için, 8 Mart’ta Eskişehir’de Üniversiteli Kadınlar Derneği için, kadına şiddete karşı.',
      en: 'My stand-up show. My shows have also been staged for charity: in Antalya for ÇYDD, and on 8 March in Eskişehir for the University Women’s Association, against violence against women.',
      de: 'Meine Stand-up-Show. Meine Shows wurden auch als Benefizvorstellungen gespielt: in Antalya für den Verein ÇYDD und am 8. März in Eskişehir für den Verband der Akademikerinnen, gegen Gewalt an Frauen.',
      es: 'Mi espectáculo de stand-up. Mis espectáculos también se han representado con fines benéficos: en Antalya para ÇYDD y el 8 de marzo en Eskişehir para la Asociación de Mujeres Universitarias, contra la violencia hacia las mujeres.',
      fr: 'Mon spectacle de stand-up. Mes spectacles ont aussi été joués au profit d’associations : à Antalya pour ÇYDD et le 8 mars à Eskişehir pour l’Association des femmes diplômées, contre les violences faites aux femmes.',
      it: 'Il mio spettacolo di stand-up. I miei spettacoli sono andati in scena anche a scopo benefico: ad Antalya per ÇYDD e l’8 marzo a Eskişehir per l’Associazione delle donne laureate, contro la violenza sulle donne.' } },
    { title: 'Yayında mıyız?', text: {
      tr: 'Bir televizyon stüdyosunda geçen, iş hayatında kadınları ve ayrımcılığı anlatan komedi oyunum; eBay Türkiye ve GittiGidiyor’un İş Hayatında Kadın (WIN) programı için yazıldı.',
      en: 'My comedy play set in a TV studio, about women in business and discrimination, written for the eBay Türkiye and GittiGidiyor Women in Business (WIN) programme.',
      de: 'Meine Komödie in einem Fernsehstudio über Frauen im Berufsleben und Diskriminierung, geschrieben für das Programm „Women in Business“ (WIN) von eBay Türkiye und GittiGidiyor.',
      es: 'Mi obra de comedia ambientada en un estudio de televisión, sobre las mujeres en la empresa y la discriminación, escrita para el programa Women in Business (WIN) de eBay Türkiye y GittiGidiyor.',
      fr: 'Ma comédie se déroulant dans un studio de télévision, sur les femmes dans le monde du travail et la discrimination, écrite pour le programme Women in Business (WIN) d’eBay Türkiye et GittiGidiyor.',
      it: 'La mia commedia ambientata in uno studio televisivo, sulle donne nel lavoro e la discriminazione, scritta per il programma Women in Business (WIN) di eBay Türkiye e GittiGidiyor.' } }
  ],

  // ---- Yayınlar (damgalar) ----
  stamps: [
    { country: 'Workplace', what: 'The Psychological Architecture of the Workplace', year: '2026' },
    { country: 'Elsevier', what: 'Procedia – Social and Behavioral Sciences', year: '2010' },
    { country: 'Türkiye', what: 'Çağdaş Eğitim Dergisi', year: '2009' },
    { country: 'Deutsch', what: 'Die Sozialpsychologie', year: '2006' },
    { country: 'Yeditepe', what: 'Engelli Kişilerle İletişim Rehberi', year: '2005' }
  ],

  // ---- Blog ----
  // Yazı yoksa blog bölümü sitede görünmez. Yazı eklemek için örnek:
  // { id: 'ilk-yazi', minutes: 4, date: '2027-01-10', title: { tr: 'Başlık', en: 'Title' }, body: [ 'Paragraf 1', 'Paragraf 2' ] }
  posts: []
};
