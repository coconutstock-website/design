// Coconut Stock Christmas reel. Everything on screen is a function of time: draw(t).
// Edit scene timings, photos and captions in the SCENES section below. 120 BPM -> 0.5 s = 1 beat.
import {STICKERS,stickerSVG} from './stickers.js';
export const W=1080,H=1920,FPS=30,DUR=25;
const PK='#FF3193',GR='#002217',LM='#DDF985',PP='#FFDFE5',SK='#A6F1FF',YL='#FFF56B',WH='#FFFFFF',BK='#101010';
const cv=document.getElementById('c'); cv.width=W; cv.height=H; const g=cv.getContext('2d');
const I={},TXT={},STK={},FR=new Map(); let miss=new Set(), PAPER;

// ---------- loading
const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>i.decode().then(()=>ok(i),()=>ok(i));i.onerror=()=>no(new Error(src));i.src=src});
const PH='4330 4547 4541 4549 4331 4563 4538 4536 4564 4555 4336 4338 4339 4340 4341 4329 4332 4333 1A93 4545 4554 4561 food'.split(' ');
const TX='office into mode work santa great even together cheers best merry christmas from dream'.split(' ');
const DESC=new Set(['great','together','merry']);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return [c,c.getContext('2d')]};
function outline(im,w,col,scale=1,soft=0){ // die-cut border around any transparent image
  const p=w+soft+6,[a,x]=mk(im.width*scale+p*2,im.height*scale+p*2);x.drawImage(im,p,p,im.width*scale,im.height*scale);
  x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,a.width,a.height);
  const [b,y]=mk(a.width,a.height);for(let r=w;r>0;r-=Math.max(4,w/4))for(let k=0;k<32;k++)y.drawImage(a,Math.cos(k*Math.PI/16)*r,Math.sin(k*Math.PI/16)*r);
  y.drawImage(a,0,0);return {c:b,p,s:scale};}
export async function load(){
  await Promise.all([...PH.map(async n=>I[n]=await img(`media/photos/${n}.jpg`)),
    ...['4537','4550','4551'].map(async n=>{const i=await img(`media/cut/${n}.png`);const k=1200/i.height;const o=outline(i,18,WH,k);o.c.getContext('2d').drawImage(i,o.p,o.p,i.width*k,1200);I['cut'+n]=o.c}),
    (async()=>I.logo=await img('media/brand/logo-wordmark.png'))(),
    // Dream Team artwork (scene 1, end card, thumbnail), greeting backdrop, chrome mask
    (async()=>{I.art=await img('media/artwork.png');I.plate=await img('media/plate.png');I.chrome=await img('media/chrome-mask.png')})(),
    ...[300,800].map(async w=>document.fonts.add(await new FontFace('Montserrat',`url(media/fonts/montserrat-latin-${w}-normal.woff2)`,{weight:w}).load())),
    ...TX.map(async n=>TXT[n]=await img(`media/text/${n}.png`)),
    ...Object.keys(STICKERS).flatMap(n=>[0,1,2].map(async s=>{(STK[n]??=[])[s]=await img('data:image/svg+xml,'+encodeURIComponent(stickerSVG(n,s*17+3)))}))]);
  const [p,x]=mk(512,512),d=x.createImageData(512,512);let sd=9;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  for(let i=0;i<d.data.length;i+=4){const v=rnd();d.data[i]=d.data[i+1]=d.data[i+2]=v>.5?255:0;d.data[i+3]=v>.5?(v-.5)*34:(.5-v)*30}
  x.putImageData(d,0,0);PAPER=g.createPattern(p,'repeat');
}
// ---------- maths
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),pr=(t,a,d)=>cl((t-a)/d),lerp=(a,b,k)=>a+(b-a)*k;
const eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const back=k=>k<=0?0:k>=1?1:1+2.9*Math.pow(k-1,3)+1.9*Math.pow(k-1,2);
const st=(t,f=12)=>Math.floor(t*f+1e-6)/f;            // stop-motion stepping
const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
const at=(x,y,r,s,fn)=>{g.save();g.translate(x,y);g.rotate(r*Math.PI/180);g.scale(s,s);fn();g.restore()};
// ---------- building blocks
function bg(col,t,kind){g.fillStyle=col;g.fillRect(0,0,W,H);
  if(kind?.rays){g.save();g.translate(W/2,kind.y||1050);g.rotate(st(t,6)*.12);g.fillStyle=kind.rays;for(let i=0;i<14;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,1700,i*Math.PI/7,i*Math.PI/7+Math.PI/14);g.fill()}g.restore()}
  if(kind?.dots){g.fillStyle=kind.dots;for(let y=0;y<30;y++)for(let x=0;x<17;x++){g.beginPath();g.arc(x*68+(y%2)*34,y*68,9,0,7);g.fill()}}
  if(kind?.grid){g.strokeStyle=kind.grid;g.lineWidth=2;g.beginPath();for(let x=30;x<W;x+=72){g.moveTo(x,0);g.lineTo(x,H)}for(let y=20;y<H;y+=72){g.moveTo(0,y);g.lineTo(W,y)}g.stroke()}
  g.fillStyle=PAPER;g.fillRect(0,0,W,H)}
