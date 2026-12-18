/* ============================================================
   İÇERİK DOSYASI — Sitedeki her şeyi buradan değiştirirsin.
   Kurallar:
   - Metinler tırnak içinde: 'metin'
   - Her öğenin sonunda virgül olsun.
   - Çok dilli alanlar: { tr: '...', en: '...', de: '...', es: '...', fr: '...', it: '...' }
     Bir dil eksikse İngilizcesi gösterilir.
   ============================================================ */

window.SITE = {
  name: 'Özden Öz Uslu',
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
      tr: 'Psikoloğum (ODTÜ) ve sosyal antropoloğum (Yeditepe). 2001’den beri Yeditepe Üniversitesi’ndeyim; engelli öğrenci biriminde, binlerce çalışanın eğitiminde ve çalışan destek merkezinde görev yaptım, bugün de ders veriyorum. “Engellerle ve Ayrımcılıkla Mücadele” programımı şirketlere, belediyelere, hastanelere ve üniversitelere taşıdım. Kitaplar yazıyorum, LumeTech LLC çatısı altında eğitici ve erişilebilir oyunlar geliştiriyorum, zaman zaman da stand-up gösterileriyle sahneye çıkıyorum. Türkçe, İngilizce ve Almanca çalışıyorum.',
      en: 'I am a psychologist (METU) and social anthropologist (Yeditepe). I have been at Yeditepe University since 2001, working in the disability support unit, training thousands of staff and running the Staff Support Centre, and I still teach there today. I took my programme “Combating Barriers and Discrimination” to companies, municipalities, hospitals and universities. I write books, build educational and accessible games under LumeTech LLC, and now and then take the stage with my stand-up shows. I work in Turkish, English and German.',
      de: 'Ich bin Psychologin (METU) und Sozialanthropologin (Yeditepe). Seit 2001 arbeite ich an der Yeditepe-Universität: in der Beratungsstelle für Studierende mit Behinderung, in der Weiterbildung von Tausenden Beschäftigten und als Leiterin des Mitarbeiter-Unterstützungszentrums; heute lehre ich dort weiterhin. Mein Programm „Barrieren und Diskriminierung überwinden“ habe ich in Unternehmen, Kommunen, Krankenhäuser und Universitäten gebracht. Ich schreibe Bücher, entwickle unter LumeTech LLC lehrreiche und barrierefreie Spiele und stehe ab und zu mit meinen Stand-up-Shows auf der Bühne. Ich arbeite auf Türkisch, Englisch und Deutsch.',
      es: 'Soy psicóloga (METU) y antropóloga social (Yeditepe). Trabajo en la Universidad Yeditepe desde 2001: en la unidad de apoyo a estudiantes con discapacidad, en la formación de miles de empleados y al frente del Centro de Apoyo al Personal, y hoy sigo dando clases allí. He llevado mi programa «Superar barreras y discriminación» a empresas, ayuntamientos, hospitales y universidades. Escribo libros, desarrollo juegos educativos y accesibles con LumeTech LLC y, de vez en cuando, subo al escenario con mis espectáculos de stand-up. Trabajo en turco, inglés y alemán.',
      fr: 'Je suis psychologue (METU) et anthropologue sociale (Yeditepe). Depuis 2001, je travaille à l’Université Yeditepe : au service d’accompagnement des étudiants en situation de handicap, dans la formation de milliers de salariés et à la tête du Centre de soutien au personnel ; j’y enseigne toujours. J’ai porté mon programme « Combattre les obstacles et la discrimination » dans des entreprises, des municipalités, des hôpitaux et des universités. J’écris des livres, je crée des jeux éducatifs et accessibles avec LumeTech LLC et, de temps en temps, je monte sur scène avec mes spectacles de stand-up. Je travaille en turc, en anglais et en allemand.',
      it: 'Sono psicologa (METU) e antropologa sociale (Yeditepe). Lavoro all’Università Yeditepe dal 2001: nell’unità di supporto agli studenti con disabilità, nella formazione di migliaia di dipendenti e alla guida del Centro di supporto al personale; ancora oggi vi insegno. Ho portato il mio programma «Superare barriere e discriminazione» in aziende, comuni, ospedali e università. Scrivo libri, sviluppo giochi educativi e accessibili con LumeTech LLC e ogni tanto salgo sul palco con i miei spettacoli di stand-up. Lavoro in turco, inglese e tedesco.'
    },
    stats: { books: 6, games: 16, countries: 30, shows: 2 },
    cvPdf: 'pdf/ozgecmis.pdf',
    timeline: [
      { year: '2026', text: {
        tr: 'LumeTech LLC kurucusu; “The Psychological Architecture of the Workplace” 1. kitap yayımlandı; İstanbul Medeniyet Üniversitesi Hukuk Fakültesi',
        en: 'Founder of LumeTech LLC; “The Psychological Architecture of the Workplace”, Book 1, published; law studies at Istanbul Medeniyet University',
        de: 'Gründerin von LumeTech LLC; „The Psychological Architecture of the Workplace“, Band 1, erschienen; Jurastudium an der Istanbul-Medeniyet-Universität',
        es: 'Fundadora de LumeTech LLC; publicado el libro 1 de «The Psychological Architecture of the Workplace»; estudios de Derecho en la Universidad Medeniyet de Estambul',
        fr: 'Fondatrice de LumeTech LLC ; parution du tome 1 de « The Psychological Architecture of the Workplace » ; études de droit à l’Université Medeniyet d’Istanbul',
        it: 'Fondatrice di LumeTech LLC; pubblicato il volume 1 di «The Psychological Architecture of the Workplace»; studi di Giurisprudenza all’Università Medeniyet di Istanbul' } },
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
  // Dosyası yüklenmemiş bir oyunu (örn. doga-evim) listeye ancak yükledikten sonra ekle.
  games: [
    { folder: 'birdy-namnam', name: 'Birdy Namnam', screen: '#F4DDB0', art: 'bird',
      tag: { tr: 'Papağanla İngilizce kelimeler', en: 'Learn English words with a parrot', de: 'Englische Wörter lernen mit Papagei', es: 'Aprende inglés con un loro', fr: 'Apprendre l’anglais avec un perroquet', it: 'Impara l’inglese con un pappagallo' } },
    { folder: 'tabula', name: 'Tabula: The Lost Scripts', screen: '#E6D3A8', art: 'tablet',
      tag: { tr: 'Kayıp yazıları çöz', en: 'Decipher lost scripts', de: 'Verlorene Schriften entziffern', es: 'Descifra escrituras perdidas', fr: 'Déchiffrer des écritures perdues', it: 'Decifra scritture perdute' } },
    { folder: 'sevimli-balikci', name: 'Sevimli Balıkçı', screen: '#BFD3CF', art: 'fish',
      tag: { tr: 'Huzurlu balık tutma', en: 'Cozy fishing (in Turkish)', de: 'Gemütliches Angeln (auf Türkisch)', es: 'Pesca tranquila (en turco)', fr: 'Pêche paisible (en turc)', it: 'Pesca rilassante (in turco)' } }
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
