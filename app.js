(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const config = window.BAKERY_CONFIG || {};
  const STORE = 'anuradha-cakes-site-v1';
  const IMAGE_BASE = '/anuradhacake/';
  const image = (name) => `${IMAGE_BASE}${String(name).split('/').pop()}`;
  const rawImage = (name) => `https://raw.githubusercontent.com/a1codeverse/anuradhacake/main/${String(name).split('/').pop()}`;
  function attachImageFallbacks(root = document) {
    $$('.js-bakery-image', root).forEach(img => {
      if (img.dataset.fallbackBound) return;
      img.dataset.fallbackBound = '1';
      img.addEventListener('error', () => {
        if (img.dataset.rawFallback) return;
        img.dataset.rawFallback = '1';
        img.src = rawImage(img.dataset.file || img.src);
      });
    });
  }
  const products = [
    { id:'floral', name:'Blush Garden Cake', category:'Celebration Cakes', description:'Soft florals, delicate details and a little romance.', image:image('pink-floral-cake.webp'), tag:'Bestseller' },
    { id:'chocolate', name:'Chocolate Cloud Drip', category:'Premium Cakes', description:'A rich chocolate finish topped with creamy swirls.', image:image('chocolate-drip-cake.webp'), tag:'Chocolate lover' },
    { id:'pokemon', name:'Little Explorer Theme Cake', category:'Theme Cakes', description:'A playful custom creation for a big little day.', image:image('pokemon-theme-cake.jpeg'), tag:'Made to order' },
    { id:'boss', name:'Little Boss Celebration', category:'Theme Cakes', description:'A fun character-inspired cake for the star of the day.', image:image('boss-baby-theme-cake.jpeg'), tag:'Custom theme' },
    { id:'halfhalf', name:'The Two-Tone Classic', category:'Premium Cakes', description:'A beautiful blend of chocolate and vanilla finishes.', image:image('half-chocolate-vanilla-cake.jpeg'), tag:'Signature look' },
    { id:'rosette', name:'Vanilla Rosette Cake', category:'Celebration Cakes', description:'Classic white frosting with elegant piped rosettes.', image:image('vanilla-rosette-cake.jpeg'), tag:'Timeless' },
    { id:'cherry', name:'Cherry & Cream Cake', category:'Celebration Cakes', description:'Cloud-soft cream, cherries and a golden finish.', image:image('white-cherry-cake.jpeg'), tag:'Celebration pick' },
    { id:'oreo', name:'Cookies & Cream Drip', category:'Premium Cakes', description:'Chocolate drip, cookie crunch and creamy frosting.', image:image('oreo-drip-cake.jpeg'), tag:'Fan favourite' },
    { id:'birthday', name:'Sweet Little Birthday', category:'Celebration Cakes', description:'A personal message and a cake made for the moment.', image:image('heart-message-cake.jpeg'), tag:'Personalised' },
    { id:'cricket', name:'Match Day Theme Cake', category:'Theme Cakes', description:'A cricket-inspired design for the biggest fan.', image:image('cricket-theme-cake.jpeg'), tag:'Custom theme' },
    { id:'mug', name:'Coffee Mug Cake', category:'Theme Cakes', description:'A playful coffee-inspired cake for a special surprise.', image:image('coffee-mug-cake.jpeg'), tag:'Quirky favourite' },
    { id:'tea', name:'Almond Tea Cake', category:'Desserts & More', description:'A homely tea-time favourite with a nutty finish.', image:image('dry-fruit-tea-cake.jpeg'), tag:'Tea time' },
    { id:'choccream', name:'Classic Chocolate Cream', category:'Premium Cakes', description:'A rich cocoa cake with a smooth, classic finish.', image:image('chocolate-cream-cake.jpeg'), tag:'Chocolate classic' },
    { id:'fruittea', name:'Fruit Tea Cake', category:'Desserts & More', description:'A lovely tea-time bake with a generous fruit finish.', image:image('fruit-tea-cake.jpeg'), tag:'Tea time' }
  ];
  const dessertItems = [
    { name:'Chocolate Brownies', image:'chocolate-brownies.jpeg' },
    { name:'Chocolate Donuts', image:'chocolate-donuts.webp' },
    { name:'Dry Fruit Bites', image:'dry-fruit-bites.jpeg' },
    { name:'Celebration Hampers', image:'celebration-hamper.jpeg' },
    { name:'Fruit Tea Cake', image:'fruit-tea-cake.jpeg' },
    { name:'Almond Tea Cake', image:'dry-fruit-tea-cake.jpeg' }
  ];
  const defaultSlides = [
    { eyebrow:'CLASSIC CELEBRATIONS', title:'A classic made<br><em>for every celebration.</em>', copy:'Elegant rosettes, soft vanilla layers and thoughtful finishing touches.', image:'vanilla-rosette-cake.jpeg', position:'center 48%', link:'#cakes', cta:'Explore celebration cakes' },
    { eyebrow:'TWO FLAVOURS, ONE MOMENT', title:'A little choice<br><em>for every sweet tooth.</em>', copy:'Beautifully balanced flavours for the people who cannot pick just one.', image:'half-chocolate-vanilla-cake.jpeg', position:'center 48%', link:'#cakes', cta:'Find your favourite' },
    { eyebrow:'MADE FOR CHOCOLATE LOVERS', title:'A little chocolate<br><em>goes a long way.</em>', copy:'Rich chocolate, creamy swirls and a glossy drip for the sweetest celebrations.', image:'chocolate-drip-cake.webp', position:'center 50%', link:'#cakes', cta:'Explore chocolate cakes' },
    { eyebrow:'FLOWERS, COLOUR & JOY', title:'A little beauty<br><em>in every detail.</em>', copy:'Delicate floral touches and soft colours, made for memorable moments.', image:'pink-floral-cake.webp', position:'center 48%', link:'#studio', cta:'Create a floral cake' },
    { eyebrow:'SWEET MOMENTS TO SHARE', title:'Make a wish.<br><em>We will make it sweeter.</em>', copy:'Fresh cream, pretty details and a cake that makes the whole table smile.', image:'white-cherry-cake.jpeg', position:'center 48%', link:'#studio', cta:'Design your cake' }
  ];
  const seasonalPresets = [
    { name:'Diwali', title:'A little sparkle for Diwali', eyebrow:'FESTIVE COLLECTION', copy:'Celebrate the festival of lights with thoughtfully made treats and gifting.', image:'celebration-hamper.jpeg' },
    { name:'Christmas', title:'A sweeter kind of Christmas', eyebrow:'FESTIVE COLLECTION', copy:'Bring a little festive joy to the table with cakes and gift boxes.', image:'chocolate-drip-cake.webp' },
    { name:'New Year', title:'A delicious start to the year', eyebrow:'FESTIVE COLLECTION', copy:'Welcome new beginnings with something made to share.', image:'vanilla-rosette-cake.jpeg' },
    { name:'Holi', title:'A colourful kind of celebration', eyebrow:'FESTIVE COLLECTION', copy:'Make the festival of colours even sweeter.', image:'pink-floral-cake.webp' },
    { name:'Eid', title:'Sweet moments, shared together', eyebrow:'FESTIVE COLLECTION', copy:'Celebrate togetherness with handcrafted cakes and thoughtful hampers.', image:'celebration-hamper.jpeg' },
    { name:'Raksha Bandhan', title:'A little sweetness for your bond', eyebrow:'FESTIVE COLLECTION', copy:'Send love with a cake or hamper made for your favourite person.', image:'dry-fruit-bites.jpeg' }
  ];
  function readState(){ try { return JSON.parse(localStorage.getItem(STORE)) || { hidden:[], seasonal:[], productEdits:{} }; } catch { return { hidden:[], seasonal:[], productEdits:{} }; } }
  function saveState(s){ localStorage.setItem(STORE, JSON.stringify(s)); }
  let state = readState();
  let slideIndex = 0;
  let slideTimer;
  let bannerTransitionToken = 0;
  let lastCustomBrief = '';
  const today = new Date();
  const localDate = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; };
  const activeSeasonal = state.seasonal.filter(s => s.enabled && (!s.start || s.start <= localDate(today)) && (!s.end || s.end >= localDate(today)));
  const permanentSlides = defaultSlides.map((s,i) => ({...s, ...(state.heroSlides?.[i] || {})}));
  const slides = [...activeSeasonal.map(s => ({ ...s, title:s.title || `${s.name} at Anuradha's Cakes`, eyebrow:s.eyebrow || 'SEASONAL COLLECTION', copy:s.copy || 'Celebrate the season with something sweet.', link:'#cakes', cta:'Explore the collection', seasonal:true })), ...permanentSlides];
  function escapeHtml(value){ return String(value ?? '').replace(/[&<>\"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[ch])); }
  function showSlide(i){
    slideIndex = (i + slides.length) % slides.length;
    const s = slides[slideIndex];
    const heroPhoto = $('#heroImage');
    const requestedFile = String(s.image).split('/').pop();
    const imageToken = ++bannerTransitionToken;
    heroPhoto.dataset.file = requestedFile;
    heroPhoto.style.objectPosition = s.position || 'center 50%';
    heroPhoto.dataset.rawFallback = '0';
    heroPhoto.onerror = () => {
      if (heroPhoto.dataset.rawFallback !== '1') {
        heroPhoto.dataset.rawFallback = '1';
        heroPhoto.src = rawImage(heroPhoto.dataset.file);
      }
    };
    heroPhoto.classList.add('is-changing');
    const incomingPhoto = new Image();
    incomingPhoto.onload = () => {
      if (imageToken !== bannerTransitionToken) return;
      heroPhoto.src = incomingPhoto.src;
      requestAnimationFrame(() => heroPhoto.classList.remove('is-changing'));
    };
    incomingPhoto.onerror = () => {
      if (imageToken !== bannerTransitionToken) return;
      heroPhoto.src = image(requestedFile);
      requestAnimationFrame(() => heroPhoto.classList.remove('is-changing'));
    };
    incomingPhoto.src = image(requestedFile);
    $('#heroEyebrow').textContent = s.eyebrow;
    $('#heroTitle').innerHTML = s.line1 ? `${escapeHtml(s.line1)}<br><em>${escapeHtml(s.line2 || '')}</em>` : (s.seasonal ? escapeHtml(s.title) : s.title);
    $('#heroCopy').textContent = s.copy;
    $('#heroPrimary').href = s.link || '#cakes';
    $('#heroPrimary').innerHTML = `${s.cta || 'Explore the collection'} <span>↗</span>`;
    $('#slideCurrent').textContent = String(slideIndex+1).padStart(2,'0');
    $('#slideTotal').textContent = String(slides.length).padStart(2,'0');
    $('#heroDots').innerHTML = slides.map((_,n)=>`<button class="hero-dot ${n===slideIndex?'active':''}" aria-label="Go to slide ${n+1}" data-slide="${n}"></button>`).join('');
    $$('.hero-dot').forEach(b => b.addEventListener('click',()=>{showSlide(Number(b.dataset.slide)); resetTimer();}));
  }
  function pauseTimer(){ clearInterval(slideTimer); slideTimer = undefined; }
  function resetTimer(){
    pauseTimer();
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
    slideTimer = setInterval(()=>{ if(document.visibilityState === 'visible') showSlide(slideIndex+1); },3400);
  }
  function renderProducts(category='All'){
    const hidden = new Set(state.hidden || []);
    const extras = JSON.parse(localStorage.getItem('anuradha-cakes-extra-products') || '[]');
    const allProducts = [...products, ...extras];
    const deleted = new Set(state.deleted || []);
    const list = allProducts.filter(p => !hidden.has(p.id) && !deleted.has(p.id) && (category==='All' || p.category===category));
    $('#productGrid').innerHTML = list.map(p=>{
      const edit = state.productEdits?.[p.id] || {};
      return `<article class="product-card"><button class="product-image" data-product="${p.id}" aria-label="Enquire about ${edit.name || p.name}"><img class="js-bakery-image" data-file="${String(edit.image || p.image).split('/').pop()}" src="${image(edit.image || p.image)}" alt="${edit.name || p.name}" loading="lazy"><span class="product-tag">${edit.tag || p.tag}</span><span class="product-arrow">↗</span></button><div class="product-meta"><div><p>${edit.category || p.category}</p><h3>${edit.name || p.name}</h3><span>${edit.description || p.description}</span></div><button class="mini-enquire" data-product="${p.id}">Enquire ↗</button></div></article>`;
    }).join('') || '<p class="empty-products">A new collection is on its way. Please check back soon.</p>';
    attachImageFallbacks($('#productGrid'));
    $$('[data-product]').forEach(el=>el.addEventListener('click',()=>{ const p=[...products, ...JSON.parse(localStorage.getItem('anuradha-cakes-extra-products') || '[]')].find(x=>x.id===el.dataset.product); if(!p)return; $('#customCakeForm').elements.message.value = (state.productEdits?.[p.id]?.name || p.name); $('#studio').scrollIntoView({behavior:'smooth'}); }));
  }
  function showToast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),3400); }
  function formData(){ const f=$('#customCakeForm'); return Object.fromEntries(new FormData(f).entries()); }
  function formatPreferredTime(value){
    if(!value) return 'Flexible / To be discussed';
    const [hourText,minute='00']=String(value).split(':');
    const hour=Number(hourText);
    if(!Number.isFinite(hour)) return value;
    return `${hour%12 || 12}:${minute} ${hour>=12?'PM':'AM'}`;
  }
  function buildBrief(d){ return [`Hello ${config.brandName || "Anuradha's Cakes"}! I'd like to enquire about a custom cake.`,`Flavour: ${d.flavour || 'Not selected'}`,`Weight: ${d.weight || 'Not selected'}`,`Shape: ${d.shape || 'Not selected'}`,`Finish: ${d.finish || 'Not selected'}`,`Topping: ${d.topping || 'Not selected'}`,`Occasion: ${d.occasion || 'Not selected'}`,`Colour: ${d.colour || 'Not specified'}`,`Cake message: ${d.message || 'Not specified'}`,`Details: ${d.notes || 'None'}`,`Preferred branch: ${d.branch || 'Not selected'}`,`Required date: ${d.date || 'Not selected'}`,`Delivery time: ${d.time ? formatPreferredTime(d.time) : 'Flexible / To be discussed'}`,`Reference image to attach in WhatsApp: ${d.referenceName || 'Not provided'}`,`Please share availability and final pricing. (This is an enquiry, not a confirmed order.)`].join('\n'); }
  function downloadShareFile(file){
    const url=URL.createObjectURL(file);
    const link=document.createElement('a');
    link.href=url;
    link.download=file.name || 'cake-enquiry-image.png';
    link.style.display='none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),15000);
  }

  function openWhatsApp(text, referenceFile=null, designData=null){
    const num='919522413550';
    const encodedText=encodeURIComponent(text);
    const webUrl='https://web.whatsapp.com/send?phone='+num+'&text='+encodedText;
    const fallbackUrl='https://wa.me/'+num+'?text='+encodedText;
    const ua=navigator.userAgent||'';
    const isAndroid=/Android/i.test(ua);
    const isIOS=/iPhone|iPad|iPod/i.test(ua) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
    const isMobile=isAndroid||isIOS;

    // Generate the cake preview PNG from the exact current form selections.
    let designFile=null;
    try{
      if(designData && typeof window.exportCakeDesignFile==='function'){
        designFile=window.exportCakeDesignFile(designData);
      }
    }catch(error){
      console.error('Cake preview image export failed:',error);
    }

    // If the Three.js exporter is not ready, capture the visible preview canvas.
    if(!(designFile instanceof File) || designFile.size===0){
      try{
        const canvas=document.querySelector('#modalCakeRoot canvas') || document.querySelector('#liveCakeArt canvas');
        if(canvas && canvas.width && canvas.height){
          const dataUrl=canvas.toDataURL('image/png');
          const binary=atob(dataUrl.split(',')[1]);
          const bytes=new Uint8Array(binary.length);
          for(let i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i);
          designFile=new File([bytes],'Anuradhas-Cakes-Custom-Design.png',{type:'image/png',lastModified:Date.now()});
        }
      }catch(error){
        console.error('Fallback cake canvas export failed:',error);
      }
    }

    // IMPORTANT: send exactly one image to WhatsApp. Some Android share targets
    // drop every attachment when multiple images and text are shared together.
    // The custom cake preview takes priority over the optional inspiration photo.
    const shareFile=(designFile instanceof File && designFile.size>0)
      ? designFile
      : ((referenceFile instanceof File && referenceFile.size>0) ? referenceFile : null);

    if(isMobile && shareFile && typeof navigator.share==='function' && typeof navigator.canShare==='function'){
      const oneFile=[shareFile];
      try{
        if(navigator.canShare({files:oneFile})){
          let sharePromise;
          if(isIOS){
            // WebKit may ignore files when text is included in the same share payload.
            // Copy the order brief separately, then share the image file on its own.
            try{
              if(navigator.clipboard && navigator.clipboard.writeText){
                navigator.clipboard.writeText(text).catch(error=>console.warn('Order text clipboard copy failed:',error));
              }
            }catch(error){
              console.warn('Order text clipboard copy unavailable:',error);
            }
            sharePromise=navigator.share({
              title:"Anuradha's Cakes — Custom cake preview",
              files:oneFile
            });
            showToast('Cake image is ready to share. Choose WhatsApp and the bakery chat. Order text has been copied; paste it as the caption.');
          }else{
            // Android: one image + text avoids WhatsApp's multi-image MIME-type issue.
            sharePromise=navigator.share({
              title:"Anuradha's Cakes — Custom cake enquiry",
              text,
              files:oneFile
            });
            showToast('Choose WhatsApp, then choose +91 95224 13550. One cake-preview image and your enquiry text are included.');
          }
          sharePromise.then(()=>{
            showToast('WhatsApp share opened. Check that the cake image is attached before pressing Send.');
          }).catch(error=>{
            if(error && error.name==='AbortError'){
              showToast('Sharing cancelled. Nothing was sent to WhatsApp.');
              return;
            }
            console.error('Native WhatsApp image sharing failed:',error);
            downloadShareFile(shareFile);
            showToast('Image sharing was not supported. Cake preview downloaded; attach it in WhatsApp.');
            window.location.href=isAndroid
              ? 'intent://send?phone='+num+'&text='+encodedText+'#Intent;scheme=whatsapp;package=com.whatsapp;S.browser_fallback_url='+encodeURIComponent(fallbackUrl)+';end'
              : fallbackUrl;
          });
          return true;
        }
      }catch(error){
        console.warn('Native image sharing is unavailable:',error);
      }
    }

    // Desktop or unsupported phone browsers: download one cake PNG and open chat.
    if(shareFile) downloadShareFile(shareFile);
    showToast(shareFile
      ? 'Cake preview downloaded. WhatsApp chat opening — attach the PNG before sending.'
      : 'Cake preview image could not be generated. Reopen the 3D preview and try again.');
    const openDirectChat=()=>{
      if(isAndroid){
        window.location.href='intent://send?phone='+num+'&text='+encodedText+'#Intent;scheme=whatsapp;package=com.whatsapp;S.browser_fallback_url='+encodeURIComponent(fallbackUrl)+';end';
      }else if(isIOS){
        window.location.href=fallbackUrl;
      }else{
        window.location.href=webUrl;
      }
    };
    if(shareFile) window.setTimeout(openDirectChat,650);
    else openDirectChat();
    return true;
  }
  function previewPhotoFilter(value, flavour, finish){
    const raw = String(value || '').trim().toLowerCase();
    if (raw.includes('pink') || raw.includes('rose')) return 'sepia(.20) saturate(1.45) hue-rotate(292deg) brightness(1.02)';
    if (raw.includes('red')) return 'sepia(.38) saturate(1.55) hue-rotate(318deg) brightness(.99)';
    if (raw.includes('blue')) return 'sepia(.22) saturate(1.45) hue-rotate(165deg)';
    if (raw.includes('purple') || raw.includes('lavender')) return 'sepia(.25) saturate(1.4) hue-rotate(228deg)';
    if (raw.includes('green') || raw.includes('sage')) return 'sepia(.32) saturate(1.35) hue-rotate(55deg)';
    if (raw.includes('yellow') || raw.includes('gold')) return 'sepia(.36) saturate(1.35) hue-rotate(4deg)';
    if (raw.includes('chocolate') || raw.includes('brown')) return 'sepia(.7) saturate(1.2) brightness(.78)';
    if (raw.includes('black')) return 'grayscale(.12) brightness(.78) contrast(1.06)';
    if (raw.includes('white') || raw.includes('ivory')) return 'brightness(1.04) saturate(.78)';
    if (String(flavour || '').toLowerCase().includes('chocolate') || finish === 'Chocolate ganache') return 'sepia(.58) saturate(1.12) brightness(.84)';
    if (String(flavour || '').toLowerCase().includes('red velvet')) return 'sepia(.3) saturate(1.35) hue-rotate(320deg)';
    return 'none';
  }
  function updatePreview(){
    const d=formData();
    d.referenceName=$('#referenceImage').files[0]?.name || '';
    lastCustomBrief=buildBrief(d);

    // React + Three.js listen for this event and rebuild the interactive 3D cake.
    window.dispatchEvent(new CustomEvent('cake-design:update', {
      detail: {
        flavour:d.flavour || 'Vanilla',
        weight:d.weight || '1 kg',
        shape:d.shape || 'Round',
        finish:d.finish || 'Whipped cream',
        occasion:d.occasion || 'Birthday',
        colour:d.colour || '',
        topping:d.topping || 'Fresh flowers',
        message:d.message || ''
      }
    }));

    const labels={
      '#liveCakeFlavour':d.flavour || 'Choose flavour',
      '#liveCakeFinish':d.finish || 'Choose finish',
      '#liveCakeShape':d.shape || 'Round',
      '#liveCakeTopping':d.topping || 'Choose topping'
    };
    Object.entries(labels).forEach(([selector,value])=>{
      const node=$(selector);
      if(node) node.textContent=value;
    });
  }
  // Navigation
  $('#menuToggle').addEventListener('click',()=>{const on=$('#mainNav').classList.toggle('open');$('#menuToggle').setAttribute('aria-expanded',String(on));});
  $$('#mainNav a').forEach(a=>a.addEventListener('click',()=>{$('#mainNav').classList.remove('open');$('#menuToggle').setAttribute('aria-expanded','false');}));
  // Slider controls
  $('#heroPrev').addEventListener('click',()=>{showSlide(slideIndex-1);resetTimer();}); $('#heroNext').addEventListener('click',()=>{showSlide(slideIndex+1);resetTimer();});
  const heroSection = $('.hero');
  heroSection.addEventListener('mouseenter', pauseTimer);
  heroSection.addEventListener('mouseleave', resetTimer);
  heroSection.addEventListener('focusin', pauseTimer);
  heroSection.addEventListener('focusout', e=>{ if(!heroSection.contains(e.relatedTarget)) resetTimer(); });
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState === 'visible') resetTimer(); else pauseTimer(); });
  // Product filter
  $$('#categoryTabs button').forEach(b=>b.addEventListener('click',()=>{$$('#categoryTabs button').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderProducts(b.dataset.category);}));
  // Custom cake form
  $('#referenceImage').addEventListener('change',e=>{
    const file=e.target.files[0];
    $('#fileName').textContent=file ? 'Selected: '+file.name+' · Photo will be shared with your cake details when supported.' : 'Upload an inspiration photo from your device';
  });
  $('#customCakeForm').addEventListener('input', updatePreview);
  $('#customCakeForm').addEventListener('change', updatePreview);
  $('#customCakeForm').addEventListener('submit',e=>{
    e.preventDefault();
    updatePreview();
    const d=formData();
    const referenceFile=$('#referenceImage').files[0] || null;
    d.referenceName=referenceFile?.name || '';
    const brief=buildBrief(d);
    openWhatsApp(brief,referenceFile,d);
  });
  $('#previewButton').addEventListener('click',()=>{updatePreview();$('#previewModal').classList.add('open');$('#previewModal').setAttribute('aria-hidden','false');});
  $('#previewSend').addEventListener('click',()=>{
    updatePreview();
    const d=formData();
    const referenceFile=$('#referenceImage').files[0] || null;
    d.referenceName=referenceFile?.name || '';
    openWhatsApp(buildBrief(d),referenceFile,d);
  });
  $('#previewModal').addEventListener('click',e=>{if(e.target.id==='previewModal'||e.target.dataset.close){$('#previewModal').classList.remove('open');$('#previewModal').setAttribute('aria-hidden','true');}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#previewModal').classList.remove('open');$('#previewModal').setAttribute('aria-hidden','true');}});
  $('#whatsappButton').addEventListener('click',()=>openWhatsApp(`Hello ${config.brandName || "Anuradha's Cakes"}! I'd like to enquire about your cakes and desserts. Please share the menu and ordering details.`));
  // Route header and contact phone links to the native WhatsApp app on phones.
  $$('a[href*="wa.me/"]').forEach(link=>{
    link.addEventListener('click',e=>{
      if(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||'') || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)){
        e.preventDefault();
        let message="Hello Anuradha's Cakes! I'd like to enquire about your cakes and desserts.";
        try{
          const linkUrl=new URL(link.href);
          message=linkUrl.searchParams.get('text') || message;
        }catch(error){ /* Keep the default enquiry message. */ }
        openWhatsApp(message);
      }
    });
  });
  $('#year').textContent=new Date().getFullYear();
  renderProducts(); attachImageFallbacks(); updatePreview(); showSlide(0); resetTimer();
})();
