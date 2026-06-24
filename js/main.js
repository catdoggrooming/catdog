/* ===== CatDog Grooming Salon — interactions ===== */
(function(){
  'use strict';

  /* ---------- Language ---------- */
  var saved = (function(){try{return localStorage.getItem('catdogLang');}catch(e){return null;}})();
  function setLang(lang){
    var html = document.documentElement;
    html.classList.remove('lang-en','lang-pt');
    html.classList.add('lang-'+lang);
    html.setAttribute('lang', lang);
    document.querySelectorAll('.lang-toggle button').forEach(function(b){
      b.classList.toggle('active', b.getAttribute('data-lang')===lang);
    });
    document.querySelectorAll('[data-en-ph]').forEach(function(el){
      el.setAttribute('placeholder', el.getAttribute(lang==='pt'?'data-pt-ph':'data-en-ph'));
    });
    try{localStorage.setItem('catdogLang', lang);}catch(e){}
  }
  setLang(saved==='pt'?'pt':'en');
  document.querySelectorAll('.lang-toggle button').forEach(function(b){
    b.addEventListener('click', function(){ setLang(b.getAttribute('data-lang')); });
  });

  /* ---------- Header scroll ---------- */
  var header = document.getElementById('header');
  function onScrollHeader(){ if(header){ header.classList.toggle('scrolled', window.scrollY>20); } }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, {passive:true});

  /* ---------- Mobile menu ---------- */
  var burger=document.getElementById('burger'),
      menu=document.getElementById('mobileMenu'),
      overlay=document.getElementById('overlay');
  function closeMenu(){ if(menu){menu.classList.remove('open');} if(overlay){overlay.classList.remove('open');} if(burger){burger.classList.remove('open');} }
  if(burger){ burger.addEventListener('click', function(){
      var open=menu.classList.toggle('open'); overlay.classList.toggle('open',open); burger.classList.toggle('open',open);
  }); }
  if(overlay){ overlay.addEventListener('click', closeMenu); }
  if(menu){ menu.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeMenu); }); }

  /* ---------- Reveal on scroll ---------- */
  var reveals=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
    },{threshold:.12, rootMargin:'0px 0px -8% 0px'});
    reveals.forEach(function(r){ io.observe(r); });
  } else { reveals.forEach(function(r){ r.classList.add('in'); }); }

  /* ---------- Paw trail (right gutter, reveal on scroll) ---------- */
  var PAW = '<svg viewBox="0 0 64 64" width="36" height="36"><g fill="currentColor">'
    +'<ellipse cx="32" cy="43" rx="15" ry="12"/>'
    +'<ellipse cx="14" cy="27" rx="6" ry="8"/>'
    +'<ellipse cx="26" cy="17" rx="6" ry="8.5"/>'
    +'<ellipse cx="40" cy="17" rx="6" ry="8.5"/>'
    +'<ellipse cx="51" cy="27" rx="6" ry="8"/></g></svg>';
  var trail=null, paws=[];
  function buildTrail(){
    if(trail){ trail.remove(); trail=null; paws=[]; }
    var maxw=1200, gutter=(window.innerWidth-maxw)/2;
    if(gutter < 78) return; // not enough room — never overlaps content
    trail=document.createElement('div');
    trail.className='paw-trail';
    trail.style.width=gutter+'px';
    var docH=document.body.scrollHeight;
    var step=160, count=Math.floor((docH-400)/step);
    var laneCenter=gutter/2;
    for(var i=0;i<count;i++){
      var y=320 + i*step;
      var side=(i%2===0)?-1:1;
      var p=document.createElement('div');
      p.className='paw-print';
      p.style.top=y+'px';
      p.style.left=(laneCenter + side*16 - 18)+'px';
      p.style.transform='translateY(18px) scale(.6) rotate('+(side*14)+'deg)';
      p.innerHTML=PAW;
      p.dataset.y=y;
      trail.appendChild(p);
      paws.push(p);
    }
    document.body.appendChild(trail);
    revealPaws();
  }
  function revealPaws(){
    var trigger=window.scrollY + window.innerHeight*0.82;
    for(var i=0;i<paws.length;i++){
      var p=paws[i];
      if(!p.classList.contains('show') && trigger > +p.dataset.y){
        p.classList.add('show');
        var rot=p.style.transform.match(/rotate\(([-0-9.]+)deg\)/);
        p.style.transform='translateY(0) scale(1) rotate('+(rot?rot[1]:0)+'deg)';
      }
    }
  }
  var ticking=false;
  window.addEventListener('scroll', function(){
    if(!ticking){ window.requestAnimationFrame(function(){ revealPaws(); ticking=false; }); ticking=true; }
  }, {passive:true});
  var rsz; window.addEventListener('resize', function(){ clearTimeout(rsz); rsz=setTimeout(buildTrail,250); });
  window.addEventListener('load', buildTrail);

  /* ---------- Intro lick animation ---------- */
  var intro=document.getElementById('intro');
  if(intro && document.documentElement.classList.contains('intro-on')){
    // scatter water droplets
    var positions=[[18,30],[34,22],[50,38],[66,24],[78,46],[28,58],[58,60],[44,46],[72,64],[24,44]];
    positions.forEach(function(pos,i){
      var d=document.createElement('span');
      d.className='drop';
      d.style.left=pos[0]+'%';
      d.style.top=pos[1]+'%';
      d.style.animationDelay=(0.7 + i*0.04)+'s, '+(1.0 + i*0.03)+'s';
      d.style.transform='scale('+(0.7+Math.random()*0.7)+')';
      intro.appendChild(d);
    });
    function endIntro(){
      document.documentElement.classList.remove('intro-on');
      intro.classList.add('hide');
    }
    setTimeout(endIntro, 2000);
    intro.addEventListener('click', endIntro); // skip
  } else if(intro){ intro.classList.add('hide'); }

  /* ---------- Contact form (demo) ---------- */
  var form=document.getElementById('bookForm');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var ok=document.getElementById('formMsg');
      if(ok){ ok.style.display='block'; }
      form.reset();
    });
  }
})();
