(function(){
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.getElementById('y').textContent=new Date().getFullYear();

// navegação sólida ao rolar
var nav=document.getElementById('nav');
function onScroll(){nav.classList.toggle('solid',scrollY>40)}
addEventListener('scroll',onScroll,{passive:true});onScroll();

// fundo animado: rede de partículas
var c=document.getElementById('bg'),x=c.getContext('2d'),W,H,P=[],mouse={x:-999,y:-999};
function rs(){W=c.width=innerWidth;H=c.height=innerHeight;P=[];var n=Math.min(80,Math.floor(W*H/18000));
for(var i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35})}
rs();addEventListener('resize',rs);
addEventListener('mousemove',function(e){mouse.x=e.clientX;mouse.y=e.clientY});
function draw(){x.clearRect(0,0,W,H);
for(var i=0;i<P.length;i++){var p=P[i];p.x+=p.vx;p.y+=p.vy;
if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
x.fillStyle='rgba(34,211,238,.6)';x.beginPath();x.arc(p.x,p.y,1.5,0,6.3);x.fill();
for(var j=i+1;j<P.length;j++){var q=P[j],d=Math.hypot(p.x-q.x,p.y-q.y);
if(d<130){x.strokeStyle='rgba(34,211,238,'+(.15*(1-d/130))+')';x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke()}}
var m=Math.hypot(p.x-mouse.x,p.y-mouse.y);
if(m<160){x.strokeStyle='rgba(167,139,250,'+(.45*(1-m/160))+')';x.beginPath();x.moveTo(p.x,p.y);x.lineTo(mouse.x,mouse.y);x.stroke()}}
if(!rm)requestAnimationFrame(draw)}
draw();

// vídeos: tocar só quando visíveis (economiza bateria e dados)
var vids=document.querySelectorAll('video');
if(rm){vids.forEach(function(v){v.removeAttribute('autoplay');v.pause()})}
else{var vio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;
  if(e.isIntersecting){if(v.preload==='none'){v.preload='auto';v.load()}var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}else v.pause()})},{threshold:.1});
  vids.forEach(function(v){vio.observe(v)})}

// carrossel do topo: tela 1 = globo com 3 alvos; tela 2 = pessoas
var hero=document.getElementById('inicio'),slides=hero.querySelectorAll('.slide'),dots=hero.querySelectorAll('.dots button'),cur=0,DUR=9000,CYCLE=30300,timer=null,left=DUR,started=0,G=window.AstryonGlobe;
dots[0].style.setProperty('--dur',CYCLE/1000+'s');dots[1].style.setProperty('--dur',DUR/1000+'s');
function show(i){cur=i;slides.forEach(function(s,k){s.classList.toggle('active',k===i)});
 dots.forEach(function(d,k){d.classList.remove('on');void d.offsetWidth;if(k===i)d.classList.add('on')});
 clearTimeout(timer);
 if(G){if(i===0){G.reset();G.start()}else setTimeout(function(){if(cur!==0)G.stop()},1200)}
 if(i===1)schedule(DUR)}
function schedule(ms){clearTimeout(timer);if(rm)return;left=ms;started=Date.now();timer=setTimeout(function(){show(0)},ms)}
function pause(){if(hero.classList.contains('paused'))return;hero.classList.add('paused');if(cur===1){clearTimeout(timer);left-=Date.now()-started}}
function resume(){if(!hero.classList.contains('paused'))return;hero.classList.remove('paused');if(cur===1)schedule(Math.max(600,left))}
hero.querySelector('.hero-media').addEventListener('globecycle',function(){if(!hero.classList.contains('paused')&&cur===0)show(1)});
dots.forEach(function(d){d.addEventListener('click',function(){show(+d.dataset.go)})});
document.addEventListener('visibilitychange',function(){if(document.hidden){pause();G&&G.stop()}else{resume();if(G&&cur===0)G.start()}});
document.querySelectorAll('nav a[data-go]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();show(+a.dataset.go);scrollTo({top:0,behavior:'smooth'})})});
if(location.hash==='#pessoas')show(1);

// texto rotativo
var words=['automatiza','monitora','integra','aprende','protege'],wi=0,ci=0,del=false,r=document.getElementById('rot');
function type(){var w=words[wi];r.textContent=w.slice(0,ci);
if(!del&&ci<w.length){ci++;setTimeout(type,90)}
else if(!del){del=true;setTimeout(type,1600)}
else if(ci>0){ci--;setTimeout(type,45)}
else{del=false;wi=(wi+1)%words.length;setTimeout(type,300)}}
if(rm){r.textContent=words[0]}else type();

// contadores
function count(el){var t=+el.dataset.count,s=el.dataset.suffix||'',st=performance.now();
if(rm){el.textContent=t+s;return}
(function f(n){var k=Math.min(1,(n-st)/1400);el.textContent=Math.round(t*(1-Math.pow(1-k,3)))+s;if(k<1)requestAnimationFrame(f)})(st)}

// revelar ao rolar
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
document.querySelectorAll('.reveal').forEach(function(e,i){e.style.transitionDelay=(i%3)*90+'ms';io.observe(e)});
var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);io2.unobserve(e.target)}})});
document.querySelectorAll('[data-count]').forEach(function(e){io2.observe(e)});

