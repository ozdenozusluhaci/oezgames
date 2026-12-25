import math, subprocess, os
OUT='/home/claude/tr/boya'
W,H=595,842
def star(cx,cy,r1,r2,n=5,rot=-90):
    pts=[]
    for i in range(2*n):
        r=r1 if i%2==0 else r2; a=math.radians(rot+i*180/n); pts.append(f'{cx+r*math.cos(a):.1f},{cy+r*math.sin(a):.1f}')
    return 'M'+' L'.join(pts)+'Z'
def sun(cx,cy,r,rays=10):
    s=f'<circle cx="{cx}" cy="{cy}" r="{r}"/>'
    for i in range(rays):
        a=2*math.pi*i/rays; s+=f'<path d="M{cx+math.cos(a)*(r+10):.1f} {cy+math.sin(a)*(r+10):.1f} L{cx+math.cos(a)*(r+26):.1f} {cy+math.sin(a)*(r+26):.1f}"/>'
    return s
def flower(x,y,s=1):
    p=''.join(f'<circle cx="{x+math.cos(a)*11*s:.1f}" cy="{y+math.sin(a)*11*s:.1f}" r="{9*s:.1f}"/>' for a in [i*2*math.pi/5-math.pi/2 for i in range(5)])
    return f'<path d="M{x} {y+12*s} V{y+44*s}"/>'+p+f'<circle cx="{x}" cy="{y}" r="{6*s:.1f}"/>'
def waves(y,x0=60,x1=535,amp=10,step=50):
    d=f'M{x0} {y}'; x=x0
    while x<x1: d+=f' q{step/4} {-amp} {step/2} 0 t{step/2} 0'; x+=step
    return f'<path d="{d}" fill="none"/>'
P={}
P['ev']=('Ev','House','Bu evde kimler yaşıyor? Evin en sevdiğin köşesi neresi?','Who lives in this house? Which corner do you like best?',
 sun(130,210,30)+'<rect x="372" y="236" width="38" height="86" />'
 '<path d="M386 226 q-14 -18 4 -30 q18 -12 6 -32" fill="none"/>'
 '<rect x="165" y="360" width="265" height="280" rx="6"/>'
 '<path d="M140 372 L297 222 L455 372 Z"/>'
 '<path d="M270 640 V560 a27 27 0 0 1 54 0 V640"/><circle cx="312" cy="600" r="5" fill="#000"/>'
 '<rect x="190" y="420" width="62" height="62" rx="6"/><path d="M221 420 V482 M190 451 H252" fill="none"/>'
 '<rect x="343" y="420" width="62" height="62" rx="6"/><path d="M374 420 V482 M343 451 H405" fill="none"/>'
 '<circle cx="297" cy="320" r="20"/>'
 '<path d="M60 640 H535" fill="none"/>'+flower(110,600)+flower(485,600)+flower(150,615,.8))
P['agac']=('Ağaç','Tree','Bu ağaç kaç yaşında? Dallarında kimler saklanıyor?','How old is this tree? Who hides in its branches?',
 '<path d="M265 650 C270 580 272 520 268 450 L326 450 C322 520 324 580 330 650 C350 655 370 662 385 672 L210 672 C225 662 245 655 265 650 Z"/>'
 '<path d="M296 520 q-30 -30 -60 -40 M300 500 q30 -25 58 -30" fill="none"/>'
 '<path d="M297 470 C160 480 110 400 150 340 C110 280 170 200 240 215 C260 160 340 160 360 215 C430 195 490 270 450 335 C495 395 440 485 297 470 Z"/>'
 '<circle cx="220" cy="330" r="14"/><circle cx="360" cy="300" r="14"/><circle cx="300" cy="400" r="14"/><circle cx="410" cy="390" r="14"/><circle cx="200" cy="420" r="14"/>'
 '<path d="M60 672 H535" fill="none"/>'+''.join(f'<path d="M{x} 672 l6 -18 l6 18 l6 -14 l6 14" fill="none"/>' for x in (90,140,430,480)))