function cover(im,x,y,w,h,fx=.5,fy=.5,z=1){const iw=im.width,ih=im.height,s=Math.max(w/iw,h/ih)*z,sw=w/s,sh=h/s;
  g.drawImage(im,cl(fx*iw-sw/2,0,iw-sw),cl(fy*ih-sh/2,0,ih-sh),sw,sh,x,y,w,h)}
function frame(i){i=cl(Math.round(i),0,486);const f=FR.get(i);if(!f)miss.add(i);return f}
function clip(src,x,y,w,h,fx=.5,fy=.5,z=1,slow=0){ // src = seconds in party.mp4; neighbouring frames blend for slow motion
  const f=src*30,a=Math.floor(f+(slow?1e-4:.5)),k=f-a,A=frame(a);if(A)cover(A,x,y,w,h,fx,fy,z);
  if(slow&&k>.08){const B=frame(a+1);if(B){g.save();g.globalAlpha=k;cover(B,x,y,w,h,fx,fy,z);g.restore()}}}
function tape(x,y,w,r,c=PK){at(x,y,r,1,()=>{const h=54;g.globalAlpha=.88;g.fillStyle=c;g.beginPath();g.moveTo(-w/2,-h/2);g.lineTo(w/2,-h/2);for(let i=1;i<=6;i++)g.lineTo(w/2+(i%2?-9:3),-h/2+h*i/6);g.lineTo(-w/2,h/2);for(let i=5;i>=0;i--)g.lineTo(-w/2+(i%2?9:-3),-h/2+h*i/6);g.fill();g.globalAlpha=.22;g.fillStyle=WH;g.fillRect(-w/2+8,-h/2+9,w-16,7)})}
// photo card. o: {w,h,col,r,tape,fx,fy,z,bottom,in,from}
function card(t,t0,cx,cy,o,paint){if(t<t0)return;const q=o.smooth?t:st(t,15),k=back(pr(q,t0-.034,.3)),b=o.b??22,bt=o.bottom??80;
  const [dx,dy]=o.from||[0,0],wob=o.still?0:(hash(Math.floor(t*4)+cx)-.5)*1.1;
  at(cx+dx*(1-k),cy+dy*(1-k),(o.r||0)+wob+(1-k)*14,o.from?1:lerp(1.35,1,k),()=>{g.globalAlpha=cl(k*3);
    const w=o.w+b*2,h=o.h+b+bt;g.shadowColor='rgba(16,16,16,.34)';g.shadowBlur=34;g.shadowOffsetY=16;g.fillStyle=o.col||WH;g.fillRect(-w/2,-h/2,w,h);g.shadowColor='transparent';
    g.fillStyle=PAPER;g.fillRect(-w/2,-h/2,w,h);const x=-o.w/2,y=-h/2+b;if(typeof paint==='function')paint(x,y,o.w,o.h);else cover(I[paint],x,y,o.w,o.h,o.fx,o.fy,(o.z||1)*(1+.05*pr(t,t0,2)));
    if(o.tape)tape(0,-h/2+4,o.tape===true?210:o.tape,-3,o.tc);});}
