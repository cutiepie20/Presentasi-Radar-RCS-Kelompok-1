/* ---------- panggung 3D: kanvas transparan di atas latar relief, digambar hanya saat ada yang berubah ---------- */
const cv=$('gl'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.shadowMap.autoUpdate=false;
let PRX=Math.min(devicePixelRatio,1.5);const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,1,200);cam.up.set(0,0,1);
const C=h=>new THREE.Color(h);
{const e=new THREE.Scene();e.background=C('#B9C6BF');const box=(i,x,y,z,a,b,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),new THREE.MeshBasicMaterial({color:C('#fff').multiplyScalar(i)}));m.position.set(x,y,z);e.add(m)};box(2.6,0,9,0,14,.4,6);box(1.7,10,3,0,.4,3,14);box(1.3,-10,2,2,.4,3,9);const p=new THREE.PMREMGenerator(R);S.environment=p.fromScene(e,.04).texture;S.environmentRotation.x=Math.PI/2;S.environmentIntensity=.95;p.dispose()}
const sun=new THREE.DirectionalLight('#fffaf0',1.5);sun.position.set(-8,-9,20);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=6;Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:50});sun.shadow.bias=-.0008;sun.shadow.normalBias=.04;S.add(sun);
const shade=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:.16,color:'#0c2a1b'}));shade.position.z=-1.5;shade.receiveShadow=true;S.add(shade);

/* ---------- pesawat: badan, sayap, ekor, nacelle dari penampang ---------- */
function loft(secs,n,col,part=0){const P=[],I=[],Q=[];secs.forEach((s,j)=>{for(let i=0;i<n;i++){const a=i/n*2*Math.PI;P.push(...s(a));Q.push(j/(secs.length-1),Math.sin(a))}});
 for(let j=0;j<secs.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;I.push(a,b,c,b,d,c)}
 for(const j of[0,secs.length-1]){const c=[0,0,0],b0=P.length/3;for(let i=0;i<n;i++)for(let k=0;k<3;k++){c[k]+=P[(j*n+i)*3+k]/n}for(let i=0;i<n;i++){P.push(...P.slice((j*n+i)*3,(j*n+i)*3+3));Q.push(j?1:0,0)}P.push(...c);Q.push(j?1:0,0);for(let i=0;i<n;i++){const a=b0+i,b=b0+(i+1)%n;j?I.push(a,b,b0+n):I.push(b,a,b0+n)}}
 // arah permukaan selalu keluar: balik bila volumenya negatif
 let v=0;for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i],I[i+1],I[i+2]].map(k=>P.slice(k*3,k*3+3));v+=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])}
 if(v<0)for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];return dress({P,I,Q},col,part)}