P['dinozor']=('Dinozor','Dinosaur','Bu dinozor ne zaman kocaman bir sesle kükrer? Ne zaman sakinleşir?','When does this dinosaur roar loudly? When does it calm down?',
 '<path d="M150 520 C120 560 80 575 55 560 C90 570 120 540 140 500"/>'
 '<path d="M140 500 C150 420 250 400 330 420 C360 380 365 300 380 250 C390 215 450 205 470 240 C485 265 470 285 445 285 C425 285 415 300 410 330 C400 400 420 470 420 520 C420 580 330 610 250 600 C190 595 140 570 140 500 Z"/>'
 '<circle cx="450" cy="245" r="7" fill="#000"/><path d="M455 268 q10 6 18 -2" fill="none"/>'
 '<rect x="180" y="575" width="48" height="85" rx="20"/><rect x="250" y="585" width="48" height="78" rx="20"/><rect x="335" y="575" width="48" height="85" rx="20"/>'
 '<circle cx="240" cy="480" r="18"/><circle cx="300" cy="460" r="13"/><circle cx="290" cy="525" r="15"/><circle cx="360" cy="500" r="12"/>'
 '<path d="M360 390 l18 -14 M368 350 l18 -12 M375 310 l18 -10" fill="none"/>'
 '<path d="M60 662 H535" fill="none"/>'+flower(490,618)+flower(80,625,.8))
P['at']=('At','Horse','Bu at nereye koşuyor? Yanında kim var?','Where is this horse running? Who is with it?',
 '<path d="M175 430 C165 390 200 370 260 372 L360 372 C410 372 425 410 420 445 C415 490 385 505 340 505 L240 505 C195 505 180 470 175 430 Z"/>'
 '<path d="M355 380 L392 270 L440 290 L412 395 Z"/>'
 '<path d="M392 270 C400 230 430 215 455 225 C485 235 500 270 492 290 C486 305 465 308 445 300 Z"/>'
 '<path d="M410 232 L405 200 L428 222 M440 222 L446 192 L458 224" />'
 '<circle cx="462" cy="252" r="6" fill="#000"/><circle cx="485" cy="285" r="3" fill="#000"/>'
 '<path d="M400 245 q-22 20 -14 40 q-20 18 -10 40 q-18 20 -8 42" fill="none" stroke-width="9"/>'
 '<path d="M180 420 C130 420 115 480 140 530 C120 490 140 460 170 455" />'
 '<rect x="205" y="490" width="30" height="140" rx="12"/><rect x="250" y="495" width="30" height="135" rx="12"/><rect x="330" y="490" width="30" height="140" rx="12"/><rect x="375" y="485" width="30" height="145" rx="12"/>'
 '<path d="M200 630 h40 M245 630 h40 M325 630 h40 M370 630 h40" stroke-width="10"/>'
 '<path d="M60 640 H535" fill="none"/>'+flower(500,600,.8)+flower(95,600,.8))
P['kopru']=('Köprü','Bridge','Köprünün öbür tarafında ne var? Karşıya kim geçiyor?','What is on the other side of the bridge? Who is crossing?',
 '<path d="M60 470 C60 430 120 400 170 400 L425 400 C475 400 535 430 535 470 L535 560 L470 560 C470 480 400 440 297 440 C195 440 125 480 125 560 L60 560 Z"/>'
 '<path d="M100 400 V350 M160 400 V350 M220 400 V350 M280 400 V350 M340 400 V350 M400 400 V350 M460 400 V350 M90 350 H505" fill="none"/>'
 '<path d="M180 470 l18 -10 M245 448 l10 -6 M350 448 l10 6 M415 470 l18 10" fill="none"/>'
 +waves(600,60,535,12,60)+waves(650,80,515,10,50)+waves(700,100,495,8,45)
 +'<path d="M60 560 H125 M470 560 H535" fill="none"/>'+sun(470,220,28,9)+'<path d="M120 240 q20 -20 40 0 q20 -20 40 0" fill="none"/>')
