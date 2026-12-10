/* Halal Yuk · mesin bersama semua tema: nama tamu, buka undangan, musik, efek, hitung mundur, ucapan, amplop */
(function(){"use strict";
const D=document,$=(s,r)=>(r||D).querySelector(s),$$=(s,r)=>[...(r||D).querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const store={get(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const WA="6281916945615";
const el=(tag,cls,html)=>{const e=D.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const Inv=window.Inv={$,$$,el,esc,reduce,store,cfg:{},guest:""};

Inv.toast=m=>{let t=$("#toast");if(!t){t=el("div","toast");t.id="toast";t.setAttribute("role","status");D.body.appendChild(t);}t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),2800);};
Inv.copy=(text,msg)=>{const ok=()=>Inv.toast(msg||"Disalin");const fb=()=>{const ta=el("textarea");ta.value=text;ta.style.cssText="position:fixed;opacity:0";D.body.appendChild(ta);ta.select();try{D.execCommand("copy");ok();}catch(e){Inv.toast("Tekan lama untuk menyalin");}ta.remove();};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(ok).catch(fb);else fb();};
Inv.burst=(x,y,colors,n)=>{if(reduce)return;colors=colors||["#EBD49B","#ffffff","#E7A6A1"];n=n||26;for(let i=0;i<n;i++){const c=el("i","cft");c.style.cssText="left:"+x+"px;top:"+y+"px;background:"+colors[i%colors.length];D.body.appendChild(c);const a=Math.random()*6.28,v=70+Math.random()*170;
  c.animate([{transform:"translate(0,0) rotate(0)",opacity:1},{transform:"translate("+Math.cos(a)*v+"px,"+(Math.sin(a)*v+150)+"px) rotate("+Math.random()*720+"deg)",opacity:0}],{duration:1200+Math.random()*700,easing:"cubic-bezier(.2,.7,.4,1)"}).onfinish=()=>c.remove();}};

/* ---------- musik generatif (asli, bebas hak cipta) ---------- */
const m2f=m=>440*Math.pow(2,(m-69)/12);
const arp=(r,m)=>{const t=m?3:4;return[r,r+t,r+7,r+12,r+7,r+t,r+7,r+t];};
const SONGS={
 piano:{bpm:76,tone:"soft",mel:[].concat(arp(60),arp(57,1),arp(53),arp(55)),bass:[36,33,29,31]},
 musicbox:{bpm:90,tone:"box",mel:[72,76,79,84,79,76,79,76,69,72,76,81,76,72,76,72,65,69,72,77,72,69,72,69,67,71,74,79,74,71,74,71],bass:[48,45,41,43]},
 gamelan:{bpm:58,tone:"bell",mel:[62,0,65,0,69,0,70,0,69,0,65,0,63,0,62,0,65,0,69,0,70,0,74,0,70,0,69,0,65,0,62,0],bass:[38,0,0,38],hi:1},
 gambus:{bpm:96,tone:"pluck",mel:[62,63,66,67,69,67,66,63,62,0,69,70,69,67,66,63,62,63,66,67,69,70,72,70,69,67,66,63,62,0,62,0],bass:[38,38,38,38]},
 chip:{bpm:126,tone:"sq",mel:[72,76,79,76,84,79,76,79,69,72,76,72,81,76,72,76,65,69,72,69,77,72,69,72,67,71,74,71,79,74,71,74],bass:[48,45,41,43]},
 lofi:{bpm:70,tone:"soft",mel:[65,0,69,72,76,0,72,69,64,0,67,71,74,0,71,67,62,0,65,69,72,0,69,65,60,0,64,67,71,0,67,64],bass:[41,40,38,36]}
};
let AC=null,master=null,timer=null,step=0,nextT=0,song=null,playing=false;
function voice(f,t,tone,vol){const o=AC.createOscillator(),g=AC.createGain();let dur=1.4;
  if(tone==="bell"){o.type="sine";dur=3;const o2=AC.createOscillator(),g2=AC.createGain();o2.frequency.value=f*2.76;g2.gain.setValueAtTime(vol*.3,t);g2.gain.exponentialRampToValueAtTime(.0001,t+1.2);o2.connect(g2);g2.connect(master);o2.start(t);o2.stop(t+1.3);}
  else if(tone==="box"){o.type="sine";dur=.9;}
  else if(tone==="pluck"){o.type="sawtooth";dur=.55;vol*=.7;}
  else if(tone==="sq"){o.type="square";dur=.16;vol*=.4;}
  else o.type="triangle";
  o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);
  if(tone==="pluck"){const lp=AC.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(2200,t);lp.frequency.exponentialRampToValueAtTime(500,t+dur);g.connect(lp);lp.connect(master);}else g.connect(master);
  o.start(t);o.stop(t+dur+.05);}
function sched(){if(!playing)return;const spb=60/song.bpm/2;while(nextT<AC.currentTime+.25){const i=step%song.mel.length,n=song.mel[i];if(n)voice(m2f(n),nextT,song.tone,.15);if(song.hi&&n)voice(m2f(n+12),nextT+spb,song.tone,.04);
  if(i%8===0){const b=song.bass[(i/8)%song.bass.length];if(b)voice(m2f(b),nextT,song.tone==="sq"?"sq":"soft",.2);}step++;nextT+=spb;}}
const mUpd=()=>{const b=$(".mbtn");b&&b.classList.toggle("on",playing);D.body.classList.toggle("playing",playing);D.dispatchEvent(new CustomEvent("inv:music",{detail:playing}));};
Inv.music={start(){if(playing||Inv.cfg.music==="none")return;song=SONGS[Inv.cfg.music]||SONGS.piano;try{if(!AC){const C=window.AudioContext||window.webkitAudioContext;AC=new C();master=AC.createGain();master.gain.value=0;const dl=AC.createDelay(),fb=AC.createGain();dl.delayTime.value=.33;fb.gain.value=.26;master.connect(AC.destination);master.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(AC.destination);}
    AC.resume();nextT=AC.currentTime+.12;master.gain.cancelScheduledValues(AC.currentTime);master.gain.setTargetAtTime(.8,AC.currentTime,.9);playing=true;clearInterval(timer);timer=setInterval(sched,80);}catch(e){playing=false;}mUpd();},
 stop(){if(!playing)return;playing=false;clearInterval(timer);try{master.gain.setTargetAtTime(0,AC.currentTime,.25);}catch(e){}mUpd();},
 toggle(){playing?this.stop():this.start();},get on(){return playing;}};
let wasOn=false;D.addEventListener("visibilitychange",()=>{if(D.hidden){wasOn=playing;Inv.music.stop();}else if(wasOn)Inv.music.start();});

/* ---------- partikel kanvas ---------- */
Inv.fx=(cv,o)=>{o=o||{};if(typeof cv==="string")cv=$(cv);if(reduce||!cv)return{burst(){}};const ctx=cv.getContext("2d");let W=1,H=1;const d=Math.min(2,devicePixelRatio||1);
  const size=()=>{W=cv.clientWidth||innerWidth;H=cv.clientHeight||innerHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);};size();addEventListener("resize",size);
  const type=o.type||"petal",cols=o.colors||["#fff"],up=type==="spark"||type==="firefly"||type==="bubble",P=[];
  const mk=(init,x,y)=>({x:x!=null?x:Math.random()*W,y:y!=null?y:init?Math.random()*H:(up?H+12:-14),r:(o.size||6)*(.6+Math.random()*.8),vy:(up?-1:1)*(.25+Math.random()*.6)*(o.speed||1),vx:(Math.random()-.5)*.5,a:Math.random()*6.28,va:(Math.random()-.5)*.04,t:Math.random()*6.28,c:cols[Math.random()*cols.length|0]});
  for(let i=0;i<(o.n||20);i++)P.push(mk(true));
  const draw=p=>{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle=p.c;ctx.beginPath();
    if(type==="petal"){ctx.ellipse(0,0,p.r*.55,p.r,0,0,6.28);ctx.fill();}
    else if(type==="leaf"){ctx.moveTo(0,-p.r);ctx.quadraticCurveTo(p.r*.8,0,0,p.r);ctx.quadraticCurveTo(-p.r*.8,0,0,-p.r);ctx.fill();}
    else if(type==="heart"){const s=p.r/8;ctx.scale(s,s);ctx.moveTo(0,4);ctx.bezierCurveTo(-11,-5,-5,-12,0,-6);ctx.bezierCurveTo(5,-12,11,-5,0,4);ctx.fill();}
    else if(type==="snow"){ctx.globalAlpha=.85;ctx.arc(0,0,p.r*.35,0,6.28);ctx.fill();}
    else if(type==="bubble"){ctx.globalAlpha=.6;ctx.strokeStyle=p.c;ctx.lineWidth=1.2;ctx.arc(0,0,p.r*.6,0,6.28);ctx.stroke();}
    else if(type==="rect"){ctx.fillRect(-p.r*.4,-p.r*.6,p.r*.8,p.r*1.2);}
    else{const tw=.5+.5*Math.sin(p.t*3);ctx.globalAlpha=.2+.8*tw;ctx.shadowColor=p.c;ctx.shadowBlur=type==="firefly"?10:5;ctx.arc(0,0,p.r*.25*(.7+.5*tw),0,6.28);ctx.fill();}
    ctx.restore();};
  let vis=true,run=false;
  const loop=()=>{if(!vis){run=false;return;}run=true;ctx.clearRect(0,0,W,H);for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=.02;p.x+=p.vx+Math.sin(p.t)*.35;p.y+=p.vy;p.a+=p.va;draw(p);if(p.y>H+20||p.y<-20||p.x<-20||p.x>W+20){if(p.x1)P.splice(i,1);else P[i]=mk(false);}}requestAnimationFrame(loop);};
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!run)loop();}).observe(cv);
  return{burst(x,y,n){for(let i=0;i<(n||10);i++){const p=mk(false,x,y);p.x1=1;p.vx=(Math.random()-.5)*3;p.vy=(up?-1:1)*(.5+Math.random()*2);P.push(p);}}};};

