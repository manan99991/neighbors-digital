/* Neighbors Digital smart intake form (contact page). Step by step, only the questions for the
   services picked, answers kept in sessionStorage. Sends ONE Web3Forms submission. Never asks for
   passwords, card numbers, or bank or tax numbers. */
(function(){
  var F=document.getElementById('intake-form');if(!F)return;
  var cfg=window.ND_FORMS||{};
  var EMAIL=cfg.contactEmail||'hello@neighborsdigital.com';
  var ENDPOINT=cfg.web3Endpoint||'https://api.web3forms.com/submit',KEY=cfg.web3AccessKey||'';
  var SKEY='ndintake.v1',PKEY='ndintake.prefill';
  var me=document.querySelector('script[data-nd-intake]');var ROOT=(me&&me.getAttribute('data-nd-intake'))||'../';
  var SVC={website:'Website',google:'Google profile',ordering:'Ordering/catering',delivery:'Uber Eats/DoorDash',ai:'AI chat/booking',inventory:'Inventory',access:'Accessibility/speed',unsure:'Not sure'};
  var SVC_ORDER=['website','google','ordering','delivery','ai','inventory','access','unsure'];
  var TITLES={business:'Your business',contact:'How to reach you',needs:'What you need',website:'Website details',google:'Google profile details',orders:'Ordering and delivery apps',ai:'AI chat or booking',inventory:'Inventory',finish:'Photos, consent and review'};
  var st=load()||{step:'business',v:{},from:''};
  if(!st.v)st.v={};
  var preNote=document.getElementById('ik-prefill');
  // Prefill from the chat assistant (only fills fields that are still empty).
  try{var pf=JSON.parse(sessionStorage.getItem(PKEY)||'null');
    if(pf){sessionStorage.removeItem(PKEY);var used=false;
      ['business_name','contact_name','email','business_phone','links','message'].forEach(function(k){if(pf[k]&&!st.v[k]){st.v[k]=String(pf[k]).slice(0,600);used=true;}});
      if(pf.services&&pf.services.length&&!(st.v.services&&st.v.services.length)){st.v.services=pf.services.filter(function(s){return SVC[s];});used=true;}
      if(used){st.from='chat';st.step='business';if(preNote)preNote.hidden=false;}
      save();}}catch(e){}

  function save(){try{sessionStorage.setItem(SKEY,JSON.stringify(st));}catch(e){}}
  function load(){try{return JSON.parse(sessionStorage.getItem(SKEY)||'null');}catch(e){return null;}}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function svcs(){return (st.v.services||[]).filter(function(s){return SVC[s];});}
  function has(s){return svcs().indexOf(s)>-1;}
  function steps(){var a=['business','contact','needs'];if(has('website'))a.push('website');if(has('google'))a.push('google');
    if(has('ordering')||has('delivery'))a.push('orders');if(has('ai'))a.push('ai');if(has('inventory'))a.push('inventory');a.push('finish');return a;}
  function val(k){var x=st.v[k];return x==null?'':x;}

  var PANELS={};F.querySelectorAll('[data-step]').forEach(function(p){PANELS[p.getAttribute('data-step')]=p;});
  var BAR=document.getElementById('ik-bar'),BARFILL=document.getElementById('ik-barfill'),STEPTXT=document.getElementById('ik-steptext'),ERRS=document.getElementById('ik-errors'),STATUS=document.getElementById('ik-status');
  var BACK=document.getElementById('ik-back'),NEXT=document.getElementById('ik-next'),SEND=document.getElementById('ik-send');

  // ---------- read / write fields ----------
  function readAll(){
    F.querySelectorAll('[data-k]').forEach(function(el){
      var k=el.getAttribute('data-k');
      if(el.name==='services'||el.name==='ord_apps'){return;}
      if(el.type==='checkbox'){st.v[k]=el.checked;return;}
      if(el.type==='radio'){if(el.checked)st.v[k]=el.value;return;}
      st.v[k]=el.value;
    });
    var s=[];F.querySelectorAll('input[name="services"]:checked').forEach(function(el){s.push(el.value);});
    st.v.services=SVC_ORDER.filter(function(x){return s.indexOf(x)>-1;});
    var ap=[];F.querySelectorAll('input[name="ord_apps"]:checked').forEach(function(el){ap.push(el.value);});st.v.ord_apps=ap;
    save();
  }
  function writeAll(){
    F.querySelectorAll('[data-k]').forEach(function(el){
      var k=el.getAttribute('data-k');
      if(el.type==='checkbox'){el.checked=!!st.v[k];return;}
      if(el.type==='radio'){el.checked=st.v[k]===el.value;return;}
      el.value=val(k);
    });
    F.querySelectorAll('input[name="services"]').forEach(function(el){el.checked=has(el.value);});
    syncDeps();
  }
  function syncDeps(){
    var addr=F.querySelector('#ik-address');if(addr){var off=!!st.v.online_only;addr.disabled=off;addr.closest('.ik-f').classList.toggle('is-off',off);if(off)addr.value='';else addr.value=val('address');}
    var both=has('ordering')&&has('delivery');
    F.querySelectorAll('[data-when]').forEach(function(el){var w=el.getAttribute('data-when');var on=w==='delivery'?has('delivery'):w==='both'?both:w==='ordering'?has('ordering'):true;el.hidden=!on;});
  }

  // ---------- validation ----------
  function emailOk(s){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);}
  function phoneOk(s){return (String(s).match(/\d/g)||[]).length>=7;}
  var SENS=/\b(password|passcode|social security|ssn|routing number|account number|bank account|card number|cvv|cvc)\b/i;
  function luhn(d){var s=0,alt=false;for(var i=d.length-1;i>=0;i--){var n=+d[i];if(alt){n*=2;if(n>9)n-=9;}s+=n;alt=!alt;}return s%10===0;}
  function sensitive(t){t=String(t||'');if(SENS.test(t))return true;if(/\b\d{3}-\d{2}-\d{4}\b/.test(t))return true;var m=t.match(/(?:\d[ -]?){13,19}/g)||[];for(var i=0;i<m.length;i++){var d=m[i].replace(/\D/g,'');if(d.length>=13&&d.length<=19&&luhn(d))return true;}return false;}
  var SENS_MSG='Please remove any password, card, bank or ID number. We never need them on this form; if a login is ever needed, we will arrange it securely on a call.';
  function fieldEl(k){return F.querySelector('[data-k="'+k+'"]')||F.querySelector('[name="'+k+'"]');}
  function validate(step){
    var e=[],v=st.v;
    function need(k,msg,ok){var x=String(val(k)).trim();if(!x||(ok&&!ok(x)))e.push([k,msg]);}
    if(step==='business'){
      need('business_name','Enter your business name.');
      if(!v.online_only)need('address','Enter the business address, or tick "Online or mobile only".');
      need('hours','Enter your opening hours (or "by appointment").');
      need('business_phone','Enter the business phone number.',phoneOk);
    }
    if(step==='contact'){
      need('contact_name','Enter your name.');
      need('email','Enter an email address we can reply to.',emailOk);
      if(!v.contact_pref)e.push(['contact_pref','Choose how you prefer to be contacted.']);
    }
    if(step==='needs'){
      if(!String(val('links')).trim()&&!v.no_links)e.push(['links','Add your website or social links, or tick "None yet".']);
      if(!svcs().length)e.push(['services','Pick at least one option. "Not sure" is fine.']);
    }
    if(step==='finish'){
      if(!v.photos)e.push(['photos','Choose how you would like to share your logo and photos.']);
      if(!v.consent)e.push(['consent','Please tick the box to agree before sending.']);
    }
    // sensitive data check on every text field in this step
    var p=PANELS[step];if(p)p.querySelectorAll('input[type=text],input[type=tel],input[type=email],input[type=url],textarea,input:not([type])').forEach(function(el){
      if(sensitive(el.value))e.push([el.getAttribute('data-k')||el.name,SENS_MSG]);});
    return e;
  }
  function clearErrors(){ERRS.hidden=true;ERRS.innerHTML='';F.querySelectorAll('[aria-invalid=true]').forEach(function(el){el.removeAttribute('aria-invalid');});}
  function showErrors(list){
    ERRS.innerHTML='<p><strong>Please check '+(list.length===1?'this':'these '+list.length)+':</strong></p><ul>'+list.map(function(x,i){return '<li><a href="#" data-focus="'+esc(x[0])+'">'+esc(x[1])+'</a></li>';}).join('')+'</ul>';
    ERRS.hidden=false;
    list.forEach(function(x){var el=fieldEl(x[0]);if(el){if(el.type==='radio'||el.type==='checkbox'){F.querySelectorAll('[name="'+(el.name||'')+'"]').forEach(function(r){r.setAttribute('aria-invalid','true');});}else el.setAttribute('aria-invalid','true');}});
    ERRS.focus();
  }
  ERRS.addEventListener('click',function(ev){var a=ev.target.closest('[data-focus]');if(!a)return;ev.preventDefault();var el=fieldEl(a.getAttribute('data-focus'));if(el){if(el.disabled)el=F.querySelector('#ik-online');el.focus();}});

  // ---------- navigation ----------
  function show(step,focus){
    var a=steps();if(a.indexOf(step)<0)step=a[0];st.step=step;save();
    Object.keys(PANELS).forEach(function(k){PANELS[k].hidden=k!==step;});
    var i=a.indexOf(step),n=a.length;
    STEPTXT.textContent='Step '+(i+1)+' of '+n+': '+TITLES[step];
    BAR.setAttribute('aria-valuemax',n);BAR.setAttribute('aria-valuenow',i+1);BAR.setAttribute('aria-valuetext','Step '+(i+1)+' of '+n);
    BARFILL.style.width=Math.round((i+1)/n*100)+'%';
    BACK.hidden=i===0;NEXT.hidden=step==='finish';SEND.hidden=step!=='finish';
    syncDeps();clearErrors();STATUS.textContent='';
    if(step==='finish')renderReview();
    if(step==='orders'){var h=document.getElementById('ik-orders-h');if(h)h.textContent=has('delivery')&&!has('ordering')?'Delivery app details':(has('ordering')&&!has('delivery')?'Ordering and catering details':'Ordering and delivery app details');}
    if(focus){var hd=PANELS[step].querySelector('h2');if(hd){hd.setAttribute('tabindex','-1');hd.focus({preventScroll:true});}var top=F.getBoundingClientRect().top+window.scrollY-90;if(window.scrollY>top)window.scrollTo({top:top,behavior:'auto'});}
  }
  NEXT.addEventListener('click',function(){readAll();var e=validate(st.step);if(e.length)return showErrors(e);var a=steps();show(a[a.indexOf(st.step)+1],true);});
  BACK.addEventListener('click',function(){readAll();var a=steps();var i=a.indexOf(st.step);show(a[Math.max(0,i-1)],true);});
  F.addEventListener('input',function(){readAll();if(st.step==='finish')renderReview();});
  F.addEventListener('change',function(ev){readAll();syncDeps();if(st.step==='finish')renderReview();});
  F.addEventListener('submit',function(ev){ev.preventDefault();if(st.step!=='finish'){NEXT.click();return;}submit();});
  F.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&ev.target.tagName!=='TEXTAREA'&&ev.target.type!=='submit'&&ev.target.tagName!=='BUTTON'){ev.preventDefault();if(st.step!=='finish')NEXT.click();}});

  // ---------- review + payload ----------
  function yn(x){return x?'Yes':'No';}
  function groups(){
    var v=st.v,g=[];
    var b=[['Business name',v.business_name],['Address',v.online_only?'Online or mobile only':v.address],['Hours',v.hours],['Business phone',v.business_phone]];
    g.push(['Business',b]);
    g.push(['Contact',[['Contact name',v.contact_name],['Email',v.email],['Best time to call',v.best_time||'Not given'],['Preferred contact method',v.contact_pref||'Not given']]]);
    g.push(['Current presence and goals',[['Website and social links',v.no_links?'None yet':v.links],['Services wanted',svcs().map(function(s){return SVC[s];}).join(', ')],['Deadline',v.deadline||'Not given']]]);
    if(has('website'))g.push(['Website',[['Pages wanted',v.web_pages],['Services or menu with prices',v.web_menu],['Sites they like',v.web_likes],['Owns a domain',v.web_domain_owns],['Domain name they own',v.web_domain_name],['Domain name they want',v.web_domain_want]]]);
    if(has('google'))g.push(['Google profile',[['Already has a Google profile',v.gbp_has],['Business category',v.gbp_category],['Service area',v.gbp_area]]]);
    if(has('ordering')||has('delivery')){var o=[['Menu with prices',v.ord_menu]];if(has('ordering'))o.push(['Pickup, delivery or both',v.ord_mode]);o.push(['Usual prep time',v.ord_prep]);if(has('delivery'))o.push(['Delivery apps',(v.ord_apps||[]).join(', ')+(v.ord_apps_other?' '+v.ord_apps_other:'')]);o.push(['Has Stripe or Square',v.ord_pay]);g.push(['Ordering and delivery apps',o]);}
    if(has('ai'))g.push(['AI chat or booking',[['Top customer questions and answers',v.ai_faq],['Booking calendar used',v.ai_calendar],['Where leads should go',v.ai_leads]]]);
    if(has('inventory'))g.push(['Inventory',[['What they sell',v.inv_what],['About how many items',v.inv_count],['POS system',v.inv_pos],['Suppliers',v.inv_suppliers],['How often they reorder',v.inv_freq]]]);
    g.push(['Photos and decisions',[['Logo and photos',v.photos],['Decision-maker or payer',v.decision_maker||'Same person'],['Anything else',v.message]]]);
    g.push(['Consent',[['Agreed to quote terms, no charge before written quote, and use of photos and public info',yn(v.consent)]]]);
    return g;
  }
  function renderReview(){
    var R=document.getElementById('ik-review');if(!R)return;
    R.innerHTML=groups().map(function(g,gi){return '<div class="ik-rg"><h3>'+esc(g[0])+'</h3><dl>'+g[1].map(function(r){var x=String(r[1]==null?'':r[1]).trim();return '<dt>'+esc(r[0])+'</dt><dd'+(x?'':' class="ik-empty"')+'>'+(x?esc(x).replace(/\n/g,'<br>'):'Not given')+'</dd>';}).join('')+'</dl></div>';}).join('');
  }
  function payload(){
    var v=st.v,svc=svcs().map(function(s){return SVC[s];}).join(', ');
    var test=/\bTEST\b/.test([v.business_name,v.contact_name,v.message].join(' '));
    var p={access_key:KEY,botcheck:'',subject:(test?'TEST · ':'')+'New intake: '+String(v.business_name).trim()+' ('+svc+')',from_name:'Neighbors Digital intake form',
      replyto:String(v.email).trim(),name:String(v.contact_name).trim(),email:String(v.email).trim(),
      lead_source:st.from==='chat'?'Intake form (started in chat)':'Intake form (contact page)',page:location.pathname};
    groups().forEach(function(g,gi){g[1].forEach(function(r){var x=String(r[1]==null?'':r[1]).trim();p[(gi+1)+'. '+g[0]+' | '+r[0]]=x||'Not given';});});
    return p;
  }
  function submit(){
    readAll();
    if(F.querySelector('[name=botcheck]')&&F.querySelector('[name=botcheck]').checked)return;
    var a=steps();
    for(var i=0;i<a.length;i++){var e=validate(a[i]);if(e.length){if(a[i]!==st.step)show(a[i],false);return showErrors(e);}}
    var p=payload();SEND.disabled=true;STATUS.className='status';STATUS.textContent='Sending…';
    fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(p)})
      .then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok||j.success===false)throw new Error(j.message||'failed');});})
      .then(function(){try{sessionStorage.removeItem(SKEY);}catch(e){}window.location.href=ROOT+'thanks/';})
      .catch(function(){SEND.disabled=false;STATUS.className='status err';STATUS.textContent='Sorry, that did not go through. Your answers are still here, so you can try again, or email '+EMAIL+'.';});
  }

  // order apps checkboxes stored as array
  function restoreApps(){var a=st.v.ord_apps||[];F.querySelectorAll('input[name="ord_apps"]').forEach(function(el){el.checked=a.indexOf(el.value)>-1;});}

  var reset=document.getElementById('ik-reset');if(reset)reset.addEventListener('click',function(){st={step:'business',v:{},from:''};save();F.reset();writeAll();restoreApps();show('business',true);});

  writeAll();restoreApps();
  show(st.step||'business',false);
  F.classList.add('is-ready');
  window.NDIntake={state:function(){return st;},payload:payload,steps:steps};
})();
