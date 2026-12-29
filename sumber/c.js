/* ---------- isi slide yang berulang: tim dan hasil ---------- */
const SC_RES=7; // slide hasil pertama (mulai dari 0)
$('tim').innerHTML=`<svg viewBox="0 0 92 44" aria-hidden="true"><defs><marker id="ah" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1.500 1.500 6.500 4 1.500 6.500" fill="none" stroke="#0B7A4B" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>${['M23 27.4C21.4 25.6 19.4 25.4 17.4 26.3','M37.3 11C31.5 7.4 23.6 7.4 17.4 9.4','M58.6 11C64 7.6 69 7.4 74.6 9.4','M69.6 27.4C71 25.6 72.8 25.4 74.6 26.3'].map((d,i)=>`<g style="--i:${i}"><circle cx="${d.match(/M([\d.]+)/)[1]}" cy="${d.match(/M[\d.]+ ([\d.]+)/)[1]}" r=".32"/><path pathLength="1" d="${d}" marker-end="url(#ah)"/></g>`).join('')}</svg>`+
 TIM.map(([k,n,nim,m],i)=>`<div class="org o${i} p-${k}" role="img" aria-label="Foto ${n}" style="--i:${i}"></div>`).join('')+
 TIM.map(([k,n,nim,m],i)=>`<button type="button" class="nm n${i}" data-go="${SC_RES+i}" style="--i:${i}"><b>${n}</b><span class="nim">${nim}</span><span class="ob">${plan(m)}<span>Meneliti<br><em>${M[m].n}</em></span></span></button>`).join('');
$('regu').innerHTML=TIM.map(([k],i)=>`<div class="org o${i} p-${k}" style="--i:${i}"></div>`).join('');
$('tanyaku').innerHTML=TIM.map(([,,,m],i)=>`<button type="button" data-go="${SC_RES+i}">${plan(m)}<span>${RES[i].by}</span>${M[m].n}</button>`).join('');
$('res').outerHTML=RES.map((r,i)=>{const w=TIM.find(t=>t[3]===r.m);return`<section class="s hasil" data-n="${M[r.m].n}" data-m="${r.m}"><div class="kiri"><p class="who"><span class="muka p-${w[0]}"></span>${r.by}</p><h2>${r.h}</h2><ol class="temuan">${r.f.map((f,j)=>`<li><button type="button" data-j="${j}"><b>${f[2]}</b><span>${f[3]}</span></button></li>`).join('')}</ol></div><dl class="stat"><div><dt>Maksimum</dt><dd></dd></div><div><dt>Median</dt><dd></dd></div><div><dt>Rata-rata daya</dt><dd></dd></div><p>dBsm, <span class="fr"></span></p></dl><p class="src">Laporan, Tabel ${r.t}. Kurva dibaca dari grafik ANSYS, bentuk 3D ilustratif.</p></section>`}).join('');
document.querySelectorAll('[data-plan]').forEach(e=>e.innerHTML=plan(e.dataset.plan));

/* ---------- keadaan ---------- */
let cur=-1,phi=0,phiT=null,mode='',freq='5',ds=0,vals=D['787_5'].slice(),from=null,goal=vals,mixT=1,swept=360,rayT=99,fi=0,waveA=0,waveT=0,busyT=0,shadowN=0,rV=null,rG=null,grow=1;
const cylS={L:30.61,f:5},view={az:0,el:0,d:0,sx:0,sy:0},tgt={az:-50,el:28,d:30,sx:0,sy:0};
const wake=(s=1.2)=>{busyT=Math.max(busyT,performance.now()+s*1000)};
const key=()=>pl.m+'_'+freq,lvl=v=>{const[a,b]=M[pl.m].rg;return clamp((v-a)/(b-a),0,1)};
const drawCrown=()=>crown.fill(i=>RI+(RO-RI)*lvl(vals[i]),i=>lvl(vals[i]));
function model(m){if(pl.m!==m){pl.set(m);shadowN=3}}
function setCurve(m,f){const same=pl.m===m&&crown.visible;model(m);freq=String(f);goal=D[key()];from=same&&!RM?vals.slice():null;if(from)mixT=0;else{vals=goal.slice();mixT=1;drawCrown()}wake()}

