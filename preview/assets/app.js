(function(){
  var t=document.querySelector('.navtoggle'),m=document.getElementById('menu');
  if(t&&m){t.addEventListener('click',function(){var o=m.classList.toggle('open');t.setAttribute('aria-expanded',o?'true':'false');});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&m.classList.contains('open')){m.classList.remove('open');t.setAttribute('aria-expanded','false');t.focus();}});}
  var f=document.getElementById('contact-form');if(!f)return;
  var st=document.getElementById('form-status'),btn=f.querySelector('button[type=submit]');
  var cfg=window.ND_FORMS||{};
  var keyReady=cfg.web3AccessKey&&cfg.web3AccessKey.indexOf('PLACEHOLDER')===-1;
  function say(msg,err){st.textContent=msg;st.className='status'+(err?' err':'');}
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(!f.checkValidity()){f.reportValidity();return;}
    var fd=new FormData(f);
    if(fd.get('botcheck')){return;}
    var needs=fd.getAll('needs').join(', ');
    var data={name:fd.get('name'),organization:fd.get('organization'),email:fd.get('email'),phone:fd.get('phone')||'',website:fd.get('website')||'',needs:needs,message:fd.get('message')||''};
    if(!keyReady){
      var body='Name: '+data.name+'\nBusiness or organization: '+data.organization+'\nEmail: '+data.email+'\nPhone: '+data.phone+'\nWebsite: '+data.website+'\nInterested in: '+needs+'\n\n'+data.message;
      window.location.href='mailto:'+(cfg.contactEmail||'hello@neighborsdigital.com')+'?subject='+encodeURIComponent('Free audit request: '+data.organization)+'&body='+encodeURIComponent(body);
      say('Your email app should open with your message ready to send. If it does not, email '+(cfg.contactEmail||'hello@neighborsdigital.com')+'.');
      return;
    }
    btn.disabled=true;say('Sending…');
    var payload=Object.assign({access_key:cfg.web3AccessKey,subject:'Neighbors Digital: free audit request from '+data.organization,from_name:'Neighbors Digital website',botcheck:''},data);
    fetch(cfg.web3Endpoint||'https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)})
      .then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok||j.success===false)throw new Error(j.message||'Send failed');});})
      .then(function(){window.location.href='../thanks/';})
      .catch(function(){btn.disabled=false;say('Sorry, that did not go through. Please email '+(cfg.contactEmail||'hello@neighborsdigital.com')+' instead.',true);});
  });
})();