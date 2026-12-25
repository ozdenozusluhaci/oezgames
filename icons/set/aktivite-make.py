import textwrap, subprocess, html, math, sys
sys.path.insert(0,'/home/claude/tr/boya')
from reportlab.graphics.barcode import qrencoder
def qr_svg(url,x,y,size):
    q=qrencoder.QRCode(None, qrencoder.QRErrorCorrectLevel.M); q.addData(url); q.make(); n=q.getModuleCount(); m=size/(n+2)
    d=''.join(f'M{x+(c+1)*m:.2f} {y+(r+1)*m:.2f}h{m:.2f}v{m:.2f}h{-m:.2f}z' for r in range(n) for c in range(n) if q.isDark(r,c))
    return f'<rect x="{x}" y="{y}" width="{size}" height="{size}" fill="#fff"/><path d="{d}" fill="#14213D"/>'
YT='https://www.youtube.com/channel/UC6wkxqsQmjzJuPtkUa09w2g'; IG='https://www.instagram.com/ozdenozuslu/'
W,H=595,842
from cards import CARDS
def esc(s): return html.escape(s)
def wrap(lbl,txt,width,fs,x,y,lh,bullet=None,col='#2b2b2b'):
    out=[]; full=lbl+txt; chars=int(width/(fs*0.5)); lines=textwrap.wrap(full,chars)
    for i,ln in enumerate(lines):
        if i==0 and lbl and ln.startswith(lbl):
            t=f'<tspan font-weight="700" fill="#2f6b3a">{esc(lbl.rstrip())}</tspan>\u00a0{esc(ln[len(lbl):].lstrip())}'
        else: t=esc(ln)
        out.append(f'<text x="{x}" y="{y+i*lh:.1f}" font-family="Inter" font-size="{fs}" fill="{col}">{t}</text>')
    if bullet: out.append(bullet(y))
    return ''.join(out), y+len(lines)*lh
def leaf(cx,cy,s,rot):
    # a big plane-tree-like leaf with veins
    pts=[]
    for i in range(0,361,4):
        a=math.radians(i); r=1+0.28*math.cos(5*a)**2*(1 if math.sin(a)<0.85 else 0.4)
        pts.append((math.cos(a)*r*0.95, math.sin(a)*r*0.85))
    d='M'+' L'.join(f'{x*s:.1f} {y*s:.1f}' for x,y in pts)+'Z'
    v=''.join(f'<path d="M0 {s*0.75:.0f} Q{math.cos(math.radians(a))*s*0.4:.0f} {math.sin(math.radians(a))*s*0.4:.0f} {math.cos(math.radians(a))*s*1.05:.0f} {math.sin(math.radians(a))*s*0.95:.0f}" stroke="#e9f6d8" stroke-width="2.2" fill="none"/>' for a in (-90,-50,-130,-15,-165))
    v+=''.join(f'<path d="M{math.cos(math.radians(a))*s*0.5:.0f} {math.sin(math.radians(a))*s*0.45:.0f} l{math.cos(math.radians(a+40))*s*0.22:.0f} {math.sin(math.radians(a+40))*s*0.22:.0f} M{math.cos(math.radians(a))*s*0.5:.0f} {math.sin(math.radians(a))*s*0.45:.0f} l{math.cos(math.radians(a-40))*s*0.22:.0f} {math.sin(math.radians(a-40))*s*0.22:.0f}" stroke="#e9f6d8" stroke-width="1.3" fill="none"/>' for a in (-90,-50,-130))
    return f'<g transform="translate({cx} {cy}) rotate({rot})"><path d="{d}" fill="#6fae5a" stroke="#3f7a35" stroke-width="2"/>{v}<path d="M0 {s*0.75:.0f} L0 {s*1.25:.0f}" stroke="#3f7a35" stroke-width="3" stroke-linecap="round"/></g>'
def dish(cx,cy):
    return (f'<g transform="translate({cx} {cy})"><ellipse cx="0" cy="22" rx="70" ry="14" fill="#000" opacity=".08"/>'
     '<path d="M-68 0 C-60 30 60 30 68 0 C40 -14 -40 -14 -68 0Z" fill="#f2e6cf" stroke="#b9a37a" stroke-width="2"/>'
     '<path d="M-50 -2 C-20 -12 20 -12 50 -2" stroke="#d8c6a1" stroke-width="2" fill="none"/>'
     '<path d="M0 -8 L0 18 M0 0 L-22 -6 M0 6 L24 0 M0 12 L-18 10" stroke="#cdb88f" stroke-width="1.6" fill="none"/></g>')