function dress(o,col,part){const g=new THREE.BufferGeometry(),n=o.P.length/3,c=C(col);g.setAttribute('position',new THREE.Float32BufferAttribute(o.P,3));g.setIndex(o.I);g.setAttribute('q',new THREE.Float32BufferAttribute(o.Q,2));g.setAttribute('color',new THREE.Float32BufferAttribute(Array.from({length:n},()=>[c.r,c.g,c.b]).flat(),3));g.setAttribute('part',new THREE.Float32BufferAttribute(Array(n).fill(part),1));g.computeVertexNormals();return g}
const foil=(le,chord,th,put)=>a=>{const x=(1-Math.cos(a))/2,y=5*th*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1036*x**4)*Math.sign(Math.sin(a));return put(le-x*chord,y*chord)};
function join(gs){let n=0;const A={position:[],normal:[],color:[],q:[],part:[]},I=[];gs.forEach(g=>{for(const k in A)for(const v of g.attributes[k].array)A[k].push(v);for(const i of g.index.array)I.push(i+n);n+=g.attributes.position.count});const g=new THREE.BufferGeometry();for(const k in A)g.setAttribute(k,new THREE.Float32BufferAttribute(A[k],{q:2,part:1}[k]||3));g.setIndex(I);return g}
function airliner(o){const L=10,k=L/o.L,r=o.dia/2*k,H=L/2,G=[],secs=[],WH='#F6F8F6';
 for(let j=0;j<=56;j++){const s=j/56,u=s**1.25,nose=o.nose||.1,rr=r*(u<nose?Math.sqrt(1-(1-u/nose)**2)**.92:u>.66?1-.9*((u-.66)/.34)**1.75:1),zc=u<nose?-r*.22*(1-u/nose)**1.6:u>.66?r*.62*((u-.66)/.34)**1.7:0;const f=a=>[Math.cos(a)*Math.max(rr,.004),H-u*L,Math.sin(a)*Math.max(rr,.004)*1.02+zc];f.u=u;secs.push(f)}
 const fu=loft(secs,44,WH,1);secs.forEach((s,j)=>{for(let i=0;i<44;i++)fu.attributes.q.setX(j*44+i,s.u)});G.push(fu);
 const b=o.span/2*k,le0=H-o.wing*L,sw=Math.tan(o.sweep*Math.PI/180),cr=o.root*k,ct=o.tip*k;
 for(const m of[1,-1]){const w=[],wz=t=>-r*.45+t*b*.085+.025*t*t*b;
  for(const t of[0,.12,.34,.6,.85,.96,1]){const x=t*b,c=t<.34?cr+(cr*.56-cr)*(t/.34):cr*.56+(ct-cr*.56)*((t-.34)/.66);w.push(foil(le0-x*sw,c,.115-.035*t,(y,h)=>[m*x,y,wz(t)+h]))}
  G.push(loft(w,24,'#E4EAE6'));
  G.push(loft([.02,.14,.3].map((t,i)=>foil(le0-t*b*sw+.12*(1-i),cr*(1.12-.3*i)*(1-t*.55),.13,(y,h)=>[m*t*b*.55,y,wz(t)-.03+h*1.05])),24,WH));
  if(o.let){const z=wz(1),l=[];for(const q of[0,.12,.35,.7,1])l.push(foil(le0-b*sw-q*.34,ct*(1-.5*q),.09,(y,h)=>[m*(b+.09*Math.min(q*3,1)-h),y,z+q*o.let*k]));G.push(loft(l,24,o.acc))}
  const hb=b*.33;G.push(loft([0,.5,1].map(t=>foil(H-L*.875-t*hb*sw*1.05,cr*(.42-.25*t),.09,(y,h)=>[m*t*hb,y,r*.38+t*hb*.09+h])),28,'#DCE5E0'));
  for(const e of o.eng){const x=e*k,nr=o.nac/2*k,nl=o.nl*k,y0=le0-x*sw+nl*.62,z=-r*.45+x*.085-nr*1.12,at=(p,n,c,pt)=>G.push(loft(p.map(([t,q])=>a=>[m*x+Math.cos(a)*nr*q,y0-t*nl,z+Math.sin(a)*nr*q]),n,c,pt));
   at([[.13,.82],[.05,.86],[0,.94],[-.01,1],[.03,1.06]],28,'#F7FAF8');at([[.03,1.06],[.15,1.1],[.42,1.06],[.7,.88],[.78,.8]],28,o.acc);at([[.74,.62],[.95,.5],[1.02,.44]],24,'#8E9A94');at([[1,.34],[1.12,.2],[1.24,.03]],20,'#59655F');
   const P=[m*x,y0-.12*nl,z],Q=[0,0],I=[];for(let i=0;i<=28;i++){const a=i/28*2*Math.PI;P.push(m*x+Math.cos(a)*nr*.83,y0-.12*nl,z+Math.sin(a)*nr*.83);Q.push(Math.cos(a),Math.sin(a));i&&I.push(0,i+1,i)}G.push(dress({P,Q,I},'#26332C',3));
   G.push(loft([0,1].map(t=>foil(y0-nl*(.18+.2*t),nl*.85,.07,(y,h)=>[m*x+h,y,z+nr*(.95+.42*t)])),18,WH))}}
 const vh=o.vt*k,vs=[];for(const t of[0,.06,.14,.5,1])vs.push(foil(H-L*(.79+.03*Math.min(t/.14,1))-t*vh*.78,cr*(.62-.36*t),.09,(y,h)=>[h,y,r*.5+t*vh]));G.push(loft(vs,28,o.acc));return join(G)}
