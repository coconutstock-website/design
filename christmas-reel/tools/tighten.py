"""Set the Dream Coast caption masks with the poster's tight letter spacing: media/text -> media/text-tight."""
import numpy as np, glob, os
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PULL=22   # px removed between letters at cap height 213
for f in sorted(glob.glob(R+'/media/text/*.png')):
    a=np.asarray(Image.open(f).convert('RGBA').getchannel('A')); on=(a>40).any(0); e=np.flatnonzero(np.diff(np.r_[0,on.astype(int),0])); runs=list(zip(e[::2],e[1::2]))
    out=np.zeros_like(a); d=0
    for i,(x0,x1) in enumerate(runs):
        if i: d+=PULL*(2 if x0-runs[i-1][1]>50 else 1)   # word spaces close up a little more
        l=max(0,x0-1); r=min(a.shape[1],x1+1); out[:,l-d:r-d]=np.maximum(out[:,l-d:r-d],a[:,l:r])
    w=runs[-1][1]-d+1; o=np.full((a.shape[0],w,4),255,np.uint8); o[...,3]=out[:,:w]
    Image.fromarray(o).save(f.replace('/text/','/text-tight/')); print(os.path.basename(f),len(runs),a.shape[1],'->',w)
