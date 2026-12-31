(function(){
var d=document,W=window,RM=W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches,IO='IntersectionObserver' in W;
d.documentElement.classList.add('v3-js');
function each(s,f,r){[].forEach.call((r||d).querySelectorAll(s),f);}

/* ---- scroll reveal ---- */
if(!RM&&IO){
 var rio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('v3-in');rio.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px',threshold:.06});
 var vh=W.innerHeight;
 each('.v2-head,.v2-split-h,.v3-car-head,.v2-sols>li,.v2-steps>li,.v2-promises>li,.v3-demo,.v2-ba,.v2-band-c,.rd-overview .svc,.acc>details,.sec-head,main .work,.v3-demo-foot,.ik-monthly,.v2-final h2',function(el){
  if(el.getBoundingClientRect().top<vh*.9)return;var i=[].indexOf.call(el.parentElement.children,el);
  el.style.setProperty('--d',Math.min(i,6)*80+'ms');el.classList.add('v3-rv');rio.observe(el);});
}

/* ---- cinemagraph overlays (image-normalized coordinates) ---- */
var CINE={
 'v2-hero':[['g',.25,.575,.03],['g',.30,.565,.025],['g',.40,.545,.03],['g',.47,.532,.025],['g',.55,.515,.03],['g',.60,.505,.025],['g',.70,.478,.03],['g',.76,.462,.025],['g',.83,.445,.03],['g',.93,.42,.025],['G',.32,.69,.13],['G',.5,.68,.1],['G',.635,.67,.13],['G',.9,.69,.13]],
 'v2-counter':[['s',.487,.672,.075],['w',.50,.27,.645,.68,.567,.29,.9],['g',.735,.165,.07],['g',.893,.27,.055]],
 'v2-library':[['g',.333,.60,.06],['g',.536,.585,.045],['g',.625,.645,.09],['g',.85,.6,.06],['g',.32,.465,.035],['g',.873,.29,.035]],
 'v2-door':[['g',.58,.585,.07],['w',.34,0,.62,.3,.48,0,.6],['g',.01,.445,.025],['g',.04,.5,.025]],
 'v2-phone':[['g',.04,.11,.12],['w',.11,0,.5,.22,.3,.18,.7]],
 'v2-table':[['g',.94,.18,.14],['s',.80,.44,.07]],
 'cafe':[['w',.60,0,.76,.3,.68,.15,.9],['w',.82,0,1,.3,.93,.15,.8]],
 'hero':[['w',.36,0,.88,.42,.62,.45,.35],['G',.71,.72,.09],['G',.89,.72,.09]],
 'taqueria':[['s',.47,.38,.09],['s',.72,.56,.09],['s',.39,.64,.09]],
 'delivery':[['g',.418,.065,.07],['g',.682,.16,.06],['g',.80,.14,.06],['s',.40,.63,.09]],
 'nails':[['w',.24,.14,.52,.5,.39,.52,.8],['w',.6,0,1,.62,.8,1,.25]],
 'liquor':[['g',.64,.12,.07],['g',.555,.29,.035],['w',.51,.38,.64,.56,.57,.56,.7]],
 'work':[['s',.712,.49,.065],['w',.80,.28,1,.5,.9,.5,.7]],
 'custom':[['g',.82,.26,.08],['w',.71,.32,.92,.56,.81,.56,.7]]
};
var layers=[],cio=IO?new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('v3-run',e.isIntersecting);});}):null;
function key(img){var m=(img.currentSrc||img.src||img.getAttribute('data-src')||'').match(/\/((?:v2-)?[a-z]+)-\d+\.webp/);return m&&CINE[m[1]]?m[1]:null;}
function place(L){var img=L.img,c=L.el,bw=img.offsetWidth,bh=img.offsetHeight,nw=img.naturalWidth,nh=img.naturalHeight;if(!bw||!nw)return;
 c.style.left=img.offsetLeft+'px';c.style.top=img.offsetTop+'px';c.style.width=bw+'px';c.style.height=bh+'px';
 var cs=getComputedStyle(img),fit=cs.objectFit,sc=fit==='cover'?Math.max(bw/nw,bh/nh):Math.min(bw/nw,bh/nh),dw=nw*sc,dh=nh*sc,op=(cs.objectPosition||'50% 50%').split(' '),px=parseFloat(op[0])/100,py=parseFloat(op[1]||'50%')/100;if(isNaN(px))px=.5;if(isNaN(py))py=.5;
 var ox=(bw-dw)*px,oy=(bh-dh)*py,src=img.currentSrc||img.src;
 L.spec.forEach(function(s,i){var e=c.children[i];if(s[0]==='w'){var l=ox+s[1]*dw,t=oy+s[2]*dh,w=(s[3]-s[1])*dw,h=(s[4]-s[2])*dh;e.style.cssText='left:'+l+'px;top:'+t+'px;width:'+w+'px;height:'+h+'px;background-image:url("'+src+'");background-size:'+dw+'px '+dh+'px;background-position:'+(ox-l)+'px '+(oy-t)+'px;transform-origin:'+(ox+s[5]*dw-l)+'px '+(oy+s[6]*dh-t)+'px;--a:'+s[7]+';animation-delay:-'+(i*1.3)+'s';}
  else{var x=ox+s[1]*dw,y=oy+s[2]*dh,sz=s[3]*dw;e.style.left=x+'px';e.style.top=y+'px';e.style.width=sz+'px';e.style.height=(s[0]==='s'?sz*3.2:sz)+'px';e.style.animationDelay=-(i*.9)+'s';}});}
