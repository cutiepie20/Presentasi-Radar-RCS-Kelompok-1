import * as THREE from 'three';
/* ---------- alat kecil ---------- */
const $=i=>document.getElementById(i),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,D=JSON.parse($('data').textContent);
const id=(v,n=2)=>v.toLocaleString('id-ID',{minimumFractionDigits:n,maximumFractionDigits:n}).replace('-','−'),sg=(v,n=2)=>(v>0?'+':'')+id(v,n);
const mod=(a,n)=>((a%n)+n)%n,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),V3=(x,y,z)=>new THREE.Vector3(x,y,z),RAD=Math.PI/180,C0=.299792458;
const FS=()=>parseFloat(getComputedStyle(document.documentElement).fontSize);

/* ---------- data laporan ---------- */
const BOEING={0:'Samping',90:'Ekor',180:'Samping',270:'Hidung'};
const M={
'787':{n:'Boeing 787',L:30.61,rot:Math.PI,dir:BOEING,rg:[-10,62],k:62.8/30.61,full:'1 : 2,05'},
'777':{n:'Boeing 777-300ER',L:1.02667,rot:Math.PI,dir:BOEING,rg:[-40,8],k:73.9/1.02667,full:'1 : 72'},
'A320':{n:'Airbus A320neo',L:4.47,rot:0,dir:{0:'Samping',90:'Hidung',180:'Samping',270:'Ekor'},rg:[-30,26],k:37.57/4.47,full:'1 : 8,4'},
'BUS':{n:'Model AIRBUSIN',L:.07097,rot:Math.PI/2,dir:{0:'Ekor',90:'Samping',180:'Hidung',270:'Samping'},rg:[-60,-24]}};
const ORD=['787','777','A320','BUS'];
const T={ // maksimum, median, rata-rata daya, samping, sumbu badan (dBsm)
'787_5':[56.58,11.76,34.15,56.58,27.60],'787_10':[60.44,13.83,37.90,60.44,35.54],'777_5':[3.98,-23.06,-12.36,3.98,-17.40],'777_10':[4.14,-20.89,-10.54,4.14,-10.86],
'A320_5':[21.31,-5.18,6.69,21.31,10.98],'A320_10':[23.76,-3.09,6.03,23.76,16.11],'BUS_5':[-30.48,-42.78,-38.12,-30.48,-43.35],'BUS_10':[-25.60,-43.33,-35.90,-25.60,-44.15],'BUS_PT':[-30.15,-42.19,-37.76]};
const FN={5:'5 GHz',10:'10 GHz',PT:'Platinum, 5 GHz'},FC={5:'#0B8F54',10:'#D9781A',PT:'#C4412F'};
/* tiap temuan membawa sudut dan frekuensi yang ditampilkan saat dipilih */
const RES=[
{m:'787',by:'Rafi',t:'4',h:'Boeing 787 memantul paling kuat, tetapi hanya di celah yang sangat sempit',f:[
 [0,5,'Samping: puncaknya setajam jarum','Nilainya 56,50 dBsm di 0° dan 56,58 dBsm di 180°. Badan sepanjang 30,61 m bekerja seperti cermin panjang. Bergeser 1° dari 0°, RCS sudah turun sekitar 23 dB.'],
 [90,10,'Ekor: naik 12,69 dB pada 10 GHz','Dari 22,85 menjadi 35,54 dBsm. Ini kenaikan terbesar pada model ini, dan bagian pesawat penyebabnya belum kami telusuri.'],
 [180,5,'Rata-rata: ditentukan oleh dua titik','Dua titik puncak menyumbang sekitar 96% daya total pada 5 GHz. Median 11,76 dBsm lebih mewakili sebagian besar arah daripada rata-rata 34,15 dBsm.']]},
{m:'777',by:'Atilla',t:'5',h:'Boeing 777-300ER: frekuensi naik dua kali, puncaknya nyaris tetap',f:[
 [180,5,'Samping: hanya naik 0,16 dB','Puncaknya 3,98 dBsm pada 5 GHz dan 4,14 dBsm pada 10 GHz. Rumus silinder memperkirakan kenaikan 3,01 dB.'],
 [2,10,'Di sekitar 0°: puncaknya tampak terbelah','Pada 10 GHz, grafik turun ke sekitar −1 dBsm tepat di 0°, lalu memuncak di sekitar 2°. Lekukan serupa muncul di 180°. Pantulan antarbagian pesawat mungkin saling melemahkan di sana. Dugaan ini perlu diuji dengan langkah sudut yang lebih halus.'],
 [90,10,'Ekor: naik 8,30 dB','Dari −19,16 menjadi −10,86 dBsm. Arah hidung hampir tidak berubah, selisihnya hanya −0,01 dB.']]},
{m:'A320',by:'Aprilio',t:'6',h:'Airbus A320neo: puncaknya lebih tinggi, rata-ratanya justru turun',f:[
 [0,10,'Samping: puncak naik 2,45 dB','Dari 21,31 menjadi 23,76 dBsm. Kenaikan ini dekat dengan perkiraan rumus silinder, yaitu 3,01 dB.'],
 [5,10,'Di sekitar puncak: dayanya menyusut','Rata-rata daya pada ±10° dari arah samping turun dari 15,26 menjadi 13,73 dBsm. Rata-rata seluruh sudut ikut turun 0,66 dB.'],
 [90,10,'Hidung dan ekor: sama-sama naik','Arah hidung naik 5,13 dB dan arah ekor naik 5,89 dB. Pada model ini hidung menghadap 90°, berlawanan dengan kedua model Boeing.']]},
{m:'BUS',by:'Aji',t:'7 dan 8',h:'Model AIRBUSIN terlalu kecil untuk menghasilkan puncak yang tajam',f:[
 [88,5,'Samping: puncaknya lebar dan landai','Nilainya −30,48 dBsm di 88°. Panjang model hanya 1,18 λ, sehingga puncaknya diperkirakan selebar 21,44°.'],
 [88,10,'10 GHz: lebih tinggi dan lebih sempit','Puncak naik 4,88 dB menjadi −25,60 dBsm. Perkiraan lebarnya menyusut menjadi 10,72°.'],
 [88,'PT','Platinum: hampir tidak ada bedanya','Rata-rata daya hanya bergeser 0,37 dB dari besi, dengan selisih terbesar 1,07 dB. Mengubah arah radar menggeser RCS sampai 18,50 dB.']]}];