/* ---------- label 3D ---------- */
let labs=[];const setLabs=a=>{$('lab').innerHTML=a.map(l=>`<span class="${l.c||''}">${l.t}</span>`).join('');labs=a.map((l,i)=>({...l,e:$('lab').children[i],w:0}))};
const P=(a,r=9.7,z=0)=>()=>V3(Math.cos(a*RAD)*r,Math.sin(a*RAD)*r,z);
const compass=()=>Object.entries(M[pl.m].dir).map(([a,t])=>({t:`${t} <i>${a}°</i>`,p:P(+a,9.9),a:+a}));

/* ---------- grafik sudut ---------- */
const pc=$('plot'),px=pc.getContext('2d');let pw=0,ph=0;
const box=()=>{const f=FS();return{f,l:3.2*f,t:.5*f,W:pw-3.4*f,H:ph-2.4*f}};
function plot(){if(!pw||!SC[cur]?.sw)return;const{f,l,t,W,H}=box(),m=pl.m,[a,z]=M[m].rg,X=i=>l+i/360*W,Y=v=>t+H-(v-a)/(z-a)*H;px.clearRect(0,0,pw,ph);px.font=`400 ${f}px Instrument,sans-serif`;px.textBaseline='middle';px.textAlign='right';px.fillStyle='#66756D';px.strokeStyle='#16241d17';px.lineWidth=1;
 for(const v of[a,(a+z)/2,z]){px.beginPath();px.moveTo(l,Y(v));px.lineTo(l+W,Y(v));px.stroke();px.fillText(id(v,0),l-.6*f,Y(v))}
 px.textBaseline='alphabetic';for(let i=0;i<=360;i+=90){px.textAlign=i==360?'right':i?'center':'left';px.fillStyle='#66756D';px.fillText(`${M[m].dir[i%360]} ${i}°`,X(i),ph-.3*f)}
 const line=(d,c,w)=>{px.strokeStyle=c;px.lineWidth=w;px.lineJoin='round';px.beginPath();for(let i=0;i<=360;i++)i?px.lineTo(X(i),Y(d[i%360])):px.moveTo(X(0),Y(d[0]));px.stroke()};
 line(D[freq==='10'?m+'_5':freq==='PT'?'BUS_5':m+'_10'],'#16241d2e',1);line(vals,FC[freq],1.8);
 const n=mod(Math.round(phi),360),v=vals[n];px.strokeStyle='#16241D';px.lineWidth=1.2;px.beginPath();px.moveTo(X(phi),t-.2*f);px.lineTo(X(phi),t+H);px.stroke();px.fillStyle='#fff';px.strokeStyle='#16241D';px.lineWidth=2;px.beginPath();px.arc(X(phi),Y(v),.42*f,0,7);px.fill();px.stroke();
 $('now').textContent=id(v)+' dBsm';$('ang').textContent=`pada ${n}°`;pc.setAttribute('aria-valuenow',n);pc.setAttribute('aria-valuetext',`${n} derajat, ${id(v)} dBsm`)}
new ResizeObserver(()=>{const r=Math.min(devicePixelRatio,2);pw=pc.clientWidth;ph=pc.clientHeight;pc.width=pw*r;pc.height=ph*r;px.setTransform(r,0,0,r,0,0);plot()}).observe(pc);
const toPhi=v=>{mode='';phiT=null;swept=360;phi=v;waveA=1;wake(1.6);plot();setPlayUI()};
const seek=e=>{const b=box(),r=pc.getBoundingClientRect();toPhi(clamp((e.clientX-r.left-b.l)/b.W,0,.9999)*360)};
pc.onpointerdown=e=>{pc.setPointerCapture(e.pointerId);seek(e)};pc.onpointermove=e=>e.buttons&&seek(e);
pc.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1,PageDown:-10,PageUp:10}[e.key];if(d){e.preventDefault();e.stopPropagation();toPhi(mod(Math.round(phi)+d,360))}};
function legend(){const[a,b]=M[pl.m].rg,n=10;$('legend').innerHTML=Array.from({length:n},(_,i)=>`<i style="background:#${cm(1-(i+.5)/n).getHexString()}"></i>`).join('')+`<span>${id(b,0)}</span><span>${id(a,0)}</span>`}