function stk(n,t,t0,x,y,s,r=0,o={}){if(t<t0||(o.out&&t>=o.out))return;const k=back(pr(t,t0-.034,.28)),q=st(t,8),f=STK[n][Math.floor(t*8)%3];
  const beat=Math.pow(1-((t*2)%1),3)*.07;
  at(x,y+(o.bob||0)*Math.sin(q*5),r+(1-k)*-70+Math.sin(q*4.2+x)*4,k*(1+beat)*s/212,()=>{g.shadowColor='rgba(16,16,16,.28)';g.shadowBlur=14;g.shadowOffsetY=6;if(o.flip)g.scale(-1,1);
    if(o.reveal){const v=pr(t,t0,.35);g.beginPath();g.rect(-120,-120,240*v,240);g.clip()}
    g.drawImage(f,-120,-120,240,240)})}
const tc={};
// Dream Coast caption line: colour fill + thick outline, words land one line at a time
function txt(n,t,t0,cx,base,cap,fill,o={}){if(t<t0)return;const im=TXT[n],s=cap/213,key=n+cap+fill+(o.ol||WH)+(o.ow||18);
  const c=tc[key]??=(()=>{const O=outline(im,o.ow??18,o.ol||WH,s),D=o.ds?outline(im,(o.ow??18)+9,o.ds,s):null,e=D||O,[a,x]=mk(e.c.width,e.c.height);
    if(D){x.drawImage(D.c,0,0);x.drawImage(O.c,D.p-O.p,D.p-O.p)}else x.drawImage(O.c,0,0);
    const [f,y]=mk(im.width*s,im.height*s);y.drawImage(im,0,0,f.width,f.height);y.globalCompositeOperation='source-in';y.fillStyle=fill;y.fillRect(0,0,f.width,f.height);x.drawImage(f,e.p,e.p);return {a,p:e.p}})();
  const k=back(pr(t,t0-.034,.26)),h=im.height*s;at(cx,base+(im.height>240?im.height-213:0)*s-h/2,(o.r||0)+(1-k)*-9+Math.sin(st(t,8)*3+cap)*.5,lerp(.45,1,k)*(1+Math.pow(1-((t*2)%1),4)*.018),()=>{g.globalAlpha=cl(k*4);g.shadowColor='rgba(16,16,16,.25)';g.shadowBlur=16;g.shadowOffsetY=8;g.drawImage(c.a,-im.width*s/2-c.p,-h/2-c.p)})}
// two lines of type set side by side on one baseline, centred
function pair(a,ta,b,tb,t,base,cap,fa,fb,oa,ob){const u=cap/213,wa=TXT[a].width*u,wb=TXT[b].width*u,gap=cap*.62,x=(W-wa-wb-gap)/2;txt(a,t,ta,x+wa/2,base,cap,fa,oa);txt(b,t,tb,x+wa+gap+wb/2,base,cap,fb,ob||oa)}
function flash(t,t0,d=.22,a=.95){if(t>=t0-.001&&t<t0+d){g.fillStyle=`rgba(255,255,255,${a*Math.pow(1-(t-t0)/d,1.6)})`;g.fillRect(0,0,W,H)}}
function doodle(t,t0,pts,col,w=9){if(t<t0)return;g.save();g.lineCap=g.lineJoin='round';const v=pr(t,t0,.35);for(const [c,lw] of [[WH,w+10],[col,w]]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();const n=pts.length*v,j=Math.floor(t*8);pts.forEach(([x,y],i)=>{if(i<=n){x+=(hash(i+j)-.5)*4;y+=(hash(i*3+j)-.5)*4;i?g.lineTo(x,y):g.moveTo(x,y)}});g.stroke()}g.restore()}
const loopPts=(cx,cy,rx,ry,a0=0,turn=1.05)=>[...Array(40)].map((_,i)=>{const a=a0+i/39*Math.PI*2*turn;return [cx+Math.cos(a)*rx*(1+i*.0012),cy+Math.sin(a)*ry]});
const rays=(cx,cy,r1,r2,a0,a1,n)=>[...Array(n)].map((_,i)=>{const a=(a0+(a1-a0)*i/(n-1))*Math.PI/180;return [[cx+Math.cos(a)*r1,cy+Math.sin(a)*r1],[cx+Math.cos(a)*r2,cy+Math.sin(a)*r2]]});
// torn-paper wipe: two coloured sheets rip across; the scene swaps at the midpoint (tm)
function torn(t,tm,cols,dir=1){const d=.36,k=(t-(tm-d/2))/d;if(k<0||k>1)return;g.save();if(dir<0){g.translate(W,H);g.scale(-1,-1)}
  const edge=(y,s)=>{for(let i=0;i<=36;i++){const x=i*30;g.lineTo(x,y+(hash(i+s)-.5)*46+Math.sin(i*.5+s)*24)}};
  cols.forEach((c,i)=>{const q=cl(k*1.25-i*.12),top=lerp(H+140,-260,eio(cl(q*1.9))),bot=lerp(H+260,-160,eio(cl((q-.42)/.58)));
    for(const [col,o] of [[WH,20],[c,0]]){g.fillStyle=col;g.beginPath();g.moveTo(0,Math.min(top-o,H+200));edge(top-o,i*7);g.lineTo(W,bot+o);const e=[];for(let j=36;j>=0;j--)e.push([j*30,bot+o+(hash(j+i*7+50)-.5)*46]);e.forEach(p=>g.lineTo(...p));g.closePath();g.fill()}});g.restore()}
