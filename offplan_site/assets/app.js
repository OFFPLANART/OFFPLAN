async function loadContent(){try{const r=await fetch('/content/works.json');if(!r.ok)throw new Error('Content unavailable');return await r.json()||{}}catch(e){return {}}}
async function loadWorks(){const data=await loadContent();return Array.isArray(data.works)?data.works:[]}
function money(v){if(!v)return '';const n=Number(String(v).replace(',','.'));return Number.isFinite(n)?new Intl.NumberFormat('pl-PL').format(n)+' zł':v+' zł'}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function clampFrameValue(value,min,max,fallback){
  if(value===undefined||value===null||value==='')return fallback;
  const number=Number(value);
  return Number.isFinite(number)?Math.max(min,Math.min(max,number)):fallback;
}
function applyHomeFrame(img,settings,prefix,src,alt){
  if(!img||!src)return;
  img.hidden=true;
  img.alt=alt;
  const x=clampFrameValue(settings[prefix+'_x'],0,100,50);
  const y=clampFrameValue(settings[prefix+'_y'],0,100,50);
  const zoom=clampFrameValue(settings[prefix+'_zoom'],100,250,100)/100;
  img.style.objectPosition=x+'% '+y+'%';
  img.style.transformOrigin=x+'% '+y+'%';
  img.style.transform='scale('+zoom+')';
  // Reveal only the selected CMS image once it is ready, never a demo image.
  const reveal=()=>{if(img.naturalWidth>0)img.hidden=false;};
  img.addEventListener('load',reveal,{once:true});
  img.src=src;
  if(img.complete&&img.naturalWidth>0){img.removeEventListener('load',reveal);reveal();}
}
async function renderGallery(){
  const grid=document.querySelector('#works-grid');
  if(!grid)return;
  const data=await loadContent();
  const works=Array.isArray(data.works)?data.works:[];
  const settings=data.homepage||{};
  if(!works.length){grid.innerHTML='<p class="loading">Works coming soon.</p>'}
  else {grid.innerHTML=works.map(w=>`<a class="work-card" href="/work.html?slug=${encodeURIComponent(w.slug||'')}"><img loading="lazy" src="${esc(w.image||'')}" alt="${esc(w.title||'Artwork')}"><div class="work-meta"><span class="work-title">${esc(w.title||'Untitled')}</span><span class="work-dim">${esc(w.dimensions||'')}</span></div></a>`).join('')}
  const featured=works.find(w=>w.featured&&w.image)||works.find(w=>w.image);
  const heroPath=settings.hero_image||featured?.image;
  const heroWork=works.find(w=>w.image===heroPath);
  if(heroPath)applyHomeFrame(document.querySelector('#hero-art img'),settings,'hero',heroPath,heroWork?.title||'OFFPLAN artwork');
  const aboutWork=works[2]?.image?works[2]:featured;
  const aboutPath=settings.about_image||aboutWork?.image;
  if(aboutPath)applyHomeFrame(document.querySelector('.about-image img'),settings,'about',aboutPath,
    settings.about_image?'OFFPLAN artwork detail':'Detail of '+(aboutWork.title||'OFFPLAN artwork'));
}
async function renderDetail(){
  const root=document.querySelector('#work-detail');
  if(!root)return;
  const slug=new URLSearchParams(location.search).get('slug');
  const works=await loadWorks();
  const work=works.find(x=>x.slug===slug);
  if(!work){
    root.innerHTML='<div class="not-found">Work not found.</div>';
    return;
  }
  const title=String(work.title||'Untitled');
  const photoPaths=[work.image,...(Array.isArray(work.gallery)?work.gallery:[])]
    .map(item=>typeof item==='string'?item:item?.image)
    .filter(path=>typeof path==='string'&&path.trim())
    .map(path=>path.trim());
  const pics=[...new Set(photoPaths)];
  const hasPhotos=pics.length>0;
  const multiple=pics.length>1;
  const statusMap={available:'Available',reserved:'Reserved',sold:'Sold'};
  const status=Object.hasOwn(statusMap,work.status)?work.status:'';
  const sale=!!work.salePrice;
  const current=sale?work.salePrice:work.price;
  const specRows=[['Technique',work.technique],['Dimensions',work.dimensions],['Year',work.year]]
    .filter(row=>row[1])
    .map(([label,value])=>`<div class="spec-row"><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('');
  const enquiry="tel:+48796445777";
  const photoAlt=index=>multiple?`${title} — image ${index+1} of ${pics.length}`:title;
  const counter=index=>`${String(index+1).padStart(2,'0')} / ${String(pics.length).padStart(2,'0')}`;
  const pager=(placement)=>multiple?`<div class="${placement==='lightbox'?'lightbox-pager':'detail-pager'}" aria-label="Image navigation">
    <button type="button" data-photo-step="-1" aria-label="Previous image"><span class="line-arrow line-arrow--left" aria-hidden="true"></span></button>
    <span class="photo-counter" data-photo-counter aria-live="polite">${counter(0)}</span>
    <button type="button" data-photo-step="1" aria-label="Next image"><span class="line-arrow line-arrow--right" aria-hidden="true"></span></button>
  </div>`:'';
  const thumbnails=multiple?`<div class="detail-thumbs" aria-label="Artwork photographs">
    ${pics.map((path,i)=>`<button type="button" class="${i===0?'active':''}" data-photo-index="${i}" aria-label="View image ${i+1} of ${pics.length}" aria-pressed="${i===0}"><img loading="lazy" src="${esc(path)}" alt=""></button>`).join('')}
  </div>`:'';
  const visual=hasPhotos?`<button type="button" class="detail-image-trigger" data-open-lightbox aria-label="Open full-screen view of ${esc(title)}">
    <img class="detail-main-image" id="main-art-image" src="${esc(pics[0])}" alt="${esc(photoAlt(0))}">
  </button>
  <div class="detail-tools">${pager('detail')}<button type="button" class="detail-enlarge" data-open-lightbox>View full screen <span class="line-arrow line-arrow--ne" aria-hidden="true"></span></button></div>
  ${thumbnails}`:'<p class="detail-image-empty">Photograph coming soon.</p>';
  const lightbox=hasPhotos?`<dialog class="artwork-lightbox" id="artwork-lightbox" aria-labelledby="lightbox-title">
    <div class="lightbox-top">
      <p class="lightbox-title" id="lightbox-title">${esc(title)}</p>
      <div class="lightbox-actions">
        <button type="button" data-lightbox-zoom aria-pressed="false">Zoom in +</button>
        <button type="button" data-lightbox-close autofocus>Close ×</button>
      </div>
    </div>
    <div class="lightbox-image-area"><img id="lightbox-image" alt=""></div>
    ${multiple?`<div class="lightbox-bottom">${pager('lightbox')}</div>`:''}
  </dialog>`:'';
  document.title=title+' — OFFPLAN.';
  root.innerHTML=`<article class="detail-layout">
    <div class="detail-visual">${visual}</div>
    <div class="detail-info">
      <p class="eyebrow">OFFPLAN. / ORIGINAL ARTWORK</p>
      <h1>${esc(title)}</h1>
      ${status?`<p class="status ${status}"><span class="status-dot" aria-hidden="true"></span>${statusMap[status]}</p>`:''}
      ${specRows?`<dl class="detail-specs">${specRows}</dl>`:''}
      ${work.description?`<p class="detail-description">${esc(work.description)}</p>`:''}
      ${current?`<div class="price-block">${sale&&work.price?`<span class="price-old">${esc(money(work.price))}</span>`:''}<span class="price-current">${esc(money(current))}</span></div>`:''}
      <a class="inquiry-button" id="ask-work" href="${esc(enquiry)}" aria-label="Call OFFPLAN about ${esc(title)}"><svg class="contact-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 3a2 2 0 0 1-.5 2.1L8 10.1a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c1 .3 2 .6 3 .7a2 2 0 0 1 1.6 1.9Z"/></svg><span>Phone</span></a>
      <a class="detail-email" href="mailto:offplan.art@gmail.com?subject=${esc(encodeURIComponent('Enquiry about '+title))}" aria-label="Email OFFPLAN about ${esc(title)}"><svg class="contact-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6.5 8.5 7 8.5-7"/></svg><span>Email</span></a>
    </div>
  </article>${lightbox}`;
  if(!hasPhotos)return;

  const image=root.querySelector('#main-art-image');
  const dialog=root.querySelector('#artwork-lightbox');
  const fullImage=root.querySelector('#lightbox-image');
  const imageArea=root.querySelector('.lightbox-image-area');
  const zoomButton=root.querySelector('[data-lightbox-zoom]');
  const closeButton=root.querySelector('[data-lightbox-close]');
  const thumbs=[...root.querySelectorAll('[data-photo-index]')];
  let selected=0;
  let zoomed=false;
  let returnFocus=null;

  function setZoom(next){
    zoomed=next;
    imageArea.classList.toggle('is-zoomed',zoomed);
    zoomButton.setAttribute('aria-pressed',String(zoomed));
    zoomButton.textContent=zoomed?'Zoom out −':'Zoom in +';
    requestAnimationFrame(()=>{
      if(!dialog.open)return;
      if(zoomed){
        imageArea.scrollLeft=(imageArea.scrollWidth-imageArea.clientWidth)/2;
        imageArea.scrollTop=(imageArea.scrollHeight-imageArea.clientHeight)/2;
      }else{
        imageArea.scrollLeft=0;
        imageArea.scrollTop=0;
      }
    });
  }
  function updateFullImage(){
    fullImage.src=pics[selected];
    fullImage.alt=photoAlt(selected);
  }
  function selectPhoto(index){
    selected=(index+pics.length)%pics.length;
    image.src=pics[selected];
    image.alt=photoAlt(selected);
    thumbs.forEach((thumb,i)=>{
      thumb.classList.toggle('active',i===selected);
      thumb.setAttribute('aria-pressed',String(i===selected));
    });
    root.querySelectorAll('[data-photo-counter]').forEach(label=>label.textContent=counter(selected));
    if(dialog.open){
      updateFullImage();
      setZoom(false);
    }
  }
  thumbs.forEach(thumb=>thumb.addEventListener('click',()=>selectPhoto(Number(thumb.dataset.photoIndex))));
  root.querySelectorAll('[data-photo-step]').forEach(button=>button.addEventListener('click',()=>selectPhoto(selected+Number(button.dataset.photoStep))));
  root.querySelectorAll('[data-open-lightbox]').forEach(button=>button.addEventListener('click',()=>{
    if(typeof dialog.showModal!=='function'){
      window.open(pics[selected],'_blank','noopener');
      return;
    }
    returnFocus=button;
    updateFullImage();
    dialog.showModal();
    document.body.classList.add('artwork-lightbox-open');
    setZoom(false);
    closeButton.focus();
  }));
  closeButton.addEventListener('click',()=>dialog.close());
  zoomButton.addEventListener('click',()=>setZoom(!zoomed));
  dialog.addEventListener('close',()=>{
    document.body.classList.remove('artwork-lightbox-open');
    setZoom(false);
    if(returnFocus)returnFocus.focus({preventScroll:true});
  });
  dialog.addEventListener('keydown',event=>{
    if(!multiple||zoomed||!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    selectPhoto(selected+(event.key==='ArrowRight'?1:-1));
  });
}
function initMenu(){
  const header=document.querySelector('.site-header');
  const toggle=header?.querySelector('.menu-toggle');
  const nav=header?.querySelector('nav');
  if(!toggle||!nav)return;
  if(!nav.id)nav.id='site-navigation';
  toggle.setAttribute('aria-controls',nav.id);
  const setOpen=open=>{
    header.classList.toggle('menu-open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Zamknij menu':'Otwórz menu');
  };
  setOpen(false);
  toggle.addEventListener('click',()=>setOpen(!header.classList.contains('menu-open')));
  nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>setOpen(false)));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&header.classList.contains('menu-open')){
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click',event=>{
    if(header.classList.contains('menu-open')&&!header.contains(event.target))setOpen(false);
  });
  const narrow=window.matchMedia('(max-width:600px)');
  narrow.addEventListener('change',event=>{
    if(!event.matches)setOpen(false);
  });
}
function initAboutNavigation(){
  const about=document.getElementById('about');
  const contact=document.getElementById('contact');
  const main=about?.closest('main');
  if(!about||!contact||!main)return;

  let follow=false;
  let frame=0;
  function centerAbout(){
    if(!follow||location.hash!=='#about')return;
    const viewport=document.documentElement.clientHeight;
    const height=about.getBoundingClientRect().height;
    // The short footer alone cannot always provide enough space to center About.
    const extra=Math.max(0,Math.ceil((viewport-height)/2-contact.getBoundingClientRect().height));
    main.style.paddingBottom=extra?extra+'px':'';
    about.scrollIntoView({block:height>viewport?'start':'center'});
  }
  function scheduleCenter(){
    if(!follow)return;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(centerAbout);
  }
  function syncHash(){
    follow=location.hash==='#about';
    if(follow)scheduleCenter();
    else{
      cancelAnimationFrame(frame);
      main.style.paddingBottom='';
    }
  }

  document.querySelectorAll('a[href="#about"]').forEach(link=>link.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(location.hash!=='#about')history.pushState(null,'','#about');
    syncHash();
  }));
  window.addEventListener('hashchange',syncHash);
  window.addEventListener('resize',scheduleCenter);
  window.addEventListener('load',scheduleCenter);
  // Recenter while the gallery's asynchronous photos settle, unless the visitor
  // has taken over scrolling. This also handles links from artwork detail pages.
  if(typeof ResizeObserver==='function'){
    const observer=new ResizeObserver(scheduleCenter);
    [document.querySelector('#works-grid'),about,contact].filter(Boolean).forEach(el=>observer.observe(el));
  }
  ['wheel','touchstart','pointerdown'].forEach(type=>window.addEventListener(type,()=>{follow=false;},{passive:true,capture:true}));
  document.addEventListener('keydown',event=>{
    if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))follow=false;
  });
  syncHash();
}
document.addEventListener('DOMContentLoaded',()=>{renderGallery();renderDetail();initMenu();initAboutNavigation()});
