(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const config = window.BAKERY_CONFIG || {};
  const STORE = 'anuradha-cakes-site-v1';
  const IMAGE_BASE = '/anuradhacake/';
  const image = (name) => {
    const source = String(name || '');
    if (source.startsWith('http://') || source.startsWith('https://') || source.startsWith('//') || source.startsWith('data:image/') || source.startsWith('/')) return source;
    return `${IMAGE_BASE}${source.split('/').pop()}`;
  };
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
    { eyebrow:'100% EGGLESS  •  BAKED FRESH  •  JABALPUR', title:'Fresh Eggless Cakes<br><em>in Jabalpur, Baked at Home</em>', copy:'From our home kitchen straight to your celebration. Every cake is baked fresh after you order, is 100% eggless and is decorated by hand.', image:'pink-floral-cake.webp', position:'center 48%', link:'https://wa.me/918269760476?text=Hello%20Anuradha%E2%80%99s%20Cakes!%20I%E2%80%99d%20like%20to%20place%20an%20order.', cta:'Order on WhatsApp' },
    { eyebrow:'MADE FOR CHOCOLATE LOVERS', title:'A little chocolate<br><em>goes a long way.</em>', copy:'Rich chocolate, creamy swirls and a glossy finish for your sweetest celebrations.', image:'chocolate-drip-cake.webp', position:'center 50%', link:'cakes.html', cta:'Explore Premium Cakes' },
    { eyebrow:'SWEET MOMENTS TO SHARE', title:'Make a wish.<br><em>we will make it sweeter.</em>', copy:'Fresh cream, thoughtful details and a cake made for your special moment.', image:'white-cherry-cake.jpeg', position:'center 48%', link:'#studio', cta:'Design Your Cake' }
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
  let sharedContentLoaded = false;
  let cmsSeasonalBanners = [];
  let activeSeasonal = [];
  let permanentSlides = [];
  let slides = [];
  function rebuildSlides(){
    const seasonalSource = sharedContentLoaded ? cmsSeasonalBanners : (state.seasonal || []);
    activeSeasonal = seasonalSource.filter(s => s.enabled !== false && (!s.start || s.start <= localDate(today)) && (!s.end || s.end >= localDate(today)));
    permanentSlides = defaultSlides.map((s,i) => ({...s, ...(state.heroSlides?.[i] || {})}));
    slides = [
      ...permanentSlides,
      ...activeSeasonal.map(s => ({ ...s, title:s.title || `${s.name} at Anuradha's Cakes`, eyebrow:s.eyebrow || 'SEASONAL COLLECTION', copy:s.copy || 'Celebrate the season with something sweet.', link:s.link || '#cakes', cta:s.cta || 'Explore the collection', seasonal:true }))
    ];
  }
  function escapeHtml(value){ return String(value ?? '').replace(/[&<>\"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[ch])); }
  function showSlide(i){
    slideIndex = (i + slides.length) % slides.length;
    const s = slides[slideIndex];
    const heroPhoto = $('#heroImage');
    if (!heroPhoto) return;
    // Assign the selected source directly so large Cloudinary uploads do not wait on a second preloader.
    const requestedImage = String(s.image || '').trim();
    const requestedSource = image(requestedImage);
    const isRemoteImage = requestedImage.startsWith('https://') || requestedImage.startsWith('http://') || requestedImage.startsWith('//') || requestedImage.startsWith('data:image/');
    const imageToken = ++bannerTransitionToken;
    heroPhoto.dataset.file = requestedImage;
    heroPhoto.dataset.rawFallback = '0';
    heroPhoto.style.objectPosition = s.position || 'center 50%';
    heroPhoto.classList.add('is-changing');
    heroPhoto.onload = () => {
      if (imageToken !== bannerTransitionToken) return;
      heroPhoto.classList.remove('is-changing');
    };
    heroPhoto.onerror = () => {
      if (imageToken !== bannerTransitionToken) return;
      if (!isRemoteImage && heroPhoto.dataset.rawFallback !== '1') {
        heroPhoto.dataset.rawFallback = '1';
        heroPhoto.src = rawImage(requestedImage);
        return;
      }
      heroPhoto.classList.remove('is-changing');
      console.warn('Homepage banner image could not be loaded:', requestedSource);
    };
    heroPhoto.src = requestedSource;
    if (heroPhoto.complete && heroPhoto.naturalWidth > 0) {
      requestAnimationFrame(() => heroPhoto.classList.remove('is-changing'));
    }
    $('#heroEyebrow').textContent = s.eyebrow;
    $('#heroTitle').innerHTML = s.line1 ? `${escapeHtml(s.line1)}<br><em>${escapeHtml(s.line2 || '')}</em>` : (s.seasonal ? escapeHtml(s.title) : s.title);
    $('#heroCopy').textContent = s.copy;
    const heroLink=String(s.link||'#cakes').trim();
    const routeMap={'#cakes':'cakes.html','#studio':'custom-cake.html','#desserts':'desserts.html','#blogs':'journal.html','#story':'about.html','#contact':'contact.html','#locations':'locations.html'};
    $('#heroPrimary').href=routeMap[heroLink]||(heroLink.startsWith('https://')?heroLink:'cakes.html');
    $('#heroPrimary').innerHTML = `<span class="button-icon">♧</span> ${escapeHtml(s.cta || 'Explore the collection')} <span class="button-arrow">→</span>`;
    $('#slideCurrent').textContent = String(slideIndex+1).padStart(2,'0');
    $('#slideTotal').textContent = String(slides.length).padStart(2,'0');
    $('#heroDots').innerHTML = slides.map((_,n)=>`<button class="hero-dot ${n===slideIndex?'active':''}" aria-label="Go to slide ${n+1}" data-slide="${n}"></button>`).join('');
    $$('.hero-dot').forEach(b => b.addEventListener('click',()=>{showSlide(Number(b.dataset.slide)); resetTimer();}));
  }
  function pauseTimer(){ clearInterval(slideTimer); slideTimer = undefined; }
  function resetTimer(){
    pauseTimer();
    if(slides.length < 2 || document.visibilityState === 'hidden') return;
    slideTimer = window.setInterval(() => {
      showSlide(slideIndex + 1);
    }, 2000);
  }
  function renderProducts(category='All'){
    const productGrid=$('#productGrid');
    if(!productGrid)return;
    const hidden = new Set(sharedContentLoaded ? [] : (state.hidden || []));
    const extras = JSON.parse(localStorage.getItem('anuradha-cakes-extra-products') || '[]');
    const allProducts = sharedContentLoaded ? products : [...products, ...extras];
    const deleted = new Set(sharedContentLoaded ? [] : (state.deleted || []));
    const list = allProducts.filter(p => !hidden.has(p.id) && !deleted.has(p.id) && (category==='All' || p.category===category));
    productGrid.innerHTML = list.map(p=>{
      const edit = sharedContentLoaded ? {} : (state.productEdits?.[p.id] || {});
      const productName=edit.name || p.name;
      const productImage=edit.image || p.image;
      return `<article class="product-card"><button class="product-image" data-product="${escapeHtml(p.id)}" aria-label="Enquire about ${escapeHtml(productName)}"><img class="js-bakery-image" data-file="${escapeHtml(String(productImage).split('/').pop())}" src="${escapeHtml(image(productImage))}" alt="${escapeHtml(productName)}" loading="lazy"><span class="product-tag">${escapeHtml(edit.tag || p.tag || '')}</span><span class="product-arrow">↗</span></button><div class="product-meta"><div><p>${escapeHtml(edit.category || p.category || '')}</p><h3>${escapeHtml(productName)}</h3><span>${escapeHtml(edit.description || p.description || '')}</span></div><button class="mini-enquire" data-product="${escapeHtml(p.id)}">Enquire ↗</button></div></article>`;
    }).join('') || '<p class="empty-products">A new collection is on its way. Please check back soon.</p>';
    attachImageFallbacks(productGrid);
    document.querySelectorAll('[data-product]').forEach(el=>el.addEventListener('click',()=>{
      const p=[...products, ...JSON.parse(localStorage.getItem('anuradha-cakes-extra-products') || '[]')].find(x=>x.id===el.dataset.product);
      if(!p)return;
      const productName=sharedContentLoaded?p.name:(state.productEdits?.[p.id]?.name||p.name);
      openWhatsApp(
        `Hello ${config.brandName||"Anuradha's Cakes"}! I'd like to enquire about the ${productName}. Please share its availability, flavour options, sizes and prices. I'd like to place an order.`
      );
    }));
  }
  function showToast(msg){ const t=$('#toast'); if(!t)return; t.textContent=msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),3400); }
  function formData(){
    const f=$('#customCakeForm'),data=Object.fromEntries(new FormData(f).entries());
    data.decorations=$$('#customCakeForm input[name="decorations"]:checked').map(input=>input.value);
    data.colourLabel=$('#customCakeForm input[name="colour"]:checked')?.dataset.label||'Flavour-matched colour';
    return data;
  }
  function formatPreferredTime(value){
    if(!value) return 'Flexible / To be discussed';
    const [hourText,minute='00']=String(value).split(':');
    const hour=Number(hourText);
    if(!Number.isFinite(hour)) return value;
    return `${hour%12||12}:${minute} ${hour>=12?'PM':'AM'}`;
  }
  function buildBrief(d){
    return [
      `Hello ${config.brandName||"Anuradha's Cakes"}! I'd like to enquire about a custom cake.`,
      `Flavour: ${d.flavour||'Not selected'}`,`Weight: ${d.weight||'Not selected'}`,`Shape: ${d.shape||'Not selected'}`,
      `Finish: ${d.finish||'Not selected'}`,`Topping: ${d.topping||'Not selected'}`,`Tier style: ${d.tiers||'Single tier'}`,
      `Icing colour: ${d.colourLabel||d.colour||'Flavour-matched automatic colour'}`,`Accent / piping colour: ${d.accentColour||'Cream white'}`,
      `Top border: ${d.topBorder||'Classic shell piping'}`,`Side border: ${d.sideBorder||'Pearl border'}`,`Side finish: ${d.sideFinish||'Smooth buttercream'}`,
      `Extra decorations: ${(d.decorations||[]).join(', ')||'None'}`,`Occasion: ${d.occasion||'Not selected'}`,
      `Cake message: ${d.message||'Not specified'}`,`Details: ${d.notes||'None'}`,`Preferred branch: ${d.branch||'Not selected'}`,
      `Required date: ${d.date||'Not selected'}`,`Delivery time: ${d.time?formatPreferredTime(d.time):'Flexible / To be discussed'}`,
      `Reference photo uploaded on website: ${d.referenceName?'Yes ('+d.referenceName+')':'No'}`,
      `Please share availability and final pricing. (This is an enquiry, not a confirmed order.)`
    ].join('\n');
  }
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

  function openWhatsApp(text){
    // Send only the customer's filled order details to the unsaved bakery number.
    const num='918269760476';
    const chatUrl='https://wa.me/'+num+'?text='+encodeURIComponent(text);
    showToast('Opening WhatsApp chat for +91 82697 60476 with your cake enquiry.');
    window.location.href=chatUrl;
    return true;
  }

  function submitEnquiryAndOpenWhatsApp(_details,message,button){
    if(button){button.disabled=true;button.setAttribute('aria-busy','true');}
    openWhatsApp(message);
    if(button){window.setTimeout(()=>{button.disabled=false;button.removeAttribute('aria-busy');},1200);}
  }

  function downloadCustomCakeDesign(){
    updatePreview();
    const design=formData();
    let designFile=null;
    try{
      if(typeof window.exportCakeDesignFile==='function'){
        designFile=window.exportCakeDesignFile(design);
      }
    }catch(error){
      console.error('Custom cake image export failed:',error);
    }

    // Use the visible 3D canvas as a fallback if the exporter is not ready.
    if(!(designFile instanceof File) || designFile.size===0){
      try{
        const canvas=document.querySelector('#liveCakeArt canvas') || document.querySelector('#modalCakeRoot canvas');
        if(canvas && canvas.width>0 && canvas.height>0){
          const dataUrl=canvas.toDataURL('image/png');
          const encoded=dataUrl.split(',')[1];
          if(encoded){
            const binary=atob(encoded);
            const bytes=new Uint8Array(binary.length);
            for(let i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i);
            designFile=new File([bytes],'Anuradhas-Cakes-Custom-Design.png',{type:'image/png',lastModified:Date.now()});
          }
        }
      }catch(error){
        console.error('Custom cake canvas download failed:',error);
      }
    }

    if(!(designFile instanceof File) || designFile.size===0){
      showToast('Your 3D cake preview is still loading. Please try Download again in a moment.');
      return false;
    }
    downloadShareFile(designFile);
    showToast('Your customised cake design has been downloaded as a PNG.');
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
    const multiTierPanel=$('#multiTierContact');
    if(multiTierPanel) multiTierPanel.hidden=!String(d.tiers||'').startsWith('3+');
    d.referenceName=$('#referenceImage').files[0]?.name || '';
    lastCustomBrief=buildBrief(d);

    // The photo preview and the interactive 3D modal both listen for this complete design state.
    window.dispatchEvent(new CustomEvent('cake-design:update', {
      detail: {
        flavour:d.flavour || 'Vanilla',
        weight:d.weight || '1 kg',
        shape:d.shape || 'Round',
        finish:d.finish || 'Whipped cream',
        occasion:d.occasion || 'Birthday',
        colour:d.colour || '',
        topping:d.topping || 'None',
        accentColour:d.accentColour || '#fff4e8',
        tiers:d.tiers || 'Single tier',
        topBorder:d.topBorder || 'Classic shell piping',
        sideBorder:d.sideBorder || 'Classic shell piping',
        sideFinish:d.sideFinish || 'Smooth buttercream',
        decorations:d.decorations || [],
        message:d.message || ''
      }
    }));

    const labels={
      '#liveCakeFlavour':d.flavour || 'Choose flavour',
      '#liveCakeFinish':d.finish || 'Choose finish',
      '#liveCakeShape':d.shape || 'Round',
      '#liveCakeTopping':d.topping || 'No extra topping'
    };
    Object.entries(labels).forEach(([selector,value])=>{
      const node=$(selector);
      if(node) node.textContent=value;
    });
  }
  // Mobile navigation is isolated in index.html so other page scripts cannot block it.
  // Homepage slider controls — bind directly to the visible hero buttons.
  const heroSection=$('.home-hero');
  const previousSlideButton=$('#heroPrev');
  const nextSlideButton=$('#heroNext');
  if(heroSection){
    if(previousSlideButton) previousSlideButton.onclick=()=>{showSlide(slideIndex-1);resetTimer();};
    if(nextSlideButton) nextSlideButton.onclick=()=>{showSlide(slideIndex+1);resetTimer();};
    heroSection.addEventListener('mouseenter',pauseTimer);
    heroSection.addEventListener('mouseleave',resetTimer);
    heroSection.addEventListener('focusin',pauseTimer);
    heroSection.addEventListener('focusout',e=>{if(!heroSection.contains(e.relatedTarget))resetTimer();});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')resetTimer();else pauseTimer();});
  }
  // Product filter
  $$('#categoryTabs button').forEach(b=>b.addEventListener('click',()=>{$$('#categoryTabs button').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderProducts(b.dataset.category);}));
  // General enquiry and bulk-order form
  if($('#generalEnquiryForm')){
  const generalEnquiryType=$('#generalEnquiryType');
  const bulkOrderFields=$('#bulkOrderFields');
  const bulkQuantity=$('#bulkQuantity');
  const bulkEventDate=$('#bulkEventDate');
  function toggleBulkOrderFields(){
    const isBulk=generalEnquiryType.value==='Bulk order / Event order';
    bulkOrderFields.hidden=!isBulk;
    bulkQuantity.required=isBulk;
    bulkEventDate.required=isBulk;
    bulkQuantity.disabled=!isBulk;
    bulkEventDate.disabled=!isBulk;
  }
  generalEnquiryType.addEventListener('change',toggleBulkOrderFields);
  toggleBulkOrderFields();

  $('#generalEnquiryForm').addEventListener('submit',e=>{
    e.preventDefault();
    const d=Object.fromEntries(new FormData(e.currentTarget).entries());
    const isBulk=d.enquiryType==='Bulk order / Event order';
    const lines=[
      'Hello '+(config.brandName || "Anuradha's Cakes")+'! I have a '+(isBulk?'bulk / event order enquiry.':'general enquiry.'),
      'Name: '+(d.customerName || 'Not provided'),
      'Contact number: '+(d.customerPhone || 'Not provided'),
      'Email: '+(d.customerEmail || 'Not provided'),
      'Enquiry type: '+(d.enquiryType || 'General enquiry'),
      'Interested in: '+(d.productInterest || 'Not specified')
    ];
    if(isBulk){
      lines.push('Approx. quantity: '+(d.bulkQuantity || 'Not specified'));
      lines.push('Event / required date: '+(d.eventDate || 'Not specified'));
      lines.push('Event / occasion: '+(d.eventName || 'Not specified'));
    }
    lines.push(
      'Preferred branch: '+(d.preferredBranch || 'Not specified'),
      'Preferred contact time: '+(d.contactTime || 'Any time'),
      'Message: '+(d.enquiryMessage || 'Not provided'),
      'Please contact me with availability and details. This is an enquiry, not a confirmed order.'
    );
    const message=lines.join('\n');
    submitEnquiryAndOpenWhatsApp({
      customerName:d.customerName,
      phone:d.customerPhone,
      email:d.customerEmail,
      deliveryDate:isBulk?d.eventDate:'',
      design:{
        type:'general_enquiry',
        enquiryType:d.enquiryType,
        productInterest:d.productInterest,
        bulkQuantity:isBulk?d.bulkQuantity:'',
        eventDate:isBulk?d.eventDate:'',
        eventName:isBulk?d.eventName:'',
        preferredBranch:d.preferredBranch,
        contactTime:d.contactTime,
        message:d.enquiryMessage
      },
      notes:[d.enquiryMessage,d.eventName,d.preferredBranch?'Preferred branch: '+d.preferredBranch:''].filter(Boolean).join(' | ')
    },message,e.submitter);
  });

  }

  // Custom cake form
  if($('#customCakeForm')){
  $('#referenceImage').addEventListener('change',e=>{
    const file=e.target.files[0];
    $('#fileName').textContent=file ? 'Selected: '+file.name+' · Reference photo will be noted in your enquiry.' : 'Upload an inspiration photo from your device';
  });
  $('#customCakeForm').addEventListener('input', updatePreview);
  $('#customCakeForm').addEventListener('change', updatePreview);
  const tierSelector=$('#customCakeForm select[name="tiers"]');
  const multiTierPanel=$('#multiTierContact');
  if(multiTierPanel) multiTierPanel.hidden=!String(tierSelector?.value||'').startsWith('3+');
  $('#multiTierWhatsApp').addEventListener('click',()=>{
    const d=formData();
    d.tiers='3+ tiers — custom design (please discuss with the bakery)';
    d.referenceName=$('#referenceImage').files[0]?.name||'';
    const message=[
      'Hello '+(config.brandName||"Anuradha's Cakes")+'! I would like to discuss a custom cake with 3 or more tiers.',
      'Customer name: '+(d.customerName||'Not provided'),
      'Contact number: '+(d.customerPhone||'Not provided'),
      '',
      buildBrief(d),
      '',
      'Please contact me to plan the tier sizes, internal support, design and delivery.'
    ].join('\\n');
    openWhatsApp(message);
  });
  async function sendCustomCakeEnquiry(triggerButton){
    const form=$('#customCakeForm');
    if(!form.reportValidity()) return;
    const d=formData();
    const referenceFile=$('#referenceImage').files[0] || null;
    d.referenceName=referenceFile?.name || '';
    const brief='Customer name: '+d.customerName+'\nContact number: '+d.customerPhone+'\n\n'+buildBrief(d);
    const design={...d,referenceImage:d.referenceName||''};
    await submitEnquiryAndOpenWhatsApp({
      customerName:d.customerName,
      phone:d.customerPhone,
      email:'',
      deliveryDate:d.date||'',
      design,
      notes:d.notes||''
    },brief,triggerButton);
  }

  $('#customCakeForm').addEventListener('submit',e=>{
    e.preventDefault();
    sendCustomCakeEnquiry(e.submitter || $('#customCakeForm button[type="submit"]'));
  });
  $('#previewButton').addEventListener('click',()=>{updatePreview();$('#previewModal').classList.add('open');$('#previewModal').setAttribute('aria-hidden','false');});
  $('#downloadCakeDesign').addEventListener('click',downloadCustomCakeDesign);
  $('#previewSend').addEventListener('click',()=>sendCustomCakeEnquiry($('#previewSend')));
  $('#previewModal').addEventListener('click',e=>{if(e.target.id==='previewModal'||e.target.dataset.close){$('#previewModal').classList.remove('open');$('#previewModal').setAttribute('aria-hidden','true');}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#previewModal').classList.remove('open');$('#previewModal').setAttribute('aria-hidden','true');}});
  }
  $('#whatsappButton')?.addEventListener('click',()=>openWhatsApp(`Hello ${config.brandName || "Anuradha's Cakes"}! I'd like to enquire about your cakes and desserts. Please share the menu and ordering details.`));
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
  function renderOffers(offers){
    const section=$('#offers'),grid=$('#offersGrid');
    if(!section||!grid)return;
    const live=(Array.isArray(offers)?offers:[]).filter(item=>item&&item.enabled!==false);
    grid.replaceChildren();
    if(!live.length){section.hidden=true;return;}
    live.forEach(offer=>{
      const card=document.createElement('article');
      card.className='offer-card'+(offer.featured===false?'':' offer-card-featured');
      const imageWrap=document.createElement('div');imageWrap.className='offer-card-image-wrap';
      const photo=document.createElement('img');photo.className='offer-card-image';
      photo.src=image(offer.image||'chocolate-drip-cake.webp');
      photo.alt=offer.title||'Special bakery offer';photo.loading='lazy';
      photo.onerror=()=>{photo.style.display='none';};
      imageWrap.append(photo);
      const badge=document.createElement('span');badge.className='offer-card-badge';badge.textContent=offer.badge||'SPECIAL OFFER';
      imageWrap.append(badge);
      const body=document.createElement('div');body.className='offer-card-body';
      const kicker=document.createElement('p');kicker.className='offer-card-kicker';
      kicker.textContent=offer.featured===false?'A LITTLE EXTRA':'EXCLUSIVE BAKERY OFFER';
      const title=document.createElement('h3');title.textContent=offer.title||'A sweet little offer';
      const description=document.createElement('p');description.className='offer-card-description';
      description.textContent=offer.description||'A special treat from Anuradha’s Cakes.';
      const validity=document.createElement('p');validity.className='offer-card-validity';
      const dateLabel=value=>new Date(value+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
      if(offer.start||offer.end){
        validity.textContent='VALID: '+(offer.start?dateLabel(offer.start):'NOW')+' — '+(offer.end?dateLabel(offer.end):'UNTIL FURTHER NOTICE');
      }else validity.textContent='AVAILABLE FOR A LIMITED TIME';
      const link=document.createElement('a');link.className='offer-card-cta';
      link.textContent=(offer.cta||'Explore this offer')+'  ↗';
      const target=String(offer.link||'#contact');
      link.href=((target.startsWith('#')&&/^#[a-zA-Z0-9_-]+$/.test(target))||target.startsWith('https://'))?target:'#contact';
      if(target.startsWith('https://')){link.target='_blank';link.rel='noopener noreferrer';}
      body.append(kicker,title,description,validity,link);
      card.append(imageWrap,body);grid.append(card);
    });
    section.hidden=false;
  }

  async function loadSharedSiteContent(){
    const apiBase=String(config.apiBaseUrl||'').replace(/\/+$/,'');
    if(!apiBase) return false;
    try{
      const response=await fetch(apiBase+'/api/site-content',{headers:{'Accept':'application/json'}});
      if(!response.ok) return false;
      const data=await response.json();
      if(!data.ok) return false;
      if(Array.isArray(data.products)){
        products.splice(0,products.length,...data.products.map(item=>({...item,image:image(item.image)})));
      }
      if(Array.isArray(data.heroBanners) && data.heroBanners.length){
        // Keep the first, reference-approved homepage hero fixed. Owner-managed banners
        // remain available after it for manual browsing, without replacing the landing view.
        const referenceHero = defaultSlides[0];
        const managedSlides = data.heroBanners.slice(1).map(item=>({
          ...item,image:image(item.image),title:item.title||'',link:item.link||'#cakes',
          cta:item.cta||'Explore the collection'
        }));
        defaultSlides.splice(0,defaultSlides.length,referenceHero,...managedSlides);
      }
      cmsSeasonalBanners=Array.isArray(data.seasonalBanners)?data.seasonalBanners.map(item=>({...item,image:image(item.image)})):[];
      sharedContentLoaded=true;
      state={...state,hidden:[],deleted:[],productEdits:{},heroSlides:{},seasonal:[]};
      renderOffers(data.offers);
      window.dispatchEvent(new CustomEvent('bakery:shared-content-loaded',{detail:{blogs:Array.isArray(data.blogs)?data.blogs:[],offers:Array.isArray(data.offers)?data.offers:[]}}));
      return true;
    }catch(error){
      console.warn('Shared bakery content could not be loaded; using the built-in website content.',error);
      return false;
    }
  }

  async function initialisePublicPage(){
    await loadSharedSiteContent();
    if($('#heroImage')){rebuildSlides();showSlide(0);resetTimer();}
    if($('#productGrid'))renderProducts();
    attachImageFallbacks();
    if($('#customCakeForm')){
      const productName=new URLSearchParams(window.location.search).get('product');
      if(productName)$('#customCakeForm').elements.message.value=productName;
      updatePreview();
    }
  }

  const yearNode=$('#year');if(yearNode)yearNode.textContent=new Date().getFullYear();
  initialisePublicPage();
})();