function ornament(t,x,len,s,ph){const a=Math.sin(t*2.6+ph)*7;g.save();g.translate(x,-20);g.rotate(a*Math.PI/180);g.strokeStyle='#e8edf1';g.lineWidth=5;g.beginPath();g.moveTo(0,0);g.lineTo(0,len);g.stroke();g.translate(0,len+s*.36);g.drawImage(STK.ornament[0],-s/2,-s/2,s,s);
  const gl=(t*.55+ph*.2)%1;g.globalAlpha=Math.sin(gl*Math.PI)*.9;g.translate(-s*.12+gl*s*.24,s*.0);g.fillStyle=WH;star4(0,0,s*.13);g.restore()}
function star4(x,y,r){g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r,y);g.quadraticCurveTo(x,y,x,y-r);g.fill()}
function twinkle(t,t0,n,seed,col=WH,box=[60,200,960,1500]){if(t<t0)return;g.fillStyle=col;for(let i=0;i<n;i++){const p=(st(t,12)*1.1+hash(i+seed))%1,x=box[0]+hash(i*3+seed)*box[2],y=box[1]+hash(i*7+seed)*box[3];star4(x,y,(16+26*hash(i*5+seed))*Math.sin(p*Math.PI)*pr(t,t0,.3))}}
function logoCard(cx,cy,w,k,r=0){at(cx,cy,r,k,()=>{const s=w/527,h=591*s,p=38;g.shadowColor='rgba(16,16,16,.3)';g.shadowBlur=36;g.shadowOffsetY=16;g.fillStyle=WH;g.beginPath();g.roundRect(-w/2-p,-h/2-p,w+p*2,h+p*2,70);g.fill();g.shadowColor='transparent';g.drawImage(I.logo,-w/2,-h/2,w,h)})}
const full=(n,t,t0,fx,fy,z=1)=>{const k=eo(pr(t,t0,.5));cover(I[n],0,0,W,H,fx,fy,z*lerp(1.16,1.03,k))};

// supplied Dream Team artwork, untouched; only light moves over it (chrome sweep, star glints)
function artwork(t,t0,z){const e=t-t0;at(W/2,H/2,0,z,()=>{g.translate(-W/2,-H/2);g.drawImage(I.art,0,0,W,H);
  const [c,x]=SW??=mk(W,H),p=lerp(-150,1250,pr(e,.25,.8));x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);x.drawImage(I.chrome,0,0);x.globalCompositeOperation='source-in';
  const G=x.createLinearGradient(p-110,480,p+110,560);G.addColorStop(0,'rgba(255,255,255,0)');G.addColorStop(.5,'rgba(255,255,255,.9)');G.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=G;x.fillRect(0,0,W,H);g.drawImage(c,0,0);
  g.fillStyle=WH;[[160,543],[243,675],[700,628],[890,683]].forEach(([a,b],i)=>{const k=Math.pow(Math.max(0,Math.sin(e*4.2-i*1.1)),3);if(k>.02)at(a,b,e*20,1,()=>star4(0,0,46*k))})})}
let SW;
// Montserrat line, rising into place
function type(t,t0,runs,cx,base,wt,size,track){if(t<t0-.001)return;if(typeof runs==='string')runs=[[runs,wt]];const k=eo(pr(t,t0-.034,.35));g.save();g.globalAlpha=k;g.fillStyle=WH;g.textAlign='left';g.letterSpacing=track+'px';g.shadowColor='rgba(60,0,34,.28)';g.shadowBlur=14;g.shadowOffsetY=5;
  const f=w=>g.font=`${w} ${size}px Montserrat`,ws=runs.map(([s,w])=>(f(w),g.measureText(s).width));let x=cx-(ws.reduce((a,b)=>a+b)-track)/2;runs.forEach(([s,w],i)=>{f(w);g.fillText(s,x,base+(1-k)*50);x+=ws[i]});g.restore()}
