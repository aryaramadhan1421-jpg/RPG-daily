"""Optimize PNG IDAT without changing filtered scanlines or any other chunk.
Optional build-independent tool: python ... BASE_ASSETS CANDIDATE_ASSETS [--optimize]
Requires zopfli only for optimization; verification uses stdlib. No app dependency.
"""
import sys, struct, zlib
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
SIG=b'\x89PNG\r\n\x1a\n'
def chunks(blob):
    assert blob.startswith(SIG)
    pos=8; out=[]
    while pos<len(blob):
        size=struct.unpack_from('>I',blob,pos)[0]; t=blob[pos+4:pos+8]; d=blob[pos+8:pos+8+size]
        assert len(d)==size and struct.unpack_from('>I',blob,pos+8+size)[0]==zlib.crc32(t+d)
        out.append((t,d)); pos+=12+size
    assert pos==len(blob) and out[-1]==(b'IEND',b'')
    return out
def raw(c): return zlib.decompress(b''.join(d for t,d in c if t==b'IDAT'))
def encode(c): return SIG+b''.join(struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)) for t,d in c)
def verify(a,b):
    x,y=chunks(a),chunks(b)
    assert [(t,d) for t,d in x if t!=b'IDAT']==[(t,d) for t,d in y if t!=b'IDAT']
    assert raw(x)==raw(y)
def optimize_one(pair):
    src,dst=map(Path,pair); a=src.read_bytes(); c=chunks(a)
    import zopfli.zlib
    data=raw(c); compressed=min([zlib.compress(data,9),zopfli.zlib.compress(data,numiterations=1)],key=len)
    out=[]; added=False
    for t,d in c:
        if t!=b'IDAT':out.append((t,d))
        elif not added:out.append((t,compressed)); added=True
    b=encode(out)
    if len(b)>=len(a):b=a
    verify(a,b); dst.write_bytes(b)
    return len(a),len(b)
if __name__=='__main__':
    base,new=map(Path,sys.argv[1:3]); files=sorted(base.rglob('*.png')); pairs=[(str(f),str(new/f.relative_to(base))) for f in files]
    if '--optimize' in sys.argv:
        with ProcessPoolExecutor(max_workers=4) as pool: list(pool.map(optimize_one,pairs))
    total=[0,0]
    for a,b in pairs:
        x,y=Path(a).read_bytes(),Path(b).read_bytes();verify(x,y);assert len(y)<=len(x)
        print('PASS',Path(a).relative_to(base),len(x),len(y),len(x)-len(y));total[0]+=len(x);total[1]+=len(y)
    print('TOTAL',*total,total[0]-total[1])
