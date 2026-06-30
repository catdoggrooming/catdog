/* ===== CatDog Grooming Salon — interactions ===== */
(function(){
  'use strict';

  /* ---------- Language ---------- */
  var saved=(function(){try{return localStorage.getItem('catdogLang');}catch(e){return null;}})();
  function setLang(lang){
    var html=document.documentElement;
    html.classList.remove('lang-en','lang-pt');
    html.classList.add('lang-'+lang);
    html.setAttribute('lang',lang);
    document.querySelectorAll('.lang-toggle button').forEach(function(b){
      b.classList.toggle('active',b.getAttribute('data-lang')===lang);
    });
    document.querySelectorAll('[data-en-text]').forEach(function(el){el.textContent=el.getAttribute(lang==='pt'?'data-pt-text':'data-en-text');});
    document.querySelectorAll('[data-en-ph]').forEach(function(el){
      el.setAttribute('placeholder',el.getAttribute(lang==='pt'?'data-pt-ph':'data-en-ph'));
    });
    try{localStorage.setItem('catdogLang',lang);}catch(e){}
  }
  setLang(saved==='pt'?'pt':'en');
  document.querySelectorAll('.lang-toggle button').forEach(function(b){
    b.addEventListener('click',function(){setLang(b.getAttribute('data-lang'));});
  });

  /* ---------- Header scroll ---------- */
  var header=document.getElementById('header');
  function onScrollHeader(){if(header){header.classList.toggle('scrolled',window.scrollY>20);}}
  onScrollHeader();
  window.addEventListener('scroll',onScrollHeader,{passive:true});

  /* ---------- Mobile menu ---------- */
  var burger=document.getElementById('burger'),menu=document.getElementById('mobileMenu'),overlay=document.getElementById('overlay');
  function closeMenu(){if(menu)menu.classList.remove('open');if(overlay)overlay.classList.remove('open');if(burger)burger.classList.remove('open');}
  if(burger){burger.addEventListener('click',function(){var open=menu.classList.toggle('open');overlay.classList.toggle('open',open);burger.classList.toggle('open',open);});}
  if(overlay){overlay.addEventListener('click',closeMenu);}
  if(menu){menu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',closeMenu);});}

  /* ---------- Reveal on scroll ---------- */
  var reveals=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});},{threshold:.12,rootMargin:'0px 0px -8% 0px'});
    reveals.forEach(function(r){io.observe(r);});
  }else{reveals.forEach(function(r){r.classList.add('in');});}

  /* ---------- Count-up numbers ---------- */
  function animateCount(el){
    var target=parseFloat(el.dataset.count),dec=parseInt(el.dataset.dec||'0',10),suf=el.dataset.suffix||'',dur=1600,t0=null;
    function tick(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/dur,1);var e=1-Math.pow(1-p,3);
      el.textContent=(target*e).toFixed(dec)+suf;
      if(p<1)requestAnimationFrame(tick);else el.textContent=target.toFixed(dec)+suf;}
    requestAnimationFrame(tick);
  }
  var nums=document.querySelectorAll('.num[data-count]');
  if(nums.length && 'IntersectionObserver' in window){
    var no=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){animateCount(en.target);no.unobserve(en.target);}});},{threshold:.5});
    nums.forEach(function(n){no.observe(n);});
  }else{nums.forEach(function(n){n.textContent=parseFloat(n.dataset.count).toFixed(parseInt(n.dataset.dec||'0',10))+(n.dataset.suffix||'');});}

  /* ---------- Paw trail (walking pairs, right side, reveal on scroll) ---------- */
  var PAW_TPL='<svg viewBox="0 0 64 64" width="SZ" height="SZ"><g fill="currentColor">'
    +'<ellipse cx="32" cy="43" rx="15" ry="12"/>'
    +'<ellipse cx="14" cy="27" rx="6" ry="8"/>'
    +'<ellipse cx="26" cy="17" rx="6" ry="8.5"/>'
    +'<ellipse cx="40" cy="17" rx="6" ry="8.5"/>'
    +'<ellipse cx="51" cy="27" rx="6" ry="8"/></g></svg>';
  var pawHTML=PAW_TPL.replace(/SZ/g,'78');
  var trail=null,paws=[];
  function addPaw(x,y,rot){
    var p=document.createElement('div');
    p.className='paw-print';
    p.style.left=x+'px';p.style.top=y+'px';
    p.dataset.y=y;p.dataset.rot=rot;
    p.style.transform='translateY(24px) scale(.5) rotate('+rot+'deg)';
    p.innerHTML=pawHTML;
    trail.appendChild(p);paws.push(p);
  }
  function buildTrail(){
    if(trail){trail.remove();trail=null;paws=[];}
    if(window.innerWidth<360) return;
    var mob=window.innerWidth<768;
    var size=mob?34:78;
    pawHTML=PAW_TPL.replace(/SZ/g,String(size));
    var gutter=(window.innerWidth-1200)/2;
    var colW=mob?(size+14):Math.max(150,gutter+72);
    trail=document.createElement('div');
    trail.className='paw-trail';
    trail.style.width=colW+'px';
    var docH=document.body.scrollHeight;
    trail.style.height=docH+'px';
    var step=mob?150:215,start=mob?300:380,count=Math.floor((docH-start-150)/step);
    for(var i=0;i<count;i++){
      var y=start+i*step;
      if(mob){addPaw(colW*0.02,y,200);addPaw(colW*0.32,y+44,216);}
      else{addPaw(colW*0.22,y,200);addPaw(colW*0.54,y+66,216);}
    }
    document.body.appendChild(trail);
    revealPaws();
  }
  function revealPaws(){
    var trig=window.scrollY+window.innerHeight*0.86;
    for(var i=0;i<paws.length;i++){var p=paws[i];
      if(!p.classList.contains('show') && trig>+p.dataset.y){
        p.classList.add('show');
        p.style.transform='translateY(0) scale(1) rotate('+p.dataset.rot+'deg)';
      }
    }
  }
  var ticking=false;
  window.addEventListener('scroll',function(){if(!ticking){requestAnimationFrame(function(){revealPaws();ticking=false;});ticking=true;}},{passive:true});
  var rsz;window.addEventListener('resize',function(){clearTimeout(rsz);rsz=setTimeout(function(){buildTrail();},250);});
  window.addEventListener('load',function(){buildTrail();});


  /* ---------- Left pets trail (cute dogs reveal on scroll) ---------- */
  var PETS=['images/pet1.webp','images/pet2.webp','images/pet3.webp','images/pet4.webp','images/pet5.webp','images/pet6.webp'];
  var ptrail=null,pets=[];
  function buildPets(){
    if(ptrail){ptrail.remove();ptrail=null;pets=[];}
    if(window.innerWidth<360) return;
    var mob=window.innerWidth<768;
    var ASPECT=[700/336,882/438,822/318,828/344,694/342,868/376];
    var figW=mob?64:(window.innerWidth<1280?108:128);
    var gutter=(window.innerWidth-1200)/2;
    var colW=Math.max(figW+26,gutter+figW);
    ptrail=document.createElement('div');ptrail.className='pets-trail';
    ptrail.style.width=colW+'px';
    var docH=document.body.scrollHeight;ptrail.style.height=docH+'px';
    var y=mob?90:120,i=0;
    while(y < docH-180){
      var idx=i%6;
      var h=figW*ASPECT[idx];
      var altX=(i%2===0)?0:14;
      var x=mob?(-Math.round(figW*0.42)):Math.min(altX, gutter - figW - 12);
      var f=document.createElement('div');f.className='pet-fig';
      f.style.top=y+'px';f.style.left=x+'px';f.style.width=figW+'px';f.style.zIndex=String(100-(i%6));
      f.dataset.y=(y+h*0.45);
      f.innerHTML='<img src="'+PETS[idx]+'" alt="">';
      ptrail.appendChild(f);pets.push(f);
      y += h*0.80; i++;
    }
    document.body.appendChild(ptrail);
    revealPets();hidePets();
  }
  function revealPets(){
    var trig=window.scrollY+window.innerHeight*0.85;
    for(var i=0;i<pets.length;i++){var p=pets[i];
      if(!p.classList.contains('show') && trig>+p.dataset.y){p.classList.add('show');}
    }
  }


  var CONTENT_SEL='img,svg,picture,video,canvas,p,h1,h2,h3,h4,h5,h6,a,span,li,button,label,strong,em,b,input,textarea,select,iframe,.footer,.stats,.svc-icon,.num,.stars,.badge,.float-card,.sig';
  function hidePets(){
    var sel=window.innerWidth<768?'img,picture,video,canvas,iframe,.footer,.stats':CONTENT_SEL;
    for(var i=0;i<pets.length;i++){var p=pets[i];
      if(!p.classList.contains('show')){continue;}
      var r=p.getBoundingClientRect();
      if(r.bottom<0||r.top>window.innerHeight){p.classList.remove('gone');continue;}
      var pts=[[0.5,0.5],[0.3,0.25],[0.7,0.25],[0.3,0.75],[0.7,0.75],[0.5,0.92]];
      var blocked=false;
      for(var k=0;k<pts.length;k++){
        var x=r.left+r.width*pts[k][0];
        var y=r.top+r.height*pts[k][1];
        if(y<0||y>window.innerHeight-1||x<0||x>window.innerWidth-1){continue;}
        var el=document.elementFromPoint(x,y);
        if(el && el.closest && el.closest(sel)){blocked=true;break;}
      }
      p.classList.toggle('gone',blocked);
    }
  }

  /* ---------- Intro: winking dog ---------- */
  var intro=document.getElementById('intro');
  if(intro && document.documentElement.classList.contains('intro-on')){
    function endIntro(){document.documentElement.classList.remove('intro-on');intro.classList.add('hide');}
    setTimeout(endIntro,1950);
    intro.addEventListener('click',endIntro);
  }else if(intro){intro.classList.add('hide');}

  /* ---------- Contact form (demo) ---------- */
  var form=document.getElementById('bookForm');
  if(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var ok=document.getElementById('formMsg'), err=document.getElementById('formErr');
      var btn=form.querySelector('button[type="submit"]');
      if(ok)ok.style.display='none'; if(err)err.style.display='none';
      var data={}; new FormData(form).forEach(function(v,k){data[k]=v;});
      if(btn){btn.disabled=true;btn.style.opacity='.7';}
      fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
        .then(function(r){return r.ok;})
        .then(function(success){
          if(success){ if(ok)ok.style.display='block'; form.reset(); }
          else { if(err)err.style.display='block'; }
        })
        .catch(function(){ if(err)err.style.display='block'; })
        .then(function(){ if(btn){btn.disabled=false;btn.style.opacity='1';} });
    });
  }
})();