/* ---------- kartu gosok ---------- */
Inv.scratch=(wrap,o)=>{o=o||{};if(typeof wrap==="string")wrap=$(wrap);if(!wrap)return;const cv=el("canvas");cv.style.cssText="position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;transition:opacity .8s";wrap.appendChild(cv);const cx=cv.getContext("2d");let done=false,down=false,mv=0;
  const paint=()=>{const w=wrap.offsetWidth,h=wrap.offsetHeight,d=Math.min(2,devicePixelRatio||1);cv.width=w*d;cv.height=h*d;cx.setTransform(d,0,0,d,0,0);const g=cx.createLinearGradient(0,0,w,h);(o.colors||["#E9D08D","#B8913F","#F3E2A9","#A9822E"]).forEach((c,i,a)=>g.addColorStop(i/(a.length-1),c));cx.fillStyle=g;cx.fillRect(0,0,w,h);cx.fillStyle=o.ink||"#4a3a14";cx.textAlign="center";cx.font="600 13px system-ui,sans-serif";cx.fillText(o.text||"GOSOK DI SINI",w/2,h/2+4);};
  paint();const fin=()=>{if(done)return;done=true;cv.style.opacity=0;cv.style.pointerEvents="none";wrap.classList.add("done");o.onDone&&o.onDone();};
  const sc=e=>{if(!down||done)return;const r=cv.getBoundingClientRect(),k=wrap.offsetWidth/r.width;cx.globalCompositeOperation="destination-out";cx.beginPath();cx.arc((e.clientX-r.left)*k,(e.clientY-r.top)*k,22,0,6.28);cx.fill();cx.globalCompositeOperation="source-over";
    if(++mv%8===0){const dd=cx.getImageData(0,0,cv.width,cv.height).data;let c=0,t=0;for(let i=3;i<dd.length;i+=96){t++;if(dd[i]<40)c++;}if(c/t>.45)fin();}};
  cv.addEventListener("pointerdown",e=>{down=true;try{cv.setPointerCapture(e.pointerId)}catch(x){}sc(e);});cv.addEventListener("pointermove",sc);["pointerup","pointercancel"].forEach(v=>cv.addEventListener(v,()=>down=false));cv.addEventListener("dblclick",fin);};

