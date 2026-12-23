// node tools/render.js            -> out/coconut-stock-christmas-reel.mp4 + thumbnail
// node tools/render.js 1.2 4.5    -> stills at those times in out/stills/
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),{spawn}=require('child_process');
const R=path.dirname(__dirname),FPS=30,DUR=25,N=FPS*DUR,times=process.argv.slice(2).map(Number),TH=2.75;
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.wav':'audio/wav'};
(async()=>{
  const srv=http.createServer((q,s)=>{const f=path.join(R,path.normalize(decodeURIComponent(q.url.split('?')[0])));fs.readFile(f,(e,d)=>{s.writeHead(e?404:200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});s.end(d)})}).listen(0,'127.0.0.1');
  await new Promise(r=>srv.once('listening',r));const url=`http://127.0.0.1:${srv.address().port}/index.html?render`;
  const b=await chromium.launch(),open=async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto(url);await p.evaluate(()=>window.ready);return p};
  const grab=(p,t,png)=>p.evaluate(async([t,png])=>{await seek(t);return document.getElementById('c').toDataURL(png?'image/png':'image/jpeg',.97).split(',')[1]},[t,png]).then(x=>Buffer.from(x,'base64'));
  if(times.length){fs.mkdirSync(R+'/out/stills',{recursive:true});const p=await open();for(const t of times)fs.writeFileSync(`${R}/out/stills/${t.toFixed(2)}.jpg`,await grab(p,t));}
  else{
    const K=4,pages=await Promise.all([...Array(K)].map(open)),buf=new Map();let next=0,wr=0,wake=[];
    fs.writeFileSync(R+'/out/thumbnail.png',await grab(pages[0],TH,true));
    const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-i',R+'/out/mix.wav','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','medium','-crf','16','-maxrate','24M','-bufsize','30M','-profile:v','high','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-t',DUR,'-movflags','+faststart',R+'/out/coconut-stock-christmas-reel.mp4'],{stdio:['pipe','inherit','inherit']});
    await Promise.all(pages.map(async p=>{while(next<N){const i=next++;while(i-wr>40)await new Promise(r=>wake.push(r));buf.set(i,await grab(p,i/FPS));while(buf.has(wr)){const d=buf.get(wr);buf.delete(wr++);if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r));}wake.splice(0).forEach(f=>f())}}));
    while(buf.has(wr)){ff.stdin.write(buf.get(wr));buf.delete(wr++)}ff.stdin.end();const c=await new Promise(r=>ff.on('close',r));console.log('frames',wr,'ffmpeg exit',c);
  }
  await b.close();srv.close();
})();