function cine(img){var k=key(img);if(!k||img.v3c)return;img.v3c=1;var p=img.parentElement;if(getComputedStyle(p).position==='static')p.style.position='relative';
 var c=d.createElement('div');c.className='v3-cine';c.setAttribute('aria-hidden','true');var z=getComputedStyle(img).zIndex;if(z!=='auto')c.style.zIndex=z;
 CINE[k].forEach(function(s){var e=d.createElement('span');if(s[0]==='s'){e.className='v3-steam';e.innerHTML='<i></i><i></i><i></i>';}else if(s[0]==='w'){e.className='v3-sway';}else{e.className='v3-glow'+(s[0]==='G'?' soft':'');}c.appendChild(e);});
 img.insertAdjacentElement('afterend',c);var L={img:img,el:c,spec:CINE[k]};layers.push(L);place(L);if(cio)cio.observe(c);else c.classList.add('v3-run');}
function setupCine(){each('img',function(img){if(img.closest('.v3-mock,.v2-cmp'))return;if(!key(img))return;if(img.complete&&img.naturalWidth)cine(img);else img.addEventListener('load',function(){cine(img);},{once:true});});}
if(!RM){if(d.readyState==='complete')setTimeout(setupCine,300);else W.addEventListener('load',function(){setTimeout(setupCine,300);});}
var rt;W.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){layers.forEach(place);},150);});

/* ---- gentle parallax on full-bleed bands ---- */
if(!RM){var bands=[].slice.call(d.querySelectorAll('.v2-band .v2-bg,.v2-final .v2-bg')),tick=false;
 function par(){tick=false;var vh=W.innerHeight;bands.forEach(function(b){var r=b.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;var y=((r.top+r.height/2)-vh/2)*-.06;var t='translate3d(0,'+y.toFixed(1)+'px,0) scale(1.1)';b.style.transform=t;var n=b.nextElementSibling;if(n&&n.classList.contains('v3-cine'))n.style.transform=t;});}
 if(bands.length){W.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(par);}},{passive:true});par();}}