/* ---------- temuan pada slide hasil ---------- */
const act=()=>document.querySelector('.s.on'),dF=$('dF');
function stat(){const s=document.querySelector(`[data-m="${pl.m}"]`);s.querySelectorAll('dd').forEach((e,i)=>num(e,T[key()][i]));s.querySelector('.fr').textContent=freq==='PT'?'platinum 5 GHz':pl.m==='BUS'?'besi '+FN[freq]:FN[freq]}
function pick(j,first){const r=RES[cur-SC_RES];if(!r)return;fi=clamp(j,0,2);const f=r.f[fi];act().querySelectorAll('.temuan button').forEach((b,i)=>b.setAttribute('aria-current',i===fi));dF.set(f[1]);if(String(f[1])!==freq||first)setCurve(r.m,f[1]);stat();mode='seek';swept=360;phiT=phi+mod(f[0]-phi+180,360)-180;waveA=1;wake(3);setPlayUI()}
seg(dF,[['5','5 GHz'],['10','10 GHz']],'5',v=>{setCurve(pl.m,v);stat();waveA=1;wake(2)});
function setPlayUI(){const on=mode==='play';$('play').innerHTML=on?ICO.pause:ICO.play;$('play').setAttribute('aria-label',on?'Jeda sapuan':'Putar sapuan');$('playT').textContent=on?'Jeda sapuan':'Putar sapuan'}
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,ICO={play:ic('<path d="M7 5.200v13.600a.8.8 0 0 0 1.200.7l11-6.800a.8.8 0 0 0 0-1.400l-11-6.800a.8.8 0 0 0-1.200.7z"/>'),pause:ic('<path d="M9 5v14M15 5v14"/>')};
const toggle=()=>{if(!SC[cur].sw)return;mode=mode==='play'?'':'play';swept=360;phiT=null;wake(1);setPlayUI()};

/* ---------- kendali slide teori ---------- */
const fact=()=>10**(ds/40),uDs=range('ds',v=>{ds=v;$('dsO').textContent=sg(v,1)+' dB';$('kaliR').textContent=id(10**(v/10),v<10?1:0)+' kali';$('kaliJ').textContent=id(fact())+' kali';const y=fact()>=1.99;$('det').textContent=y?'Pesawat pada 2 kali jarak semula sudah terdeteksi':'Pesawat pada 2 kali jarak semula belum terdeteksi';$('det').className=y?'ya':'';if(cur===3&&labs[0])labs[0].e.textContent=y?'Terdeteksi':'Belum terdeteksi';wake(1.4);shadowN=2});
function cylU(){const{L,f}=cylS,la=C0/f,a=.042*L,kL=2*Math.PI*L/la,st=2*Math.PI/1440,w=.443*la/L/RAD;num($('cW'),w,2,'°');num($('cL'),L/la,1);num($('cS'),10*Math.log10(2*Math.PI*a*L*L/la),1);
 // puncak kecil yang lebih rapat dari langkah gambar diwakili selubungnya
 const pat=i=>{const p=i*st,u=kL*Math.sin(p),s=Math.abs(u)<1e-6?1:kL*st>1.2?Math.min(1,1/(u*u)):(Math.sin(u)/u)**2;return clamp((10*Math.log10(Math.max(s*Math.abs(Math.cos(p)),1e-9))+60)/60,0,1)};lobe.fill(i=>1+7.4*pat(i),pat);wake()}
