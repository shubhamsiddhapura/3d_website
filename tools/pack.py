import subprocess,struct,glob,os
S='originals/'  # folder with your source clips; run from the project root
def pack(name,src,ss,dur,vf,q,skip=()):
    d=f'/tmp/fr/{name}'; os.makedirs(d,exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(ss),'-t',str(dur),'-i',S+src,'-vf',vf,'-c:v','libwebp','-quality',str(q),'-compression_level','4',f'{d}/%03d.webp'],check=True)
    fs=[open(f,'rb').read() for i,f in enumerate(sorted(glob.glob(d+'/*.webp')),1) if i not in skip]
    n=len(fs); left=set(range(n)); total=[]
    # Three layers: a rough pass over the whole clip loads first, then the frames in between
    for level,keep in enumerate([lambda i:i%8==0 or i==n-1, lambda i:i%4==0, lambda i:True]):
        ids=[i for i in sorted(left) if keep(i)]; left-=set(ids)
        open(f'public/frames/{name}-{level}.bin','wb').write(struct.pack(f'<{2+2*len(ids)}I',n,len(ids),*ids,*[len(fs[i]) for i in ids])+b''.join(fs[i] for i in ids))
        total.append(round(sum(len(fs[i]) for i in ids)/1024))
    print(name,n,'frames, KB per layer:',total)
for n,src,ss,dur,a,b in [('herd','01-farm-to-herd.mp4',0,4,.522,.796),('barn','02-herd-to-barn.mp4',3.92,4.08,.796,.604),('bottle','03-milk-to-bottle.mp4',0,4,.5,.345)]:
    skip={22,23,25,26,28,29,31} if n=='herd' else ()   # shorten the cross-fade inside this clip
    pack(n,src,ss,dur,'fps=16,scale=1280:720',56,skip)
    pack(n+'-m',src,ss,dur,f'crop=trunc(ih*9/16/2)*2:ih:({a}+({b}-{a})*t/{dur})*iw-ow/2:0,fps=16,scale=540:960',42,skip)
pack('shed','04-through-the-shed.mp4',0,4,'crop=ih*0.86:ih:0.57*iw-ow/2:0,fps=14,scale=688:800',54)