/* ---- service carousel (APG carousel pattern) ---- */
each('[data-car]',function(car){
 var st=car.querySelector('[data-stage]'),sl=[].slice.call(st.children),n=sl.length,dots=[].slice.call(car.querySelectorAll('[data-dot]')),rot=car.querySelector('[data-rot]'),cur=0,playing=!RM,hov=false,foc=false,vis=false,tm=null,DUR=5600;
 function show(i,user){cur=(i+n)%n;sl.forEach(function(s,k){var o=k-cur;if(o>n/2)o-=n;if(o<-n/2)o+=n;s.setAttribute('data-pos',Math.abs(o)<=2?o:'x');var a=o===0;s.classList.toggle('is-active',a);if(a)s.removeAttribute('aria-hidden');else s.setAttribute('aria-hidden','true');s.inert=!a;});
  dots.forEach(function(b,k){b.setAttribute('aria-current',k===cur?'true':'false');});st.setAttribute('aria-live',user?'polite':'off');}
 var lzd=false;function lzl(){if(lzd)return;lzd=true;[].forEach.call(car.querySelectorAll('img[data-src]'),function(im){im.srcset=im.getAttribute('data-srcset');im.src=im.getAttribute('data-src');im.removeAttribute('data-src');});}
 if(IO){var lio=new IntersectionObserver(function(es){if(es[0].isIntersecting){lio.disconnect();lzl();}},{rootMargin:'200px 0px'});lio.observe(car);}else lzl();
 function sched(){clearTimeout(tm);if(playing&&!hov&&!foc&&vis&&!d.hidden)tm=setTimeout(function(){show(cur+1);sched();},DUR);}
 function setPlay(p){playing=p;car.classList.toggle('is-paused',!p);rot.setAttribute('aria-label',p?'Pause the slideshow':'Play the slideshow');sched();}
 rot.addEventListener('click',function(){setPlay(!playing);});
 car.querySelector('[data-prev]').addEventListener('click',function(){show(cur-1,true);sched();});
 car.querySelector('[data-next]').addEventListener('click',function(){show(cur+1,true);sched();});
 dots.forEach(function(b,k){b.addEventListener('click',function(){show(k,true);sched();});});
 sl.forEach(function(s,k){s.querySelector('.v3-slide-media').addEventListener('click',function(){if(k!==cur){show(k,true);sched();}});});
 st.addEventListener('click',function(e){if(e.target!==st)return;});
 car.addEventListener('mouseenter',function(){hov=true;sched();});car.addEventListener('mouseleave',function(){hov=false;sched();});
 car.addEventListener('focusin',function(){foc=true;sched();});car.addEventListener('focusout',function(e){if(!car.contains(e.relatedTarget)){foc=false;sched();}});
 car.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();show(cur+1,true);}else if(e.key==='ArrowLeft'){e.preventDefault();show(cur-1,true);}});
 var x0=null,y0=0;st.addEventListener('pointerdown',function(e){x0=e.clientX;y0=e.clientY;});
 st.addEventListener('pointerup',function(e){if(x0===null)return;var dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){show(cur+(dx<0?1:-1),true);sched();}});
 d.addEventListener('visibilitychange',sched);
 if(IO)new IntersectionObserver(function(es){vis=es[0].isIntersecting;sched();},{threshold:.35}).observe(car);else vis=true;
 show(0);setPlay(playing);
});

/* ---- chat demo ---- */
each('[data-chatdemo]',function(cd){
 var log=cd.querySelector('.v3-log'),ms=[].slice.call(log.querySelectorAll('.m')),ty=log.querySelector('.typing'),btn=cd.parentElement.querySelector('[data-chatplay]'),t=[];
 cd.classList.add('is-js');log.tabIndex=0;
 function bottom(){log.scrollTop=log.scrollHeight;}
 function reset(){t.forEach(clearTimeout);t=[];ms.forEach(function(m){m.classList.remove('in');});ty.classList.remove('in');}
 function play(){reset();if(RM){ms.forEach(function(m){m.classList.add('in');});bottom();return;}var at=500;
  ms.forEach(function(m){var a=m.classList.contains('a');if(a){t.push(setTimeout(function(){ty.classList.add('in');bottom();},at));at+=800+Math.min(1300,m.textContent.length*10);}else at+=450;
   t.push(setTimeout(function(){ty.classList.remove('in');m.classList.add('in');bottom();},at));at+=a?1300:650;});}
 btn.addEventListener('click',play);
 if(IO){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();play();}},{threshold:.4});io.observe(cd);}else play();
});