const GEO={};const geoOf=m=>GEO[m]||(GEO[m]=airliner(PAR[m]));
/* cat, jendela, livery, dan kontur iluminasi maks(0, n·r) berpita */
const SV=ST.map(s=>{const c=s[1];return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`});
const CMG=`vec3 cmap(float t){return t<.33?mix(${SV[0]},${SV[1]},t/.33):t<.67?mix(${SV[1]},${SV[2]},(t-.33)/.34):mix(${SV[2]},${SV[3]},(t-.67)/.33);}`;
function paint(acc){const u={uR:{value:V3(1,0,0)},uM:{value:0},uG:{value:0},uT:{value:0},uA:{value:C(acc||'#0B8F54')}},m=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.42,metalness:0,clearcoat:.6,clearcoatRoughness:.25});m.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 q;attribute float part;varying vec2 vQ;varying float vP;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=q;vP=part;vW=mat3(modelMatrix)*objectNormal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vQ;varying float vP;varying vec3 vW;uniform vec3 uR,uA;uniform float uM,uG,uT;vec3 kon=vec3(0.);\n'+CMG)
 .replace('#include <color_fragment>',`#include <color_fragment>
 float ink=0.;if(vP>.5&&vP<1.5){float x=vQ.x,s=vQ.y;
  if(s<-.62)diffuseColor.rgb*=.8;float sw=smoothstep(.002,-.002,(.70+.10*(1.-s))-x);diffuseColor.rgb=mix(diffuseColor.rgb,uA,sw);float s2=smoothstep(.004,0.,abs(x-(.682+.10*(1.-s)))-.006);diffuseColor.rgb=mix(diffuseColor.rgb,mix(uA,vec3(1.),.55),s2);
  float f=abs(fract(x*88.)-.5);if(x>.125&&x<.83)ink=smoothstep(.27,.2,f)*smoothstep(.062,.05,abs(s-.24));
  float wx=(x-.022)/.026;if(wx>0.&&wx<1.)ink=max(ink,step(.42+.1*wx,s)*step(s,.86-.05*wx)*step(.12,abs(fract(s*3.4+.1)-.5)*2.));
  float d=abs(x-.1);ink=max(ink,.35*step(d,.007)*step(.0058,d)*step(abs(s-.1),.36));}
 if(vP>2.5){float r=length(vQ),a=atan(vQ.y,vQ.x)+uT*9.+r*1.3;float bl=smoothstep(.1,.5,abs(fract(a*22./6.2831853)-.5));diffuseColor.rgb=mix(vec3(.015,.03,.022),vec3(.32,.38,.35),bl*smoothstep(1.02,.5,r));if(r<.3)diffuseColor.rgb=mix(vec3(.75),uA,step(.5,fract(atan(vQ.y,vQ.x)/6.283+uT*1.4+r*2.6)));}
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.03,.02),ink);
 float qq=max(dot(normalize(vW),uR),0.),bn=(floor(qq*10.)+.5)/10.;kon=cmap(bn)*step(.03,qq);vec3 kb=mix(vec3(.80,.85,.82),kon,step(.03,qq))*(1.-ink*.7);diffuseColor.rgb=mix(diffuseColor.rgb,kb,uM);`)
 .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=kon*uM*uG*(.35+1.1*smoothstep(.75,1.,bn));')};return m}
const wireM=new THREE.LineBasicMaterial({color:'#0c2a1b',transparent:true,opacity:.09}),WIRE={};
const pl=new THREE.Group();{const mat=paint(),a=new THREE.Mesh(geoOf('787'),mat),w=new THREE.LineSegments(new THREE.BufferGeometry(),wireM);a.castShadow=true;pl.add(a,w);pl.u=mat.u;pl.wire=w;
 pl.set=k=>{if(pl.m===k)return;pl.m=k;a.geometry=geoOf(k);w.geometry=WIRE[k]||(WIRE[k]=new THREE.WireframeGeometry(geoOf(k)));pl.rotation.z=M[k].rot;mat.u.uA.value.set(PAR[k].acc)};pl.set('787');S.add(pl)}

/* kurva polar: bidang isi, tirai setinggi levelnya, dan garis tepi */
function ring(N,h0=.06,h1=1.35){const V=8,g=new THREE.BufferGeometry(),p=new Float32Array((N+1)*V*3),c=new Float32Array((N+1)*V*4),I=[];
 for(let i=0;i<N;i++){const a=i*V,b=a+V;for(const[s,e]of[[0,1],[2,3],[4,5],[6,7]])I.push(a+s,a+e,b+s,b+s,a+e,b+e)}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,4));g.setIndex(I);const me=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:2,transparent:true,depthWrite:false}));me.frustumCulled=false;me.renderOrder=2;S.add(me);const col=C('#fff');me.hgt=1;
 me.fill=(rf,tf)=>{for(let i=0;i<=N;i++){const a=i/N*2*Math.PI,r=rf(i%N),t=clamp(tf(i%N),0,1),x=Math.cos(a),y=Math.sin(a),h=(h0+h1*t*t)*me.hgt,w=.022+.03*t;cm(t,col);const q=[col.r,col.g,col.b];
   p.set([0,0,0,x*r,y*r,0, x*r,y*r,0,x*r,y*r,h, x*(r-w),y*(r-w),h,x*(r+w),y*(r+w),h, x*(r-w),y*(r-w),.01,x*(r+w),y*(r+w),.01],i*V*3);
   [[1,.03],[1,.30],[1,.10],[1,.62],[.86,1],[.86,1],[.8,.9],[.8,.9]].forEach(([m,al],o)=>c.set([q[0]*m,q[1]*m,q[2]*m,al],i*V*4+o*4))}
  g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true};
 me.upto=n=>g.setDrawRange(0,Math.round(n)*24);return me}
const crown=ring(360),lobe=ring(1440,.05,1.1),reach=ring(360,.05,.8);
/* lingkar skala */
const lin=(o,c='#1b5a3c')=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:2,depthWrite:false}),circ=(r,o=.2,w=.012,c)=>new THREE.Mesh(new THREE.RingGeometry(r-w,r+w,180),lin(o,c));
const rings=new THREE.Group(),RI=1.2,RO=8.6;for(let i=0;i<=4;i++)rings.add(circ(RI+(RO-RI)*i/4,i==4?.55:.16,i==4?.016:.009));
for(let a=0;a<360;a+=10){const mj=a%90==0,l=mj?RO-RI:a%30?.16:.32,m=new THREE.Mesh(new THREE.PlaneGeometry(l,mj?.012:.022),lin(mj?.2:.55)),c=a*RAD,q=mj?(RO+RI)/2:RO+.1+l/2;m.position.set(Math.cos(c)*q,Math.sin(c)*q,0);m.rotation.z=c;rings.add(m)}S.add(rings);

/* radar parabola dan muka gelombang */
const radar=new THREE.Group();{const pts=[];for(let i=0;i<=14;i++){const r=i/14*.8;pts.push(new THREE.Vector2(r,-r*r*.42))}const wm=new THREE.MeshStandardMaterial({color:'#FBFCFB',roughness:.45,side:2}),gm=new THREE.MeshStandardMaterial({color:'#0B7A4B',roughness:.5});
 const add=(g,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);radar.add(o);return o};
 add(new THREE.LatheGeometry(pts,40),wm,.4,0,.3,0,0,-Math.PI/2);add(new THREE.TorusGeometry(.8,.02,8,48),gm,.13,0,.3,0,Math.PI/2,0);add(new THREE.CylinderGeometry(.013,.013,.62,8),gm,.05,0,.3,0,0,Math.PI/2);add(new THREE.SphereGeometry(.06,16,12),gm,-.26,0,.3);
 add(new THREE.CylinderGeometry(.07,.11,1.4,16),gm,.56,0,-.7,Math.PI/2);add(new THREE.CylinderGeometry(.42,.48,.1,32),gm,.56,0,-1.42,Math.PI/2)}S.add(radar);
const arc=c=>{const m=new THREE.Mesh(new THREE.RingGeometry(.97,1,40,1,-.2,.4),lin(0,c));m.renderOrder=3;S.add(m);return m},wOut=Array.from({length:8},()=>arc('#0B8F54')),wIn=Array.from({length:4},()=>arc('#C4412F'));
/* muka gelombang datang (hijau) dan pantulan (merah), jarak antargelombang separuh pada 10 GHz */
function waves(on,phi,t,f10,str){const n=f10?8:4,gap=6.4/n,a=phi*RAD,cx=Math.cos(a),cy=Math.sin(a);
 wOut.forEach((w,i)=>{const u=(i*gap+t*3)%6.4,s=2.4+u*.32;w.visible=on&&i<n;w.position.set(cx*(9.2-u-s),cy*(9.2-u-s),.3);w.rotation.z=a;w.scale.setScalar(s*1);w.material.opacity=.75*Math.sin(Math.PI*u/6.4)});
 wIn.forEach((w,i)=>{const u=(i*1.6+t*3)%6.4,s=1.6+u*.9;w.visible=on;w.position.set(cx*(2.2+u-s),cy*(2.2+u-s),.3);w.rotation.z=a;w.scale.setScalar(s);w.material.opacity=str*.9*Math.sin(Math.PI*u/6.4)})}

/* silinder, jangkauan, dan sinar */
const cylP=paint();cylP.u.uM.value=1;const cyl=new THREE.Mesh(loft([-5,-4.97,0,4.97,5].map((y,i)=>a=>[Math.cos(a)*(i%4?.46:.42),y,Math.sin(a)*(i%4?.46:.42)]),48,'#F6F8F6',0),cylP);cyl.castShadow=true;S.add(cyl);
const dome=new THREE.Mesh(new THREE.SphereGeometry(1,72,28,0,2*Math.PI,0,Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{c:{value:C('#0B8F54')}},vertexShader:'varying vec3 n,v;varying vec2 u;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
fragmentShader:'varying vec3 n,v;varying vec2 u;uniform vec3 c;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.);vec2 q=vec2(u.x*24.,(1.-u.y)*12.);vec2 d=abs(fract(q-.5)-.5)/fwidth(q);float g=1.-min(min(d.x,d.y),1.);gl_FragColor=vec4(c,.05+f*.34+g*.22);\n#include <colorspace_fragment>\n}'}));dome.rotation.x=Math.PI/2;dome.renderOrder=3;S.add(dome);
const base=new THREE.Group();base.add(circ(2.6,.9,.03,'#D9781A'),circ(5.2,.35,.014));S.add(base);
const ray=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{T:{value:0}},vertexShader:'attribute float l;attribute vec3 color;varying float d;varying vec3 c;void main(){d=l;c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float d;varying vec3 c;uniform float T;void main(){if(d>T)discard;gl_FragColor=vec4(c,.42+.58*smoothstep(2.,0.,T-d));\n#include <colorspace_fragment>\n}'}));ray.frustumCulled=false;S.add(ray);
const rc=new THREE.Raycaster(),hitM=new THREE.Mesh(geoOf('787'),new THREE.MeshBasicMaterial({side:2}));hitM.rotation.z=Math.PI;hitM.updateMatrixWorld();
function trace(phi,maxB){const a=phi*Math.PI/180,to=V3(Math.cos(a),Math.sin(a),0),si=V3(-to.y,to.x,0),P=[],C=[],Le=[],cl=['#0B8F54','#D9781A','#C4412F','#C4412F','#C4412F'].map(c=>new THREE.Color(c));let n=0,hit=0,ret=0,mul=0;
 const add=(p,q,l,c)=>{P.push(p.x,p.y,p.z,q.x,q.y,q.z);C.push(c.r,c.g,c.b,c.r,c.g,c.b);Le.push(l,l+p.distanceTo(q))};
 for(let u=-5.2;u<=5.2;u+=.2)for(let w=-1.1;w<=2.1;w+=.2){n++;let o=to.clone().multiplyScalar(9).addScaledVector(si,u+.013).add(V3(0,0,w+.017)),d=to.clone().negate(),l=0,b=0;
  while(b<maxB){rc.set(o,d);rc.far=30;const h=rc.intersectObject(hitM,false)[0];if(!h)break;const N=h.face.normal.clone().transformDirection(hitM.matrixWorld);if(N.dot(d)>0)N.negate();add(o,h.point,l,cl[Math.min(b,4)]);l+=h.distance;d.reflect(N).normalize();o=h.point.clone().addScaledVector(d,1e-3);b++}
  if(b){hit++;if(b>1)mul++;const back=d.dot(to)>Math.cos(Math.PI/18);if(back)ret++;add(o,o.clone().addScaledVector(d,back?7:2.6),l,back?cl[2]:cl[1])}}
 const g=ray.geometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('l',new THREE.Float32BufferAttribute(Le,1));
 return{n,hit,ret,mul:hit?mul/hit*100:0}}

/* triad sumbu */
const TS=new THREE.Scene(),tc=new THREE.PerspectiveCamera(30,1,.1,20);tc.up.set(0,0,1);
[[V3(1,0,0),'#C4412F','X'],[V3(0,1,0),'#0B8F54','Y'],[V3(0,0,1),'#D9781A','Z']].forEach(([d,c,t])=>{TS.add(new THREE.ArrowHelper(d,V3(0,0,0),1,c,.3,.17));const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d');x.font='400 44px Instrument,sans-serif';x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.fillText(t,32,34);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(k)}));s.position.copy(d).multiplyScalar(1.3);s.scale.setScalar(.5);TS.add(s)});