const END=23.25; // when the end card lands

// ================= SCENES =================
function s1(t){ // 0-3 opening hook
  if(t<.5)full('4330',t,0,.52,.47);
  else if(t<1)clip(9.95+(t-.5)*1.5,0,0,W,H,0.66,.4,1.03);
  else if(t<1.25)full('4547',t,1,.55,.4,1.12);
  else if(t<1.5)clip(12.85+(t-1.25)*1.4,0,0,W,H,.6,.5,1.03);
  else artwork(t,1.5,1.004+.03*pr(t,1.5,1.5));
  flash(t,0,.15,.7);flash(t,1.5,.3)}
function s2(t){ // 3-6 the party begins
  bg(SK,t,{dots:'rgba(255,255,255,.55)'});
  if(t<4)card(t,3,540,1130,{w:900,h:1010,r:-2,col:WH,tape:260,smooth:1,still:1},(x,y,w,h)=>clip(.35+(t-3)*1.25,x,y,w,h,.62,.5,1.02));
  else if(t<5.02)card(t,4,540,930,{w:940,h:640,r:1.5,col:PK,bottom:22,smooth:1,still:1},(x,y,w,h)=>clip(5.2+(t-4)*1.7,x,y,w,h,.5,.5));
  else card(t,5,540,1130,{w:900,h:1010,r:2,col:YL,tape:260,smooth:1,still:1},(x,y,w,h)=>clip(2.15+(t-5)*1.0,x,y,w,h,lerp(.5,.42,pr(t,5,1)),.5));
  if(t>=4&&t<5.02){card(t,4.25,320,1440,{w:500,h:330,r:-5,col:WH,bottom:60,fx:.45,fy:.5,tape:true},'food');card(t,4.5,775,1400,{w:400,h:480,r:6,col:LM,tape:true,tc:YL,fx:.5,fy:.42,z:1.5},'4541')}
  txt('office',t,3,540,395,108,WH,{ol:PK,ow:20,r:-2});
  if(t>=4){pair('into',4,'mode',4.25,t,535,68,PK,PK,{ow:15})}
  stk('arrow',t,3.25,905,610,240,10,{out:4,reveal:1});stk('hat',t,3.75,170,1600,230,-12,{out:4});stk('holly',t,4.75,540,1240,190,6,{out:5.02});
  stk('tree',t,5.25,920,1590,260,8);stk('sparkle',t,5.5,150,690,190,-8);
  for(const f of[4,4.5,5])flash(t,f,.12,.4)}
function s3(t){ // 6-10 fun moments: video, match-cut freeze, cut-outs
  if(t<7){bg(LM,t,{dots:'rgba(255,255,255,.7)'});card(t,6,540,1130,{w:900,h:1010,r:2,col:PK,tape:260,tc:YL,smooth:1,still:1},(x,y,w,h)=>{const k=t-6;clip(9.88+k*.92,x,y,w,h,lerp(.55,.68,k),.42,1+.12*k)})}
  else if(t<7.5){bg(PK,t,{rays:'#ff6bb2'});cut('4550',t,7,540,1180,1.02,-3)}
  else if(t<9){bg(SK,t,{dots:'rgba(255,255,255,.55)'});card(t,7.5,540,1130,{w:920,h:1010,r:-2,col:WH,tape:260,smooth:1,still:1},(x,y,w,h)=>clip(12.05+eio(pr(t,7.5,1.5))*1.75,x,y,w,h,lerp(.36,.66,pr(t,7.6,1.2)),.55,1.04));
    card(t,8.5,265,1470,{w:350,h:400,r:-9,col:YL,bottom:60,fx:.48,fy:.3,z:1.7,tape:true},'4549')}
  else if(t<9.5){bg(YL,t,{rays:'#ffe93f'});cut('4551',t,9,560,1180,1,2)}
  else{bg(LM,t,{rays:'#cdf05f'});cut('4537',t,9.5,560,1250,.98,-2)}
  txt('work',t,6,540,395,106,WH,{ol:PK,ow:20,r:-2});txt('santa',t,8,540,555,99,PK,{r:-2,ow:19});
  stk('smiley',t,6.25,160,1610,220,-10,{out:7});stk('sparkle',t,6.5,930,700,190,8,{out:7});
  stk('bolt',t,7.0,160,900,240,-14,{out:7.5});stk('heart',t,7.25,930,860,200,12,{out:7.5});
  stk('antlers',t,8.25,900,720,220,10,{out:9});stk('star',t,9.0,150,860,210,-10,{out:9.5});stk('gift',t,9.25,920,1590,230,8,{out:9.5});
  stk('smiley',t,9.5,170,900,210,-10);stk('tree',t,9.75,930,960,230,10);
  flash(t,7,.16,.8);for(const f of[8.5,9])flash(t,f,.14,.35);flash(t,7.5,.1,.35)}