def foot(o,c,y=None):
    if y is None: y=0
    o.append(qr_svg(YT,40,744,52)+qr_svg(IG,W-92,744,52))
    o.append('<text x="66" y="808" text-anchor="middle" font-family="Inter" font-size="7" fill="#777">YouTube</text><text x="529" y="808" text-anchor="middle" font-family="Inter" font-size="7" fill="#777">Instagram</text>')
    o.append(f'<text x="{W/2}" y="772" text-anchor="middle" font-family="Lora" font-style="italic" font-size="13" fill="#333">Özden Studio <tspan font-size="10">by</tspan> Özden Öz Uslu</text>')
    o.append(f'<text x="{W/2}" y="788" text-anchor="middle" font-family="Inter" font-size="8.5" fill="#555">info@ozdenozuslu.com · ozdenozuslu.com</text>')
    o.append(f'<text x="{W/2}" y="801" text-anchor="middle" font-family="Inter" font-size="7" fill="#999">© 2026 Özden Öz Uslu · {esc(c["lic"])}</text>')
    o.append('</svg>'); return '\n'.join(o), y
def page(card,L,K=1.0,part=None):
    c=CARDS[card][L]; o=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}pt" height="{H}pt" viewBox="0 0 {W} {H}">','<rect width="100%" height="100%" fill="#FFFDF7"/>']
    o.append('<rect x="18" y="18" width="559" height="806" rx="20" fill="none" stroke="#C9A24A" stroke-width="2.2"/><rect x="24" y="24" width="547" height="794" rx="16" fill="none" stroke="#C9A24A" stroke-width=".8"/>')
    o.append(ART[card]())
    o.append(f'<text x="44" y="68" font-family="Inter" font-weight="700" font-size="9.5" letter-spacing="2.2" fill="#2f6b3a">{esc(c["kicker"])}</text>')
    tfs=min(34,380/(0.56*len(c['title'])))
    o.append(f'<text x="44" y="108" font-family="Lora" font-weight="700" font-size="{tfs:.1f}" fill="#14213D">{esc(c["title"])}</text>')
    o.append(f'<text x="44" y="134" font-family="Lora" font-style="italic" font-size="17" fill="#8a6b3d">{esc(c["sub"])}</text>')
    y=164; s,y=wrap('',c['intro'],370,11*K,44,y,15.5*K,col='#444'); o.append(s.replace('font-family="Inter"','font-family="Lora" font-style="italic"'))
    y=max(y,238)+6
    def head(t,y): o.append(f'<text x="44" y="{y}" font-family="Lora" font-weight="700" font-size="15.5" fill="#14213D">{esc(t)}</text><line x1="44" y1="{y+6}" x2="551" y2="{y+6}" stroke="#e3d7bd" stroke-width="1"/>'); return y+24
    y=head(c['h1'],y)
    for lb,tx in c['mat']:
        s,y2=wrap(lb,tx,480,10.5*K,62,y,14.5*K,bullet=lambda yy:f'<circle cx="52" cy="{yy-3.5}" r="3" fill="#6fae5a"/>'); o.append(s); y=y2+3
    y=head(c['h2'],y+8)
    for i,(lb,tx) in enumerate(c['steps']):
        s,y2=wrap(lb,tx,470,10.5*K,68,y,14.5*K,bullet=lambda yy,i=i:f'<circle cx="53" cy="{yy-4}" r="8" fill="#14213D"/><text x="53" y="{yy-0.5}" text-anchor="middle" font-family="Inter" font-weight="700" font-size="9.5" fill="#fff">{i+1}</text>'); o.append(s); y=y2+6
    y=head(c['h3'],y+6)
    for lb,tx in c['learn']:
        s,y2=wrap(lb,tx,480,10.5*K,62,y,14.5*K,bullet=lambda yy:f'<path d="M48 {yy-4} l3 3 l6 -7" stroke="#C9A24A" stroke-width="2" fill="none" stroke-linecap="round"/>'); o.append(s); y=y2+3
    if part=='a':
        return foot(o,c,y)
    if part=='b':
        o=o[:3]; o.append(ART[card]()); o.append(f'<text x="44" y="108" font-family="Lora" font-weight="700" font-size="30" fill="#14213D">{esc(c["title"])}</text>'); y=190
    # parent note box (note may be a string or a list of (label, text))
    y+=10; notes=c['note'] if isinstance(c['note'],list) else [('',c['note'])]
    fs=10.5*K; lh=14.5*K; chars=int(470/(fs*0.5)); blocks=[textwrap.wrap(lb+tx,chars) for lb,tx in notes]
    bh=30+sum(len(b) for b in blocks)*lh+(len(blocks)-1)*5
    o.append(f'<rect x="40" y="{y}" width="515" height="{bh}" rx="12" fill="#F3EDDC" stroke="#e3d7bd"/>')
    o.append(f'<text x="56" y="{y+22}" font-family="Lora" font-weight="700" font-size="13" fill="#8a6b3d">{esc(c["h4"])}</text>')
    yy=y+40
    for (lb,tx),b in zip(notes,blocks):
        for i,ln in enumerate(b):
            if i==0 and lb and ln.startswith(lb): t=f'<tspan font-weight="700">{esc(lb.rstrip())}</tspan>\u00a0{esc(ln[len(lb):].lstrip())}'
            else: t=esc(ln)
            o.append(f'<text x="56" y="{yy:.1f}" font-family="Inter" font-size="{fs:.2f}" fill="#3b3b3b">{t}</text>'); yy+=lh
        yy+=5
    y+=bh+14
    s,y=wrap('⚠',c['safe'],500,9.5,44,y+4,13,col='#7a3b2e'); o.append(s)
    if part=='b':
        tr=c['lic'].startswith('Ücretsiz')
        lab=('Eserimiz','Fotoğrafını buraya yapıştırın','Tarih:','Yaprakları topladığımız yer:','Çocuğumun yorumu:') if tr else ('Our creation','Stick a photo here','Date:','Where we collected the leaves:','My child said:')
        y+=24
        o.append(f'<text x="44" y="{y}" font-family="Lora" font-weight="700" font-size="15.5" fill="#14213D">{lab[0]}</text>')
        o.append(f'<rect x="44" y="{y+14}" width="220" height="170" rx="12" fill="none" stroke="#C9A24A" stroke-width="1.5" stroke-dasharray="6 5"/><text x="154" y="{y+104}" text-anchor="middle" font-family="Inter" font-size="10" fill="#a08a5a">{lab[1]}</text>')
        for i,t in enumerate(lab[2:]):
            yy=y+40+i*52
            o.append(f'<text x="284" y="{yy}" font-family="Inter" font-size="10.5" fill="#555">{t}</text><line x1="284" y1="{yy+22}" x2="551" y2="{yy+22}" stroke="#cdbf9f" stroke-width="1"/>')
        y+=190
    return foot(o,c,y)


