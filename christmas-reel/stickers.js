// Original die-cut stickers. Each: paths drawn with a bold black outline over a thick white border.
// f = fill, d = path, w = outline width (0 = none). View box is 200 x 200.
const K='#101010',PK='#FF3193',LM='#DDF985',GR='#002217',SK='#A6F1FF',YL='#FFF56B',PP='#FFDFE5',LEAF='#3FA35B',RED='#FF3193';
const spark=(x,y,r,k=.22)=>`M${x} ${y-r}Q${x+r*k*.5} ${y-r*k*.5} ${x+r} ${y}Q${x+r*k*.5} ${y+r*k*.5} ${x} ${y+r}Q${x-r*k*.5} ${y+r*k*.5} ${x-r} ${y}Q${x-r*k*.5} ${y-r*k*.5} ${x} ${y-r}Z`;
const circ=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const star=(x,y,R,r)=>'M'+[...Array(10)].map((_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r:R;return (x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)}).join('L')+'Z';
const antler='M88 172L72 118C56 118 40 108 32 92C26 78 42 70 50 82C54 88 58 92 63 94C58 74 54 52 58 34C62 18 80 22 78 38C76 52 80 66 86 80C90 74 92 66 92 58C94 44 112 46 110 62C108 82 100 96 92 108L108 166Z';
export const STICKERS={
 bolt:[{d:'M118 14L44 112L90 112L74 188L158 80L110 80Z',f:YL}],
 heart:[{d:'M100 174C40 128 22 98 26 68C30 36 74 26 100 62C126 26 170 36 174 68C178 98 160 128 100 174Z',f:PK},{d:'M54 74C56 62 64 56 74 56',s:'#fff',w:9}],
 sparkle:[{d:spark(88,108,74),f:'#fff'},{d:spark(160,44,30),f:YL}],
 star:[{d:star(100,106,84,40),f:YL},{d:circ(82,98,5),f:K,w:0},{d:circ(118,98,5),f:K,w:0},{d:'M84 116Q100 134 116 116',s:K,w:7}],
 tree:[{d:'M88 160L112 160L112 188L88 188Z',f:PP},{d:'M100 36L142 88L124 86L158 128L136 126L172 166L28 166L64 126L42 128L76 86L58 88Z',f:LEAF},{d:'M66 122Q100 144 138 116M78 84Q100 98 122 80',s:YL,w:7},{d:circ(84,152,8),f:PK,w:5},{d:circ(122,146,8),f:SK,w:5},{d:circ(100,110,8),f:PK,w:5},{d:star(100,30,25,12),f:YL}],
 hat:[{d:'M36 140C40 84 72 34 120 34C150 34 170 58 176 96C158 84 148 82 140 84C152 102 158 122 160 140Z',f:PK},{d:'M30 134C22 134 20 168 32 170L164 170C178 168 176 134 166 134Z',f:'#fff'},{d:circ(176,106,18),f:'#fff'},{d:'M66 108C74 84 88 66 104 58',s:'#fff',w:7}],
 antlers:[{d:antler,f:PK,t:'translate(-28 8) rotate(-8 90 170)'},{d:antler,f:PK,t:'translate(228 8) scale(-1 1) rotate(-8 90 170)'},{d:'M42 186Q100 158 158 186',s:LEAF,w:14,o:1}],
 gift:[{d:'M40 92L160 92L160 180L40 180Z',f:SK},{d:'M30 64L170 64L170 96L30 96Z',f:LM},{d:'M86 64L114 64L114 180L86 180Z',f:PK},{d:'M100 62C76 62 48 50 56 30C64 12 94 26 100 62C106 26 136 12 144 30C152 50 124 62 100 62Z',f:PK}],
 ornament:[{d:circ(100,116,66),f:'url(#silver)'},{d:'M84 38L116 38L116 56L84 56Z',f:'#d9dee3'},{d:circ(100,26,11),s:K,w:7},{d:'M60 104C64 86 76 76 90 74',s:'#fff',w:9},{d:'M42 138Q100 164 158 138',s:PK,w:8}],
 holly:[{d:'M98 118C80 128 72 150 52 146C54 134 44 132 30 130C36 120 28 110 18 100C32 98 38 90 40 78C54 86 64 80 74 70C82 84 92 98 98 118Z',f:LEAF},{d:'M102 118C120 128 128 150 148 146C146 134 156 132 170 130C164 120 172 110 182 100C168 98 162 90 160 78C146 86 136 80 126 70C118 84 108 98 102 118Z',f:LEAF},{d:'M44 104L88 114M156 104L112 114',s:K,w:5},{d:circ(84,132,17),f:PK},{d:circ(116,132,17),f:PK},{d:circ(100,108,17),f:PK}],
 arrow:[{d:'M30 50C70 24 116 34 120 72C122 100 84 104 86 78C90 50 146 70 150 142',s:PK,w:15},{d:'M118 122L152 156L176 112',s:PK,w:15}],
 smiley:[{d:circ(100,100,78),f:YL},{d:'M74 70L74 92M126 70L126 92',s:K,w:13},{d:'M58 116Q100 172 142 116Z',f:'#fff'}],
};
export function stickerSVG(name,seed){
  const p=STICKERS[name];
  const layer=(fn)=>p.map(s=>`<g ${s.t?`transform="${s.t}"`:''}>${fn(s)}</g>`).join('');
  const base=layer(s=>`<path d="${s.d}" fill="${s.f&&s.f!=='none'?'#fff':'none'}" stroke="#fff" stroke-width="${s.s&&!s.f?s.w+26:34}"/>`);
  const art=layer(s=>s.f?`<path d="${s.d}" fill="${s.f}" ${s.w===0?'':`stroke="${K}" stroke-width="${s.w||9}"`}/>`:
     (name==='arrow'||s.o?`<path d="${s.d}" fill="none" stroke="${K}" stroke-width="${s.w+12}"/>`:'')+(name==='arrow'?'':`<path d="${s.d}" fill="none" stroke="${s.s}" stroke-width="${s.w}"/>`));
  const top=name==='arrow'?layer(s=>`<path d="${s.d}" fill="none" stroke="${s.s}" stroke-width="${s.w}"/>`):'';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="-20 -20 240 240"><defs><linearGradient id="silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#c9d0d6"/><stop offset=".7" stop-color="#8d979f"/><stop offset="1" stop-color="#eef2f5"/></linearGradient><filter id="b" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter></defs><g filter="url(#b)" stroke-linejoin="round" stroke-linecap="round">${base}${art}${top}</g></svg>`;
}
