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
    { eyebrow:'FOR THE LOVE OF FOREVER', title:'A little romance<br><em>in every layer.</em>', copy:'Thoughtful anniversary cakes, dressed for the moments worth remembering.', image:'floral-celebration-cake.jpeg', link:'#studio', cta:'Create an anniversary cake' },
    { eyebrow:'YOUR IDEA, OUR ICING', title:'Your dream cake.<br><em>Your kind of magic.</em>', copy:'Choose your flavour, shape, colours and little details. We will help make it yours.', image:'half-chocolate-vanilla-cake.jpeg', link:'#studio', cta:'Open the Cake Studio' },
    { eyebrow:'THE SWEET SIDE OF LIFE', title:'Cakes, treats<br><em>and happy little things.</em>', copy:'Explore handcrafted cakes, brownies, donuts and thoughtful gift hampers.', image:'chocolate-drip-cake.webp', link:'#desserts', cta:'Explore the collection' },
    { eyebrow:'FOR THE EVERYDAY MOMENTS', title:'Make today<br><em>a little sweeter.</em>', copy:'Because you do not need a big reason to share something delicious.', image:'pink-floral-cake.webp', link:'#cakes', cta:'Find your favourite' },
    { eyebrow:'BIRTHDAY MAGIC STARTS HERE', title:'Make a wish.<br><em>We will make the cake.</em>', copy:'Playful themes, favourite flavours and personal details for their special day.', image:'pokemon-theme-cake.jpeg', link:'#studio', cta:'Design a birthday cake' }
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
    slideTimer = setInterval(()=>{ if(document.visibilityState === 'visible') showSlide(slideIndex+1); },3600);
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
  function buildBrief(d){ return [`Hello ${config.brandName || "Anuradha's Cakes"}! I'd like to enquire about a custom cake.`,`Flavour: ${d.flavour || 'Not selected'}`,`Weight: ${d.weight || 'Not selected'}`,`Shape: ${d.shape || 'Not selected'}`,`Finish: ${d.finish || 'Not selected'}`,`Topping: ${d.topping || 'Not selected'}`,`Occasion: ${d.occasion || 'Not selected'}`,`Colour: ${d.colour || 'Not specified'}`,`Cake message: ${d.message || 'Not specified'}`,`Details: ${d.notes || 'None'}`,`Preferred branch: ${d.branch || 'Not selected'}`,`Required date: ${d.date || 'Not selected'}`,`Reference image: ${d.referenceName || 'Not attached — I can send it in this chat'}`,`Please share availability and final pricing. (This is an enquiry, not a confirmed order.)`].join('\n'); }
  function openWhatsApp(text){ const num=(config.whatsappNumber||'').replace(/\D/g,''); if(!num){ showToast('WhatsApp number is not configured yet. Add it in config.js.'); return false; } window.open(`https://wa.me/${num}?text=${encodeURIComponent(text)}`,'_blank','noopener'); return true; }
  function previewColour(value, flavour){
    const raw = String(value || '').trim().toLowerCase();
    if (/^#[0-9a-f]{3,8}$/i.test(raw) || /^(rgb|hsl)a?\(/i.test(raw)) return raw;
    const named = {
      pink:'#d98ba1','blush pink':'#d98ba1',red:'#b84d52',blue:'#8eb7d7',yellow:'#e6c66c',
      white:'#f4eee5',ivory:'#eee2cc',purple:'#a78ab7',lavender:'#b7a0cb',green:'#9ab99b',
      'sage green':'#9ab99b',chocolate:'#6b3b30',brown:'#80523d',black:'#49302c',orange:'#e9a15d'
    };
    if (named[raw]) return named[raw];
    if (raw.includes('blue')) return '#8eb7d7';
    if (raw.includes('pink')) return '#d98ba1';
    if (raw.includes('purple') || raw.includes('lavender')) return '#a78ab7';
    if (raw.includes('green')) return '#9ab99b';
    if (raw.includes('chocolate') || raw.includes('brown')) return '#6b3b30';
    if (raw.includes('yellow') || raw.includes('gold')) return '#e6c66c';
    if (raw.includes('white') || raw.includes('ivory')) return '#f4eee5';
    if (String(flavour || '').toLowerCase().includes('chocolate')) return '#8a5944';
    if (String(flavour || '').toLowerCase().includes('red velvet')) return '#b84d52';
    return '#d99caf';
  }
  function updatePreview(){
    const d = formData();
    d.referenceName = $('#referenceImage').files[0]?.name || '';
    lastCustomBrief = buildBrief(d);
    const colour = previewColour(d.colour, d.flavour);
    const icing = d.finish === 'Chocolate ganache' ? '#6b3b30' : d.finish === 'Fondant' ? '#f2e8d8' : d.finish === 'Buttercream' ? '#fff7ed' : '#fffaf2';
    const sizeMap = {'0.5 kg':{width:190,height:112},'1 kg':{width:230,height:135},'1.5 kg':{width:260,height:150},'2 kg':{width:285,height:165},'3 kg or more':{width:310,height:175}};
    const size = sizeMap[d.weight] || {width:195,height:101};
    const shape = d.shape || 'Round';
    const decorationMap = {'Fresh flowers':'✿','Sprinkles':'✦','Chocolate drip':'▾','Fresh fruits':'🍓','Elegant pearls':'•'};
    const topper = decorationMap[d.topping] || (d.occasion === 'Anniversary' ? '♡' : '✿');
    const message = d.message || 'made with love';
    ['#cakePreview','#liveCakeArt'].forEach(selector => {
      const target = $(selector);
      if (!target) return;
      target.style.setProperty('--cake-colour', colour);
      target.style.setProperty('--icing-colour', icing);
      target.dataset.shape = shape.toLowerCase();
      const cakeShape = $('.preview-cake', target);
      if (cakeShape) {
        const previewScale = target.id === 'cakePreview' ? 0.78 : 1;
        cakeShape.style.width = Math.round(size.width * previewScale) + 'px';
        cakeShape.style.height = Math.round(size.height * previewScale) + 'px';
        cakeShape.dataset.shape = shape.toLowerCase();
        cakeShape.dataset.topping = String(d.topping || '').toLowerCase();
      }
      const topperEl = $('.preview-topper', target);
      if (topperEl) topperEl.textContent = topper;
      const base = $('.preview-base', target);
      if (base) {
        base.textContent = d.weight ? d.weight + ' · ' + shape : 'Choose your cake size';
        base.style.width = Math.min(size.width + (target.id === 'cakePreview' ? 42 : 76), target.id === 'cakePreview' ? 310 : 370) + 'px';
      }
      const messageEl = $('.preview-message', target);
      if (messageEl) messageEl.textContent = message;
    });
    const flavourLabel = $('#liveCakeFlavour');
    const finishLabel = $('#liveCakeFinish');
    const shapeLabel = $('#liveCakeShape');
    const toppingLabel = $('#liveCakeTopping');
    if (flavourLabel) flavourLabel.textContent = d.flavour || 'Choose flavour';
    if (finishLabel) finishLabel.textContent = d.finish || 'Choose finish';
    if (shapeLabel) shapeLabel.textContent = shape;
    if (toppingLabel) toppingLabel.textContent = d.topping || 'Choose topping';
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
  $('#referenceImage').addEventListener('change',e=>$('#fileName').textContent=e.target.files[0]?.name || 'Upload an inspiration photo from your device');
  $('#customCakeForm').addEventListener('input', updatePreview);
  $('#customCakeForm').addEventListener('change', updatePreview);
  $('#customCakeForm').addEventListener('submit',e=>{e.preventDefault();const d=formData();d.referenceName=$('#referenceImage').files[0]?.name || '';const brief=buildBrief(d);openWhatsApp(brief);});
  $('#previewButton').addEventListener('click',()=>{updatePreview();$('#previewModal').classList.add('open');$('#previewModal').setAttribute('aria-hidden','false');});
  $('#previewSend').addEventListener('click',()=>{if(!lastCustomBrief){lastCustomBrief=buildBrief(formData());}openWhatsApp(lastCustomBrief);});
  $('#previewModal').addEventListener('click',e=>{if(e.target.id==='previewModal'||e.target.dataset.close){$('#previewModal').classList.remove('open');$('#previewModal').setAttribute('aria-hidden','true');}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#previewModal').classList.remove('open');$('#previewModal').setAttribute('aria-hidden','true');}});
  $('#whatsappButton').addEventListener('click',()=>openWhatsApp(`Hello ${config.brandName || "Anuradha's Cakes"}! I'd like to enquire about your cakes and desserts. Please share the menu and ordering details.`));
  $('#year').textContent=new Date().getFullYear();
  renderProducts(); attachImageFallbacks(); updatePreview(); showSlide(0); resetTimer();
})();