seg($('cylP'),[['30.61','787'],['1.02667','777-300ER'],['4.47','A320neo'],['0.07097','AIRBUSIN']],'30.61',v=>{cylS.L=+v;cylU()});seg($('cylF'),[['5','5 GHz'],['10','10 GHz']],'5',v=>{cylS.f=+v;cylU()});
let rq;const uRay=()=>{clearTimeout(rq);rq=setTimeout(()=>{const t=trace(+$('ra').value,+$('rb').value);num($('rHit'),t.hit,0);num($('rRet'),t.ret,0);rayT=RM?99:0;wake(5)},40)};
const uRa=range('ra',v=>{const n=Math.round(v/90)*90%360,d=Math.abs(mod(v+45,90)-45)<=10?BOEING[n].toLowerCase():'serong';$('raO').textContent=`${v}°, ${d}`;if(cur===5){phi=v;uRay()}}),uRb=range('rb',v=>{$('rbO').textContent=v+' kali';if(cur===5)uRay()});

/* ---------- ukuran keempat model ---------- */
const uk=$('ukur');uk.innerHTML=ORD.map(m=>`<figure>${plan(m)}<figcaption>${id(M[m].L/30.61*100,M[m].L>30?0:1)}%</figcaption></figure>`).join('');
const ukS=v=>{uk.classList.toggle('skala',v==='t');uk.querySelectorAll('.plan').forEach((e,i)=>e.style.transform=`scale(${v==='t'?Math.max(M[ORD[i]].L/30.61,.004):1})`)};seg($('flS'),[['u','Disamakan'],['t','Skala sebenarnya']],'u',ukS);ukS('u');

/* ---------- perbandingan ---------- */
const CMP={u:{h:'Beda RCS antarmodel sebagian besar soal ukuran',d:[-50,60],tk:[-40,-20,0,20,40,60],un:'dB terhadap Boeing 777-300ER',k:['Perkiraan dari ukuran','Hasil simulasi 5 GHz'],v:{'787':[44.23,52.60],'777':[0,0],'A320':[19.17,17.33],'BUS':[-34.81,-34.46]},rf:[],
 t:'Bila bentuk pesawat sebangun, RCS dari samping mengikuti pangkat tiga panjangnya. Perkiraan sederhana ini meleset kurang dari 2 dB untuk A320neo dan AIRBUSIN, tetapi 8,37 dB untuk Boeing 787. Bentuk, jumlah <em>solid</em>, dan pencuplikan puncak bisa ikut berperan.',s:'Laporan, Tabel 11'},
f:{h:'Frekuensi naik dua kali, tetapi RCS tidak naik seragam',d:[-1.6,7],tk:[0,2,4,6],un:'dB, perubahan dari 5 GHz ke 10 GHz',k:['RCS maksimum','Rata-rata daya'],v:{'787':[3.86,3.75],'777':[.16,1.82],'A320':[2.45,-.66],'BUS':[4.88,2.23]},rf:[[3.01,'Silinder 3,01'],[6.02,'Pelat 6,02']],
 t:'Puncak naik pada keempat model, tetapi besarnya berbeda. Teori memberi dua patokan: silinder naik 3,01 dB dan pelat datar 6,02 dB. Rata-rata daya A320neo justru turun 0,66 dB, jadi frekuensi lebih tinggi tidak selalu berarti RCS lebih besar di semua arah.',s:'Laporan, Tabel 9'}};
