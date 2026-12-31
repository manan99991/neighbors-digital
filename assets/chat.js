/* Neighbors Digital website assistant (client-side, no paid backend). Answers common questions from a built-in
   knowledge base, collects an intake request and delivers it through Web3Forms. It never quotes final prices,
   promises rankings, takes payments or asks for sensitive information. */
(function(){
  if(window.__ndChat)return;window.__ndChat=1;
  var cfg=window.ND_FORMS||{};
  var EMAIL=cfg.contactEmail||'hello@neighborsdigital.com',PHONE='(331) 328-8339',TEL='+13313288339';
  var ENDPOINT=cfg.web3Endpoint||'https://api.web3forms.com/submit',KEY=cfg.web3AccessKey||'';
  var me=document.querySelector('script[data-nd-root]');var ROOT=(me&&me.getAttribute('data-nd-root'))||'/';
  var SKEY='ndchat.v1';
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function link(path,label){return '<a href="'+ROOT+path+'">'+label+'</a>';}
  var mail='<a href="mailto:'+EMAIL+'">'+EMAIL+'</a>',tel='<a href="tel:'+TEL+'">'+PHONE+'</a>';
  var CAVEAT=' That is a starting price for a typical small business. Your exact price comes in writing after the free audit, before any work starts, with no obligation.';
  var KB=[
    {id:'sensitive',re:null},
    {id:'bot',re:/\b(are you (a )?(bot|robot|real|human|ai)|is this (a )?(bot|real|person|ai)|who am i (talking|speaking)|automated)\b/i,
     a:'I am an automated assistant for Neighbors Digital, available any time. I can answer common questions and take down your request. The Neighbors Digital team reads every request and replies on business days.'},
    {id:'human',re:/\b(human|real person|talk to (someone|manan|a person)|speak (to|with)|call (me|you)|manan)\b/i,
     a:'We read every request. The fastest way to reach us is to leave your details here (it takes about a minute), call '+tel+', or email '+mail+'.',chips:['Start a request','Send a message']},
    {id:'payment',re:/\b(pay (you|now|online|by card|upfront|up front)|payment|payments|invoice|deposit|credit card|venmo|zelle|paypal|charge me|billing)\b/i,
     a:'I cannot take payments in this chat, and nothing is owed for the free audit. Payment only comes up after you approve a written quote, and the quote spells out how it works.'},
    {id:'ranking',re:/\b(guarantee|promise|rank|ranking|first page|page one|#1|number one|top of google|seo results?)\b/i,
     a:'Honest answer: no one can promise a Google ranking, and we will not. What we can do is make sure your listing and pages are complete, accurate and written for the searches your customers really use, then show you how to check the results yourself.'},
    {id:'prices',re:/\b(price|prices|pricing|cost|costs|how much|rates?|fee|fees|cheap|expensive|budget|quote|estimate)\b/i,
     a:'Starting prices:<ul><li>Website: from $200 one-time, plus about $20 a year, registered in your name, optional website care $25 a month</li><li>Google Business Profile and local search: from $100, optional upkeep from $50 a month</li><li>Online ordering and catering: from $150 for a catering form, from $400 for pickup ordering pages, optional ordering page upkeep $25 a month</li><li>Uber Eats or DoorDash listing help: from $150 per app, optional delivery-app upkeep $25 a month per app</li><li>AI chat or booking assistant: from $400, optional $49 a month</li><li>Inventory and reorder tools: from $300, optional $35 a month</li><li>Accessibility and speed fixes: from $200, with a free audit</li></ul>Every monthly option is optional. These are starting prices for a typical small business. Your exact price comes in writing after the free audit, before any work starts, with no obligation. Public-sector work is quoted through your own procurement process.',chips:['How does the free audit work?','Start a request']},
    {id:'website',re:/\b(website|web site|site|webpage|redesign|domain|landing page)\b/i,
     a:'A website that looks good on a phone, loads fast and shows what you offer, when you are open and how to reach you, built around your own photos and words. Websites start from $200 one-time, plus about $20 a year, registered in your name. Optional website care is $25 a month, covering hosting, security and uptime checks, and up to 2 small edits a month. Bigger changes are quoted separately.'+CAVEAT,chips:['Start a request','See all services']},
    {id:'google',re:/\b(google|business profile|gbp|maps|local seo|seo|search|listing|reviews?)\b/i,
     a:'Google Business Profile and local search setup: accurate categories, hours and photos, pages written for the searches your customers use, and the same name, phone and hours everywhere. From $100 one-time, with optional upkeep from $50 a month.'+CAVEAT},
    {id:'delivery',re:/\b(uber ?eats|doordash|door dash|grubhub|delivery app|delivery)\b/i,
     a:'Uber Eats and DoorDash listing help: menu, photos and hours set up correctly and matching your website and Google, while keeping your own ordering link in front of regular customers. From $150 per app, with optional delivery-app upkeep at $25 a month per app. Commissions are set by the apps themselves.'+CAVEAT},
    {id:'ordering',re:/\b(order(ing)?|online order|pickup|pick-up|catering|menu)\b/i,
     a:'Online ordering and catering forms on your own website, so orders from customers who already know you come straight to you. A catering request form starts from $150, and pickup ordering pages from $400. Optional ordering page upkeep is $25 a month. Card fees are set by your payment provider.'+CAVEAT},
    {id:'ai',re:/\b(ai|chat ?bot|chat|assistant|booking|appointments?|schedul\w*|reservations?)\b/i,
     a:'An AI chat or booking assistant answers common questions and takes bookings or requests around the clock, like the one you are using now. From $400, plus an optional $49 a month.'+CAVEAT},
    {id:'inventory',re:/\b(inventory|stock|reorder|re-order|supplies|liquor|pos)\b/i,
     a:'Simple inventory and reorder tools: a low-stock list that flags what to reorder before the weekend rush, kept on a phone or a shared sheet. From $300, plus an optional $35 a month.'+CAVEAT},
    {id:'access',re:/\b(accessib\w*|ada|wcag|screen reader|speed|slow|lighthouse|fast)\b/i,
     a:'Accessibility and speed fixes: WCAG 2.1 checks and Google\'s free Lighthouse test, then fixes for contrast, image descriptions, headings, forms and keyboard use, plus faster loading on phones. You get a before and after score. From $200, and the first check is free.'+CAVEAT},
    {id:'public',re:/\b(library|village|township|park district|fire|fpd|municipal|government|public sector|procurement|rfp|bid|board|foia)\b/i,
     a:'For libraries, villages, townships, park districts and fire districts anywhere in the U.S., we follow your purchasing process: vendor registration, written quotes and board approval where required. Work can start small, such as a single accessibility review or one form. Neighbors Digital is an independent small business and is not affiliated with any government body. More on the '+link('public-sector/','public sector page')+'.',chips:['Start a request']},
    {id:'audit',re:/\b(audit|free|review my|look at my|assessment|check my)\b/i,
     a:'The free audit: tell me a little about your business, and we look at your website, Google listing and how customers order or book. Within 1 to 2 business days we send a short written summary of what we found and what would help most. It is free, with no obligation.',chips:['Start a request']},
    {id:'time',re:/\b(how long|timeline|turnaround|when can|how soon|weeks?|days?|fast can)\b/i,
     a:'The free audit summary usually arrives within 1 to 2 business days. Many small projects take from a few days to about two weeks once we have your details and photos. Your written quote states the timeline before anything starts.'},
    {id:'area',re:/\b(where|area|located|location|near|local|plainfield|naperville|aurora|bolingbrook|joliet|oswego|romeoville|shorewood|montgomery|county|zip)\b/i,
     a:'Neighbors Digital works with small businesses, libraries and public bodies anywhere in the United States. Everything happens remotely, by phone, video or email.'},
    {id:'meet',re:/\b(meet|in person|in-person|stop by|visit|coffee|face to face)\b/i,
     a:'Yes, by phone or video. We are happy to talk by phone or video call, wherever you are in the U.S. Leave your details and the best time to reach you, and we will set it up.',chips:['Start a request']},
    {id:'own',re:/\b(own|ownership|who owns|my domain|contract|lock|cancel)\b/i,
     a:'Your website, domain, listings and data stay in your name. Monthly options can be stopped, and we document what we build so you or another vendor can maintain it.'},
    {id:'privacy',re:/\b(privacy|data|personal info|information safe|sell my)\b/i,
     a:'Your details are used only to reply to you and, if you become a customer, to do the work you ask for. Nothing is sold or shared for marketing. Chat messages are sent to an AI service (Cloudflare Workers AI) to write the reply, so please do not share sensitive details in the chat. See the '+link('privacy/','privacy note')+'.'},
    {id:'hours',re:/\b(hours|open|when are you|available|weekend|24\/7)\b/i,
     a:'This assistant is here any time. We reply on business days, usually within one business day.'},
    {id:'examples',re:/\b(example|examples|portfolio|work|samples?|clients?|before and after)\b/i,
     a:'You can see concept before-and-after examples on the '+link('work/','examples page')+'. They are concepts for fictional businesses, not client work.'},
    {id:'contact',re:/\b(email|phone|number|contact|reach)\b/i,
     a:'You can call '+tel+' or email '+mail+'. Or leave your details here and we will reply by email.',chips:['Start a request','Send a message']},
    {id:'services',re:/\b(services?|what do you do|what can you|offer|help with|options)\b/i,
     a:'Neighbors Digital helps with: modern websites, Google Business Profile and local search, online ordering and catering forms, Uber Eats and DoorDash listings, AI chat and booking assistants, simple inventory and reorder tools, and accessibility and speed fixes. Want prices, or should I start a free audit request?',chips:['Prices','Start a request']},
    {id:'thanks',re:/^(thanks?|thank you|thx|ok(ay)?|great|cool|got it|bye|goodbye)\b/i,a:'You are welcome. If anything else comes up, I am here.'},
    {id:'hello',re:/^(hi|hello|hey|good (morning|afternoon|evening)|yo|hola)\b/i,a:'Hello! What can I help you with today?'}
  ];
  var SENS=/\b(password|passcode|pin number|social security|ssn|routing number|account number|bank account|card number|cvv|cvc|expiration date)\b/i;
  function luhn(d){var s=0,alt=false;for(var i=d.length-1;i>=0;i--){var n=+d[i];if(alt){n*=2;if(n>9)n-=9;}s+=n;alt=!alt;}return s%10===0;}
  function sensitive(t){if(SENS.test(t))return true;if(/\b\d{3}-\d{2}-\d{4}\b/.test(t))return true;var m=t.match(/(?:\d[ -]?){13,19}/g)||[];for(var i=0;i<m.length;i++){var d=m[i].replace(/\D/g,'');if(d.length>=13&&d.length<=19&&luhn(d))return true;}return false;}
  var SENS_MSG='For your safety, please do not share payment card numbers, passwords, bank or ID numbers here. I removed that message. Neighbors Digital never asks for them by chat or email.';
  function answer(t){
    var hit={};KB.forEach(function(k){if(k.re){var m=t.match(new RegExp(k.re.source,'gi'));if(m)hit[k.id]=m.length;}});
    function get(id){return KB.filter(function(x){return x.id===id;})[0];}
    var first=['bot','payment','ranking','public','human'];
    for(var i=0;i<first.length;i++)if(hit[first[i]])return get(first[i]);
    var svc=['delivery','ordering','inventory','access','ai','google','website'],b=null,bs=0;
    for(var j=0;j<svc.length;j++)if((hit[svc[j]]||0)>bs){bs=hit[svc[j]];b=svc[j];}
    if(b)return get(b);
    if(hit.prices)return get('prices');
    var best=null;bs=0;for(var id in hit)if(hit[id]>bs){bs=hit[id];best=id;}
    return best?get(best):null;
  }
  var NEEDS=['A new or better website','Google listing and local search','Online ordering or catering','Delivery app listings','AI chat or booking assistant','Inventory and reorders','Accessibility or speed fixes','Public sector project'];
  var STEPS=[
    {k:'name',q:'Great. What is your name?',req:true},
    {k:'organization',q:'Thanks, {name}. What is the name of your business or organization?',req:true},
    {k:'email',q:'What email should we reply to?',req:true,email:true},
    {k:'phone',q:'A phone number, if you would like a call back? (optional)',skip:true},
    {k:'website',q:'Do you have a current website or Facebook page? Paste the link, or skip. (optional)',skip:true},
    {k:'needs',q:'What would you like help with? Tap any that fit, then tap Done, or just type it.',multi:NEEDS},
    {k:'message',q:'Anything else we should know? (optional)',skip:true},
    {k:'best_time',q:'When is the best time to reach you?',chips:['Weekday mornings','Weekday afternoons','Evenings','Any time']}
  ];
  var st=load()||{log:[],mode:'chat',step:-1,lead:{},open:false,picked:[]};
  function save(){try{sessionStorage.setItem(SKEY,JSON.stringify(st));}catch(e){}}
  function load(){try{return JSON.parse(sessionStorage.getItem(SKEY)||'null');}catch(e){return null;}}

  // ---------- DOM ----------
  var wrap=document.createElement('div');wrap.className='ndc';
  wrap.innerHTML='<button type="button" class="ndc-launch" aria-expanded="false" aria-controls="ndc-panel"><svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 6.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm5 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm5 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/></svg><span>Questions? Chat</span></button>'+
  '<div id="ndc-panel" class="ndc-panel" role="dialog" aria-modal="false" aria-labelledby="ndc-title" hidden>'+
    '<div class="ndc-head"><div><h2 id="ndc-title">Neighbors Digital</h2><p>Automated assistant, here 24/7. We reply on business days.</p></div><button type="button" class="ndc-x" aria-label="Close chat">&times;</button></div>'+
    '<div class="ndc-tabs" role="group" aria-label="Choose"><button type="button" data-mode="chat" aria-pressed="true">Chat</button><button type="button" data-mode="message" aria-pressed="false">Send us a message</button></div>'+
    '<div class="ndc-chat"><div class="ndc-log" role="log" aria-live="polite" aria-label="Conversation" tabindex="0"></div><div class="ndc-chips"></div>'+
      '<form class="ndc-in" novalidate><label for="ndc-text" class="ndc-sr">Type your message</label><input id="ndc-text" autocomplete="off" maxlength="600" placeholder="Type your question…"><button type="submit">Send</button></form></div>'+
    '<form class="ndc-msg" novalidate hidden><p class="ndc-note">A quick note goes straight to our team. We reply by email, usually within one business day.</p>'+
      '<label for="ndm-name">Your name</label><input id="ndm-name" name="name" autocomplete="name" required maxlength="80">'+
      '<label for="ndm-email">Email</label><input id="ndm-email" name="email" type="email" autocomplete="email" required maxlength="120">'+
      '<label for="ndm-text">Message</label><textarea id="ndm-text" name="message" required maxlength="2000" rows="4"></textarea>'+
      '<div class="ndc-hp" aria-hidden="true"><label for="ndm-bot">Leave empty</label><input id="ndm-bot" type="checkbox" name="botcheck" tabindex="-1"></div>'+
      '<p class="ndc-fine">Used only to reply to you. Please do not include payment or password details. '+link('privacy/','Privacy note')+'.</p>'+
      '<button type="submit" class="ndc-send">Send message</button><p class="ndc-status" role="status" aria-live="polite"></p></form>'+
  '</div>';
  document.body.appendChild(wrap);
  var L=wrap.querySelector('.ndc-launch'),P=wrap.querySelector('.ndc-panel'),LOG=wrap.querySelector('.ndc-log'),CH=wrap.querySelector('.ndc-chips'),
      IN=wrap.querySelector('#ndc-text'),FIN=wrap.querySelector('.ndc-in'),FM=wrap.querySelector('.ndc-msg'),CV=wrap.querySelector('.ndc-chat'),MS=wrap.querySelector('.ndc-status');

  function add(who,html,noSave){var d=document.createElement('div');d.className='ndc-m ndc-'+who;
    d.innerHTML=(who==='bot'?'<span class="ndc-sr">Assistant: </span>':'<span class="ndc-sr">You: </span>')+html;LOG.appendChild(d);LOG.scrollTop=LOG.scrollHeight;
    if(!noSave){st.log.push([who,html]);if(st.log.length>60)st.log.shift();save();}}
  // Spanish sessions show every chip and button in Spanish. Clicks still send the English value, so the logic is unchanged.
  var ES_CHIPS={'Cancel request':'Cancelar solicitud','Done':'Listo','Skip':'Omitir','Start a request':'Iniciar una solicitud','Continue my request':'Continuar mi solicitud',
    'Send a message':'Enviar un mensaje','Prices':'Precios','How does the free audit work?':'¿Cómo funciona la auditoría gratuita?','See all services':'Ver todos los servicios',
    'Open the request form':'Abrir el formulario de solicitud','Start over':'Empezar de nuevo','Send it':'Enviar',
    'Website':'Sitio web','Google profile':'Perfil de Google','Ordering/catering':'Pedidos/catering','AI chat/booking':'Chat con IA/reservas','Inventory':'Inventario','Accessibility/speed':'Accesibilidad/velocidad','Not sure':'No estoy seguro',
    'A new or better website':'Un sitio web nuevo o mejor','Google listing and local search':'Perfil de Google y búsqueda local','Online ordering or catering':'Pedidos en línea o catering','Delivery app listings':'Listados en apps de entrega',
    'AI chat or booking assistant':'Asistente de chat o reservas con IA','Inventory and reorders':'Inventario y reposición','Accessibility or speed fixes':'Mejoras de accesibilidad o velocidad','Public sector project':'Proyecto del sector público',
    'Weekday mornings':'Mañanas entre semana','Weekday afternoons':'Tardes entre semana','Evenings':'Noches','Any time':'Cualquier hora'};
  var ES_CHIP_REV={};Object.keys(ES_CHIPS).forEach(function(k){ES_CHIP_REV[ES_CHIPS[k].toLowerCase()]=k;});
  ES_CHIP_REV['saltar']='Skip';ES_CHIP_REV['terminado']='Done';ES_CHIP_REV['comenzar una solicitud']='Start a request';ES_CHIP_REV['empezar una solicitud']='Start a request';
  function esOn(){return st.lang==='es';}
  function userShown(t){return esOn()&&ES_CHIPS[t]||t;}
  function chipLabel(c){return esOn()&&ES_CHIPS[c]||c;}
  function chips(list){CH.innerHTML='';(list||[]).forEach(function(c){var b=document.createElement('button');b.type='button';b.setAttribute('data-chip',c);b.textContent=chipLabel(c);b.addEventListener('click',function(){handle(c,true);});CH.appendChild(b);});applyLang();}
  // Chat window buttons, tabs, placeholder and labels.
  var UI_TXT=[['.ndc-launch span','Questions? Chat','¿Preguntas? Chatee'],['.ndc-head p','Automated assistant, here 24/7. We reply on business days.','Asistente automático, disponible 24/7. Respondemos en días hábiles.'],
    ['.ndc-tabs button[data-mode="chat"]','Chat','Chat'],['.ndc-tabs button[data-mode="message"]','Send us a message','Envíenos un mensaje'],['.ndc-in button[type="submit"]','Send','Enviar'],
    ['.ndc-msg .ndc-note','A quick note goes straight to our team. We reply by email, usually within one business day.','Una nota breve llega directo a nuestro equipo. Respondemos por correo, normalmente en un día hábil.'],
    ['label[for="ndm-name"]','Your name','Su nombre'],['label[for="ndm-email"]','Email','Correo electrónico'],['label[for="ndm-text"]','Message','Mensaje'],['.ndc-send','Send message','Enviar mensaje']];
  function applyLang(){var es=esOn();
    UI_TXT.forEach(function(x){var el=wrap.querySelector(x[0]);if(el)el.textContent=es?x[2]:x[1];});
    IN.placeholder=es?'Escriba su pregunta…':'Type your question…';
    var lab=wrap.querySelector('label[for="ndc-text"]');if(lab)lab.textContent=es?'Escriba su mensaje':'Type your message';
    var x=wrap.querySelector('.ndc-x');if(x)x.setAttribute('aria-label',es?'Cerrar el chat':'Close chat');
    wrap.querySelectorAll('.ndc-chips button').forEach(function(b){var c=b.getAttribute('data-chip');if(c)b.textContent=chipLabel(c);});
    P.setAttribute('lang',es?'es':'en');}
  function defaultChips(){chips(['Prices','How does the free audit work?','Start a request','Send a message']);}
  function greet(){add('bot','Hi! I am the Neighbors Digital assistant, an automated helper. I can answer questions about websites, Google listings, online ordering and more, or take down a free audit request for our team.');defaultChips();}
  function setMode(m){st.mode=m;save();var chat=m==='chat';CV.hidden=!chat;FM.hidden=chat;
    wrap.querySelectorAll('.ndc-tabs button').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-mode')===m?'true':'false');});
    (chat?IN:wrap.querySelector('#ndm-name')).focus();}
  function open(m){P.hidden=false;L.setAttribute('aria-expanded','true');wrap.classList.add('is-open');st.open=true;save();
    if(!LOG.children.length){if(st.log.length){st.log.forEach(function(x){add(x[0],x[1],true);});restoreChips();}else greet();}
    setMode(m||st.mode||'chat');}
  function close(){P.hidden=true;L.setAttribute('aria-expanded','false');wrap.classList.remove('is-open');st.open=false;save();L.focus();}
  function restoreChips(){if(st.paused&&st.step>=0)return resumeChips();if(st.chatIntake&&st.step>=0&&!st.paused){if(st.step<CHAT_STEPS.length)askChat(st.step,true);else handoff(true);return;}if(st.step>=0&&st.step<STEPS.length)ask(st.step,true);else if(st.step===STEPS.length)confirmLead(true);else defaultChips();}
  L.addEventListener('click',function(){P.hidden?open():close();});
  wrap.querySelector('.ndc-x').addEventListener('click',close);
  wrap.querySelectorAll('.ndc-tabs button').forEach(function(b){b.addEventListener('click',function(){setMode(b.getAttribute('data-mode'));});});
  P.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();close();}});
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-ndc]');if(a){e.preventDefault();open(a.getAttribute('data-ndc'));}});

  // ---------- intake ----------

  // ---------- intake answer checks ----------
  // Every typed intake answer is checked before it is accepted. Questions, requests, off-topic text and abuse pause the
  // intake and get a normal answer (AI with guardrails, or built-in), then the visitor can resume. Bad values are never echoed.
  var IG={
    es:/[¿¡ñáéíóú]|\b(hola|necesito|quiero|cu[aá]nto|c[oó]mo|qu[eé]|puede|pueden|ustedes|negocio|nombre|soy|me llamo|gracias|dinero|ayuda|tengo|busco|plata)\b/i,
    qStart:/^(how|what|whats|what's|why|where|when|which|who|can|could|do|does|did|is|are|will|would|should|may|cu[aá]nto|cu[aá]nta|c[oó]mo|qu[eé]|d[oó]nde|cu[aá]ndo|por qu[eé]|puede|pueden|tienen|hacen|ofrecen)\b/i,
    pron:/\b(you|your|i|we|it|my|our|a|an|the|this|that|there|much|many|usted|ustedes|mi|el|la|los|las|un|una|me|cost|price)\b/i,
    req:/\b(i need|i want|i'?d like|i would like|i'?m looking for|looking for|give me|send me|lend me|can i (get|have)|help me|show me|tell me|i have a question|necesito|quiero|dame|d[eé]me|busco|ay[uú]dame|pr[eé]stame|me pueden)\b/i,
    svc:/\b(web ?sites?|sites?|web|p[aá]gina|sitio|google|listing|seo|search|order|ordering|catering|pickup|menu|men[uú]|uber|doordash|delivery|ai|chat ?bot|chat|booking|book|appointments?|inventory|inventario|stock|reorder|accessib\w*|ada|wcag|speed|audit|quote|price|prices|cost|pricing|domain|hosting|app|apps|precio|precios|auditor[ií]a|pedidos|entrega|reservas)\b/i,
    abuse:/\b(fuck\w*|f\*ck|shit\w*|bitch\w*|asshole|bastard|idiots?|stupid|dumb|moron|sucks?|scam\w*|stfu|wtf|puta|pendej\w*|mierda|idiota|estafa\w*|cabr[oó]n)\b/i,
    money:/\b(dollars?|bucks|money|cash|loans?|bitcoin|crypto|lottery|dinero|d[oó]lares|pr[eé]stamo|plata)\b/i,
    junk:/\b(recipe|homework|poem|joke|weather|movie|lyrics|girlfriend|boyfriend|receta|tarea|chiste|clima)\b/i,
    stop:/^(i|me|my|mine|you|your|we|us|our|it|is|am|are|was|be|need|needs|want|wants|some|any|dollars?|money|cash|help|please|website|site|web|price|prices|cost|how|what|why|where|when|who|hi|hello|hey|hola|yes|no|nope|ok|okay|sure|thanks|thank|the|a|an|to|for|of|in|on|with|get|give|buy|sell|cancel|stop|skip|none|nothing|null|undefined|idk|dunno|business|company|necesito|quiero|dinero|ayuda|si|s[ií]|gracias|nombre|mi|yo|un|una|el|que|qu[eé]|lol|asdf)$/i
  };
  function igLang(t){return IG.es.test(t)?'es':'en';}
  function igMash(t){var l=t.toLowerCase(),w=l.replace(/[^a-záéíóúñü\s]/g,' ').split(/\s+/).filter(Boolean);if(!w.length)return true;
    if(/(.)\1{3,}/.test(l))return true;
    if(/^(asdf|qwer|zxcv|hjkl|sdfg|ghjk|lol|lmao|haha|hehe|xd|jaja|jeje)+$/.test(l.replace(/[\s!.]/g,'')))return true;
    return w.some(function(x){return x.length>=5&&!/[aeiouyáéíóú]/.test(x);});}
  // Keyboard-mash gibberish: keyboard rows, columns and zigzags (asdfgh, qwerty, qazwsx), and made-up vowel strings (uiyuy).
  // Short real names and acronyms (Bo's, KFC, CVS, Gyros) are left alone.
  var IG_ROWS=['qwertyuiop','asdfghjkl','zxcvbnm','poiuytrewq','lkjhgfdsa','mnbvcxz'];
  var IG_RUNS=['qaz','wsx','edc','rfv','tgb','yhn','ujm','zaq','xsw','cde','vfr','bgt','nhy','mju','qweasdzxc','plmoknijb','aqswde','zaqxsw','okmpl','ijnuhb'];
  var IG_REAL=/^(kfc|cvs|h&m|m&m|bn|bp|gym|gyros?|lynn|flynn|gwynn|mrs|mr|dr|st|jr|sr|by|my|why|shy|dry|fry|try|sky|spy|cry|gyms|sync|tryst|wry|pyx|styx|nyx|lynch|byrd|byron|sybil|cymbal|crypt|tryst|sylph|lymph|myths?|hymns?|wynne|flynn|bryce|clyde|psyche|xyz|tv|dj|dc|nyc|usa|uk|diy|hvac|llc|llp|dds|dmd|cpa|atm|suv|bbq|b&b|aaa|abc)$/;
  function igGib(t){var words=String(t).toLowerCase().replace(/[^a-záéíóúñü&\s]/g,' ').split(/\s+/).filter(Boolean);if(!words.length)return false;
    return words.some(function(w){var bare=w.replace(/&/g,'');if(IG_REAL.test(w)||IG_REAL.test(bare))return false;
      if(bare.length>=4&&IG_ROWS.some(function(r){return r.indexOf(bare)>-1;}))return true;
      if(bare.length>=5&&IG_RUNS.some(function(r){return r.indexOf(bare)>-1||bare.indexOf(r)>-1&&bare.length<=r.length+2&&/^(qaz|wsx|zaq|xsw)/.test(bare);}))return true;
      if(bare.length>=5&&/^[aeiouy]+$/.test(bare))return true;
      if(bare.length>=5&&/^(.)\1*$/.test(bare))return true;
      if(bare.length>=4&&/^(..?)\1+$/.test(bare)&&!/^(mama|papa|dada|nana|lala|coco|dodo|bobo|jojo|lolo|toto|meme|bebe|gaga|zaza|kiki|mimi|lili|riri|titi)$/.test(bare))return true;
      return false;});}
  function igName(t){var m=t.match(/^(?:(?:hi|hello|hey|hola)[,!.]?\s+)?(?:my name is|my name's|name's|i am|i'm|im|this is|it's|it is|me llamo|mi nombre es|soy)\s+(.+)$/i);return (m?m[1]:t).replace(/[.!,]+$/,'').trim();}
  function igIsQ(t){var n=t.split(/\s+/).length;return /\?\s*$/.test(t)||/^¿/.test(t)||(n>=3&&IG.qStart.test(t)&&IG.pron.test(t.replace(IG.qStart,'')));}
  // -> {ok:true,v:value} or {ok:false,kind:'question'|'offtopic'|'abuse'|'invalid'|'unsure'}
  function checkAnswer(k,t){
    if(IG.abuse.test(t))return {ok:false,kind:'abuse'};
    var q=igIsQ(t),svc=IG.svc.test(t);
    if(k==='message'){
      if(q)return {ok:false,kind:'question',keep:true};
      if((IG.money.test(t)||IG.junk.test(t))&&!svc)return {ok:false,kind:'offtopic'};
      if(t.length>3&&igMash(t))return {ok:false,kind:'invalid'};
      return {ok:true,v:t};}
    if(q)return {ok:false,kind:'question'};
    if(IG.req.test(t)||IG.junk.test(t)||(IG.money.test(t)&&k!=='organization'))return {ok:false,kind:svc?'question':'offtopic'};
    if(k==='name'){var v=igName(t),w=v.split(/\s+/);
      if(v.length<2||v.length>60||w.length>5||/[\d@_\/\\]|https?:|www\./i.test(v)||!/^[A-Za-zÀ-ÖØ-öø-ÿ'’.\- ]+$/.test(v)||igMash(v)||igGib(v))return {ok:false,kind:'invalid'};
      if(w.some(function(x){return IG.stop.test(x.replace(/[.'’]/g,''));}))return {ok:false,kind:'invalid'};
      if(w.length===1||v===v.toLowerCase())return {ok:false,kind:'unsure',v:v};
      return {ok:true,v:v};}
    if(k==='organization'){var w2=t.split(/\s+/);
      if(/^(?:(?:hi|hello|hey|hola|buenas(?: tardes| noches| d[i\u00ed]as)?)[,!.]?\s+)?(?:my name(?:'|\u2019)?s|my name is|name(?:'|\u2019)?s|i am|i(?:'|\u2019)m|im|this is|it(?:'|\u2019)s|me llamo|mi nombre es|yo soy|soy)\s+\S/i.test(t))return {ok:false,kind:'invalid',person:true};
      if(/^(none|n\/?a|no|not yet|just me|myself|no business|ninguno|ninguna|no tengo)\b/i.test(t)||/\b(don'?t have (one|a business)|no business yet|not yet)\b/i.test(t))return {ok:true,v:t};
      if(t.length<2||t.length>100||!/[A-Za-zÀ-ÿ0-9]/.test(t)||igMash(t)||igGib(t))return {ok:false,kind:'invalid'};
      if(w2.every(function(x){return IG.stop.test(x.replace(/[^\wáéíóúñ]/g,''));}))return {ok:false,kind:'invalid'};
      if((IG.money.test(t)&&w2.length>2)||w2.length>8||(/^(i|i'm|im|we|we're|my|our|it|this|that|yes|no|ok|so|well|um|just)\b/i.test(t)&&/\b(need|want|looking|would|like|have|am|is|are|was|do|can|got)\b/i.test(t)))return {ok:false,kind:'unsure'};
      return {ok:true,v:t};}
    if(k==='email'){var e=t.replace(/^mailto:/i,'').trim();if(/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(e))return {ok:true,v:e};return {ok:false,kind:'invalid'};}
    if(k==='phone'){var d=t.replace(/\D/g,''),lt=t.replace(/ext|x/gi,'').replace(/[^A-Za-z]/g,'');if(d.length>=10&&d.length<=15&&lt.length<=2)return {ok:true,v:t};return {ok:false,kind:'invalid'};}
    if(k==='website'){if(/\b(no|none|nope|don'?t have|do not have|not yet|no tengo|ninguno|ninguna)\b/i.test(t))return {ok:true,v:''};
      if(/^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(t)||/\b(facebook|fb\.com|instagram|yelp|linktr)\b/i.test(t))return {ok:true,v:t};return {ok:false,kind:'invalid'};}
    if(k==='needs'){if(svc||/\b(not sure|unsure|no s[eé]|everything|all of (it|them)|todo)\b/i.test(t))return {ok:true,v:t};if(igMash(t))return {ok:false,kind:'invalid'};return {ok:false,kind:'unsure'};}
    if(k==='best_time'){if(/\b(morning|mornings|afternoon|afternoons|evening|evenings|night|any ?time|anytime|weekday|weekdays|weekend|weekends|monday|tuesday|wednesday|thursday|friday|saturday|sunday|noon|lunch|am|pm|asap|today|tomorrow|ma[nñ]ana|ma[nñ]anas|tarde|tardes|noche|cualquier|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\b|\d/i.test(t))return {ok:true,v:t};if(igMash(t))return {ok:false,kind:'invalid'};return {ok:false,kind:'unsure'};}
    return {ok:true,v:t};}
  // Asks the chat worker to classify an answer the rules are unsure about. Falls back to accepting it.
  function igClassify(k,t,cb){var A=window.NDChatAI,url=A&&A.enabled&&A.enabled()&&A.workerUrl;
    if(!url||typeof fetch!=='function')return cb('ok');
    var done=false,timer=setTimeout(function(){fin('ok');},4500);function fin(v){if(done)return;done=true;clearTimeout(timer);cb(v);}
    fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',body:JSON.stringify({task:'classify',field:k,answer:t.slice(0,300)})})
      .then(function(r){return r.ok?r.json():null;}).then(function(j){var l=j&&j.label;fin(l==='QUESTION'?'question':l==='OFFTOPIC'?'offtopic':l==='INVALID'?'invalid':'ok');},function(){fin('ok');});}
  function vetAnswer(k,t,cb){var r=checkAnswer(k,t);if(r.ok||r.kind!=='unsure')return cb(r);
    add('bot','<span class="ndc-typing">One moment…</span>',true);var ty=LOG.lastElementChild;
    igClassify(k,t,function(res){if(ty&&ty.parentNode)ty.parentNode.removeChild(ty);cb(res==='ok'?{ok:true,v:r.v||t}:{ok:false,kind:res});});}
  var IG_RETRY={
    name:['Sorry, I did not catch your name. What is your first and last name? (Type "cancel" to stop.)','Perdón, no entendí su nombre. ¿Cuál es su nombre y apellido? (Escriba "cancel" para salir.)'],
    organization:['Sorry, I did not catch that. What is the name of your business or organization? If you do not have one yet, type "none".','Perdón, no entendí. ¿Cómo se llama su negocio u organización? Si todavía no tiene uno, escriba "none".'],
    email:['That email does not look quite right. Could you type it again, like name@example.com? We need it to reply.','Ese correo no parece correcto. ¿Puede escribirlo otra vez, por ejemplo nombre@ejemplo.com?'],
    phone:['Please type a phone number with the area code, like (555) 123-4567, or tap Skip.','Escriba un teléfono con código de área, por ejemplo (555) 123-4567, o toque Omitir.'],
    website:['Please paste a link like yourbusiness.com or your Facebook page, or tap Skip if you do not have one.','Pegue un enlace como sunegocio.com o su página de Facebook, o toque Omitir si no tiene.'],
    needs:['Sorry, I did not catch that. Tap any of the options, then Done, or tell me what you would like help with, for example "a website".','Perdón, no entendí. Toque una opción y luego Listo, o díganos con qué necesita ayuda, por ejemplo "una página web".'],
    message:['Sorry, I did not catch that. Anything else we should know? You can also tap Skip.','Perdón, no entendí. ¿Algo más que debamos saber? También puede tocar Omitir.'],
    best_time:['When is the best time to reach you? For example "weekday mornings", or tap an option.','¿Cuándo es mejor contactarle? Por ejemplo "mañanas entre semana", o toque una opción.']};
  var IG_OFF=['Sorry, that is not something we can help with. Neighbors Digital builds websites, Google listings, online ordering, delivery-app listings and simple AI and inventory tools for small businesses and public bodies. For anything else, call '+tel+' or use the '+link('contact/','free audit form')+'.',
    'Lo siento, eso no es algo en lo que podamos ayudar. Neighbors Digital crea sitios web, perfiles de Google, pedidos en línea, listados en apps de entrega y herramientas sencillas de IA e inventario para pequeños negocios. Para cualquier otra cosa, llame al '+tel+' o use el '+link('contact/','formulario de auditoría gratuita')+'.'];
  var IG_ABUSE=['I am sorry if something has been frustrating. I am an automated assistant and can help with websites, Google listings, ordering and similar tools. If you would rather talk to our team, call '+tel+' or use the '+link('contact/','free audit form')+'.',
    'Lamento si algo le ha causado molestia. Soy un asistente automático y puedo ayudar con sitios web, perfiles de Google, pedidos y herramientas similares. Si prefiere hablar con nuestro equipo, llame al '+tel+' o use el '+link('contact/','formulario')+'.'];
  var IG_UNSURE=['Good question. I cannot give you a full answer right now, but our team can: call '+tel+' or email '+mail+'.','Buena pregunta. Ahora no puedo darle una respuesta completa, pero nuestro equipo sí: llame al '+tel+' o escriba a '+mail+'.'];
  var IG_RESUME=['Whenever you are ready, tap "Continue my request" and I will pick up the audit questions where we left off.','Cuando quiera, toque "Continuar mi solicitud" y seguimos con las preguntas de la auditoría donde nos quedamos.'];
  var IG_QES={name:'Perfecto. ¿Cuál es su nombre?',organization:'Gracias, {name}. ¿Cómo se llama su negocio u organización?',email:'¿A qué correo electrónico le respondemos?',phone:'¿Un número de teléfono, si quiere que le llamemos? (opcional)',website:'¿Tiene un sitio web o página de Facebook? Pegue el enlace o toque Omitir. (opcional)',needs:'¿Con qué le gustaría recibir ayuda? Toque las opciones que apliquen y luego Listo, o escríbalo.',message:'¿Algo más que debamos saber? (opcional)',best_time:'¿Cuál es el mejor momento para contactarle?'};
  var IG_QES_CHAT={organization:'Con gusto. ¿Cómo se llama su negocio u organización?',name:'Gracias. ¿Cuál es su nombre?',email:'¿A qué correo electrónico le respondemos?',needs:'¿Con qué le gustaría recibir ayuda? Toque las opciones que apliquen y luego Listo.',message:'¿Algo más que debamos saber? (opcional)'};
  function igL(t){return (t&&igLang(t)==='es')||st.lang==='es'?'es':'en';}
  // Keeps the visitor's language for the rest of the intake once they write in Spanish (or switch back to clear English).
  function igTrack(t){if(igLang(t)==='es')st.lang='es';else if(/\b(the|is|are|what|how|please|my|your|thanks|want|need)\b/i.test(t)&&t.split(/\s+/).length>=3)st.lang='en';save();}
  // Mid-intake AI answers: drop sentences that send the visitor to "Start a request" (they are already in it).
  function igTrimAi(r){var out=String(r).split(/(?<=[.!?])\s+/).filter(function(x){return !/start a request|\btap(ping)?\b[^.]{0,30}\brequest\b|(iniciar|comenzar|empezar|hacer) (una|la|su) solicitud|toque[^.]{0,30}solicitud|tocando[^.]{0,30}solicitud/i.test(x);}).join(' ').trim();return out.length>20?out:'';}
  function resumeChips(){chips(['Continue my request','Cancel request']);}
  var IG_PERSON=['Thanks! That sounds like a person\'s name. What is the name of your business or organization? If you do not have one yet, type "none".','¡Gracias! Eso parece el nombre de una persona. ¿Cómo se llama su negocio u organización? Si todavía no tiene uno, escriba "none".'];
  function igRetry(k,lang,person){if(person){add('bot',IG_PERSON[lang==='es'?1:0]);return;}add('bot',IG_RETRY[k]?IG_RETRY[k][lang==='es'?1:0]:'Sorry, I did not catch that. Could you try again?');}
  // Pause the intake and answer through the normal chat path, then offer to continue.
  function igDetour(kind,t,lang){var i=lang==='es'?1:0;st.paused=true;save();
    if(kind==='abuse'){add('bot',IG_ABUSE[i]);add('bot',IG_RESUME[i]);return resumeChips();}
    if(kind==='offtopic'){add('bot',IG_OFF[i]);add('bot',IG_RESUME[i]);return resumeChips();}
    function fallback(){var k=i===0&&answer(t);add('bot',k?k.a:IG_UNSURE[i]);add('bot',IG_RESUME[i]);resumeChips();}
    if(window.NDChatAI&&window.NDChatAI.enabled()){var seq=(st.aiSeq=(st.aiSeq||0)+1);
      add('bot','<span class="ndc-typing">Typing…</span>',true);var ty=LOG.lastElementChild;
      window.NDChatAI.ask(t).then(function(reply){if(ty&&ty.parentNode)ty.parentNode.removeChild(ty);if(seq!==st.aiSeq)return;
        var rp=reply&&igTrimAi(reply);if(rp){add('bot',esc(rp));add('bot',IG_RESUME[i]);resumeChips();}else fallback();},
        function(){if(ty&&ty.parentNode)ty.parentNode.removeChild(ty);fallback();});return;}
    fallback();}
  function igResume(){if(st.chatIntake){if(st.step<CHAT_STEPS.length)askChat(st.step);else handoff(false);return;}if(st.step<STEPS.length)ask(st.step);else confirmLead();}
  function afterChips(list){if(st.paused&&st.step>=0){add('bot',IG_RESUME[st.lang==='es'?1:0]);resumeChips();}else chips(list);}
  function fill(s){return s.replace('{name}',esc((st.lead.name||'').split(' ')[0]));}
  function ask(i,silent){st.step=i;save();var s=STEPS[i];if(!silent)add('bot',fill(st.lang==='es'&&IG_QES[s.k]||s.q));
    if(s.multi){chips(s.multi.concat(['Done']));markPicked();}else if(s.chips)chips(s.chips);else if(s.skip)chips(['Skip']);else chips(['Cancel request']);}
  function chipKey(b){return b.getAttribute('data-chip')||b.textContent;}
  function markPicked(){CH.querySelectorAll('button').forEach(function(b){var on=st.picked.indexOf(chipKey(b))>-1;if(chipKey(b)!=='Done')b.setAttribute('aria-pressed',on?'true':'false');});}
  // Smart intake: the chat collects a few basics, then hands off to the step-by-step intake form on the contact page,
  // pre-filled with what was learned here. The form asks the service-specific questions and sends one organized submission.
  var INTAKE_URL=ROOT+'contact/#intake';
  var CHAT_STEPS=[
    {k:'organization',q:'Happy to help. What is the name of your business or organization?',req:true},
    {k:'name',q:'Thanks. What is your name?',req:true},
    {k:'email',q:'What email should we reply to?',req:true,email:true},
    {k:'needs',q:'What would you like help with? Tap any that fit, then tap Done.',multi:true},
    {k:'message',q:'Anything else we should know? (optional)',skip:true}
  ];
  var CHAT_NEEDS=[['website','Website'],['google','Google profile'],['ordering','Ordering/catering'],['delivery','Uber Eats/DoorDash'],['ai','AI chat/booking'],['inventory','Inventory'],['access','Accessibility/speed'],['unsure','Not sure']];
  function startIntake(){st.lead={};st.picked=[];st.paused=false;st.chatIntake=true;add('bot',esOn()?'Le haré 4 o 5 preguntas rápidas y luego abriré nuestro formulario de solicitud con sus respuestas. El formulario pregunta el resto, solo para los servicios que elija, en unos 5 minutos. Escriba "cancelar" en cualquier momento para detenerse.':'I will ask 4 or 5 quick questions, then open our request form with your answers filled in. The form asks the rest, only for the services you pick, in about 5 minutes. Type "cancel" any time to stop.');askChat(0);}
  function askChat(i,silent){st.step=i;save();var s=CHAT_STEPS[i];if(!silent)add('bot',st.lang==='es'&&IG_QES_CHAT[s.k]||s.q);
    if(s.multi){chips(CHAT_NEEDS.map(function(x){return x[1];}).concat(['Done']));markChatPicked();}else if(s.skip)chips(['Skip','Cancel request']);else chips(['Cancel request']);}
  function markChatPicked(){CH.querySelectorAll('button').forEach(function(b){if(chipKey(b)!=='Done')b.setAttribute('aria-pressed',st.picked.indexOf(chipKey(b))>-1?'true':'false');});}
  function chatIntakeAnswer(t,fromChip){var s=CHAT_STEPS[st.step];
    if(/^(cancel|cancel request|stop|quit|nevermind|never mind|cancelar|cancelar solicitud)$/i.test(t)){st.step=-1;st.chatIntake=false;save();add('bot','No problem, I stopped the request. Anything else I can help with?');defaultChips();return;}
    if(s.multi){
      if(fromChip&&t!=='Done'){var ix=st.picked.indexOf(t);ix>-1?st.picked.splice(ix,1):st.picked.push(t);save();markChatPicked();return;}
      if(!fromChip&&!/^done$/i.test(t)){var mr=checkAnswer('needs',t);if(!mr.ok&&mr.kind!=='unsure'){add('user',esc(userShown(t)));if(mr.kind==='invalid')return igRetry('needs',igL(t));return igDetour(mr.kind,t,igL(t));}}var v=st.picked.slice();if(!fromChip&&t!=='Done'){var m=CHAT_NEEDS.filter(function(x){return x[1].toLowerCase()===t.toLowerCase();})[0];v.push(m?m[1]:t);}
      if(!v.length){add('bot','Tap at least one option. "Not sure" is fine.');return;}
      st.lead.needs=v;add('user',esc(v.map(userShown).join(', ')));return nextChat();}
    add('user',esc(userShown(t)));
    if(s.skip&&/^(skip|no|none|n\/a|na|no thanks|omitir|saltar|no,? gracias)$/i.test(t)){st.lead[s.k]='';return nextChat();}
    var lang=igL(t),stepAt=st.step;
    vetAnswer(s.k,t,function(r){if(st.step!==stepAt||st.paused)return;
      if(r.ok){st.lead[s.k]=String(r.v).slice(0,600);return nextChat();}
      if(r.kind==='invalid')return igRetry(s.k,lang,r.person);
      if(r.keep){st.lead[s.k]=t.slice(0,600);st.step=st.step+1;save();}
      igDetour(r.kind,t,lang);});}
  function nextChat(){if(st.step+1<CHAT_STEPS.length)askChat(st.step+1);else handoff(false);}
  function guessServices(list){var out=[];(list||[]).forEach(function(x){var l=String(x).toLowerCase();
    var hit=CHAT_NEEDS.filter(function(n){return n[1].toLowerCase()===l;})[0];
    if(hit){out.push(hit[0]);return;}
    if(/web|site/.test(l))out.push('website');if(/google|listing|local|search/.test(l))out.push('google');
    if(/order|catering|pickup/.test(l))out.push('ordering');if(/delivery|uber|doordash/.test(l))out.push('delivery');
    if(/ai|chat|booking|assistant/.test(l))out.push('ai');if(/inventory|stock|reorder/.test(l))out.push('inventory');
    if(/access|speed/.test(l))out.push('access');if(/public/.test(l))out.push('unsure');});
    return out.filter(function(x,i){return out.indexOf(x)===i;});}
  function handoff(silent){st.step=CHAT_STEPS.length;save();var d=st.lead;
    var pf={business_name:d.organization||'',contact_name:d.name||'',email:d.email||'',message:d.message||'',services:guessServices(d.needs)};
    try{sessionStorage.setItem('ndintake.prefill',JSON.stringify(pf));}catch(e){}
    if(!silent){var esH=esOn(),needsH=(d.needs||[]).map(userShown).join(', ');add('bot',esH?'Gracias, '+esc((d.name||'').split(' ')[0])+'. Esto es lo que tengo:<ul><li>Negocio: '+esc(d.organization)+'</li><li>Nombre: '+esc(d.name)+'</li><li>Correo: '+esc(d.email)+'</li><li>Ayuda con: '+esc(needsH)+'</li>'+(d.message?'<li>Notas: '+esc(d.message)+'</li>':'')+'</ul>Para completar todo de una vez, termine el formulario de solicitud. Ya tiene estas respuestas y solo pregunta lo que corresponde, unos 5 minutos.<br><a class="ndc-go" href="'+INTAKE_URL+'">Continuar al formulario de solicitud</a>':'Thank you, '+esc((d.name||'').split(' ')[0])+'. Here is what I have:<ul><li>Business: '+esc(d.organization)+'</li><li>Name: '+esc(d.name)+'</li><li>Email: '+esc(d.email)+'</li><li>Help with: '+esc((d.needs||[]).join(', '))+'</li>'+(d.message?'<li>Notes: '+esc(d.message)+'</li>':'')+'</ul>To get everything in one go, please finish the request form. It is filled in with these answers and asks only what applies to you, about 5 minutes.<br><a class="ndc-go" href="'+INTAKE_URL+'">Continue to the request form</a>');}
    chips(['Open the request form','Start over','Cancel request']);}
  function goForm(){window.location.href=INTAKE_URL;}
  function intake(t,fromChip){var s=STEPS[st.step];
    if(/^(cancel|cancel request|stop|quit|nevermind|never mind|cancelar|cancelar solicitud)$/i.test(t)){st.step=-1;save();add('bot','No problem, I stopped the request. Anything else I can help with?');defaultChips();return;}
    if(s.multi){
      if(fromChip&&t!=='Done'){var ix=st.picked.indexOf(t);ix>-1?st.picked.splice(ix,1):st.picked.push(t);save();markPicked();return;}
      if(!fromChip&&!/^done$/i.test(t)){var mr=checkAnswer('needs',t);if(!mr.ok&&mr.kind!=='unsure'){add('user',esc(userShown(t)));if(mr.kind==='invalid')return igRetry('needs',igL(t));return igDetour(mr.kind,t,igL(t));}}var v=st.picked.slice();if(t!=='Done')v.push(t);if(!v.length){add('bot','Tap at least one option, or type what you need.');return;}
      st.lead.needs=v.join(', ');add('user',esc(v.map(userShown).join(', ')));return next();}
    add('user',esc(userShown(t)));
    if(s.skip&&/^(skip|no|none|n\/a|na|no thanks|omitir|saltar|no,? gracias)$/i.test(t)){st.lead[s.k]='';return next();}
    var lang=igL(t),stepAt=st.step;
    vetAnswer(s.k,t,function(r){if(st.step!==stepAt||st.paused)return;
      if(r.ok){st.lead[s.k]=String(r.v).slice(0,600);return next();}
      if(r.kind==='invalid')return igRetry(s.k,lang,r.person);
      if(r.keep){st.lead[s.k]=t.slice(0,600);st.step=st.step+1;save();}
      igDetour(r.kind,t,lang);});}
  function next(){if(st.step+1<STEPS.length)ask(st.step+1);else confirmLead();}
  function confirmLead(silent){st.step=STEPS.length;save();var d=st.lead;
    if(!silent)add('bot','Here is what I will send to Neighbors Digital:<ul><li>Name: '+esc(d.name)+'</li><li>Business: '+esc(d.organization)+'</li><li>Email: '+esc(d.email)+'</li>'+(d.phone?'<li>Phone: '+esc(d.phone)+'</li>':'')+(d.website?'<li>Website: '+esc(d.website)+'</li>':'')+'<li>Help with: '+esc(d.needs)+'</li>'+(d.message?'<li>Notes: '+esc(d.message)+'</li>':'')+'<li>Best time: '+esc(d.best_time)+'</li></ul>Your details are used only to reply to you ('+link('privacy/','privacy note')+'). Send it?');
    chips(['Send it','Start over','Cancel request']);}
  function isTest(){return /\bTEST\b/.test((st.lead.name||'')+' '+(st.lead.organization||'')+' '+(st.lead.message||''));}
  function transcript(){return st.log.map(function(x){return (x[0]==='bot'?'Assistant: ':'Visitor: ')+x[1].replace(/<li>/g,'\n - ').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/[ \t]+/g,' ').trim();}).slice(-40).join('\n');}
  function post(payload){return fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(Object.assign({access_key:KEY,botcheck:''},payload))})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok||j.success===false)throw new Error(j.message||'failed');return j;});});}
  function sendLead(){var d=st.lead;chips([]);add('bot','Sending…');
    post({subject:(isTest()?'TEST · ':'')+'Neighbors Digital: chat lead from '+d.organization,from_name:'Neighbors Digital chat assistant',lead_source:'Website chat',page:location.pathname,
      name:d.name,organization:d.organization,email:d.email,phone:d.phone||'',website:d.website||'',needs:d.needs,best_time:d.best_time,message:d.message||'',chat_transcript:transcript()})
    .then(function(){st.step=-1;save();add('bot','Sent. Thank you, '+esc(d.name.split(' ')[0])+'! Your request is with Neighbors Digital. We will reply from '+mail+', look at your setup and send a short written summary within 1 to 2 business days. We are also happy to talk by phone or video.');defaultChips();})
    .catch(function(){add('bot','Sorry, that did not go through. Please try again, or email '+mail+' or call '+tel+'.');chips(['Send it','Cancel request']);});}

  // ---------- free chat ----------
  function handle(raw,fromChip){var t=String(raw||'').trim();if(!t)return;
    if(!fromChip&&ES_CHIP_REV[t.toLowerCase().replace(/[.!]+$/,'')])t=ES_CHIP_REV[t.toLowerCase().replace(/[.!]+$/,'')];
    if(sensitive(t)){add('user','<em>[removed for your safety]</em>');add('bot',SENS_MSG);return;}
    if(!fromChip)igTrack(t);
    if(st.paused&&st.step>=0){
      if(/^(continue my request|continuar mi solicitud|continue|resume|keep going|go on|yes,? continue|let'?s continue|ok,? continue|continuar|seguir|sigamos)$/i.test(t)){add('user',esc(userShown(t)));st.paused=false;save();return igResume();}
      if(/^(cancel request|cancel|stop|quit|cancelar solicitud|cancelar)$/i.test(t)){add('user',esc(userShown(t)));st.paused=false;st.step=-1;st.chatIntake=false;save();add('bot','No problem, I stopped the request. Anything else I can help with?');return defaultChips();}}
    if(st.chatIntake&&st.step>=0&&!st.paused){
      if(st.step===CHAT_STEPS.length){if(t==='Open the request form'){add('user',esc(userShown(t)));return goForm();}if(t==='Start over'){add('user',esc(userShown(t)));return startIntake();}if(/cancel/i.test(t)){add('user',esc(userShown(t)));st.step=-1;st.chatIntake=false;save();add('bot','Okay. Nothing was sent from the chat; anything you typed stays only on this device. Anything else I can help with?');return defaultChips();}
        add('user',esc(userShown(t)));add('bot','Tap "Open the request form" to finish, or "Start over".');return;}
      return chatIntakeAnswer(t,fromChip);}
    if(st.step===STEPS.length){if(t==='Send it')return (add('user',esc(userShown('Send it'))),sendLead());if(t==='Start over')return (add('user',esc(userShown('Start over'))),startIntake());if(/cancel/i.test(t)){add('user',esc(userShown(t)));st.step=-1;save();add('bot','Okay, nothing was sent. Anything else I can help with?');return defaultChips();}}
    if(st.step>=0&&st.step<STEPS.length&&!st.paused)return intake(t,fromChip);
    add('user',esc(userShown(t)));
    if(/^(start a request|start|free audit request|request|get started|sign me up|yes please)$/i.test(t)||/\b(request (a|an|the) (free )?audit|get (a|my) (free )?audit|start (a|my) request|i('| a)?m interested|contact me|call me back)\b/i.test(t))return startIntake();
    if(/^send a message$/i.test(t)){add('bot','Opening a quick message form.');return setMode('message');}
    if(/^see all services$/i.test(t)){add('bot','Here is the full list with what is included: '+link('services/','services and starting prices')+'.');return defaultChips();}
    if(/^prices$/i.test(t))t='prices';
    function builtIn(){
      var k=answer(t);
      if(k){add('bot',k.a);afterChips(k.chips||['Start a request','Prices','Send a message']);}
      else{add('bot','I am not sure I have a good answer for that one. I can pass your question to our team: start a request, send a quick message, or call '+tel+'.');afterChips(['Start a request','Send a message']);}
    }
    // Free-text questions go to the AI worker; chips and commands keep the built-in answers.
    if(!fromChip&&window.NDChatAI&&window.NDChatAI.enabled()){
      var seq=(st.aiSeq=(st.aiSeq||0)+1);
      add('bot','<span class="ndc-typing">Typing…</span>',true);
      var typing=LOG.lastElementChild;
      window.NDChatAI.ask(t).then(function(reply){
        if(typing&&typing.parentNode)typing.parentNode.removeChild(typing);
        if(seq!==st.aiSeq)return;
        if(reply){add('bot',esc(st.paused&&st.step>=0?(igTrimAi(reply)||reply):reply));afterChips(['Start a request','Prices','Send a message']);}
        else builtIn();
      },function(){if(typing&&typing.parentNode)typing.parentNode.removeChild(typing);builtIn();});
      return;
    }
    builtIn();
  }
  FIN.addEventListener('submit',function(e){e.preventDefault();var v=IN.value;IN.value='';handle(v,false);applyLang();});

  // ---------- send us a message ----------
  FM.addEventListener('submit',function(e){e.preventDefault();
    if(!FM.checkValidity()){FM.reportValidity();return;}
    var fd=new FormData(FM);if(fd.get('botcheck'))return;
    var name=String(fd.get('name')),email=String(fd.get('email')),msg=String(fd.get('message'));
    if(sensitive(msg)){MS.textContent=SENS_MSG;MS.className='ndc-status err';return;}
    var b=FM.querySelector('.ndc-send');b.disabled=true;MS.className='ndc-status';MS.textContent='Sending…';
    post({subject:(/\bTEST\b/.test(name+' '+msg)?'TEST · ':'')+'Neighbors Digital: website message from '+name,from_name:'Neighbors Digital website',lead_source:'Send us a message',page:location.pathname,name:name,email:email,message:msg})
      .then(function(){FM.reset();b.disabled=false;MS.textContent='Thanks, your message is on its way. You will get a reply from '+EMAIL+', usually within one business day.';})
      .catch(function(){b.disabled=false;MS.className='ndc-status err';MS.textContent='Sorry, that did not go through. Please email '+EMAIL+' instead.';});});

  applyLang();
  if(st.open)open(st.mode);
  window.NDChat={open:open,close:close,_handle:handle,_answer:function(t){var k=answer(t);return k?k.id:null;},_sensitive:sensitive};
})();
