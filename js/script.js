(function(){
  var s=[].slice.call(document.querySelectorAll('.slide')),i=-1,busy=null;
  var cnt=document.getElementById('cnt'),dots=document.getElementById('dots');
  var chapters=document.getElementById('chapters');
  var zl=document.getElementById('zl'),zr=document.getElementById('zr');
  [].slice.call(chapters.querySelectorAll('[data-chapter]')).forEach(function(b){
    b.onclick=function(){
      var target=s.findIndex(function(el){return el.dataset.ch===b.dataset.chapter});
      if(target>=0)show(target);
    };
  });
  s.forEach(function(el,k){
    var b=document.createElement('button');b.setAttribute('aria-label','Ke slide '+(k+1));
    b.onclick=function(){show(k)};dots.appendChild(b);
    var revealItems=[].slice.call(el.querySelectorAll('.r'));
    var staggerSpan=revealItems.length>1?.75:0;
    var revealDuration=2.85-staggerSpan;
    revealItems.forEach(function(n,j){
      var delay=.15+(revealItems.length>1?staggerSpan*j/(revealItems.length-1):0);
      n.style.setProperty('--i',j);
      n.style.setProperty('--entry-delay',delay.toFixed(3)+'s');
      n.style.setProperty('--entry-duration',revealDuration.toFixed(3)+'s');
    });
  });
  var profilePage=document.querySelector('.profile-page');
  if(profilePage&&'IntersectionObserver' in window){
    profilePage.classList.add('profile-scroll-ready');
    [].slice.call(profilePage.querySelectorAll('.profile-story-step:first-child .profile-reveal')).forEach(function(el){
      el.classList.add('is-revealed');
    });
    var profileRevealObserver=new IntersectionObserver(function(entries,observer){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    },{root:profilePage,threshold:.35});
    [].slice.call(profilePage.querySelectorAll('.profile-story-step:not(:first-child) .profile-reveal')).forEach(function(el){
      profileRevealObserver.observe(el);
    });
  }
  function count(el){
    [].slice.call(el.querySelectorAll('[data-count]')).forEach(function(n){
      var to=parseFloat(n.dataset.count),dec=+n.dataset.dec,suf=n.dataset.suf||'',t0=performance.now();
      if(matchMedia('(prefers-reduced-motion:reduce)').matches||to===0){return}
      (function step(t){var p=Math.min(1,(t-t0)/1100),e=1-Math.pow(1-p,3);
        n.textContent=(to*e).toFixed(dec).replace('.',',')+suf;if(p<1)requestAnimationFrame(step)})(t0);
    });
  }
  function show(n){
    n=Math.max(0,Math.min(s.length-1,n));if(n===i)return;
    var dir=n>i?1:-1,prev=s[i];
    if(prev){prev.style.setProperty('--dir',dir);prev.classList.remove('on');prev.classList.add('out');
      clearTimeout(busy);busy=setTimeout(function(){prev.classList.remove('out')},360)}
    i=n;var cur=s[i];cur.classList.remove('out');cur.style.setProperty('--dir',dir);cur.scrollTop=0;
    void cur.offsetWidth;cur.classList.add('on');
    [].slice.call(dots.children).forEach(function(d,k){d.classList.toggle('on',k===i)});
    [].slice.call(chapters.querySelectorAll('[data-chapter]')).forEach(function(b){
      var active=b.dataset.chapter===cur.dataset.ch;
      b.classList.toggle('on',active);
      if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    });
    cnt.textContent=(i+1)+' / '+s.length;zl.hidden=i===0;zr.hidden=i===s.length-1;count(cur);
  }
  zl.onclick=function(){show(i-1)};zr.onclick=function(){show(i+1)};
  document.getElementById('fs').onclick=function(){
    try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}};
  document.getElementById('theme').onclick=function(){
    var r=document.documentElement,d=r.getAttribute('data-theme');
    if(!d)d=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
    r.setAttribute('data-theme',d==='dark'?'light':'dark')};
  var gallery=document.getElementById('syllabus-gallery');
  var gallerySlides=[].slice.call(gallery.querySelectorAll('[data-syllabus-slide]'));
  var galleryDots=document.getElementById('syllabus-dots');
  var galleryCount=document.getElementById('syllabus-count');
  var galleryViewer=document.getElementById('syllabus-viewer');
  var galleryViewerImage=document.getElementById('syllabus-viewer-image');
  var galleryViewerCaption=document.getElementById('syllabus-viewer-caption');
  var galleryViewerStage=document.getElementById('syllabus-viewer-stage');
  var galleryZoomLevel=document.getElementById('syllabus-zoom-level');
  var galleryZoom=1;
  var galleryPanX=0,galleryPanY=0,galleryPanStart=null;
  function updateGalleryImageTransform(){
    galleryViewerImage.style.transform='translate3d('+galleryPanX+'px,'+galleryPanY+'px,0) scale('+galleryZoom+')';
    galleryViewerStage.classList.toggle('is-zoomed',galleryZoom>1);
  }
  function clampGalleryPan(){
    var maxX=Math.max(0,(galleryViewerImage.offsetWidth*galleryZoom-galleryViewerStage.clientWidth)/2);
    var maxY=Math.max(0,(galleryViewerImage.offsetHeight*galleryZoom-galleryViewerStage.clientHeight)/2);
    if(maxX<1)maxX=0;if(maxY<1)maxY=0;
    galleryPanX=Math.max(-maxX,Math.min(maxX,galleryPanX));
    galleryPanY=Math.max(-maxY,Math.min(maxY,galleryPanY));
  }
  function setGalleryZoom(value){
    galleryZoom=Math.max(.5,Math.min(4,Math.round(value*100)/100));
    clampGalleryPan();updateGalleryImageTransform();
    galleryZoomLevel.value=Math.round(galleryZoom*100)+'%';
  }
  function openImageViewer(image,title){
    galleryViewerImage.src=image.currentSrc||image.src;
    galleryViewerImage.alt=image.alt;
    galleryViewerCaption.textContent=title;
    galleryPanX=0;galleryPanY=0;
    galleryViewerStage.scrollTop=0;galleryViewerStage.scrollLeft=0;
    setGalleryZoom(1);
    galleryViewer.showModal();
  }
  var galleryIndex=0,suppressGalleryClick=false;
  function showGallery(n){
    galleryIndex=(n+gallerySlides.length)%gallerySlides.length;
    gallerySlides.forEach(function(slide,k){
      var active=k===galleryIndex;
      slide.hidden=!active;slide.setAttribute('aria-hidden',String(!active));
      galleryDots.children[k].setAttribute('aria-selected',String(active));
      galleryDots.children[k].tabIndex=active?0:-1;
    });
    galleryCount.textContent=(galleryIndex+1)+' / '+gallerySlides.length;
  }
  gallerySlides.forEach(function(slide,k){
    var title=slide.querySelector('h3').textContent;
    slide.id='syllabus-slide-'+(k+1);
    var dot=document.createElement('button');
    dot.type='button';dot.className='syllabus-dot';dot.setAttribute('role','tab');
    dot.setAttribute('aria-label','Lihat gambar '+(k+1)+': '+title);
    dot.setAttribute('aria-controls',slide.id);dot.id='syllabus-dot-'+(k+1);
    slide.setAttribute('aria-labelledby',dot.id);dot.textContent=String(k+1);
    dot.onclick=function(){showGallery(k)};galleryDots.appendChild(dot);
    slide.querySelector('[data-image-zoom]').onclick=function(){
      openImageViewer(slide.querySelector('img'),title);
    };
  });
  [].slice.call(document.querySelectorAll('#scrum-gallery [data-image-zoom]')).forEach(function(button){
    var task=button.closest('.scrum-task');
    button.onclick=function(){
      openImageViewer(button.querySelector('img'),task.querySelector('h3').textContent);
    };
  });
  document.getElementById('syllabus-prev').onclick=function(){showGallery(galleryIndex-1)};
  document.getElementById('syllabus-next').onclick=function(){showGallery(galleryIndex+1)};
  document.getElementById('syllabus-viewer-close').onclick=function(){galleryViewer.close()};
  document.getElementById('syllabus-zoom-in').onclick=function(){setGalleryZoom(galleryZoom+.25)};
  document.getElementById('syllabus-zoom-out').onclick=function(){setGalleryZoom(galleryZoom-.25)};
  var sonarqubeStatusImage=document.getElementById('sonarqube-status-image');
  sonarqubeStatusImage.onclick=function(){
    openImageViewer(sonarqubeStatusImage.querySelector('img'),'Status Terakhir Sonarqube');
  };
  [].slice.call(document.querySelectorAll('.togetherness-image-button')).forEach(function(button){
    var title=button.closest('.card').querySelector('h3').textContent;
    button.onclick=function(){openImageViewer(button.querySelector('img'),title)};
  });
  document.getElementById('syllabus-zoom-reset').onclick=function(){
    galleryPanX=0;galleryPanY=0;galleryViewerStage.scrollTop=0;galleryViewerStage.scrollLeft=0;setGalleryZoom(1);
  };
  galleryViewerStage.addEventListener('pointerdown',function(e){
    if(!galleryViewer.open||galleryZoom<=1||e.button!==0)return;
    galleryPanStart={pointerId:e.pointerId,x:e.clientX,y:e.clientY,panX:galleryPanX,panY:galleryPanY};
    galleryViewerStage.classList.add('is-panning');
    galleryViewerStage.setPointerCapture(e.pointerId);e.preventDefault();
  });
  galleryViewerStage.addEventListener('pointermove',function(e){
    if(!galleryPanStart||galleryPanStart.pointerId!==e.pointerId)return;
    galleryPanX=galleryPanStart.panX+e.clientX-galleryPanStart.x;
    galleryPanY=galleryPanStart.panY+e.clientY-galleryPanStart.y;
    clampGalleryPan();updateGalleryImageTransform();
  });
  function stopGalleryPan(e){
    if(!galleryPanStart||galleryPanStart.pointerId!==e.pointerId)return;
    galleryPanStart=null;galleryViewerStage.classList.remove('is-panning');
    if(galleryViewerStage.hasPointerCapture(e.pointerId))galleryViewerStage.releasePointerCapture(e.pointerId);
  }
  galleryViewerStage.addEventListener('pointerup',stopGalleryPan);
  galleryViewerStage.addEventListener('pointercancel',stopGalleryPan);
  galleryViewerStage.addEventListener('lostpointercapture',function(){
    galleryPanStart=null;galleryViewerStage.classList.remove('is-panning');
  });
  galleryViewerStage.addEventListener('wheel',function(e){
    if(!galleryViewer.open)return;
    e.preventDefault();setGalleryZoom(galleryZoom+(e.deltaY<0?.25:-.25));
  },{passive:false});
  galleryViewer.addEventListener('click',function(e){if(e.target===galleryViewer)galleryViewer.close()});
  gallery.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();e.stopPropagation();showGallery(galleryIndex+(e.key==='ArrowRight'?1:-1));
    }
  });
  gallery.addEventListener('click',function(e){
    if(suppressGalleryClick){e.preventDefault();e.stopPropagation();suppressGalleryClick=false}
  },true);
  showGallery(0);
  document.addEventListener('keydown',function(e){
    var k=e.key;
    if(galleryViewer.open){
      if(k==='+'||k==='='){e.preventDefault();setGalleryZoom(galleryZoom+.25)}
      else if(k==='-'||k==='_'){e.preventDefault();setGalleryZoom(galleryZoom-.25)}
      else if(k==='0'){e.preventDefault();galleryViewerStage.scrollTop=0;galleryViewerStage.scrollLeft=0;setGalleryZoom(1)}
      return;
    }
    if(k==='ArrowRight'||k==='PageDown'||k===' '){e.preventDefault();show(i+1)}
    else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();show(i-1)}
    else if(k==='Home')show(0);else if(k==='End')show(s.length-1);
    else if(k==='f'||k==='F')document.getElementById('fs').click()});
  var x0=null,touchContext=null;
  document.addEventListener('touchstart',function(e){
    x0=e.touches[0].clientX;
    touchContext=galleryViewer.open?'viewer':e.target.closest('#syllabus-gallery')?'gallery':'deck';
  },{passive:true});
  document.addEventListener('touchend',function(e){
    if(x0===null)return;
    var d=e.changedTouches[0].clientX-x0;
    if(Math.abs(d)>60){
      if(touchContext==='gallery'){
        suppressGalleryClick=true;setTimeout(function(){suppressGalleryClick=false},500);
        showGallery(galleryIndex+(d<0?1:-1));
      }else if(touchContext==='deck')show(d<0?i+1:i-1);
    }
    x0=null;touchContext=null;
  },{passive:true});

  var T=[
   ['Halaman registrasi','Halaman pendaftaran akun pengguna dengan formulir yang sederhana dan mudah digunakan, dilengkapi fitur konfirmasi password serta opsi untuk menampilkan atau menyembunyikan password.','','img/mtools-register.jpg','Halaman registrasi M-Tools dengan formulir nama, email, password, dan konfirmasi password'],
   ['JSON Difference Explorer','Tool untuk membandingkan dua data JSON dan menampilkan perbedaannya. Perubahan berupa penambahan dan penghapusan data ditampilkan dengan penanda warna agar mudah dikenali.','','img/mtools-json-difference-explorer.jpg','JSON Difference Explorer membandingkan dua data JSON dan menyorot baris yang berubah'],
   ['Dependency Graph Visualizer','Tool untuk menganalisis hubungan antar-modul dalam proyek Python. Menampilkan grafik dependency interaktif, circular dependency, serta modul yang memiliki keterkaitan tinggi.','','img/mtools-dependency-graph.png','Dashboard Dependency Graph Visualizer dengan grafik dependensi modul Python dan statistik analisis'],
   ['Django Project Analyzer','Tool untuk menganalisis struktur proyek Django, termasuk aplikasi, konfigurasi URL, model, endpoint, dan hubungan antar-model dalam bentuk visualisasi.','','img/mtools-django-project-analyzer.png','Dashboard Django Project Analyzer yang menampilkan ringkasan aplikasi, endpoint, model, dan grafik relasi'],
   ['Migration Doctor','Tool untuk memeriksa model dan migration Django guna menemukan potensi masalah sebelum perubahan diterapkan. Hasil analisis dikelompokkan menjadi Critical, Warning, dan Info.','','img/mtools-migration-doctor.png','Dashboard Migration Doctor dengan ringkasan temuan dan daftar analisis migration Django'],
   ['Development Command Manager','Tool berbasis CLI yang mempermudah developer menjalankan dan menghentikan perintah pengembangan, seperti Django server, Celery worker, serta pemeriksaan kualitas kode.','','img/mtools-command-manager.jpg','Tampilan terminal Development Command Manager berisi status proses dan pilihan perintah']];
  var tl=document.querySelector('#tabs ul'),pn=document.querySelector('#tabs .panel');
  function pick(k){
    [].slice.call(tl.querySelectorAll('button')).forEach(function(b,j){b.setAttribute('aria-selected',j===k)});
    pn.classList.remove('sw');void pn.offsetWidth;pn.classList.add('sw');
    pn.replaceChildren();
    var title=document.createElement('h3'),description=document.createElement('p');
    var imageButton=document.createElement('button'),image=document.createElement('img');
    title.textContent=T[k][0];description.textContent=T[k][1];description.className='project-description';
    imageButton.type='button';imageButton.className='project-image-button';
    imageButton.setAttribute('aria-label','Perbesar gambar '+T[k][0]);
    image.src=T[k][3];image.alt=T[k][4];image.className='project-image';image.loading='lazy';
    imageButton.appendChild(image);
    imageButton.onclick=function(){openImageViewer(image,T[k][0])};
    pn.append(title,description);
    if(T[k][2]){
      var result=document.createElement('div');
      result.textContent=T[k][2];result.className='res';pn.appendChild(result);
    }
    pn.appendChild(imageButton);
  }
  T.forEach(function(t,k){var li=document.createElement('li'),b=document.createElement('button');
    b.setAttribute('role','tab');b.textContent=t[0];b.onclick=function(){pick(k)};li.appendChild(b);tl.appendChild(li)});
  pick(0);show(0);
})();
