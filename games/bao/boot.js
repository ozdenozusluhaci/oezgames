/* BAO’s Ice Cream Sort · © 2026 LumeTech LLC · contact@lumetechllc.com */
/* Visible, accessible recovery instead of a blank startup screen. */
(()=>{'use strict';
 const panel=document.getElementById('boot-status'),detail=document.getElementById('boot-detail'),retry=document.getElementById('boot-retry');
 const lang=String(navigator.language||'en').slice(0,2).toLowerCase(),tr=lang==='tr';const B={en:['Getting your ice cream shop ready…','Try again'],tr:['Dondurmacı hazırlanıyor…','Yeniden dene'],es:['Preparando tu heladería…','Reintentar'],fr:['Préparation de ton glacier…','Réessayer'],it:['Preparo la tua gelateria…','Riprova'],pt:['A preparar a tua geladaria…','Tentar outra vez'],de:['Deine Eisdiele wird vorbereitet…','Erneut versuchen'],nl:['Je ijssalon wordt klaargezet…','Opnieuw proberen'],hu:['Készül a fagyizód…','Újra'],pl:['Przygotowuję lodziarnię…','Spróbuj ponownie']}[lang]||['Getting your ice cream shop ready…','Try again'];
 document.getElementById('boot-title').textContent=B[0];
 retry.textContent=B[1];
 retry.onclick=()=>{const u=new URL(location.href);u.searchParams.set('reload',Date.now());location.replace(u.href);};
 let ready=false;
 function failed(message){if(ready)return;panel.hidden=false;document.getElementById('boot-title').textContent=tr?'Oyun başlatılamadı':'The game could not start';detail.textContent=(tr?'Kayıtların silinmedi. İnternet bağlantını kontrol edip yeniden deneyebilirsin. Hata: ':'Your progress has not been deleted. Check your connection and try again. Error: ')+message;retry.hidden=false;}
 window.addEventListener('error',e=>failed(e.message||('Could not load '+(e.target?.src||'game file'))),true);
 window.addEventListener('unhandledrejection',e=>failed(String(e.reason?.message||e.reason)));
 window.BaoBoot={ready(){ready=true;panel.hidden=true;},failed};
})();