$('cmpB').innerHTML=ORD.map(m=>`<div class="br"><span class="nmn">${plan(m)}${M[m].n}</span><div class="ar"><i class="b0"></i><i class="b1"></i><span class="v0"><b></b></span><span class="v1"><b></b></span></div></div>`).join('');
function cmp(k){const c=CMP[k],[a,z]=c.d,x=v=>(v-a)/(z-a)*100;$('cmpH').textContent=c.h;$('cmpT').innerHTML=c.t;$('cmpR').textContent=c.s;$('cmpK').innerHTML=`<span><i class="b0"></i>${c.k[0]}</span><span><i class="b1"></i>${c.k[1]}</span>`;$('cmpU').textContent=c.un;
 $('cmpA').innerHTML=c.tk.map(t=>`<i class="${t?'':'nol'}" style="left:${x(t)}%"><span>${id(t,0)}</span></i>`).join('')+c.rf.map(([v,t])=>`<i class="rf" style="left:${x(v)}%"><em>${t}</em></i>`).join('');
 $('cmpB').querySelectorAll('.ar').forEach((r,i)=>c.v[ORD[i]].forEach((v,j)=>{const l=Math.min(x(0),x(v)),w=Math.abs(x(v)-x(0));r.children[j].style.transform=`translateX(${l}%) scaleX(${Math.max(w,.15)/100})`;const s=r.children[2+j];s.style.transform=`translateX(${v<0?x(v):x(v)}%)`;s.classList.toggle('neg',v<0);s.firstChild.textContent=k==='u'&&ORD[i]==='777'?(j?'acuan':'0'):sg(v)}))}
seg($('cmpS'),[['u','Pengaruh ukuran'],['f','Pengaruh frekuensi']],'u',cmp);

/* ---------- jarak deteksi ---------- */
const rasio=k=>10**((T[k][3]-T[k][4])/40);let dK='787_5';
$('dtT').innerHTML=`<tr><th>Model</th><th>5 GHz</th><th>10 GHz</th></tr>`+ORD.map(m=>`<tr><td><span class="nmn">${plan(m)}${M[m].n}</span></td>${['5','10'].map(f=>`<td><button type="button" data-k="${m}_${f}">${id(rasio(m+'_'+f))}×</button></td>`).join('')}</tr>`).join('');
function det(k,jump){dK=k;const[m,f]=k.split('_'),t=T[k],mx=Math.max(...D[k]),F=f/M[m].k;model(m);freq=f;rG=D[k].map(v=>10**((v-mx)/40));if(!rV||jump||RM)rV=rG.slice();$('dtT').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
 $('dtD').innerHTML=`<b>${M[m].n}, ${FN[f]}.</b> Samping ${id(t[3])} dBsm, ${k==='787_10'||k==='777_10'?'ekor':'hidung'} ${id(t[4])} dBsm, selisih ${id(t[3]-t[4])} dB. ${M[m].full?`Model berskala ${M[m].full}, setara pesawat asli pada ${F<1?id(F*1000,0)+' MHz':id(F)+' GHz'}.`:'Tipe pesawat aslinya tidak diketahui, jadi padanan ukuran penuhnya tidak dihitung.'}`;reachDraw();setLabs(compass());wake(1.6)}
const reachDraw=()=>reach.fill(i=>9*rV[i],i=>rV[i]);$('dtT').onclick=e=>e.target.dataset.k&&det(e.target.dataset.k);