P['kaplumbaga']=('Kaplumbağa','Turtle','Kaplumbağa kabuğuna ne zaman saklanır? Ne zaman başını çıkarır?','When does the turtle hide in its shell? When does it peek out?',
 '<path d="M140 520 C140 380 220 320 300 320 C380 320 460 380 460 520 Z"/>'
 '<path d="M255 370 L345 370 L375 430 L345 490 L255 490 L225 430 Z" fill="none"/>'
 '<path d="M255 370 L215 340 M345 370 L385 340 M375 430 L455 445 M345 490 L380 520 M255 490 L220 520 M225 430 L145 445" fill="none"/>'
 '<path d="M120 520 H480" stroke-width="10"/>'
 '<path d="M460 500 C500 470 545 480 545 520 C545 555 505 560 470 540"/>'
 '<circle cx="515" cy="505" r="6" fill="#000"/><path d="M515 528 q10 5 18 -3" fill="none"/>'
 '<rect x="170" y="520" width="50" height="55" rx="20"/><rect x="380" y="520" width="50" height="55" rx="20"/>'
 '<path d="M140 505 L95 515 L135 530" />'
 '<path d="M60 580 H535" fill="none"/>'+flower(100,540,.8)+flower(75,555,.6))
P['kelebek']=('Kelebek','Butterfly','Bu kelebek tırtılken neler yaşadı? Şimdi nereye uçuyor?','What did this butterfly go through as a caterpillar? Where is it flying now?',
 '<path d="M290 420 C230 300 110 250 90 330 C75 400 160 450 285 440 Z"/>'
 '<path d="M305 420 C365 300 485 250 505 330 C520 400 435 450 310 440 Z"/>'
 '<path d="M285 450 C200 470 140 540 175 590 C210 630 270 570 290 470 Z"/>'
 '<path d="M310 450 C395 470 455 540 420 590 C385 630 325 570 305 470 Z"/>'
 '<rect x="283" y="360" width="30" height="230" rx="15"/>'
 '<path d="M290 365 C280 320 250 300 240 280 M306 365 C316 320 346 300 356 280" fill="none"/>'
 '<circle cx="236" cy="276" r="8"/><circle cx="360" cy="276" r="8"/>'
 '<circle cx="170" cy="345" r="24"/><circle cx="425" cy="345" r="24"/><circle cx="210" cy="540" r="16"/><circle cx="385" cy="540" r="16"/>'
 +'<path d="'+star(120,620,16,7)+'"/><path d="'+star(480,200,14,6)+'"/>')
P['fener']=('Deniz Feneri','Lighthouse','Bu fener kime yol gösteriyor? Karanlıkta kim onu arıyor?','Who does this lighthouse guide? Who is looking for it in the dark?',
 '<path d="M245 620 L265 300 L330 300 L350 620 Z"/>'
 '<path d="M258 520 L337 520 M261 440 L334 440 M263 370 L332 370" fill="none"/>'
 '<rect x="255" y="245" width="85" height="55" rx="6"/><path d="M280 245 V300 M315 245 V300" fill="none"/>'
 '<path d="M245 245 L297 195 L350 245 Z"/><circle cx="297" cy="185" r="8"/>'
 '<path d="M240 300 H355" stroke-width="10"/>'
 '<path d="M250 265 L90 215 L90 315 Z M345 265 L505 215 L505 315 Z" fill="none" stroke-dasharray="14 10"/>'
 '<rect x="285" y="560" width="26" height="60" rx="10"/>'
 '<path d="M150 650 C170 600 230 610 245 620 L350 620 C380 600 440 610 455 650 Z"/>'
 +waves(680,60,535,12,60)+waves(718,80,515,10,50))
