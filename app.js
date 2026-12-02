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
    heroPhoto.dataset.file = String(s.image).split('/').pop();
    heroPhoto.dataset.rawFallback = '0';
    heroPhoto.onerror = () => {
      if (heroPhoto.dataset.rawFallback !== '1') {
        heroPhoto.dataset.rawFallback = '1';
        heroPhoto.src = rawImage(heroPhoto.dataset.file);
      }
    };
    heroPhoto.src = image(s.image);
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
  function resetTimer(){ clearInterval(slideTimer); slideTimer = setInterval(()=>showSlide(slideIndex+1),6500); }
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
  function buildBrief(d){ return [`Hello ${config.brandName || "Anuradha's Cakes"}! I'd like to enquire about a custom cake.`,`Flavour: ${d.flavour || 'Not selected'}`,`Weight: ${d.weight || 'Not selected'}`,`Shape: ${d.shape || 'Not selected'}`,`Finish: ${d.finish || 'Not selected'}`,`Occasion: ${d.occasion || 'Not selected'}`,`Colour: ${d.colour || 'Not specified'}`,`Cake message: ${d.message || 'Not specified'}`,`Details: ${d.notes || 'None'}`,`Preferred branch: ${d.branch || 'Not selected'}`,`Required date: ${d.date || 'Not selected'}`,`Reference image: ${d.referenceName || 'Not attached — I can send it in this chat'}`,`Please share availability and final pricing. (This is an enquiry, not a confirmed order.)`].join('\n'); }
  function openWhatsApp(text){ const num=(config.whatsappNumber||'').replace(/\D/g,''); if(!num){ showToast('WhatsApp number is not configured yet. Add it in config.js.'); return false; } window.open(`https://wa.me/${num}?text=${encodeURIComponent(text)}`,'_blank','noopener'); return true; }
  function updatePreview(){ const d=formData(); d.referenceName=$('#referenceImage').files[0]?.name || ''; lastCustomBrief=buildBrief(d); const cake=$('#cakePreview'); const colour=d.colour?.toLowerCase()||'blush pink'; const colourMap={pink:'#d98ba1', 'blush pink':'#d98ba1', red:'#b84d52', blue:'#8eb7d7', yellow:'#e6c66c', white:'#f4eee5', ivory:'#eee2cc', purple:'#a78ab7', green:'#9ab99b', chocolate:'#6b3b30'}; let chosen=colourMap[colour] || (colour.includes('blue')?'#8eb7d7':colour.includes('pink')?'#d98ba1':colour.includes('purple')?'#a78ab7':colour.includes('green')?'#9ab99b':colour.includes('chocolate')?'#6b3b30':'#d99caf'); cake.style.setProperty('--cake-colour',chosen); const cakeShape=$('.preview-cake',cake); cakeShape.style.borderRadius=d.shape==='Square'?'4px 4px 2px 2px':d.shape==='Heart'?'48% 48% 12px 12px':'12px 12px 7px 7px'; cakeShape.style.width=(d.weight==='2 kg'?'230px':d.weight==='3 kg or more'?'245px':d.weight==='0.5 kg'?'170px':'205px'); $('.preview-topper',cake).textContent=d.occasion==='Anniversary'?'♡':d.occasion==='Birthday'?'✦':'✳'; $('.preview-base',cake).textContent=d.message || 'made with love'; }
  // Navigation
  $('#menuToggle').addEventListener('click',()=>{const on=$('#mainNav').classList.toggle('open');$('#menuToggle').setAttribute('aria-expanded',String(on));});
  $$('#mainNav a').forEach(a=>a.addEventListener('click',()=>{$('#mainNav').classList.remove('open');$('#menuToggle').setAttribute('aria-expanded','false');}));
  // Slider controls
  $('#heroPrev').addEventListener('click',()=>{showSlide(slideIndex-1);resetTimer();}); $('#heroNext').addEventListener('click',()=>{showSlide(slideIndex+1);resetTimer();});
  // Product filter
  $$('#categoryTabs button').forEach(b=>b.addEventListener('click',()=>{$$('#categoryTabs button').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderProducts(b.dataset.category);}));
  // Custom cake form
  $('#referenceImage').addEventListener('change',e=>$('#fileName').textContent=e.target.files[0]?.name || 'Upload an inspiration photo from your device');
  $('#customCakeForm').addEventListener('submit',e=>{e.preventDefault();const d=formData();d.referenceName=$('#referenceImage').files[0]?.name || '';const brief=buildBrief(d);openWhatsApp(brief);});
  $('#previewButton').addEventListener('click',()=>{updatePreview();$('#previewModal').classList.add('open');$('#previewModal').setAttribute('aria-hidden','false');});
  $('#previewSend').addEventListener('click',()=>{if(!lastCustomBrief){lastCustomBrief=buildBrief(formData());}openWhatsApp(lastCustomBrief);});
  $('#previewModal').addEventListener('click',e=>{if(e.target.id==='previewModal'||e.target.dataset.close){$('#previewModal').classList.remove('open');$('#previewModal').setAttribute('aria-hidden','true');}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#previewModal').classList.remove('open');$('#previewModal').setAttribute('aria-hidden','true');}});
  $('#whatsappButton').addEventListener('click',()=>openWhatsApp(`Hello ${config.brandName || "Anuradha's Cakes"}! I'd like to enquire about your cakes and desserts. Please share the menu and ordering details.`));
  $('#year').textContent=new Date().getFullYear();
  renderProducts(); attachImageFallbacks(); showSlide(0); resetTimer();
})();