/* ---------- adegan tiap slide: v = azimut, elevasi, jarak kamera; o = geser pusat gambar ---------- */
const sl=[...document.querySelectorAll('.s')],iMin=D['787_5'].indexOf(Math.min(...D['787_5']));
const SC=[
{on:['pl','crown','rings'],v:[-64,50,46],o:[.205,.0],go(){setCurve('787',5);phi=0;setLabs([]);mode='draw'}},
{on:[]},
{on:['pl','crown','rings'],k:1,v:[-78,46,47],o:[.19,-.01],go(){setCurve('787',5);phi=180;setLabs([{t:`Terendah <i>−8,15 dBsm</i>`,c:'lo',p:P(iMin,6.4,.6)},{t:'Tertinggi <i>56,58 dBsm</i>',c:'hi',p:P(180,9.3,1.4)}]);mode='draw'}},
{on:['pl','dome','base','radar'],v:[-64,24,27],o:[.19,-.05],go(){model('787');setLabs([{t:'',p:()=>pl.position.clone().add(V3(0,0,1.2))},{t:'Jarak semula',p:()=>V3(-2.9,-1.4,0)},{t:'2 kali',p:()=>V3(-5.2,-2.4,0)}]);uDs()}},
{on:['cyl','lobe','rings'],v:[-62,42,46],o:[.19,-.01],go(){cylU();setLabs([{t:'Tegak lurus <i>0°</i>',p:P(0)},{t:'Tegak lurus <i>180°</i>',p:P(180)},{t:'Ujung silinder <i>90°</i>',p:P(90)}])}},
{on:['pl','ray','radar'],k:1,v:[-46,26,40],o:[.18,-.02],go(){model('787');phi=+$('ra').value;ray.geometry.setAttribute('position',new THREE.Float32BufferAttribute([],3));uRa();uRb();setLabs([])}},
{on:[]},
...RES.map((r,i)=>({on:['pl','crown','rings','radar'],k:1,sw:1,v:[[-66,36,57],[-114,36,57],[-62,38,57],[-118,40,57]][i],o:[.135,.11],go(){seg(dF,r.m==='BUS'?[['5','Besi 5 GHz'],['10','Besi 10 GHz'],['PT','Platinum 5 GHz']]:[['5','5 GHz'],['10','10 GHz']],r.f[0][1],v=>{setCurve(pl.m,v);stat();waveA=1;wake(2)});crown.visible=false;setCurve(r.m,r.f[0][1]);crown.visible=true;stat();legend();setLabs(compass());act().querySelectorAll('.temuan button').forEach((b,j)=>b.setAttribute('aria-current',j===0));phi=0;if(RM)pick(0);else{swept=0;mode='sweep'}setPlayUI()}})),
{on:[],go(){cmp($('cmpS').val)}},
{on:['pl','reach','rings'],v:[-96,50,48],o:[.18,0],go(){det(dK,1)}},
{on:['pl','crown','rings','radar'],k:1,v:[-58,34,47],o:[.2,-.01],go(){setCurve('787',5);phi=0;swept=360;setLabs([{t:'Samping',c:'hi',p:P(6,8.6,3)}]);waveA=1;mode='draw';wake(4)}},
{on:[]}];
const OB={pl,crown,rings,dome,base,cyl,lobe,ray,reach,radar};