def shells():
    g='<g transform="translate(470 150)">'+dish(0,52).replace('translate(0 52)','translate(0 52)')
    # scallop shell
    g+='<g transform="translate(-30 -30) rotate(-15)"><path d="M0 40 L-38 -10 A40 40 0 0 1 38 -10Z" fill="#f6c6b0" stroke="#c9805f" stroke-width="2"/>'+''.join(f'<path d="M0 40 L{math.sin(math.radians(a))*40:.0f} {-math.cos(math.radians(a))*34+0:.0f}" stroke="#c9805f" stroke-width="1.4"/>' for a in range(-60,61,20))+'<path d="M-10 40 h20 v8 h-20z" fill="#f6c6b0" stroke="#c9805f" stroke-width="2"/></g>'
    # starfish
    pts=[]
    for i in range(10):
        a=math.radians(-90+i*36); r=34 if i%2==0 else 14; pts.append(f"{40+r*math.cos(a):.0f},{-20+r*math.sin(a):.0f}")
    g+=f'<polygon points="{" ".join(pts)}" fill="#ffb36b" stroke="#c46a2a" stroke-width="2" stroke-linejoin="round"/>'
    g+=''.join(f'<circle cx="{40+18*math.cos(math.radians(-90+i*72)):.0f}" cy="{-20+18*math.sin(math.radians(-90+i*72)):.0f}" r="1.8" fill="#fff3d6"/>' for i in range(5))
    # spiral shell + pebbles
    g+='<g transform="translate(-5 18)"><path d="M0 0 C18 -2 24 14 10 20 C-8 26 -18 6 -4 -6 C12 -18 34 -4 30 16" fill="#efe2c8" stroke="#a88a5a" stroke-width="2"/></g>'
    g+='<ellipse cx="62" cy="22" rx="12" ry="8" fill="#a9b7c2" stroke="#6f7f8c" stroke-width="1.5"/><ellipse cx="-58" cy="20" rx="9" ry="6" fill="#d7c9b6" stroke="#9a8a74" stroke-width="1.5"/>'
    return g+'</g>'