/* ---------- gerak miring HP / pointer ---------- */
Inv.tilt=t=>{t=t||D.body;let ok=false;const set=(x,y)=>{t.style.setProperty("--tx",x.toFixed(2));t.style.setProperty("--ty",y.toFixed(2));};const cl=v=>Math.max(-1,Math.min(1,v));
  addEventListener("deviceorientation",e=>{if(e.gamma==null)return;ok=true;set(cl(e.gamma/30),cl((e.beta-45)/30));},{passive:true});
  addEventListener("pointermove",e=>{if(ok)return;set((e.clientX/innerWidth-.5)*2,(e.clientY/innerHeight-.5)*2);},{passive:true});};

/* ---------- ucapan + kehadiran (demo: tersimpan di perangkat) ---------- */
Inv.wishes=(sel,o)=>{o=o||{};const box=typeof sel==="string"?$(sel):sel;if(!box)return;const key="hy-w-"+Inv.cfg.slug;
  const seed=o.seed||[{n:"Rina & Suami",h:1,t:"Barakallah! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.",w:"2 hari lalu"},{n:"Budi Santoso",h:1,t:"Selamat menempuh hidup baru. Sampai jumpa di hari bahagia!",w:"3 hari lalu"},{n:"Tante Yuli",h:0,t:"Mohon maaf belum bisa hadir. Doa terbaik untuk kalian berdua.",w:"5 hari lalu"}];
  box.innerHTML='<form class="wform" novalidate><input class="wn" type="text" placeholder="Nama Anda" maxlength="50" autocomplete="name"><textarea class="wt" placeholder="'+(o.ph||"Tulis ucapan &amp; doa")+'" maxlength="300"></textarea><div class="att"><label><input type="radio" name="h" value="1"><span>✓ Hadir</span></label><label><input type="radio" name="h" value="0"><span>✕ Tidak Hadir</span></label></div><button class="btn" type="submit">'+(o.btn||"Kirim Ucapan")+'</button></form><div class="wlist"></div>';
  const f=$("form",box),L=$(".wlist",box);if(Inv.guest)$(".wn",f).value=Inv.guest;
  const all=()=>(store.get(key)||[]).concat(seed);
  const draw=()=>{L.innerHTML=all().slice(0,o.max||6).map(w=>'<div class="w"><b>'+esc(w.n)+'</b><i class="'+(w.h?"y":"n")+'">'+(w.h?"Hadir":"Tidak hadir")+'</i><time>'+esc(w.w||"Baru saja")+'</time><p>'+esc(w.t)+'</p></div>').join("");};
  if(!o.noList)draw();
  f.addEventListener("submit",e=>{e.preventDefault();const n=$(".wn",f).value.trim(),t=$(".wt",f).value.trim(),h=$("input[name=h]:checked",f);if(!n||!t){Inv.toast("Mohon isi nama dan ucapan");return;}if(!h){Inv.toast("Pilih Hadir atau Tidak Hadir");return;}
    const w={n,t,h:+h.value},l=store.get(key)||[];l.unshift(w);store.set(key,l.slice(0,20));$(".wt",f).value="";if(!o.noList)draw();const r=$("button",f).getBoundingClientRect();Inv.burst(r.left+r.width/2,r.top,Inv.cfg.colors,22);Inv.toast("Terima kasih! Ini demo, ucapan tersimpan di HP ini saja");o.onSend&&o.onSend(w);});
  return{all,draw};};