/* ---------- navigasi ---------- */
$('list').innerHTML=sl.map((s,i)=>`<button type="button" data-go="${i}"><span>${i+1}</span>${s.dataset.n}</button>`).join('');
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)go(+g.dataset.go);const j=e.target.closest('.temuan button');if(j)pick(+j.dataset.j);if(!e.target.closest('#where'))menu(false)});
const menu=o=>{$('list').classList.toggle('buka',o);$('list').inert=!o;$('where').setAttribute('aria-expanded',o)};$('where').onclick=()=>menu(!$('list').classList.contains('buka'));
function go(i,first){i=clamp(i,0,sl.length-1);if(i===cur)return;const c=SC[i],was3=cur>=0&&SC[cur].on.length;cur=i;sl.forEach((s,j)=>{s.classList.toggle('on',j===i);s.inert=j!==i});document.body.style.setProperty('--n',i);
 for(const k in OB)OB[k].visible=c.on.includes(k);[...wOut,...wIn].forEach(w=>w.visible=false);cv.classList.toggle('off',!c.on.length);$('lab').classList.toggle('off',!c.on.length);pl.position.set(0,0,0);mode='';phiT=null;waveA=0;swept=360;grow=1;
 $('wN').textContent=sl[i].dataset.n;$('wI').textContent=`${i+1} / ${sl.length}`;$('list').querySelectorAll('button').forEach((b,j)=>j===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
 $('prev').disabled=!i;$('next').disabled=i===sl.length-1;$('sweep').classList.toggle('off',!c.sw);$('legend').classList.toggle('off',!c.sw);$('playW').hidden=!c.sw;
 if(c.v){[tgt.az,tgt.el,tgt.d]=c.v;[tgt.sx,tgt.sy]=c.o;tgt.az=view.az+mod(tgt.az-view.az+180,360)-180;if(first||!was3||RM){Object.assign(view,tgt);if(!RM)view.az-=14}}
 c.go?.();if(mode==='draw'){grow=RM?1:0;mode=''}shadowN=4;wake(1.6);if(location.hash!=='#s'+(i+1))history.replaceState(null,'','#s'+(i+1))}
$('prev').onclick=()=>go(cur-1);$('next').onclick=()=>go(cur+1);$('play').onclick=toggle;setPlayUI();
const full=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});$('full').onclick=full;$('fullW').hidden=!document.fullscreenEnabled;
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const inp=e.target.matches('input'),k=e.key;if(inp&&k.startsWith('Arrow'))return;const d={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[k];if(d){e.preventDefault();go(cur+d)}else if(k==='Home')go(0);else if(k==='End')go(sl.length-1);else if(k===' '&&!e.target.matches('button')){e.preventDefault();go(cur+1)}else if((k==='ArrowDown'||k==='ArrowUp')&&SC[cur].sw){e.preventDefault();pick(fi+(k==='ArrowDown'?1:-1))}else if(k==='p')toggle();else if(k==='f')full();else if(k==='m')menu(!$('list').classList.contains('buka'));else if(k==='Escape')menu(false)});
const fromHash=()=>+(location.hash.match(/^#s(\d+)$/)||[])[1]-1;addEventListener('hashchange',()=>{const h=fromHash();h>=0&&go(h)});
/* putar dan perbesar model */
const pts=new Map();let pinch=0;cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,e)};cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);pinch=0};
cv.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;pts.set(e.pointerId,e);wake(1);if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pinch)tgt.d=clamp(tgt.d*pinch/d,20,80);pinch=d;return}tgt.az-=(e.clientX-p.clientX)*.3;tgt.el=clamp(tgt.el+(e.clientY-p.clientY)*.25,6,88)};
cv.addEventListener('wheel',e=>{e.preventDefault();tgt.d=clamp(tgt.d*(1+e.deltaY*.0008),20,80);wake(1)},{passive:false});