def forest():
    g='<g transform="translate(470 150)">'+dish(0,52)
    # pinecone
    g+='<g transform="translate(-28 -10) rotate(-20)">'
    for r in range(6):
        for k in range(-(3-abs(r-2))//1, (3-abs(r-2))+1):
            x=k*11; y=-40+r*14
            g+=f'<path d="M{x-8} {y} Q{x} {y+12} {x+8} {y} Q{x} {y+4} {x-8} {y}Z" fill="#a8703f" stroke="#6b4220" stroke-width="1.4"/>'
    g+='<path d="M0 -48 v-10" stroke="#6b4220" stroke-width="3"/></g>'
    # pine twig
    g+='<g transform="translate(38 -18) rotate(25)"><path d="M0 40 L0 -40" stroke="#6b4a2a" stroke-width="3"/>'+''.join(f'<path d="M0 {y} l{s*16} -10" stroke="#3f7a35" stroke-width="2"/>' for y in range(-36,40,6) for s in (-1,1))+'</g>'
    # bark texture on dish
    g+='<g transform="translate(0 50)">'+''.join(f'<path d="M{x} -6 q3 6 0 12 q-3 6 0 10" stroke="#cdb88f" stroke-width="1.6" fill="none"/>' for x in range(-44,46,11))+'</g>'
    return g+'</g>'
def stones():
    g='<g transform="translate(470 150)">'+dish(0,52)
    for x,y,rx,ry,c in [(-40,-20,26,18,'#9aa8b4'),(0,-38,20,14,'#c9b8a0'),(34,-12,24,16,'#7f8e8a'),(-8,4,18,12,'#d9d2c4'),(48,-46,14,10,'#b6a48e'),(-52,14,12,9,'#8d9aa6')]:
        g+=f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" stroke="#5e6a70" stroke-width="1.6"/><ellipse cx="{x-rx*.3:.0f}" cy="{y-ry*.35:.0f}" rx="{rx*.35:.0f}" ry="{ry*.2:.0f}" fill="#fff" opacity=".35"/>'
    g+='<g transform="translate(0 50)">'+''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#cdb88f" stroke-width="1.4"/>' for x,y,r in [(-30,0,8),(-8,-4,6),(14,2,9),(36,-2,5)])+'</g>'
    return g+'</g>'
def leaf2():
    return leaf(470,120,62,14).replace('#6fae5a','#e3a04a').replace('#3f7a35','#a8642a').replace('#e9f6d8','#fff1d6')+dish(470,200)
ART={1:lambda: leaf(470,120,62,-18)+dish(470,200), 2:shells, 3:forest, 4:stones, 5:leaf2}
OUT='/home/claude/oezgames/bahce/aktivite/'
import os, json
for card,d in CARDS.items():
    os.makedirs(OUT+d['slug'],exist_ok=True)
    for L in ('tr','en'):
        K=1.0
        svg,yend=page(card,L,K); svgs=[svg]
        if yend>736:
            sa,ya=page(card,L,1.0,'a'); sb,yb=page(card,L,1.0,'b'); svgs=[sa,sb]; svg=sa; yend=max(ya,yb)
        print(card,L,'pages',len(svgs),'ends',round(yend))
        names=[]
        for i,sv in enumerate(svgs):
            nm=f'/home/claude/tr/akt/{card}{L}{"" if i==0 else "b"}.svg'; open(nm,'w').write(sv); names.append(nm)
        subprocess.run(['rsvg-convert','-f','pdf','-o',OUT+d['slug']+'/'+d['pdf'][L]]+names,check=True)
        subprocess.run(['rsvg-convert','-w','900','-o',f'/home/claude/tr/akt/{card}{L}.png',f'/home/claude/tr/akt/{card}{L}.svg'],check=True)
    subprocess.run(['rsvg-convert','-w','480','-o',OUT+d['slug']+'/kart.png',f'/home/claude/tr/akt/{card}tr.svg'],check=True)
