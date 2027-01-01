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
   V.append(struct.pack('<3h3b3s4B',*[round(q*2000) for q in (x+dx,y+dy,z+Z*d)],*[round(q*126/l) for q in (nx,ny,nz)],bytes.fromhex(c),j,0,45,0))
   if v:
    k=start+v*n+u;r=start+v*n+(u+1)%n
    F.extend([k-n,k,r,r,r-n,k-n])
G,R,H,S,L='ffc128','ce1429','211724','ffbb97','288445'
for name in ['dragon','gourd','lotus']:
 V,F=[],[]
 D=name=='dragon';N=name=='lotus'
 B=G if D else S
 C=R if N else 'ffe422'
 o(0,B,0,2.5,0,1.48 if D else .83,1.82 if D else 1.35,1.23 if D else .55,n=24)
 o(1,B,0,5,0,1.68 if D else 1.51,1.54,1.39,n=28)
 if D:
  o(0,'ffe693',0,2.15,1.04,.87,1.13,.26)
  o(0,G,0,1.59,-1.14,.56,.45,1.18)
  o(1,G,0,4.53,.81,1.58,.82,1.02,n=24)
 else:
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
  y=5.35 if D else 4.89
  o(1,'fff7eb',s*.57,y,1.29,.39,.31,.126,s*.22)
  o(1,'304427' if D else '582521',s*.53,y,1.398,.2,.215,.075)
  o(1,H,s*.51,y,1.46,.133,.158,.04)
  o(1,'ffffff',s*.47,y+.07,1.5,.055,.06,.03)
  o(1,'763025',s*.16,4.51 if D else 4.34,1.83 if D else 1.26,.19,.037,.046,s*.21)
  if not D:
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
  o(j,B,x,.98,0,.55 if D else .34,.95,.45)
  o(j,B,x,.26,.18,.54,.26,.66)
  if not D:o(j,'52242b' if N else C,x,1.35,0,.52,.68,.57)
  x=s*(1.26 if D else .97)
  o(4+r,B,x,2.68,0,.47 if D else .31,.92,.39)
  o(4+r,B,x,1.93,.09,.4,.39,.41)
  if D:
   for k in range(3):o(j,'9c5624',x*.47+(k-1)*.27,.18,.78,.105,.105,.13)
 buf=struct.pack('<I',len(V))+b''.join(V)+struct.pack('<%dI'%len(F),*F)
 data=base64.b64encode(gzip.compress(buf,mtime=0)).decode()
 (Path(__file__).resolve().parents[1]/'assets'/'duo'/(name+'.js')).write_text(f"window.duoModels.{name}='{data}';\n")

