(function(){
  document.documentElement.classList.add('v2-js');
  var h=document.querySelector('.site-h');
  if(h&&!h.classList.contains('solid')){var on=false;function f(){var s=window.scrollY>40;if(s!==on){on=s;h.classList.toggle('scrolled',s);}}window.addEventListener('scroll',f,{passive:true});f();}
  // before/after tabs
  [].forEach.call(document.querySelectorAll('[data-ba]'),function(root){
    var tabs=[].slice.call(root.querySelectorAll('[role=tab]'));
    function sel(t,focus){tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on;});if(focus)t.focus();}
    tabs.forEach(function(t,i){t.addEventListener('click',function(){sel(t);});t.addEventListener('keydown',function(e){var k=e.key,n=null;if(k==='ArrowRight')n=tabs[(i+1)%tabs.length];else if(k==='ArrowLeft')n=tabs[(i-1+tabs.length)%tabs.length];else if(k==='Home')n=tabs[0];else if(k==='End')n=tabs[tabs.length-1];if(n){e.preventDefault();sel(n,true);}});});
    [].forEach.call(root.querySelectorAll('.v2-cmp'),function(c){var r=c.querySelector('.cmp-range');function u(){c.style.setProperty('--pos',r.value+'%');}r.addEventListener('input',u);u();});
  });
})();
