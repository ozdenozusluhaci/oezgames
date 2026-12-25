import math, random
random.seed(11)
NAVY_IN, NAVY_OUT, OUTL = '#16264A', '#3A5A9A', '#0E1830'
RED, RED2, REDD = '#E25A6E', '#F07A8B', '#A8303F'
def f(v): return f'{v:.2f}'
PETAL = 'M0 0 C-0.42 -0.18 -0.68 -0.6 -0.52 -0.88 C-0.37 -1.07 -0.11 -1.05 0 -0.95 C0.11 -1.05 0.37 -1.07 0.52 -0.88 C0.68 -0.6 0.42 -0.18 0 0Z'
def flower(cx, cy, r, rot, P, open_=1.0, tilt=1.0):
    # tilt <1 squashes vertically for a side-turned flower
    out=[f'<g transform="translate({f(cx)} {f(cy)}) rotate({f(rot)}) scale({f(r)} {f(r*tilt)})">']
    for k in range(5):
        a=k*72+random.uniform(-4,4); s=open_*random.uniform(0.94,1.04)
        out.append(f'<g transform="rotate({f(a)}) scale({f(s)})"><path d="{PETAL}" fill="url(#{P}pet)" stroke="{OUTL}" stroke-width="0.035"/>'
                   f'<path d="M-0.30 -0.86 Q-0.12 -0.97 0.05 -0.93" fill="none" stroke="#9DB6E6" stroke-width="0.05" stroke-linecap="round" opacity=".55"/>'
                   + ''.join(f'<path d="M0 -0.24 Q{f(dx*0.35)} -0.5 {f(dx)} -0.7" fill="none" stroke="{RED}" stroke-width="0.028" stroke-linecap="round" opacity="{op}"/>' for dx,op in [(-0.2,'.55'),(0,'.7'),(0.2,'.55')])
                   + '</g>')
    out.append(f'<circle r="0.27" fill="url(#{P}eye)" stroke="{REDD}" stroke-width="0.03"/>')
    for k in range(5):
        a=math.radians(k*72+36-90); out.append(f'<ellipse cx="{f(math.cos(a)*0.17)}" cy="{f(math.sin(a)*0.17)}" rx="0.085" ry="0.06" transform="rotate({f(k*72+36)} {f(math.cos(a)*0.17)} {f(math.sin(a)*0.17)})" fill="{RED2}" stroke="{REDD}" stroke-width="0.02"/>')
    out.append(f'<circle r="0.075" fill="#3A1420"/><circle cx="-0.03" cy="-0.03" r="0.025" fill="#F7F1E3" opacity=".7"/>')
    out.append(f'<path d="M-0.2 -0.12 A0.24 0.24 0 0 1 0.05 -0.24" fill="none" stroke="#FFE6EA" stroke-width="0.035" opacity=".7" stroke-linecap="round"/>')
    out.append('</g>'); return ''.join(out)
def bud(cx, cy, r, P):
    return (f'<g transform="translate({f(cx)} {f(cy)})"><ellipse rx="{f(r)}" ry="{f(r*1.15)}" fill="url(#{P}bud)" stroke="{REDD}" stroke-width="0.8"/>'
            f'<path d="M{f(-r*0.5)} {f(-r*0.3)} q{f(r*0.4)} {f(-r*0.5)} {f(r*0.8)} {f(-r*0.1)}" stroke="#FFD9DF" stroke-width="0.8" fill="none" opacity=".7"/>'
            f'<path d="M{f(-r*0.7)} {f(r*0.7)} q{f(r*0.7)} {f(r*0.5)} {f(r*1.4)} 0" stroke="#2C4A5E" stroke-width="1.3" fill="#3D6274"/></g>')
def leaf(x, y, ang, L, W, P):
    d=f'M0 0 C{f(W)} {f(-L*0.25)} {f(W*0.8)} {f(-L*0.75)} 0 {f(-L)} C{f(-W*0.8)} {f(-L*0.75)} {f(-W)} {f(-L*0.25)} 0 0Z'
    return (f'<g transform="translate({f(x)} {f(y)}) rotate({f(ang)})"><path d="{d}" fill="url(#{P}leaf)" stroke="#1B2E3E" stroke-width="0.9"/>'
            f'<path d="M0 -1 Q{f(W*0.15)} {f(-L*0.5)} 0 {f(-L*0.92)}" stroke="#7FA2B4" stroke-width="0.8" fill="none" opacity=".8"/>'
            + ''.join(f'<path d="M0 {f(-L*t)} q{f(s*W*0.5)} {f(-L*0.06)} {f(s*W*0.75)} {f(-L*0.14)}" stroke="#7FA2B4" stroke-width="0.5" fill="none" opacity=".55"/>' for t in (0.3,0.5,0.7) for s in (-1,1))
            + '</g>')
