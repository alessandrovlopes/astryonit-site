/* Globo ao vivo do topo: gira, a mira procura um alvo, trava, dá zoom e abre uma foto. */
(function(){
var cv=document.getElementById('globe');if(!cv)return;
var x=cv.getContext('2d'),box=cv.parentElement,fr=document.getElementById('tphoto'),fimg=fr.querySelector('img'),fb=fr.querySelector('b'),fs=fr.querySelector('span');
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2;
var ALVOS=[
 {img:'assets/foto-servidores.jpg',tag:'ALVO 01',txt:'Infraestrutura'},
 {img:'assets/foto-ia.jpg',tag:'ALVO 02',txt:'IA aplicada'},
 {img:'assets/foto-noite.jpg',tag:'ALVO 03',txt:'Automação'}];
ALVOS.forEach(function(a){var i=new Image();i.src=a.img});
var W,H,DPR,CX,CY,R,mobile,pts=[],links=[],fw,fh;
function build(n,th){pts=[];for(var i=0;i<n;i++){var y=1-(i/(n-1))*2,r=Math.sqrt(1-y*y),t=i*2.399963;pts.push([Math.cos(t)*r,y,Math.sin(t)*r])}
 links=[];for(var a=0;a<n;a++)for(var b=a+1;b<n;b++){var d=Math.hypot(pts[a][0]-pts[b][0],pts[a][1]-pts[b][1],pts[a][2]-pts[b][2]);if(d<th)links.push(a,b)}}
function size(){var r=box.getBoundingClientRect();W=r.width;H=r.height;DPR=Math.min(2,devicePixelRatio||1);
 cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';
 var m=W<900;if(m!==mobile||!pts.length){mobile=m;m?build(380,.24):build(620,.19)}
 if(mobile){var VH=Math.min(H,innerHeight);R=Math.min(W*.4,VH*.2);CX=W*.5;CY=VH-R*1.1-30}else{R=Math.min(H*.36,W*.2);CX=W*.72;CY=H*.52}
 fw=mobile?W*.88:Math.min(540,W*.33);fh=fw*.64;
 fr.style.width=fw+'px';fr.style.height=fh+'px';fr.style.left=(CX-fw/2)+'px';fr.style.top=(CY-fh/2)+'px'}
size();addEventListener('resize',size);

// estado da sequência
var ang=0,speed=1,ph='search',pt=0,clock=0,tgt=-1,from={x:0,y:0},cross={x:0,y:0},n=0,z=1,k=0,clip=0,running=false,last=0;
function ease(t){t=Math.max(0,Math.min(1,t));return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function lerp(a,b,t){return a+(b-a)*t}
function proj(q){var ca=Math.cos(ang),sa=Math.sin(ang),tl=.32,ct=Math.cos(tl),st=Math.sin(tl);
 var X=q[0]*ca+q[2]*sa,Z=-q[0]*sa+q[2]*ca,Y=q[1],Y2=Y*ct-Z*st,Z2=Y*st+Z*ct,f=1/(1.9-Z2*.6);
 return [CX+X*R*f*1.5,CY+Y2*R*f*1.5,(Z2+1)/2]}
function pick(){var c=[];for(var i=0;i<pts.length;i++){var p=proj(pts[i]);if(p[2]>.86&&Math.hypot(p[0]-CX,p[1]-CY)<R*.5)c.push(i)}
 return c.length?c[Math.floor(Math.random()*c.length)]:0}
function col(d,a){return 'rgba('+Math.round(lerp(167,34,d))+','+Math.round(lerp(139,211,d))+','+Math.round(lerp(250,238,d))+','+a+')'}
var D={search:2.6,acquire:.8,lock:1.3,zoom:1.1,show:3.2,out:1.1};
function step(dt){clock+=dt;pt+=dt;var t;
 if(ph==='search'){speed=lerp(speed,1,dt*2);
  cross.x=CX+Math.sin(clock*1.3)*R*.55+Math.sin(clock*3.1)*R*.12;cross.y=CY+Math.cos(clock*.9)*R*.42+Math.sin(clock*2.3)*R*.1;
  if(pt>D.search){tgt=pick();from={x:cross.x,y:cross.y};ph='acquire';pt=0}}
 else if(ph==='acquire'){speed=lerp(speed,.12,dt*4);var p=proj(pts[tgt]);t=ease(pt/D.acquire);cross.x=lerp(from.x,p[0],t);cross.y=lerp(from.y,p[1],t);if(pt>D.acquire){ph='lock';pt=0}}
 else if(ph==='lock'){speed=lerp(speed,0,dt*6);var p2=proj(pts[tgt]);cross.x=p2[0];cross.y=p2[1];
  if(pt>D.lock){ph='zoom';pt=0;var a=ALVOS[n%ALVOS.length];fimg.src=a.img;fb.textContent=a.tag;fs.textContent=a.txt}}
 else if(ph==='zoom'){speed=0;t=ease(pt/D.zoom);z=1+t*t*9;k=t;clip=Math.max(0,(t-.35)/.65);if(pt>D.zoom){ph='show';pt=0;clip=1}}
 else if(ph==='show'){if(pt>D.show){ph='out';pt=0}}
 else if(ph==='out'){t=1-ease(pt/D.out);z=1+t*t*9;k=t;clip=Math.max(0,1-pt/(D.out*.55));speed=lerp(speed,.6,dt*2);
  if(pt>D.out){ph='search';pt=0;z=1;k=0;clip=0;n++;if(n%ALVOS.length===0)box.dispatchEvent(new CustomEvent('globecycle'))}}
 ang+=dt*speed*TAU/20}
function tpos(){var p=proj(pts[tgt]);return {x:p[0]+(CX-p[0])*k,y:p[1]+(CY-p[1])*k}}

function draw(){x.setTransform(DPR,0,0,DPR,0,0);
 var bg=x.createRadialGradient(CX,CY,40,CX,CY,Math.max(W,H)*.8);bg.addColorStop(0,'#0b2148');bg.addColorStop(.45,'#071430');bg.addColorStop(1,'#040a19');x.fillStyle=bg;x.fillRect(0,0,W,H);
 // piso
 var hz=CY+R*.62;x.lineWidth=1;
 for(var i=-22;i<=22;i++){x.strokeStyle='rgba(34,211,238,.07)';x.beginPath();x.moveTo(CX+i*18,hz);x.lineTo(CX+i*170,H+40);x.stroke()}
 for(var j=0;j<12;j++){var f=((j+clock*.25)%12)/12,yy=hz+Math.pow(f,2.2)*(H-hz+40);x.strokeStyle='rgba(34,211,238,'+(.02+.12*f)+')';x.beginPath();x.moveTo(0,yy);x.lineTo(W,yy);x.stroke()}
 var hal=x.createRadialGradient(CX,CY,0,CX,CY,R*1.9);hal.addColorStop(0,'rgba(34,211,238,.22)');hal.addColorStop(.5,'rgba(124,92,250,.08)');hal.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=hal;x.fillRect(0,0,W,H);
 // globo com câmera
 x.save();
 if(tgt>=0&&z>1.001){var p0=proj(pts[tgt]);x.translate(p0[0]+(CX-p0[0])*k,p0[1]+(CY-p0[1])*k);x.scale(z,z);x.translate(-p0[0],-p0[1])}
 x.globalCompositeOperation='lighter';
 var P=pts.map(proj),B=[[],[],[],[]];
 for(var l=0;l<links.length;l+=2){var d=(P[links[l]][2]+P[links[l+1]][2])/2;B[Math.min(3,Math.floor(d*4))].push(l)}
 x.lineWidth=1/Math.sqrt(z);
 B.forEach(function(arr,bi){var d=(bi+.5)/4;x.strokeStyle=col(d,.07+.3*d*d);x.beginPath();arr.forEach(function(l){var a=P[links[l]],b=P[links[l+1]];x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1])});x.stroke()});
 var Q=[[],[],[],[]];P.forEach(function(q){Q[Math.min(3,Math.floor(q[2]*4))].push(q)});
 Q.forEach(function(arr,bi){var d=(bi+.5)/4;x.fillStyle=col(d,.25+.75*d);x.beginPath();arr.forEach(function(q){var r=(.6+2.1*q[2]*q[2])/Math.pow(z,.35);x.moveTo(q[0]+r,q[1]);x.arc(q[0],q[1],r,0,TAU)});x.fill()});
 if(tgt>=0&&ph!=='search'){var pp=P[tgt],g=x.createRadialGradient(pp[0],pp[1],0,pp[0],pp[1],14);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(251,79,107,0)');x.fillStyle=g;x.beginPath();x.arc(pp[0],pp[1],14,0,TAU);x.fill()}
 x.restore();
 var pu=.5+.5*Math.sin(clock*2.2),cg=x.createRadialGradient(CX,CY,0,CX,CY,R*.5);cg.addColorStop(0,'rgba(255,255,255,'+(.28+.1*pu)/z+')');cg.addColorStop(.3,'rgba(34,211,238,'+(.22/z)+')');cg.addColorStop(1,'rgba(34,211,238,0)');x.globalCompositeOperation='lighter';x.fillStyle=cg;x.fillRect(CX-R,CY-R,R*2,R*2);x.globalCompositeOperation='source-over';
 // brilho do zoom
 if(ph==='zoom'){var e=pt/D.zoom,fl=Math.max(0,1-Math.abs(e-.55)*3.2);if(fl>0){var c=tpos(),g2=x.createRadialGradient(c.x,c.y,0,c.x,c.y,R*1.6);g2.addColorStop(0,'rgba(220,250,255,'+(.75*fl)+')');g2.addColorStop(1,'rgba(34,211,238,0)');x.fillStyle=g2;x.fillRect(0,0,W,H)}}
 // mira
 drawCross();
 // foto abrindo em círculo a partir do alvo
 if(clip>0){var c2=tpos(),ox=c2.x-(CX-fw/2),oy=c2.y-(CY-fh/2),rr=ease(clip)*Math.hypot(fw,fh);fr.style.clipPath='circle('+rr+'px at '+ox+'px '+oy+'px)';fr.classList.add('on')}
 else{fr.classList.remove('on');fr.style.clipPath='circle(0px at 50% 50%)'}
}
function drawCross(){if(ph==='show'||(ph==='zoom'&&pt>D.zoom*.6)||(ph==='out'&&pt<D.out*.6))return;
 var c=ph==='zoom'||ph==='out'?tpos():cross,s,red=false,alpha=1;
 if(ph==='search')s=34;else if(ph==='acquire')s=lerp(34,22,ease(pt/D.acquire));else if(ph==='lock'){s=22;red=Math.floor(pt*7)%2===0}else{s=22+(z-1)*6;alpha=Math.max(0,1-(z-1)/4)}
 var cl=red?'rgba(251,79,107,'+alpha+')':'rgba(34,211,238,'+alpha+')';
 x.save();x.translate(c.x,c.y);x.strokeStyle=cl;x.lineWidth=1.6;
 if(ph==='search')x.rotate(clock*1.2);
 // cantos
 var g=s*.45;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){x.beginPath();x.moveTo(q[0]*s,q[1]*(s-g));x.lineTo(q[0]*s,q[1]*s);x.lineTo(q[0]*(s-g),q[1]*s);x.stroke()});
 x.rotate(ph==='search'?-clock*1.2:0);
 x.beginPath();x.arc(0,0,s*.38,0,TAU);x.stroke();
 x.beginPath();x.moveTo(-s*1.6,0);x.lineTo(-s*.6,0);x.moveTo(s*.6,0);x.lineTo(s*1.6,0);x.moveTo(0,-s*1.6);x.lineTo(0,-s*.6);x.moveTo(0,s*.6);x.lineTo(0,s*1.6);x.stroke();
 x.fillStyle=cl;x.beginPath();x.arc(0,0,1.8,0,TAU);x.fill();
 // leitura
 x.font='11px ui-monospace,Menlo,monospace';x.fillStyle=cl;
 var lat=((c.y-CY)/R*-60).toFixed(2),lon=((c.x-CX)/R*90+ang*57.3%360).toFixed(2);
 var t1=ph==='search'?'VARRENDO…':ph==='acquire'?'ALVO DETECTADO':'ALVO LOCALIZADO';
 if(ph!=='lock'||red||true){x.fillText(t1,s+12,-s+4)}
 x.fillStyle='rgba(138,163,200,'+(.8*alpha)+')';x.fillText('LAT '+lat+'  LON '+lon,s+12,-s+20);
 x.restore()}

function loop(ts){if(!running)return;var dt=Math.min(.05,(ts-(last||ts))/1000);last=ts;step(dt);draw();requestAnimationFrame(loop)}
window.AstryonGlobe={
 start:function(){if(running||rm)return;running=true;last=0;requestAnimationFrame(loop)},
 stop:function(){running=false},
 reset:function(){ph='search';pt=0;z=1;k=0;clip=0;tgt=-1;draw()}
};
draw();
if(!rm)AstryonGlobe.start();
})();
