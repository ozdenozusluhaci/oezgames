import json,html
from cards import CARDS
esc=html.escape
data={}
for n,d in CARDS.items():
    data[n]={'slug':d['slug'],'pdf':d['pdf'],'tr':d['tr'],'en':d['en']}
page='''<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Aktivite Kartları · Activity Cards | Özden Studio</title>
<meta name="description" content="Doğadan kil tabaklar: yaprak, deniz kabuğu, kozalak ve taşlarla çocuklarla birlikte yapılacak duyusal etkinlik kartları. Nature clay activity cards for children and parents.">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="stylesheet" href="/bahce/common.css"><link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#14213D">
<script>if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("/sw.js").catch(function(){});</script>
<script src="/club/club.js" defer></script>
<style>
main{width:min(100%,760px)}
.toc{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin:6px 0 22px;padding:0;list-style:none}
.toc a{display:block;text-decoration:none;color:var(--ink);background:var(--card);border:2px solid var(--line);border-radius:16px;padding:8px;text-align:center;font-size:15px}
.toc img{width:100%;height:auto;border-radius:10px;display:block;margin-bottom:6px}
article{background:var(--card);border:2px solid var(--line);border-radius:22px;padding:20px 22px;margin:0 0 22px;scroll-margin-top:12px;font-weight:500}
.kick{letter-spacing:.14em;font-size:13px;font-weight:800;color:#2f6b3a;margin:0}
article h2{font-family:Georgia,serif;font-size:clamp(24px,5vw,32px);margin:4px 0 0}
.sub{font-family:Georgia,serif;font-style:italic;color:#8a6b3d;margin:0 0 10px}
.intro{font-style:italic}
article h3{font-family:Georgia,serif;font-size:20px;margin:18px 0 6px;border-bottom:1px solid var(--line);padding-bottom:4px}
article li{margin:4px 0}
.note{background:rgba(201,162,74,.13);border-radius:14px;padding:12px 16px;margin-top:14px}
.safe{color:#8a3b2e;font-size:16px}
@media(prefers-color-scheme:dark){.safe{color:#ffb4a8}.kick{color:#8fd19e}.sub{color:#e2c48a}}
.dl{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
.dl a{display:inline-flex;align-items:center;gap:8px;text-decoration:none;font-weight:700;border-radius:999px;padding:12px 18px;border:3px solid var(--ink);color:var(--ink);background:var(--card);box-shadow:0 4px 0 var(--ink)}
.dl a.pri{background:var(--ink);color:var(--bg)}
</style></head>
<body>
<header><a class="back" id="back" href="/ada/">⟵</a><select id="lang" aria-label="Language / Dil"></select></header>
<main>
<h1 id="t"></h1><p class="lead" id="lead"></p>
<ul class="toc" id="toc"></ul>
<div id="cards"></div>
</main>
<footer>© 2026 Özden Öz Uslu · Özden Studio · <a href="mailto:info@ozdenozuslu.com">info@ozdenozuslu.com</a></footer>
<script>
(function(){
var DATA=__DATA__;
var UI={tr:{back:'Adaya dön',t:'Aktivite Kartları',lead:'Doğadan topladıklarınızla kil tabaklar: yaprak, deniz kabuğu, kozalak ve taş. Her kartı okuyabilir, basılabilir PDF olarak indirebilirsiniz.',pdf:'PDF indir (Türkçe)',pdfO:'English PDF'},
 en:{back:'Back to the island',t:'Activity Cards',lead:'Clay dishes made with treasures from nature: leaves, sea shells, pinecones and stones. Read each card here or download it as a printable PDF.',pdf:'Download PDF (English)',pdfO:'Türkçe PDF'}};
var NAMES={tr:'Türkçe',en:'English',de:'Deutsch',es:'Español',fr:'Français',it:'Italiano',nl:'Nederlands'};
var qs=new URLSearchParams(location.search),L0=qs.get('lang')||(function(){try{return localStorage.getItem('oez.lang')}catch(e){}})()||(navigator.language||'en').slice(0,2);
var L=L0==='tr'?'tr':'en',U=UI[L];document.documentElement.lang=L;var $=function(i){return document.getElementById(i)};
$('lang').innerHTML=Object.keys(NAMES).map(function(k){return '<option value="'+k+'"'+(k===L0||(!NAMES[L0]&&k===L)?' selected':'')+'>'+NAMES[k]+'</option>'}).join('');
$('lang').onchange=function(){try{localStorage.setItem('oez.lang',this.value)}catch(e){}location.search='?lang='+this.value};
$('t').textContent=U.t;$('lead').textContent=U.lead;$('back').textContent='⟵ '+U.back;$('back').href='/ada/?lang='+L0;document.title=U.t+' · Özden Studio';
function e(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function li(a){return a.map(function(x){return '<li>'+(x[0]?'<strong>'+e(x[0].trim())+'</strong> ':'')+e(x[1])+'</li>'}).join('')}
var toc='',out='';
Object.keys(DATA).forEach(function(n){var d=DATA[n],c=d[L],o=L==='tr'?'en':'tr';
 toc+='<li><a href="#'+d.slug+'"><img src="'+d.slug+'/kart.png" alt="" width="480" height="679" loading="lazy">'+e(c.title)+'</a></li>';
 var notes=Array.isArray(c.note)?c.note.map(function(x){return '<p><strong>'+e(x[0].trim())+'</strong> '+e(x[1])+'</p>'}).join(''):'<p>'+e(c.note)+'</p>';
 out+='<article id="'+d.slug+'" aria-labelledby="h'+n+'"><p class="kick">'+e(c.kicker)+'</p><h2 id="h'+n+'">'+e(c.title)+'</h2><p class="sub">'+e(c.sub)+'</p><p class="intro">'+e(c.intro)+'</p>'+
  '<h3>'+e(c.h1)+'</h3><ul>'+li(c.mat)+'</ul><h3>'+e(c.h2)+'</h3><ol>'+li(c.steps)+'</ol><h3>'+e(c.h3)+'</h3><ul>'+li(c.learn)+'</ul>'+
  '<div class="note"><h3 style="border:0;margin-top:0">'+e(c.h4)+'</h3>'+notes+'</div><p class="safe">⚠ '+e(c.safe)+'</p>'+
  '<div class="dl"><a class="pri" href="'+d.slug+'/'+d.pdf[L]+'" download data-club="activity">'+U.pdf+'</a><a href="'+d.slug+'/'+d.pdf[o]+'" download data-club="activity" hreflang="'+o+'">'+U.pdfO+'</a></div></article>'});
$('toc').innerHTML=toc;$('cards').innerHTML=out;
})();
</script>
</body></html>'''
open('/home/claude/oezgames/bahce/aktivite/index.html','w',encoding='utf-8').write(page.replace('__DATA__',json.dumps(data,ensure_ascii=False)))