function cut(n,t,t0,x,y,s,r){const im=I['cut'+n],k=back(pr(st(t,15),t0-.034,.25)),q=Math.floor(t*6)%2;at(x,y,r+(q?1.2:-1.2),s*lerp(1.25,1,k),()=>{g.shadowColor='rgba(16,16,16,.35)';g.shadowBlur=30;g.shadowOffsetX=10;g.shadowOffsetY=18;g.drawImage(im,-im.width/2,-im.height/2)})}
function s4(t){ // 10-14 scrapbook (no "photo dump" wording on screen)
  const k=eio(pr(t,10,4));g.save();g.translate(W/2,H/2);g.scale(lerp(1.1,1,k),lerp(1.1,1,k));g.rotate(lerp(.8,-.6,k)*Math.PI/180);g.translate(-W/2,-H/2);
  g.save();g.translate(-60,-100);g.fillStyle='#fff7f2';g.fillRect(-100,-100,W+300,H+400);g.restore();bg('#fff7f2',t,{grid:'rgba(255,49,147,.16)'});
  card(t,10,310,470,{w:480,h:560,r:-6,col:PK,tape:true,tc:LM,fx:.5,fy:.45,z:1.15},'4331');
  card(t,11.5,250,1080,{w:400,h:450,r:5,col:LM,tape:true,fx:.52,fy:.4,z:1.35},'4538');
  card(t,12,815,1580,{w:430,h:440,r:6,col:YL,tape:true,fx:.58,fy:.38,z:1.25},'4536');
  card(t,12.5,275,1610,{w:420,h:450,r:-5,col:SK,tape:true,fx:.58,fy:.36,z:1.2},'4564');
  card(t,10.5,790,360,{w:470,h:360,r:5,col:WH,bottom:70,tape:true,from:[600,0]},(x,y,w,h)=>clip(t<12.2?12.1+(t-10.5)*.9:2.12+(t-12.2)*.45,x,y,w,h,t<12.2?.5:.52,.5));
  card(t,11,745,930,{w:520,h:640,r:4,col:PP,tape:240,fx:.55,fy:.52,z:1.18,from:[0,900]},'4563');
  card(t,13,520,1330,{w:300,h:370,r:-9,col:WH,bottom:60,tape:150,tc:YL,fx:.55,fy:.45,z:1.15},'4555');
  doodle(t,11.35,loopPts(745,1010,185,150,-1.9),PK,11);
  g.restore();
  stk('heart',t,10.75,520,215,170,-10);stk('arrow',t,11.25,470,905,220,-48,{reveal:1});stk('antlers',t,12.75,985,1250,180,8);
  for(const f of[10.5,11,11.5,12,12.5,13])flash(t,f,.1,.42)}
function s5(t){ // 14-18 our dream team
  bg(PK,t,{rays:'#ff4aa0',y:1130});const B=['4341','4336','4340','4338','4336','4340'];
  const hold=t>=15.5,z=hold?1+.03*eo(pr(t,15.5,2.5)):1;
  card(t,14,540,1165,{w:970,h:1070,r:hold?-1:1.2,col:WH,bottom:46,tape:280,tc:YL,smooth:1,still:hold},(x,y,w,h)=>hold?cover(I['4339'],x,y,w,h,.5,.43,1.0*z):cover(I[B[Math.floor((t-14)*4)%6]],x,y,w,h,.52,.47,1.02+.02*Math.floor((t-14)*4)));
  txt('great',t,15.5,540,370,112,WH,{ol:GR,ow:20,r:-2});pair('even',16.5,'together',16.75,t,510,65,YL,YL,{ol:GR,ow:16});
  twinkle(t,15.6,9,21,YL,[40,560,1000,120]);twinkle(t,15.6,8,33,WH,[40,1600,1000,180]);
  stk('heart',t,16.5,120,650,190,-14);stk('heart',t,17,965,1680,170,12);stk('sparkle',t,15.75,965,640,180,8);
  flash(t,15.5,.34)}
