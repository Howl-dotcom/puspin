# Recompress embedded GLB images: max size, JPEG unless alpha is actually used
import sys,json,struct,io
from PIL import Image
src,dst,maxs=sys.argv[1],sys.argv[2],int(sys.argv[3])
b=open(src,'rb').read();jl=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+jl]);bo=20+jl+8;bl=struct.unpack('<I',b[20+jl:24+jl])[0];bin_=b[bo:bo+bl]
views=j['bufferViews'];data=[bin_[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']] for v in views]
for im in j.get('images',[]):
    i=im['bufferView'];img=Image.open(io.BytesIO(data[i]));img.load()
    w,h=img.size;s=min(1,maxs/max(w,h));
    if s<1:img=img.resize((max(4,int(w*s)),max(4,int(h*s))),Image.LANCZOS)
    alpha=img.mode in('RGBA','LA','P') and img.convert('RGBA').getextrema()[3][0]<250
    o=io.BytesIO()
    if alpha:img.convert('RGBA').save(o,'PNG');im['mimeType']='image/png'
    else:img.convert('RGB').save(o,'JPEG',quality=82);im['mimeType']='image/jpeg'
    print(im.get('name'),(w,h),'->',img.size,'alpha' if alpha else 'jpg',len(data[i])//1024,'->',len(o.getvalue())//1024,'KB')
    data[i]=o.getvalue()
out=bytearray()
for v,d in zip(views,data):
    while len(out)%4:out.append(0)
    v['byteOffset']=len(out);v['byteLength']=len(d);out+=d
while len(out)%4:out.append(0)
j['buffers']=[{'byteLength':len(out)}]
js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
tot=12+8+len(js)+8+len(out)
open(dst,'wb').write(struct.pack('<III',0x46546C67,2,tot)+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(out),0x004E4942)+bytes(out))
print('total',tot//1024,'KB')