/* ---- voice demo ---- */
each('[data-voice]',function(v){
 var au=v.querySelector('audio'),cv=v.querySelector('canvas'),cx=cv.getContext('2d'),env=v.getAttribute('data-env'),cues=JSON.parse(v.querySelector('[data-cues]').textContent),pb=v.querySelector('[data-vplay]'),sk=v.querySelector('[data-seek]'),tm=v.querySelector('[data-time]'),cap=v.querySelector('[data-cap]'),cp=v.querySelector('[data-capprev]'),DUR=38,raf=0,last=-2,fake=false,f0=0,fT=0,playing=false;
 function fmt(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2);}
 function size(){var r=W.devicePixelRatio||1,w=cv.clientWidth||600;cv.width=Math.round(w*r);cv.height=Math.round(90*r);draw(now());}
 function now(){return fake?(playing?fT+(performance.now()-f0)/1000:fT):(au.currentTime||0);}
 function envAt(t){return +env.charAt(Math.max(0,Math.min(env.length-1,Math.round(t*20))))||0;}
 function draw(t){var Wd=cv.width,H=cv.height,bars=Math.max(40,Math.round(Wd/((W.devicePixelRatio||1)*7))),bw=Wd/bars,p=t/DUR,per=env.length/bars,live=envAt(t)/9;cx.clearRect(0,0,Wd,H);
  for(var i=0;i<bars;i++){var a=0;for(var j=Math.floor(i*per);j<Math.floor((i+1)*per);j++)a=Math.max(a,+env.charAt(j)||0);var h=Math.max(H*.06,(a/9)*H*.78),dist=Math.abs(i/bars-p);
   if(playing&&dist<.04)h=Math.min(H*.98,h*(1+live*.55*(1-dist/.04)));var played=i/bars<=p;cx.fillStyle=played?'#efb35c':'rgba(241,237,228,.32)';var x=i*bw+bw*.2,w=bw*.6,y=(H-h)/2;cx.beginPath();if(cx.roundRect)cx.roundRect(x,y,w,h,w/2);else cx.rect(x,y,w,h);cx.fill();}}
 function lab(c){return '<span class="who">'+(c[0]==='ai'?'AI receptionist':'Caller')+'</span>'+c[1].replace(/&/g,'&amp;').replace(/</g,'&lt;');}
 function caps(t){var k=-1;for(var i=0;i<cues.length;i++)if(t>=cues[i][2]-.05)k=i;if(k===last)return;last=k;if(k<0){cap.innerHTML='<span class="who">Press play to hear a sample call.</span>';cp.innerHTML='';return;}
  cap.innerHTML=lab(cues[k]);cap.classList.remove('v3-new');void cap.offsetWidth;cap.classList.add('v3-new');cp.innerHTML=k>0?lab(cues[k-1]):'';}
 function upd(){var t=now();if(fake&&t>=DUR){t=DUR;stop(true);}draw(t);caps(t);sk.value=t.toFixed(1);tm.textContent=fmt(t)+' / 0:38';}
 function loop(){upd();if(playing)raf=requestAnimationFrame(loop);}
 function start(){playing=true;v.classList.add('is-playing');pb.setAttribute('aria-label','Pause the sample call');cancelAnimationFrame(raf);loop();}
 function stop(end){playing=false;v.classList.remove('is-playing');pb.setAttribute('aria-label',end?'Replay the sample call':'Play the sample call');cancelAnimationFrame(raf);if(fake)fT=Math.min(DUR,fT+(performance.now()-f0)/1000);}
 pb.addEventListener('click',function(){if(playing){if(fake)stop();else au.pause();return;}
  if(fake){if(fT>=DUR)fT=0;f0=performance.now();start();return;}
  if(au.ended)au.currentTime=0;var pr=au.play();if(pr&&pr.catch)pr.catch(function(){fake=true;fT=au.currentTime||0;f0=performance.now();start();});});
 au.addEventListener('play',start);au.addEventListener('pause',function(){stop(au.ended);upd();});au.addEventListener('ended',function(){stop(true);});
 au.addEventListener('error',function(){if(!fake){fake=true;fT=0;}});
 sk.addEventListener('input',function(){var t=+sk.value;if(fake){fT=t;f0=performance.now();}else{try{au.currentTime=t;}catch(e){}}last=-2;upd();});
 W.addEventListener('resize',size);size();upd();
});

/* ---- services filter chips: show the section in view ---- */
var chips=[].slice.call(d.querySelectorAll('.chips .chip')),hd=d.querySelector('.site-h');
function hh(){if(hd)d.documentElement.style.setProperty('--v3-hh',hd.offsetHeight+'px');}if(chips.length){hh();W.addEventListener('resize',hh);}
if(chips.length&&IO){var targets=chips.map(function(c){return d.getElementById((c.getAttribute('href')||'').slice(1));});
 function on(k){chips.forEach(function(c,i){c.classList.toggle('on',i===k);if(i===k)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current');});}
 chips.forEach(function(c,i){c.addEventListener('click',function(){on(i);});});
 var sio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var k=targets.indexOf(e.target);if(k>-1)on(k);}});},{rootMargin:'-40% 0px -55% 0px'});
 targets.forEach(function(t){if(t)sio.observe(t);});on(0);}
})();