def bouquet(P, scale=1.0):
    defs=(f'<defs><radialGradient id="{P}pet" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse"><stop offset=".18" stop-color="{NAVY_IN}"/><stop offset=".75" stop-color="#2A4579"/><stop offset="1" stop-color="{NAVY_OUT}"/></radialGradient>'
          f'<radialGradient id="{P}eye" cx="-.06" cy="-.06" r=".3" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{RED2}"/><stop offset="1" stop-color="{RED}"/></radialGradient>'
          f'<radialGradient id="{P}bud" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#F6A9B5"/><stop offset=".6" stop-color="{RED}"/><stop offset="1" stop-color="{REDD}"/></radialGradient>'
          f'<linearGradient id="{P}leaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4F7186"/><stop offset="1" stop-color="#233A4E"/></linearGradient></defs>')
    base=(36,262)
    stems=[  # (end x,y, ctrl, flowers [(dx,dy,r,rot,tilt)], buds [(dx,dy,r)], leaves [(t,ang,L,W)], dur, delay)
      ((60,58),(20,170),[(0,0,19,8,1),(-30,22,15,-20,.9),(24,26,13,30,.85),(-6,-30,11,0,.8)],[(14,-30,4.2),(4,-40,3.4),(-4,-46,2.6)],[(0.55,-38,34,9),(0.75,30,28,8)],6.5,0),
      ((128,92),(70,190),[(0,0,17,-12,1),(26,18,13,24,.9),(-22,-8,12,-30,.88)],[(16,-22,3.8),(8,-30,3)],[(0.45,34,32,9),(0.68,-26,26,7)],7.4,-1.3),
      ((18,120),(10,200),[(0,0,14,4,.95),(18,20,11,40,.85)],[(-6,-20,3.4),(0,-27,2.6)],[(0.5,-20,24,7)],5.8,-2.1),
      ((176,158),(110,215),[(0,0,13,18,.92),(-18,14,10,-10,.86)],[(12,-16,3.2),(16,-22,2.4)],[(0.55,40,26,8)],8.2,-0.6),
      ((92,150),(58,215),[(0,0,12,-4,.9)],[(-10,-16,3),(-6,-23,2.4),(0,-28,1.8)],[(0.5,-36,22,7),(0.3,24,20,6)],6.9,-3.0),
    ]
    g=[]
    order=[2,4,3,1,0]
    for i in order:
        (ex,ey),(cx,cy),fl,bd,lv,dur,dl=stems[i]
        def pt(t):
            x=(1-t)**2*base[0]+2*(1-t)*t*cx+t*t*ex; y=(1-t)**2*base[1]+2*(1-t)*t*cy+t*t*ey; return x,y
        body=[f'<path d="M{base[0]} {base[1]} Q{cx} {cy} {ex} {ey}" stroke="#1E3346" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
              f'<path d="M{base[0]} {base[1]} Q{cx} {cy} {ex} {ey}" stroke="#5E8296" stroke-width="0.8" fill="none" stroke-linecap="round" opacity=".7"/>']
        for t,ang,L,W in lv:
            x,y=pt(t); body.append(leaf(x,y,ang,L,W,P))
        # little pedicels to each flower and bud
        for dx,dy,*_ in fl+[(b[0],b[1]) for b in bd]:
            body.append(f'<path d="M{ex} {ey+6} Q{ex+dx*0.3} {ey+dy*0.2+3} {ex+dx} {ey+dy}" stroke="#2A4357" stroke-width="1.1" fill="none"/>')
        for dx,dy,r in bd: body.append(bud(ex+dx,ey+dy,r,P))
        for dx,dy,r,rot,tilt in sorted(fl,key=lambda q:q[2]): body.append(flower(ex+dx,ey+dy,r,rot,P,1.0,tilt))
        g.append(f'<g class="fmn-stem" style="animation-duration:{dur}s;animation-delay:{dl}s">'+''.join(body)+'</g>')
    # big basal leaves and a sweet red ribbon bow tying the stems
    basal=leaf(34,258,-32,52,13,P)+leaf(40,258,26,46,12,P)+leaf(36,260,-4,40,10,P)
    bow=(f'<g transform="translate(37 244)"><defs><linearGradient id="{P}gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3DC94"/><stop offset=".45" stop-color="#D4AF4C"/><stop offset=".7" stop-color="#F0D27A"/><stop offset="1" stop-color="#A9832A"/></linearGradient></defs>'
         f'<path d="M0 0 C-11 -9 -19 -2 -13 4 C-8 8 -3 3 0 0Z" fill="url(#{P}gold)" stroke="#8A6A1E" stroke-width=".8"/>'
         f'<path d="M0 0 C11 -9 19 -2 13 4 C8 8 3 3 0 0Z" fill="url(#{P}gold)" stroke="#8A6A1E" stroke-width=".8"/>'
         f'<path d="M-.6 1 C-4 9 -7 16 -10 21 L-6.5 20.4 L-5.4 24.4 C-2.4 17 -.2 9 .6 1Z" fill="url(#{P}gold)" stroke="#8A6A1E" stroke-width=".7"/>'
         f'<path d="M.6 1 C3.6 9 6 16 8.8 22 L5.2 21.4 L3.8 25.4 C1.6 17 0 9 -.6 1Z" fill="url(#{P}gold)" stroke="#8A6A1E" stroke-width=".7"/>'
         f'<ellipse rx="3" ry="2.6" fill="#E2C062" stroke="#8A6A1E" stroke-width=".8"/>'
         f'<path d="M-10 -3 q3 -2.4 6.5 -.8M4 -3.6 q3.5 -1 6 1" stroke="#FFF4CF" stroke-width=".8" fill="none" opacity=".9" stroke-linecap="round"/></g>')
    g.insert(0,'<g class="fmn-base">'+basal+'</g>'); g.append(bow)
    w,h=220,290
    return (f'<svg class="fmn" viewBox="0 0 {w} {h}" width="{int(w*scale)}" height="{int(h*scale)}" aria-hidden="true" focusable="false">'+defs+''.join(g)+'</svg>')
if __name__=='__main__':
    open('/tmp/fmn.html','w').write('<html><body style="margin:0;background:#F6EFE0;display:flex;gap:30px;padding:20px"><div>'+bouquet('a',2.2)+'</div><div style="background:#101A30;padding:10px">'+bouquet('b',1)+'</div></body></html>')
