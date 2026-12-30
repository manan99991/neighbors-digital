(function(){
  // Open a service's details when arriving via a link such as #websites.
  function openHash(){var id=decodeURIComponent(location.hash.slice(1));if(!id)return;var d=document.getElementById(id);if(d&&d.tagName==='DETAILS'){d.open=true;d.scrollIntoView();}}
  window.addEventListener('hashchange',openHash);openHash();
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;var id=a.getAttribute('href').slice(1);var d=document.getElementById(id);if(d&&d.tagName==='DETAILS'){d.open=true;}});
  // Highlight the current chip.
  var chips=[].slice.call(document.querySelectorAll('.chips .chip'));
  chips.forEach(function(c){c.addEventListener('click',function(){chips.forEach(function(x){x.classList.remove('on');});c.classList.add('on');});});
  // Hide the mobile bar while the chat panel is open.
  var panel=document.getElementById('ndc-panel');
  if(panel&&window.MutationObserver){new MutationObserver(function(){document.body.classList.toggle('ndc-open',!panel.hidden);}).observe(panel,{attributes:true,attributeFilter:['hidden']});}
})();
