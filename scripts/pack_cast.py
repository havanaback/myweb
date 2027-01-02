from pathlib import Path
import gzip,base64,struct,re,sys
mobile='--mobile' in sys.argv

def simplify(raw):
    # Weld nearby vertices within a joint and material, keeping averaged normals.
    n=struct.unpack_from('<I',raw)[0]
    groups={}
    vertices=[]
    remap=[]
    for v in struct.iter_unpack('<hhhbbb7B',raw[4:4+16*n]):
        key=tuple((x+320)//640 for x in v[:3])+v[6:10]
        if key not in groups:
            groups[key]=len(vertices)
            vertices.append([0]*7+list(v[6:]))
        i=groups[key]
        remap.append(i)
        acc=vertices[i]
        for k in range(6):acc[k]+=v[k]
        acc[6]+=1
    out=bytearray(struct.pack('<I',len(vertices)))
    for v in vertices:
        length=max(1,sum(x*x for x in v[3:6])**.5)
        out.extend(struct.pack('<hhhbbb7B',*(32*round(x/(32*v[6])) for x in v[:3]),
            *(8*round(x*15/length) for x in v[3:6]),*v[7:]))
    for a,b,c in struct.iter_unpack('<III',raw[4+16*n:]):
        i,j,k=remap[a],remap[b],remap[c]
        if i!=j and j!=k and i!=k:out.extend(struct.pack('<III',i,j,k))
    return out
D=Path('assets/duo')
names=re.search(r'createRig\(view,\[(.*?)\]',Path('heroes.js').read_text(encoding='utf8'))[1].replace("'","").split(',')
ledge='--ledge' in sys.argv
if ledge:names=['kid','storm']
packed=bytearray()
old=0
for name in names:
    raw=gzip.decompress(base64.b64decode((D/(name+'.js')).read_text().split("'")[1]))
    old+=len(gzip.compress(raw))
    if mobile or ledge:raw=simplify(raw)
    n=struct.unpack_from('<I',raw)[0]
    indices=raw[4+16*n:]
    packed.extend(struct.pack('<II',n,len(indices)//4))
    for col in range(16):
        packed.extend(raw[4+col:4+16*n:16])
    prev=0
    for (v,) in struct.iter_unpack('<I',indices):
        delta=v-prev
        prev=v
        z=(delta<<1)^(delta>>31)
        while z>=128:
            packed.append(128|(z&127))
            z>>=7
        packed.append(z)
out=gzip.compress(packed,9,mtime=0)
print(old,len(out))
(D/('ledge-v1.bin' if ledge else 'mobile-v2.bin' if mobile else 'home-v1.bin')).write_bytes(out)