function s6(t){ // 18-22 cheers
  if(t<19.25){const n=t<18.25?'4329':t<18.5?'4332':'4333',i={'4329':[.52,.47],'4332':[.5,.45],'4333':[.42,.45]}[n];cover(I[n],0,0,W,H,...i,1.04+.1*(t-18));
    const G=g.createLinearGradient(0,0,0,800);G.addColorStop(0,'rgba(16,16,16,.4)');G.addColorStop(1,'rgba(16,16,16,0)');g.fillStyle=G;g.fillRect(0,0,W,800)}
  else if(t<21){bg(YL,t,{rays:'#ffe93f'});card(t,19.25,540,1150,{w:930,h:1030,r:-1.5,col:PK,tape:280,tc:SK,smooth:1,still:1},(x,y,w,h)=>clip(14.8+(t-19.25)*.56,x,y,w,h,lerp(.72,.62,pr(t,19.25,1.7)),.5,1.02+.05*pr(t,19.25,1.75),1))}
  else{bg(YL,t,{rays:'#ffe93f'});
    card(t,21,350,830,{w:520,h:600,r:-7,col:WH,fx:.5,fy:.42,z:1.2,tape:true},'4545');card(t,21.25,740,1010,{w:500,h:580,r:6,col:SK,fx:.42,fy:.46,z:1.25,tape:true},'4554');
    card(t,21.5,330,1390,{w:480,h:520,r:5,col:LM,fx:.4,fy:.68,z:2.3,tape:true},'4561');card(t,21.75,730,1430,{w:500,h:520,r:-5,col:PK,fx:.62,fy:.36,z:1.05,tape:true,tc:YL},'1A93')}
  txt('cheers',t,18.5,540,350,122,WH,{ol:PK,ow:20,r:-2});txt('best',t,18.75,540,500,98,YL,{ol:GR,ow:19,r:-2});
  stk('bolt',t,18.75,150,1600,230,-14,{out:19.25});stk('bolt',t,19.25,130,740,230,-14,{out:21});stk('bolt',t,20,950,1590,240,12,{out:21});stk('sparkle',t,20.25,150,1610,190,-8,{out:21});
  for(const f of[18.5,21,21.5])flash(t,f,.1,.4);flash(t,19.25,.3)}
function s7(t){ // 22-25 greeting in the card's own type, then the supplied artwork as the end card
  if(t<END){g.drawImage(I.plate,0,0);twinkle(t,22.1,8,5,WH,[130,180,820,420]);twinkle(t,22.1,9,11,WH,[100,1170,880,480]);
    type(t,22,'MERRY',540,790,300,150,10);type(t,22.12,'CHRISTMAS',540,945,800,146,0);
    type(t,22.3,[['from our ',300],['Dream Team!',800]],540,1065,300,74,0)}
  else artwork(t,END,1.004+.03*(1-eo(pr(t,END,1.2))));
  flash(t,22,.3);flash(t,END,.3,.85)}
export const SC=[[0,s1],[3,s2],[6,s3],[10,s4],[14,s5],[18,s6],[22,s7]];
export function draw(t){t+=1e-6;let s=s1;for(const [a,f] of SC)if(t>=a)s=f;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
  g.save();s(t);g.restore();
  torn(t,3,[PK,YL],1);torn(t,6,[GR,LM],-1);torn(t,10,[PK,PP],1);torn(t,14,[YL,PK],-1);torn(t,18,[GR,PK],1)}
export async function seek(t){for(let i=0;i<3;i++){miss.clear();draw(t);if(!miss.size)return;
  await Promise.all([...miss].map(async n=>FR.set(n,await img(`media/frames/${String(n).padStart(4,'0')}.jpg`))));while(FR.size>90)FR.delete(FR.keys().next().value)}draw(t)}
Object.assign(window,{seek,load,DUR,FPS});
