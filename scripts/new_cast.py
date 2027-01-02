from math import *
import struct,base64,gzip
from pathlib import Path
def o(j,c,x,y,z,a,b,d,t=0,n=14):
 start=len(V)
 for v in range(n//2+1):
  f=pi*(2*v/n-.5)
  for u in range(n):
   X,Y,Z=cos(tau*u/n)*cos(f),sin(f),sin(tau*u/n)*cos(f)
   def rot(i,k):return i*cos(t)-k*sin(t),i*sin(t)+k*cos(t)
   dx,dy=rot(X*a,Y*b)
   nx,ny=rot(X/a,Y/b)
   nz=Z/d
   l=hypot(nx,ny,nz)
   V.append(struct.pack('<3h3b3s4B',*[round(q*2000) for q in (x+dx,y+dy,z+Z*d)],*[round(q*126/l) for q in (nx,ny,nz)],bytes.fromhex(c),j,0,int(c in ("151e10","304427","582521")),0))
   if v:
    k=start+v*n+u;r=start+v*n+(u+1)%n
    F.extend([k-n,k,r,r,r-n,k-n])
G,R,H,S,L='ffc128','ce1429','211724','ffbb97','288445'
def sculpt(j,rows,color,n=56):
 # Cubic meridians with independent front and back radii.
 start=len(V)
 for v in range(4*(len(rows)-1)+1):
  k=min(v//4,len(rows)-2);t=v/4-k
  def point(u):
   a=tau*(u%n)/n
   def curve(p):
    x,y,z,w=p
    return y+.5*t*(z-x+t*(2*x-5*y+4*z-w+t*(3*y-x-3*z+w)))
   Y,X,Z,D=map(curve,zip(*(rows[min(len(rows)-1,max(0,k+i))] for i in [-1,0,1,2])))
   return (X*sin(a),Y,Z*cos(a)+D)
  for u in range(n):
   x,y,z=point(u)
   def diff(a,b):return [i-j for i,j in zip(a,b)]
   A,B,C=diff(point(u+1),point(u-1))
   t+=.001;q=point(u);t-=.002;r=point(u);t+=.001
   D,E,G=diff(q,r)
   N=[B*G-C*E,C*D-A*G,A*E-B*D]
   c=color(x,y,z) if callable(color) else color
   V.append(struct.pack('<3h3b3s4B',*[round(m*2000) for m in (x,y,z)],*[round(m*126/max(1e-10,hypot(*N))) for m in N],bytes.fromhex(c),j,0,0,0))
   if v:
    k0=start+v*n+u;k1=start+v*n+(u+1)%n
    F.extend([k0-n,k1,k0,k0-n,k1-n,k1])
def dragon():
 G='ffca35'
 def belly(x,y,z):
  u=max(0,min(1,(1.06-(x/(1.04-.17*(y-2.12)))**2-((y-2.12)/1.17)**2)*6)) if z>.75 else 0
  return 'ff%02x%02x'%(int(202+35*u),int(53+133*u))
 sculpt(0,[(.62,.01,.01,0),(.71,.83,.83,.02),(1.03,1.46,1.18,.03),(1.62,1.62,1.39,.07),(2.6,1.56,1.3,.05),(3.37,1.41,1.21,0),(4,1.09,1,0),(4.47,.01,.01,0)],belly,116)
 sculpt(1,[(3.66,.01,.01,.17),(3.82,1.06,1.07,.22),(4.15,1.53,1.4,.29),(4.5,1.69,1.55,.29),(4.84,1.67,1.53,.2),(5.22,1.55,1.4,.02),(5.78,1.3,1.2,-.01),(6.24,.83,.8,-.04),(6.45,.4,.39,-.02),(6.49,.01,.01,-.02)],G)
 for i in range(7):
  t=i/6
  o(0,G,0,1.45+.41*t*t,-1.05-1.56*t,.63-.57*t,.64-.54*t,.59-.42*t)
 for i in range(13):
  u=(i-6)/6
  o(1,'ad6918',.26*u,4.61+.052*u*u,1.827-.021*u*u,.038,.014,.019,n=8)
 for r,s in enumerate([-1,1]):
  x=.632*s
  o(1,'ffecbf',x,5.33,1.235,.378,.295,.196,-s*.23)
  o(1,'fffdf1',x,5.31,1.263,.353,.269,.193,-s*.22)
  o(1,'526822',x*.88,5.255,1.428,.228,.218,.091)
  o(1,'151e10',x*.87,5.25,1.48,.174,.18,.062)
  o(1,'ffffff',x*.87-.056,5.33,1.54,.043,.044,.02)
  j=2+r
  o(j,G,s*.99,.79,0,.578,.856,.67,-s*.14)
  o(j,G,s*1.05,.307,.14,.566,.32,.69)
  o(4+r,G,s*1.36,2.87,0,.46,.82,.51,-s*.14)
  o(4+r,G,s*1.48,2.24,.1,.477,.53,.5)
  for k in [-1,0,1]:
   o(j,'aa642c',s*1.05+k*.285,.14,.754-.09*k*k,.118,.109,.109)
   o(4+r,'a55a28',s*1.48+k*.235,1.798+.066*k*k,.26,.078,.138,.075,k*.27)

V,F=[],[]
if __name__=='__main__':
 for name in ['dragon','gourd','lotus']:
  V,F=[],[]
  D=name=='dragon';N=name=='lotus'
  if D:
   dragon()
  else:
   B=S
   C=R if N else 'ffe422'
   o(0,B,0,2.5,0,.83,1.35,.55,n=24)
   o(1,B,0,5,0,1.51,1.54,1.39,n=28)
   o(1,H,0,5.63,-.14,1.63,1.34,1.52,n=26)
   o(1,H,0,6,.74,1.36,.57,.74,0 if N else -.32)
   o(0,C,0,1.77,0,1.02,.65,.65)
   o(0,G if N else L,0,2.08,0,1.02,.24,.72)
   if N:
    o(1,R,0,5.28,1.39,.095,.2,.05)
    o(0,G,0,2.08,.72,.22,.22,.14)
    for i in range(9):o(1,H,(i-4)*.25,5.94,1.26,.19,.47,.19)
   else:
    for y,r in [(7,.4),(7.55,.28)]:o(1,'ffdc10',0,y,0,r,r+.09,r)
    o(1,L,-.53,7,0,.69,.23,.28,-.6)
   for r,s in enumerate([-1,1]):
    y=4.89
    o(1,'fff7eb',s*.57,y,1.29,.39,.31,.126,s*.22)
    o(1,'582521',s*.53,y,1.398,.2,.215,.075)
    o(1,H,s*.51,y,1.46,.133,.158,.04)
    o(1,'ffffff',s*.47,y+.07,1.5,.055,.06,.03)
    o(1,'763025',s*.16,4.34,1.26,.19,.037,.046,s*.21)
    o(1,H,s*.59,5.17,1.41,.51,.078,.062,s*.39)
    o(1,S,s*1.48,4.74,0,.27,.42,.28)
    o(0,C,s*.67,3.04,.14,.35,1.02,.51,-s*.18)
    o(0,'ffdf51',s*.43,3.1,.61,.06,.75,.05,-s*.17)
    if N:
     o(1,H,s*1.34,6.49,-.1,.57,.56,.59)
     o(1,R,s*1.12,6.13,0,.42,.15,.48,s*.66)
     o(1,R,s*1.68,5.86,-.24,.13,.76,.13,s*.56)
     o(0,R,s*1.32,3.08,-.61,.98,.13,.21,s*.4)
    else:
     o(0,L,s*.65,1.82,.51,.71,.42,.25,-s*.37)
     o(0,'8ac34d',s*.65,1.82,.76,.61,.04,.04,-s*.37)
    j=2+r;x=s*.59
    o(j,B,x,.98,0,.34,.95,.45)
    o(j,B,x,.26,.18,.54,.26,.66)
    o(j,'52242b' if N else C,x,1.35,0,.52,.68,.57)
    x=s*(.97)
    o(4+r,B,x,2.68,0,.31,.92,.39)
    o(4+r,B,x,1.93,.09,.4,.39,.41)
   if N:
    o(1,'6b2221',0,4.36,1.273,.45,.106,.058)
    for k in range(-3,4):
     o(1,'fff0dc',k*.095,4.39+.005*k*k,1.32,.047,.052,.018)
    for k in range(6):
     o(1,R,.042*sin(k*.65),5.23+k*.051,1.417,.092-.013*k,.067,.032)
   else:
    o(1,'803c27',0,4.31,1.262,.174,.052,.05)
    o(1,C,0,7.84,0,.084,.19,.077,-.32)
   for s in [-1,1]:
    o(1,'dc816b',s*1.534,4.73,.17,.153,.258,.1)
    o(1,'ff9e85',s*.88,4.58,.998,.204,.1,.088,s*.32)
    for k in range(4):
     o(4+int(s>0),S,s*.97+(k-1.5)*.14,1.73,.33,.092,.16,.12)
     o(2+int(s>0),S,s*.59+(k-1.5)*.185,.198,.817,.119,.15,.159)
    if N:
     for k in range(6):
      o(1,'37222c',s*(1.15+.076*k),6.58,.5-.04*k,.04,.302,.042,s*.39)
     for k in range(26):
      o(0,R,s*(1.03+.055*k),3.38-.035*k+.21*sin(k*.28),-.68-.034*k,.14,.14,.07,n=10)
     o(0,G,.28*s,2.08,.762,.33,.094,.077,s*.5)
     o(0,G,.29*s,1.73,.78,.066,.46,.064,s*.49)
     for k in range(3):o(2+int(s>0),R,s*.59+(k-1)*.2,1.13,.483,.126,.25+.08*k,.077,-s*.34)
    else:
     for k in range(3):
      o(0,L,s*(.18+.18*k),3.61-.08*k,.525,.134,.32,.092,s*(.2+.3*k))
      o(0,'9dd477',s*(.42+.24*k),1.85-.08*k,.782,.037,.23,.027,-s*.49)
     o(0,L,s*.18,1.78,.732,.228,.47,.073,s*.29)
     o(1,L,-.6,7.31,.07,.224,.47,.12,.72)
     o(1,'a7dd89',-.6,7.24,.231,.035,.44,.022,.72)
  buf=struct.pack('<I',len(V))+b''.join(V)+struct.pack('<%dI'%len(F),*F)
  data=base64.b64encode(gzip.compress(buf,mtime=0)).decode()
  (Path(__file__).resolve().parents[1]/'assets'/'duo'/(name+'.js')).write_text(f"window.duoModels.{name}='{data}';\n")
 