const TIM=[['rafi','Muhammad Rafi Priyo Sembodo','101072300038','787'],['atilla','Atilla Pramudya Nugroho','101072300039','777'],['aprilio','Muhammad Aprilio Rizal Arifin','101072300040','A320'],['aji','Aji Eka Saputra','101072300071','BUS']];
/* ukuran pesawat ilustrasi (meter) */
const PAR={'787':{L:62.8,span:60.1,dia:5.85,sweep:33,wing:.31,root:12.5,tip:1.3,eng:[9.9],nac:3.6,nl:5.6,vt:9.6,acc:'#0B8F54'},
'777':{L:73.9,span:64.8,dia:6.2,sweep:32.5,wing:.33,root:14,tip:1.6,eng:[9.7],nac:3.9,nl:6.6,vt:10.6,nose:.085,acc:'#E08A2E'},
'A320':{L:37.57,span:35.8,dia:3.98,sweep:26,wing:.33,root:7.1,tip:1.6,eng:[5.75],nac:2.5,nl:4,vt:6.3,let:2.4,nose:.12,acc:'#CC4634'},
'BUS':{L:70.97,span:68.08,dia:6.3,sweep:34,wing:.24,root:16.5,tip:2.6,eng:[13,23],nac:3,nl:5.4,vt:11,let:2,acc:'#24513C'}};
/* siluet tampak atas, dari ukuran yang sama dengan model 3D; hidung di atas */
function plan(m,cls=''){const o=PAR[m],L=100,k=L/o.L,r=o.dia/2*k,b=o.span/2*k,sw=Math.tan(o.sweep*RAD),cr=o.root*k,ct=o.tip*k,w=o.wing*L,hb=b*.33,hy=87.5,f=n=>n.toFixed(1);
 const wing=s=>`M50 ${f(w-3)}L${f(50+s*b)} ${f(w+b*sw)}v${f(ct)}L${f(50+s*b*.34)} ${f(w+b*.34*sw+cr*.56)}L50 ${f(w+cr*1.05)}z`,tail=s=>`M50 ${hy}L${f(50+s*hb)} ${f(hy+hb*sw*1.05)}v${f(cr*.17)}L50 ${f(hy+cr*.42)}z`;
 const eng=o.eng.flatMap(e=>[1,-1].map(s=>{const x=e*k,n=o.nac/2*k,y=w+x*sw-o.nl*k*.62;return`<rect x="${f(50+s*x-n)}" y="${f(y)}" width="${f(2*n)}" height="${f(o.nl*k)}" rx="${f(n*.7)}"/>`})).join('');
 const nose=(o.nose||.1)*L,p=Math.max(b,50)+2;
 return`<svg class="plan ${cls}" viewBox="${f(50-p)} -2 ${f(2*p)} 104" aria-hidden="true">${eng}<path d="${wing(1)}${tail(1)}"/><path d="${wing(-1)}${tail(-1)}"/><path d="M${f(50-r)} ${nose}C${f(50-r)} ${f(nose*.35)} ${f(50-r*.5)} 0 50 0S${f(50+r)} ${f(nose*.35)} ${f(50+r)} ${nose}V66C${f(50+r)} 82 ${f(50+r*.35)} 94 50 100C${f(50-r*.35)} 94 ${f(50-r)} 82 ${f(50-r)} 66z"/></svg>`}