Inv.gifts=(sel,list)=>{const box=$(sel);if(!box)return;const c=Inv.cfg.couple||["Mempelai Pria","Mempelai Wanita"];list=list||[{b:"Bank Contoh",no:"1234567890",a:c[0]},{b:"Bank Contoh",no:"0987654321",a:c[1]}];
  box.innerHTML=list.map(k=>'<div class="bank rv"><small>'+esc(k.b)+'</small><b>'+esc(k.no.replace(/(\d{4})(?=\d)/g,"$1 "))+'</b><span>a.n. '+esc(k.a)+'</span><button class="btn" type="button" data-copy="'+esc(k.no)+'">Salin Nomor</button></div>').join("");$$(".rv",box).forEach(n=>Inv.observe&&Inv.observe(n));};

/* ---------- mulai ---------- */
Inv.init=cfg=>{cfg=Inv.cfg=Object.assign({music:"piano",openDelay:1200,slug:"x",name:"Tema",place:"Sumbawa Besar"},cfg);
  let g="";try{g=(new URLSearchParams(location.search).get("to")||"").trim().slice(0,60);}catch(e){}
  Inv.guest=g;$$(".guest").forEach(e=>e.textContent=g||e.dataset.def||"Tamu Undangan");
  const mb=el("button","mbtn","<i></i><i></i><i></i><i></i>");mb.type="button";mb.setAttribute("aria-label","Musik");mb.onclick=()=>Inv.music.toggle();D.body.appendChild(mb);
  const od=el("a","order","Pesan tema ini");od.href="https://wa.me/"+WA+"?text="+encodeURIComponent("Halo Halal Yuk, saya tertarik dengan tema undangan *"+cfg.name+"*. Boleh info lebih lanjut?");od.target="_blank";od.rel="noopener";D.body.appendChild(od);
  const app=$(".app");if(app&&!cfg.noNote)app.appendChild(el("p","demo-note","Tema <b>"+esc(cfg.name)+"</b> · contoh dari <a href=\"./\">Halal Yuk</a>.<br>Nama, foto, lagu, dan semua isi diganti dengan milik Anda."));
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{threshold:.14,rootMargin:"0px 0px -5% 0px"});
  Inv.observe=n=>io.observe(n);$$(".rv").forEach(n=>io.observe(n));
  const pe=$$("[data-prog]");let tk=false;
  const tick=()=>{tk=false;const vh=innerHeight,h=D.documentElement;D.body.style.setProperty("--sp",(h.scrollTop/Math.max(1,h.scrollHeight-vh)).toFixed(4));pe.forEach(n=>{const r=n.getBoundingClientRect();if(r.bottom<-80||r.top>vh+80)return;n.style.setProperty("--p",Math.max(0,Math.min(1,(vh-r.top)/(vh+r.height))).toFixed(3));});cfg.onScroll&&cfg.onScroll();};
  addEventListener("scroll",()=>{if(!tk){tk=true;requestAnimationFrame(tick);}},{passive:true});tick();
  let opened=false;
  Inv.open=()=>{if(opened)return;opened=true;try{if(cfg.tilt&&window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)DeviceOrientationEvent.requestPermission().catch(()=>{});}catch(e){}
    Inv.music.start();D.body.classList.add("opening");cfg.onOpen&&cfg.onOpen();
    setTimeout(()=>{D.body.classList.remove("locked","opening");D.body.classList.add("opened");const c=$(".cover");c&&c.setAttribute("hidden","");scrollTo(0,0);cfg.onOpened&&cfg.onOpened();tick();},cfg.openDelay);};
  $$("[data-open]").forEach(b=>b.addEventListener("click",Inv.open));
  const T=new Date(cfg.date).getTime(),pad=n=>String(n).padStart(2,"0");
  const cds=$$("[data-cd]").map(c=>{c.innerHTML=["Hari","Jam","Menit","Detik"].map(l=>"<div><b>0</b><span>"+l+"</span></div>").join("");return $$("b",c);});
  const cd=()=>{const s=Math.max(0,Math.floor((T-Date.now())/1e3)),v=[String(Math.floor(s/86400)),pad(Math.floor(s%86400/3600)),pad(Math.floor(s%3600/60)),pad(s%60)];cds.forEach(bs=>bs.forEach((b,i)=>{if(b.textContent!==v[i]){b.textContent=v[i];b.classList.remove("tk");void b.offsetWidth;b.classList.add("tk");}}));};
  if(cds.length){cd();setInterval(cd,1000);}
  D.addEventListener("click",e=>{const c=e.target.closest("[data-copy]");if(c){Inv.copy(c.dataset.copy,c.dataset.msg||"Nomor rekening disalin");const r=c.getBoundingClientRect();Inv.burst(r.left+r.width/2,r.top,cfg.colors,14);return;}
    const p=e.target.closest("[data-lb]");if(p){lb.innerHTML="";const k=p.cloneNode(true);k.removeAttribute("data-lb");k.classList.add("lbz");k.classList.remove("rv");lb.appendChild(k);lb.classList.add("show");}});
  const lb=el("div","lb");D.body.appendChild(lb);lb.addEventListener("click",()=>lb.classList.remove("show"));
  const iso=d=>d.toISOString().replace(/[-:]|\.\d{3}/g,"");
  Inv.wire=root=>{$$("[data-cal]",root).forEach(a=>{const s=new Date(cfg.date),e=new Date(s.getTime()+5*36e5);a.href="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(cfg.title||D.title)+"&dates="+iso(s)+"/"+iso(e)+"&location="+encodeURIComponent(cfg.place);a.target="_blank";a.rel="noopener";});
    $$("[data-map]",root).forEach(a=>{a.href="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(cfg.place);a.target="_blank";a.rel="noopener";});};Inv.wire(D);
  $$("[data-typed]").forEach(n=>{const full=n.textContent.trim();n.textContent="";new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();let i=0;(function st(){n.textContent=full.slice(0,i);i+=2;if(i<=full.length+1)setTimeout(st,reduce?0:24);})();},{threshold:.4}).observe(n);});
  if(cfg.tilt)Inv.tilt(typeof cfg.tilt==="string"?$(cfg.tilt):D.body);
  return Inv;};
})();