/* ---------- gambar ---------- */
let W=0,H=0;const size=()=>{W=innerWidth;H=innerHeight;R.setPixelRatio(PRX);R.setSize(W,H,false);cam.aspect=W/H;labs.forEach(l=>l.w=0);wake()};addEventListener('resize',size);size();
/* bila laptop tetap berat, turunkan ketajaman gambar 3D */
let slow=0;const tune=dt=>{slow=clamp(slow+(dt>.036?1:-1.5),0,45);if(slow>=45&&PRX>.75){slow=0;PRX=Math.max(.75,PRX*.75);size()}};
const q=V3(0,0,0),u=V3(0,0,0);let last=0,frames=0;
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000||0;last=now;if(document.hidden||cur<0||!SC[cur].on.length)return;const mv=Object.keys(tgt).some(k=>Math.abs(tgt[k]-view[k])>(k[0]==='s'?2e-4:.02));if(!(mv||mode||phiT!==null||mixT<1||grow<1||now<busyT||shadowN))return;if(raw<.2)tune(raw);step(Math.min(raw,.05))}
function step(dt){frames++;const c=SC[cur],k=RM?1:1-Math.exp(-dt*4.6),tall=H>W,on=n=>c.on.includes(n);if(!c.v)return;
 for(const n in view)view[n]+=(tgt[n]-view[n])*k;const sx=tall?0:view.sx,sy=tall?.2:view.sy,a=view.az*RAD,e=view.el*RAD,d=view.d*(tall?1.7:Math.max(1,1.7/(W/H)));cam.position.set(Math.cos(a)*Math.cos(e)*d,Math.sin(a)*Math.cos(e)*d,Math.sin(e)*d);cam.lookAt(0,0,0);cam.updateProjectionMatrix();cam.setViewOffset(W,H,-sx*W,sy*H,W,H);
 if(on('crown')){let re=false;if(mixT<1){mixT=Math.min(1,mixT+dt*2);const s=1-(1-mixT)**3;for(let i=0;i<360;i++)vals[i]=from[i]+(goal[i]-from[i])*s;re=true}
  if(grow<1){grow=Math.min(1,grow+dt/1.6);crown.hgt=1-(1-grow)**3;swept=360*(1-(1-grow)**2);re=true}else crown.hgt=1;if(re)drawCrown();
  if(mode==='sweep'){phi+=dt*130;swept=Math.min(360,phi);if(phi>=360){phi=0;swept=360;pick(0)}}else if(mode==='play'){phi=mod(phi+dt*24,360);waveA=1}else if(phiT!==null){phi+=(phiT-phi)*(RM?1:1-Math.exp(-dt*5));if(Math.abs(phiT-phi)<.05){phi=mod(phiT,360);phiT=null;mode=''}}
  crown.upto(swept);if(c.sw)plot()}
 const pm=mod(phi,360);u.set(Math.cos(pm*RAD),Math.sin(pm*RAD),0);if(mode!=='play'&&performance.now()>busyT-900)waveA*=1-k;waveT+=dt;
 waves(!RM&&on('crown')&&on('radar')&&waveA>.02&&mode!=='sweep',pm,waveT,freq==='10',on('crown')?lvl(vals[Math.round(pm)%360]):0);[...wOut,...wIn].forEach(w=>w.material.opacity*=waveA);
 let s=on('crown')||on('reach')?.8:1,m=c.k?1:0;radar.scale.setScalar(1);
 if(on('crown')||on('ray')){const r=on('ray')?9.4:10.2;radar.position.set(u.x*r,u.y*r,.1);radar.rotation.z=pm*RAD}
 if(cur===3){pl.position.set(3.68,-3.68,.6);s=.2;const f=2.6*fact();dome.scale.setScalar(dome.scale.x+(f-dome.scale.x)*k);radar.position.set(-.3,0,.1);radar.rotation.z=-Math.PI*.75;const y=fact()>=1.99;m=y?1:0;u.set(-.7,.7,0);dome.material.uniforms.c.value.lerp(C(y?'#0B8F54':'#D9781A'),k)}
 if(cur===5&&rayT<40){rayT+=dt*9;ray.material.uniforms.T.value=RM?99:rayT}
 pl.u.uM.value+=(m-pl.u.uM.value)*k;pl.u.uR.value.copy(u);pl.wire.visible=pl.u.uM.value>.5&&cur!==3;pl.scale.setScalar(s);shade.position.z=on('cyl')?-.7:cur===3?-.01:-1.5;
 if(on('reach')&&rG){let x=0;for(let i=0;i<360;i++){const g=(rG[i]-rV[i])*k;rV[i]+=g;x=Math.max(x,Math.abs(g))}if(x>1e-4){reachDraw();wake(.2)}}
 if(shadowN){shadowN--;R.shadowMap.needsUpdate=true}
 R.setViewport(0,0,W,H);R.clear();R.render(S,cam);
 if(!tall&&cur){const f=FS(),z=7*f;tc.position.copy(cam.position).normalize().multiplyScalar(5.4);tc.lookAt(0,0,.1);R.clearDepth();R.setViewport(c.sw?39*f:42*f,c.sw?19.5*f:8*f,z,z);R.render(TS,tc)}
 cam.updateMatrixWorld();labs.forEach(l=>{q.copy(l.p()).project(cam);const w=l.w||(l.w=l.e.offsetWidth/2+6),x=clamp((q.x+1)/2*W,w,W-w),y=clamp((1-q.y)/2*H+(l.a!=null&&on('radar')?clamp((24-Math.abs(mod(l.a-pm+180,360)-180))/10,0,1)*3.7*FS():0),16,H-16);l.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`})}
document.fonts.ready.then(()=>{go(fromHash()>=0?fromHash():0,true);$('boot').classList.add('done');requestAnimationFrame(frame);window.__deck={go,step,pick,trace,n:()=>frames,tri:()=>R.info.render.triangles}});