/* ---------- komponen ---------- */
/* pilihan bersegmen: cb dipanggil saat pengguna memilih */
function seg(el,items,val,cb){el.classList.add('seg');el.setAttribute('role','group');el.innerHTML='<i></i>'+items.map(([v,t])=>`<button type="button" data-v="${v}">${t}</button>`).join('');const pill=el.firstChild,bs=[...el.querySelectorAll('button')];
 const mv=()=>{const b=bs.find(b=>b.dataset.v===el.val);if(b&&b.offsetWidth){pill.style.width=b.offsetWidth+'px';pill.style.transform=`translateX(${b.offsetLeft}px)`}};
 el.set=v=>{el.val=String(v);bs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===el.val));mv()};bs.forEach(b=>b.onclick=()=>{el.set(b.dataset.v);cb(el.val)});new ResizeObserver(mv).observe(el);el.set(val);return el}
function range(i,cb){const e=$(i),f=()=>{e.style.setProperty('--p',(e.value-e.min)/(e.max-e.min)*100+'%');cb(+e.value)};e.oninput=f;return f}
/* angka bergerak ke nilai baru */
function num(e,v,n=2,suf=''){const a=e._v??v,t0=performance.now();e._v=v;cancelAnimationFrame(e._r);if(RM||a===v){e.textContent=id(v,n)+suf;return}const f=()=>{const p=Math.min(1,(performance.now()-t0)/500),s=1-(1-p)**3;e.textContent=id(a+(v-a)*s,n)+suf;if(p<1)e._r=requestAnimationFrame(f)};f()}
/* peta warna kontur: rendah ke tinggi */
const ST=[[0,'#D9ECE0'],[.33,'#3FAE73'],[.67,'#EE9A3A'],[1,'#D23F2E']].map(([t,c])=>[t,new THREE.Color(c)]);
const cm=(t,o=new THREE.Color())=>{t=clamp(t,0,1);let i=1;while(i<3&&t>ST[i][0])i++;return o.copy(ST[i-1][1]).lerp(ST[i][1],(t-ST[i-1][0])/(ST[i][0]-ST[i-1][0]))};