// brilho que segue o mouse nos cartões
document.querySelectorAll('.card').forEach(function(cd){cd.addEventListener('mousemove',function(e){var b=cd.getBoundingClientRect();cd.style.setProperty('--x',e.clientX-b.left+'px');cd.style.setProperty('--y',e.clientY-b.top+'px')})});

// demonstração do fluxo com IA
var log=document.getElementById('log'),nodes=document.querySelectorAll('.node');
var script=[
 [0,'<span class="c">[coleta]</span> 38 matérias novas em 12 fontes'],
 [1,'<span class="p">[ia]</span> avaliando relevância e tema central…'],
 [1,'<span class="p">[ia]</span> nota <span class="g">8.7</span> · exposição de arte indígena · impacto social'],
 [1,'<span class="p">[ia]</span> nota <span class="a">3.1</span> · lançamento comercial · descartada'],
 [2,'<span class="c">[telegram]</span> 5 matérias enviadas para aprovação'],
 [2,'<span class="g">[aprovado]</span> post gerado e revisado para soar natural'],
 [3,'<span class="c">[linkedin]</span> publicado conforme agendamento <span class="g">✓</span>']];
var li=0,buf=[];
function stepLog(){
 if(li>=script.length){li=0;buf=[];nodes.forEach(function(n){n.className='node'});setTimeout(stepLog,1400);return}
 var s=script[li],t=new Date().toLocaleTimeString('pt-BR');
 buf.push('<span style="opacity:.5">'+t+'</span> '+s[1]);if(buf.length>9)buf.shift();log.innerHTML=buf.join('\n');
 nodes.forEach(function(n,i){n.className='node'+(i<s[0]?' done':i===s[0]?' on':'')});
 li++;setTimeout(stepLog,li===script.length?2600:1300)}
if(rm){log.innerHTML=script.map(function(s){return s[1]}).join('\n')}else{
 var started=false,io3=new IntersectionObserver(function(es){if(es[0].isIntersecting&&!started){started=true;stepLog()}});io3.observe(log)}

// painel de demonstração
var base={'vps-a':45,'vps-b':20,'vps-c':50},ms=document.querySelectorAll('.m'),sp=document.getElementById('spark'),runs=1240;
for(var i=0;i<26;i++){var e0=document.createElement('i');e0.style.height=(10+Math.random()*90)+'%';sp.appendChild(e0)}
function col(v){return v>85?'#fb4f6b':v>65?'#fbbf24':'#22d3ee'}
function tick(){var hot=0;ms.forEach(function(m){var n=m.dataset.name,v=Math.max(3,Math.min(98,base[n]+(Math.random()-.5)*26));
if(Math.random()<.06)v=Math.min(97,v+35);if(v>85)hot++;
var b=m.querySelector('i');b.style.width=v+'%';b.style.background=col(v);m.querySelector('b').textContent=Math.round(v)+'%'});
var bars=sp.children;sp.removeChild(bars[0]);var e=document.createElement('i');e.style.height=(10+Math.random()*90)+'%';sp.appendChild(e);
runs+=Math.floor(Math.random()*4);document.getElementById('k2').textContent=runs.toLocaleString('pt-BR');
var k3=document.getElementById('k3');k3.textContent=hot;k3.className=hot?'warn':'ok';
document.getElementById('clock').textContent=new Date().toLocaleTimeString('pt-BR')}
tick();if(!rm)setInterval(tick,2000);
})();