P['kale']=('Kale','Castle','Bu kalede kim korunuyor? Kapıyı kime açarlar?','Who is kept safe in this castle? Who do they open the gate for?',
 '<path d="M150 650 V400 H175 V375 H205 V400 H235 V375 H265 V400 H330 V375 H360 V400 H390 V375 H420 V400 H445 V650 Z"/>'
 '<rect x="90" y="330" width="80" height="320"/><path d="M80 335 L130 245 L180 335 Z"/>'
 '<rect x="425" y="330" width="80" height="320"/><path d="M415 335 L465 245 L515 335 Z"/>'
 '<path d="M130 245 V205 L165 218 L130 230 M465 245 V205 L500 218 L465 230"/>'
 '<path d="M255 650 V560 a42 42 0 0 1 84 0 V650"/><path d="M270 650 V575 M285 650 V555 M300 650 V552 M315 650 V555 M330 650 V575" fill="none"/>'
 '<path d="M118 420 v-24 a12 12 0 0 1 24 0 v24 Z M453 420 v-24 a12 12 0 0 1 24 0 v24 Z M210 480 v-24 a12 12 0 0 1 24 0 v24 Z M362 480 v-24 a12 12 0 0 1 24 0 v24 Z"/>'
 '<path d="M60 650 H535" fill="none"/>'+sun(297,215,26,9))
P['tekne']=('Tekne','Boat','Bu teknede kim yolculuk ediyor? Nereye gidiyorlar?','Who is travelling on this boat? Where are they going?',
 '<path d="M300 200 V540" fill="none"/>'
 '<path d="M308 215 L450 520 L308 520 Z"/><path d="M292 250 L165 520 L292 520 Z"/>'
 '<path d="M300 200 L350 215 L300 232"/>'
 '<path d="M110 540 H490 L445 610 H155 Z"/><circle cx="210" cy="575" r="12"/><circle cx="300" cy="575" r="12"/><circle cx="390" cy="575" r="12"/>'
 +waves(640,60,535,12,60)+waves(690,80,515,10,50)+sun(110,210,26,9)+'<path d="M420 260 q15 -15 30 0 q15 -15 30 0" fill="none"/>')
P['yuva']=('Yuva','Nest','Yuvadaki yavrular neye ihtiyaç duyar? Onlara kim bakıyor?','What do the chicks in the nest need? Who looks after them?',
 '<path d="M60 560 C200 540 380 545 535 520" stroke-width="16" fill="none"/>'
 '<path d="M430 532 C460 500 500 495 520 470 M470 528 C490 545 520 548 535 560" fill="none"/>'
 '<path d="M500 470 C515 440 545 440 550 460 C540 475 520 478 500 470 Z"/>'
 '<circle cx="230" cy="420" r="38"/><circle cx="300" cy="400" r="42"/><circle cx="370" cy="420" r="38"/>'
 '<path d="M220 382 L230 350 L240 382 M290 360 L300 325 L310 360 M360 382 L370 350 L380 382" fill="none"/>'
 '<circle cx="218" cy="412" r="5" fill="#000"/><circle cx="242" cy="412" r="5" fill="#000"/><path d="M220 428 L230 446 L240 428 Z"/>'
 '<circle cx="287" cy="392" r="5" fill="#000"/><circle cx="313" cy="392" r="5" fill="#000"/><path d="M288 410 L300 432 L312 410 Z"/>'
 '<circle cx="358" cy="412" r="5" fill="#000"/><circle cx="382" cy="412" r="5" fill="#000"/><path d="M360 428 L370 446 L380 428 Z"/>'
 '<path d="M150 450 C150 540 450 540 450 450 C400 470 200 470 150 450 Z"/>'
 '<path d="M175 480 q40 15 80 5 M250 500 q50 12 100 -2 M330 482 q40 8 85 -5 M190 505 l50 10 M360 507 l50 -12" fill="none"/>'
 +'<path d="M120 250 q22 -22 44 0 q22 -22 44 0" fill="none"/>'+sun(470,230,26,9))
P['kapi']=('Kapı','Door','Bu kapının arkasında ne var? Anahtar kimde?','What is behind this door? Who has the key?',
 '<path d="M180 660 V330 a117 117 0 0 1 234 0 V660 Z"/>'
 '<path d="M219 660 V300 M258 660 V240 M297 660 V215 M336 660 V240 M375 660 V300" fill="none"/>'
 '<circle cx="385" cy="480" r="13"/><path d="M380 510 a8 8 0 1 1 10 0 l4 20 h-18 Z"/>'
 '<path d="M150 660 H444 V690 H150 Z"/>'
 '<path d="M180 400 C140 380 150 330 170 300 M414 400 C454 380 444 330 424 300" fill="none"/>'
 '<circle cx="160" cy="330" r="12"/><circle cx="150" cy="370" r="10"/><circle cx="436" cy="330" r="12"/><circle cx="446" cy="370" r="10"/>'
 '<circle cx="90" cy="708" r="15"/><circle cx="90" cy="708" r="5"/><path d="M105 708 H150 M136 708 v12 M148 708 v9" fill="none"/>'
 +flower(480,640,.8)+flower(515,650,.7))

from reportlab.graphics.barcode import qrencoder
def qr_svg(url,x,y,size):
    q=qrencoder.QRCode(None, qrencoder.QRErrorCorrectLevel.M); q.addData(url); q.make(); n=q.getModuleCount(); m=size/(n+2)
    d=''.join(f'M{x+(c+1)*m:.2f} {y+(r+1)*m:.2f}h{m:.2f}v{m:.2f}h{-m:.2f}z' for r in range(n) for c in range(n) if q.isDark(r,c))
    return f'<rect x="{x}" y="{y}" width="{size}" height="{size}" fill="#fff"/><path d="{d}" fill="#000"/>'
YT='https://www.youtube.com/channel/UC6wkxqsQmjzJuPtkUa09w2g'; IG='https://www.instagram.com/ozdenozuslu/'
SIG='<text x="{x}" y="{y}" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="{fs}" fill="#333">Özden Studio by Özden Öz Uslu · info@ozdenozuslu.com</text>'
ORDER=['ev','agac','dinozor','at','kopru','kaplumbaga','kelebek','fener','kale','tekne','yuva','kapi']
def page(key):
    tr,en,ptr,pen,body=P[key]
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}pt" height="{H}pt" viewBox="0 0 {W} {H}">
<rect width="{W}" height="{H}" fill="#fff"/>
<rect x="24" y="24" width="{W-48}" height="{H-48}" rx="26" fill="none" stroke="#000" stroke-width="3"/>
<rect x="32" y="32" width="{W-64}" height="{H-64}" rx="20" fill="none" stroke="#000" stroke-width="1.2"/>
<text x="{W/2}" y="92" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="40" fill="#fff" stroke="#000" stroke-width="2.2">{tr}</text>
<text x="{W/2}" y="122" text-anchor="middle" font-family="DejaVu Sans" font-size="17" fill="#555">{en}</text>
<g fill="#fff" stroke="#000" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">{body}</g>
<text x="{W/2}" y="748" text-anchor="middle" font-family="DejaVu Sans" font-size="13" fill="#444">{ptr}</text>
<text x="{W/2}" y="765" text-anchor="middle" font-family="DejaVu Sans" font-size="11" fill="#777" font-style="italic">{pen}</text>
{SIG.format(x=W/2,y=786,fs=10)}
<text x="{W/2}" y="800" text-anchor="middle" font-family="DejaVu Sans" font-size="7.5" fill="#999">© 2026 Özden Öz Uslu · ozdenozuslu.com · Ücretsiz eğitim amaçlı kullanım · Free for educational use</text>
{qr_svg(YT,42,752,46)}{qr_svg(IG,W-88,752,46)}
</svg>'''
def cover():
    mini=[('ev',0,0),('dinozor',1,0),('kelebek',2,0),('fener',0,1),('kaplumbaga',1,1),('tekne',2,1)]
    g=''
    for k,cx,cy in mini:
        g+=f'<g transform="translate({80+cx*150} {300+cy*190}) scale(0.24)"><g fill="#fff" stroke="#000" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">{P[k][4]}</g></g>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}pt" height="{H}pt" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="#fff"/>
<rect x="24" y="24" width="{W-48}" height="{H-48}" rx="26" fill="none" stroke="#000" stroke-width="3"/>
<text x="{W/2}" y="130" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="42">Sembol Bahçesi</text>
<text x="{W/2}" y="168" text-anchor="middle" font-family="DejaVu Serif" font-size="22" fill="#444">Symbol Garden</text>
<text x="{W/2}" y="210" text-anchor="middle" font-family="DejaVu Sans" font-size="15" fill="#444">Kalın çizgili boyama sayfaları · Thick-line colouring pages</text>
{g}
<text x="{W/2}" y="720" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="24">Özden Öz Uslu</text>
<text x="{W/2}" y="748" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="14" fill="#444">Özden Studio by Özden Öz Uslu</text>
<text x="{W/2}" y="768" text-anchor="middle" font-family="DejaVu Sans" font-size="12" fill="#666">info@ozdenozuslu.com · ozdenozuslu.com</text>
{qr_svg(YT,60,700,80)}<text x="100" y="795" text-anchor="middle" font-family="DejaVu Sans" font-size="10">YouTube</text>
{qr_svg(IG,W-140,700,80)}<text x="{W-100}" y="795" text-anchor="middle" font-family="DejaVu Sans" font-size="10">Instagram</text></svg>'''
GUIDE_TR=['Bu sayfalar oyun terapisinde sık kullanılan sembollerden yola çıkar:','ev, ağaç, dinozor, at, köprü, kaplumbağa, kelebek, deniz feneri,','kale, tekne, yuva ve kapı.','','Nasıl kullanılır?','• Çocuğun seçtiği sayfayla başlayın; renkleri ve süreyi o seçsin.','• Alttaki sorular yalnızca bir davettir. Çocuk anlatmak istemezse zorlamayın.','• Çizimi yorumlamak yerine merak edin: “Bana bu ev hakkında anlatır mısın?”','• Çocuğun kendi hikâyesini, kendi sözcükleriyle dinleyin.','','Bu sayfalar bir tanı ya da değerlendirme aracı değildir.','Kaygı verici bir durum fark ederseniz bir uzmana danışın.']
GUIDE_EN=['These pages draw on symbols often used in play therapy:','house, tree, dinosaur, horse, bridge, turtle, butterfly, lighthouse,','castle, boat, nest and door.','','How to use them','• Start with the page the child chooses; let them pick the colours.','• The questions at the bottom are only an invitation. Never push a child to talk.','• Be curious rather than interpreting: “Can you tell me about this house?”','• Listen to the child’s own story, in their own words.','','These pages are not a diagnostic or assessment tool.','If something worries you, please talk to a professional.']
def guide():
    lines=''
    y=110
    lines+=f'<text x="60" y="{y}" font-family="DejaVu Serif" font-weight="bold" font-size="22">Yetişkinler için kısa not</text>'; y+=36
    for l in GUIDE_TR:
        w='bold' if l=='Nasıl kullanılır?' else 'normal'; lines+=f'<text x="60" y="{y}" font-family="DejaVu Sans" font-size="12.5" font-weight="{w}">{l}</text>'; y+=21
    y+=24; lines+=f'<text x="60" y="{y}" font-family="DejaVu Serif" font-weight="bold" font-size="22">A short note for adults</text>'; y+=36
    for l in GUIDE_EN:
        w='bold' if l=='How to use them' else 'normal'; lines+=f'<text x="60" y="{y}" font-family="DejaVu Sans" font-size="12.5" font-weight="{w}">{l}</text>'; y+=21
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}pt" height="{H}pt" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="#fff"/><rect x="24" y="24" width="{W-48}" height="{H-48}" rx="26" fill="none" stroke="#000" stroke-width="3"/>{lines}<text x="{W/2}" y="812" text-anchor="middle" font-family="DejaVu Sans" font-size="9" fill="#999">© 2026 Özden Öz Uslu · ozdenozuslu.com</text></svg>'
files=[]
for name,svg in [('00-kapak',cover()),('01-not',guide())]+[(f'{i+2:02d}-{k}',page(k)) for i,k in enumerate(ORDER)]:
    fp=f'{OUT}/{name}.svg'; open(fp,'w',encoding='utf-8').write(svg); files.append(fp)
subprocess.run(['rsvg-convert','-f','pdf','-o',f'{OUT}/Sembol-Bahcesi-Boyama.pdf']+files,check=True)
for fp in files[:4]+files[6:7]:
    subprocess.run(['rsvg-convert','-w','600',fp,'-o',fp.replace('.svg','.png')],check=True)
print('done',len(files))
