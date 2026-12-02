(() => {
  const $=s=>document.querySelector(s);
  const STORE='anuradha-cakes-site-v1';
  const IMAGE_BASE='/anuradhacake/';
  const imagePath=(name)=>IMAGE_BASE+String(name).split('/').pop();
  const images=['cricket-theme-cake.jpeg','pokemon-theme-cake.jpeg','chocolate-drip-cake.webp','pink-floral-cake.webp','celebration-hamper.jpeg','boss-baby-theme-cake.jpeg','dry-fruit-tea-cake.jpeg','coffee-mug-cake.jpeg','half-chocolate-vanilla-cake.jpeg','floral-celebration-cake.jpeg','chocolate-cream-cake.jpeg','heart-message-cake.jpeg','white-cherry-cake.jpeg','oreo-drip-cake.jpeg','fruit-tea-cake.jpeg','vanilla-rosette-cake.jpeg','dry-fruit-bites.jpeg','chocolate-donuts.webp','chocolate-brownies.jpeg'];
  const imageLabels={'cricket-theme-cake.jpeg':'Cricket theme','pokemon-theme-cake.jpeg':'Pokémon theme','chocolate-drip-cake.webp':'Chocolate drip','pink-floral-cake.webp':'Pink floral','celebration-hamper.jpeg':'Gift hamper','boss-baby-theme-cake.jpeg':'Boss Baby theme','dry-fruit-tea-cake.jpeg':'Dry fruit tea cake','coffee-mug-cake.jpeg':'Coffee mug cake','half-chocolate-vanilla-cake.jpeg':'Two-tone cake','floral-celebration-cake.jpeg':'Floral celebration','chocolate-cream-cake.jpeg':'Chocolate cream','heart-message-cake.jpeg':'Heart message','white-cherry-cake.jpeg':'White cherry','oreo-drip-cake.jpeg':'Oreo drip','fruit-tea-cake.jpeg':'Fruit tea cake','vanilla-rosette-cake.jpeg':'Vanilla rosette','dry-fruit-bites.jpeg':'Dry fruit bites','chocolate-donuts.webp':'Chocolate donuts','chocolate-brownies.jpeg':'Brownies'};
  const products=[['floral','Blush Garden Cake','Celebration Cakes','pink-floral-cake.webp'],['chocolate','Chocolate Cloud Drip','Premium Cakes','chocolate-drip-cake.webp'],['pokemon','Little Explorer Theme Cake','Theme Cakes','pokemon-theme-cake.jpeg'],['boss','Little Boss Celebration','Theme Cakes','boss-baby-theme-cake.jpeg'],['halfhalf','The Two-Tone Classic','Premium Cakes','half-chocolate-vanilla-cake.jpeg'],['rosette','Vanilla Rosette Cake','Celebration Cakes','vanilla-rosette-cake.jpeg'],['cherry','Cherry & Cream Cake','Celebration Cakes','white-cherry-cake.jpeg'],['oreo','Cookies & Cream Drip','Premium Cakes','oreo-drip-cake.jpeg'],['birthday','Sweet Little Birthday','Celebration Cakes','heart-message-cake.jpeg'],['cricket','Match Day Theme Cake','Theme Cakes','cricket-theme-cake.jpeg'],['mug','Coffee Mug Cake','Theme Cakes','coffee-mug-cake.jpeg'],['tea','Almond Tea Cake','Desserts & More','dry-fruit-tea-cake.jpeg'],['choccream','Classic Chocolate Cream','Premium Cakes','chocolate-cream-cake.jpeg'],['fruittea','Fruit Tea Cake','Desserts & More','fruit-tea-cake.jpeg']].map(([id,name,category,image])=>({id,name,category,image}));
  const presets=[['Diwali','A little sparkle for Diwali','celebration-hamper.jpeg'],['Christmas','A sweeter kind of Christmas','chocolate-drip-cake.webp'],['New Year','A delicious start to the year','vanilla-rosette-cake.jpeg'],['Holi','A colourful kind of celebration','pink-floral-cake.webp'],['Eid','Sweet moments, shared together','celebration-hamper.jpeg'],['Raksha Bandhan','A little sweetness for your bond','dry-fruit-bites.jpeg']];
  const read=()=>{try{return JSON.parse(localStorage.getItem(STORE))||{hidden:[],seasonal:[],productEdits:{}}}catch{return{hidden:[],seasonal:[],productEdits:{}}}};
  const save=s=>localStorage.setItem(STORE,JSON.stringify(s));
  let state=read();
  function bindImageFallbacks(){document.querySelectorAll('.admin-item img,.permanent-banner-card img').forEach(img=>{if(img.dataset.bound)return;img.dataset.bound='1';img.addEventListener('error',()=>{if(img.dataset.rawFallback)return;img.dataset.rawFallback='1';img.src='https://raw.githubusercontent.com/a1codeverse/anuradhacake/main/'+img.src.split('/').pop();});});}
  const toast=m=>{const t=$('#adminToast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3000)};
  const populate=(sel)=>{sel.innerHTML=images.map(n=>`<option value="${n}">${imageLabels[n]}</option>`).join('')};
  populate($('#productImageSelect'));populate($('#bannerImageSelect'));
  $('#seasonName').innerHTML=presets.map(p=>`<option value="${p[0]}">${p[0]}</option>`).join('');
  $('#seasonName').addEventListener('change',()=>{const p=presets.find(x=>x[0]===$('#seasonName').value);if(p){$('#bannerImageSelect').value=p[2];$('#addBannerForm').elements.title.value=p[1];}});
  $('#seasonName').dispatchEvent(new Event('change'));

  populate($('#permanentImageSelect'));
  function renderPermanentBanners(){
    const names=['Anniversary','Custom Cake Studio','Cakes & Desserts','Everyday Celebrations','Birthday'];
    const defaults=['floral-celebration-cake.jpeg','half-chocolate-vanilla-cake.jpeg','chocolate-drip-cake.webp','pink-floral-cake.webp','pokemon-theme-cake.jpeg'];
    $('#permanentBannerList').innerHTML=names.map((name,i)=>{const x=state.heroSlides?.[i]||{};const img=x.image||defaults[i];return `<article class="permanent-banner-card"><img src="${imagePath(img)}" alt=""><strong>${name}</strong><small>${x.line1?x.line1+' '+(x.line2||''):'Default headline'}${x.copy?' · Updated':''}</small><button type="button" data-edit-permanent="${i}">Edit this banner</button></article>`}).join('');
    $$('[data-edit-permanent]').forEach(btn=>btn.addEventListener('click',()=>{
      const i=Number(btn.dataset.editPermanent);$('#permanentBannerIndex').value=String(i);
      const x=state.heroSlides?.[i]||{};const def=[['A little romance','in every layer.','floral-celebration-cake.jpeg'],['Your dream cake.','Your kind of magic.','half-chocolate-vanilla-cake.jpeg'],['Cakes, treats','and happy little things.','chocolate-drip-cake.webp'],['Make today','a little sweeter.','pink-floral-cake.webp'],['Make a wish.','We will make the cake.','pokemon-theme-cake.jpeg']][i];
      const f=$('#permanentBannerForm');f.elements.image.value=x.image||def[2];f.elements.eyebrow.value=x.eyebrow||'';f.elements.line1.value=x.line1||def[0];f.elements.line2.value=x.line2||def[1];f.elements.cta.value=x.cta||'';f.elements.copy.value=x.copy||'';f.scrollIntoView({behavior:'smooth',block:'center'});
    }));
  }
  $('#permanentBannerForm').addEventListener('submit',e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target).entries());const i=Number(d.index);state.heroSlides=state.heroSlides||{};state.heroSlides[i]={image:d.image,eyebrow:d.eyebrow||'MADE FOR YOUR MOMENTS',line1:d.line1,line2:d.line2,cta:d.cta||'Explore the collection',copy:d.copy,link:'#cakes'};save(state);renderPermanentBanners();toast('Permanent homepage banner saved to this browser.');});
  function renderProducts(){const hidden=new Set(state.hidden||[]);const extras=JSON.parse(localStorage.getItem('anuradha-cakes-extra-products')||'[]');const all=[...products,...extras].filter(p=>!(state.deleted||[]).includes(p.id));$('#productCount').textContent=`${all.length} products`;
    $('#adminProductList').innerHTML=all.map(p=>{const e=state.productEdits?.[p.id]||{};return `<article class="admin-item ${hidden.has(p.id)?'is-hidden':''}"><img src="${imagePath(e.image || p.image)}" alt=""><div class="admin-item-main"><strong>${e.name||p.name}</strong><small>${e.category||p.category} · ${hidden.has(p.id)?'Hidden':'Visible'}${p.id.startsWith('extra-')?' · Added here':''}</small></div><div class="admin-item-actions"><button data-edit="${p.id}">Rename</button><button data-hide="${p.id}">${hidden.has(p.id)?'Show':'Hide'}</button><button class="danger" data-delete-product="${p.id}">Delete</button></div></article>`}).join('');
    $$('[data-hide]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.hide;state.hidden=state.hidden||[];state.hidden=state.hidden.includes(id)?state.hidden.filter(x=>x!==id):[...state.hidden,id];save(state);renderProducts();bindImageFallbacks();toast('Product visibility updated on this device.');}));
    $$('[data-edit]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.edit;const p=all.find(x=>x.id===id);const old=state.productEdits?.[id]||{};const name=prompt('Product name:',old.name||p.name);if(name===null)return;if(!name.trim())return toast('Product name cannot be empty.');const description=prompt('Short description:',old.description||p.description||'');if(description===null)return;const category=prompt('Category (Celebration Cakes / Premium Cakes / Theme Cakes / Desserts & More):',old.category||p.category);if(category===null)return;state.productEdits=state.productEdits||{};state.productEdits[id]={...old,name:name.trim(),description:description.trim(),category:category.trim()};save(state);renderProducts();bindImageFallbacks();toast('Product details updated on this device.');}));
    $$('[data-delete-product]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.deleteProduct;if(!confirm('Remove this product from the website preview?'))return;if(id.startsWith('extra-')){const keep=extras.filter(x=>x.id!==id);localStorage.setItem('anuradha-cakes-extra-products',JSON.stringify(keep));}else{state.deleted=state.deleted||[];if(!state.deleted.includes(id))state.deleted.push(id);save(state);}renderProducts();bindImageFallbacks();toast('Product removed from this browser preview.');}));
  }
  function renderBanners(){const b=state.seasonal||[];$('#adminBannerList').innerHTML=b.length?b.map((x,i)=>`<article class="admin-item ${x.enabled?'':'is-hidden'}"><img src="${imagePath(x.image)}" alt=""><div class="admin-item-main"><strong>${x.name}</strong><small>${x.start||'No start'} → ${x.end||'No end'} · ${x.enabled?'Enabled':'Disabled'}</small></div><div class="admin-item-actions"><button data-toggle-banner="${i}">${x.enabled?'Disable':'Enable'}</button><button class="danger" data-delete-banner="${i}">Remove</button></div></article>`).join(''):'<p class="admin-empty">No seasonal banners created yet. Add an occasion above to see it move to the front of the homepage slider when active.</p>';
    $$('[data-toggle-banner]').forEach(btn=>btn.addEventListener('click',()=>{const i=Number(btn.dataset.toggleBanner);state.seasonal[i].enabled=!state.seasonal[i].enabled;save(state);renderBanners();bindImageFallbacks();toast('Banner schedule updated.');}));
    $$('[data-delete-banner]').forEach(btn=>btn.addEventListener('click',()=>{const i=Number(btn.dataset.deleteBanner);state.seasonal.splice(i,1);save(state);renderBanners();bindImageFallbacks();toast('Seasonal banner removed.');}));
  }
  $('#addProductForm').addEventListener('submit',e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target).entries());const id='extra-'+Date.now();const extra=JSON.parse(localStorage.getItem('anuradha-cakes-extra-products')||'[]');extra.push({...d,image:d.image,id,tag:'Just added'});localStorage.setItem('anuradha-cakes-extra-products',JSON.stringify(extra));renderProducts();bindImageFallbacks();toast('Product added to the collection in this browser.');e.target.reset();});
  $('#addBannerForm').addEventListener('submit',e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target).entries());const preset=presets.find(p=>p[0]===d.name);state.seasonal=state.seasonal||[];state.seasonal.push({name:d.name,title:d.title||preset[1],eyebrow:'SEASONAL COLLECTION',copy:d.copy||'Celebrate the season with something sweet.',image:d.image||preset[2],start:d.start,end:d.end,enabled:true});save(state);renderBanners();e.target.reset();bindImageFallbacks();toast('Banner saved. It will lead the homepage slider during its active dates.');});

  // Blog manager: upload a cover image, compress it, and save the post in this browser.
  const BLOG_STORE='anuradha-cakes-blog-posts-v1';
  const readBlogPosts=()=>{try{return JSON.parse(localStorage.getItem(BLOG_STORE))||[]}catch{return[]}};
  const saveBlogPosts=posts=>localStorage.setItem(BLOG_STORE,JSON.stringify(posts));
  const blogForm=$('#blogPostForm'),blogDate=$('#blogDate'),blogCoverInput=$('#blogCoverUpload');
  const blogCoverPreview=$('#blogCoverPreview'),blogCoverHint=$('#blogCoverHint');
  let selectedBlogCover='',editingBlogImage='';
  const todayLocal=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const blogEscape=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const blogImageSource=value=>{
    const src=String(value||'');
    return src.startsWith('data:image/')?src:imagePath(src);
  };
  function compressBlogCover(file){
    return new Promise((resolve,reject)=>{
      if(!file||!file.type||!file.type.startsWith('image/')){reject(new Error('Please choose an image file.'));return;}
      const reader=new FileReader();
      reader.onerror=()=>reject(new Error('Could not read this image. Please try another photo.'));
      reader.onload=()=>{
        const source=new Image();
        source.onerror=()=>reject(new Error('This image format could not be opened. Please use JPG, PNG or WebP.'));
        source.onload=()=>{
          const maxSide=1280,scale=Math.min(1,maxSide/Math.max(source.naturalWidth,source.naturalHeight));
          const canvas=document.createElement('canvas');
          canvas.width=Math.max(1,Math.round(source.naturalWidth*scale));
          canvas.height=Math.max(1,Math.round(source.naturalHeight*scale));
          const context=canvas.getContext('2d');
          if(!context){reject(new Error('Image processing is not available in this browser.'));return;}
          context.fillStyle='#fff';
          context.fillRect(0,0,canvas.width,canvas.height);
          context.drawImage(source,0,0,canvas.width,canvas.height);
          let data=canvas.toDataURL('image/webp',0.78);
          if(!data.startsWith('data:image/webp'))data=canvas.toDataURL('image/jpeg',0.80);
          resolve(data);
        };
        source.src=String(reader.result||'');
      };
      reader.readAsDataURL(file);
    });
  }
  function showBlogCoverPreview(src,message){
    if(src){
      blogCoverPreview.src=src;
      blogCoverPreview.hidden=false;
    }else{
      blogCoverPreview.removeAttribute('src');
      blogCoverPreview.hidden=true;
    }
    blogCoverHint.textContent=message;
  }
  blogCoverInput.addEventListener('change',async()=>{
    const file=blogCoverInput.files&&blogCoverInput.files[0];
    selectedBlogCover='';
    if(!file){
      showBlogCoverPreview(editingBlogImage?blogImageSource(editingBlogImage):'',
        editingBlogImage?'Current cover photo will be kept unless you upload a replacement.':'Choose a photo from your device.');
      return;
    }
    blogCoverHint.textContent='Preparing and compressing your cover photo…';
    try{
      selectedBlogCover=await compressBlogCover(file);
      const size=Math.max(1,Math.round(selectedBlogCover.length*0.75/1024));
      showBlogCoverPreview(selectedBlogCover,`Selected: ${file.name} · Optimised to about ${size} KB`);
    }catch(error){
      blogCoverInput.value='';
      selectedBlogCover='';
      showBlogCoverPreview(editingBlogImage?blogImageSource(editingBlogImage):'',error.message||'Could not prepare this image.');
      toast(error.message||'Could not prepare this cover photo.');
    }
  });
  const resetBlogForm=()=>{
    blogForm.reset();
    $('#blogPostId').value='';
    $('#blogAuthor').value="Anuradha's Cakes";
    blogDate.value=todayLocal();
    selectedBlogCover='';
    editingBlogImage='';
    blogCoverInput.value='';
    showBlogCoverPreview('','Choose a photo from your device. JPG, PNG and WebP are supported.');
    $('#blogFormHeading').textContent='Write a new blog post';
    $('#saveBlogButton').textContent='Publish blog ↗';
    $('#cancelBlogEdit').hidden=true;
  };
  function renderAdminBlogs(){
    const posts=readBlogPosts().sort((a,b)=>(b.date||'').localeCompare(a.date||''));
    $('#blogCount').textContent=posts.length+' '+(posts.length===1?'post':'posts');
    $('#adminBlogList').innerHTML=posts.length?posts.map(post=>`<article class="admin-blog-item ${post.status==='draft'?'is-draft':''}"><img src="${blogEscape(blogImageSource(post.image))}" alt=""><div class="admin-blog-item-main"><strong>${blogEscape(post.title)}</strong><small>${blogEscape(post.category)} · ${blogEscape(post.date)} · ${post.status==='published'?'Published':'Draft'}</small></div><div class="admin-blog-actions"><button type="button" data-blog-edit="${blogEscape(post.id)}">Edit</button><button type="button" data-blog-toggle="${blogEscape(post.id)}">${post.status==='published'?'Unpublish':'Publish'}</button><button type="button" class="danger" data-blog-delete="${blogEscape(post.id)}">Delete</button></div></article>`).join(''):'<p class="admin-empty">No blog posts yet. Write your first story above.</p>';
    $$('[data-blog-edit]').forEach(button=>button.addEventListener('click',()=>{
      const post=readBlogPosts().find(item=>item.id===button.dataset.blogEdit);
      if(!post)return;
      $('#blogPostId').value=post.id;
      $('#blogTitle').value=post.title||'';
      $('#blogCategory').value=post.category||'Celebration Ideas';
      $('#blogDate').value=post.date||todayLocal();
      $('#blogAuthor').value=post.author||"Anuradha's Cakes";
      $('#blogStatus').value=post.status||'draft';
      $('#blogExcerpt').value=post.excerpt||'';
      $('#blogContent').value=post.content||'';
      $('#blogFeatured').checked=!!post.featured;
      selectedBlogCover='';
      editingBlogImage=post.image||'';
      blogCoverInput.value='';
      showBlogCoverPreview(editingBlogImage?blogImageSource(editingBlogImage):'',
        editingBlogImage?'Current cover photo. Choose another image above to replace it.':'No cover photo uploaded yet.');
      $('#blogFormHeading').textContent='Edit blog post';
      $('#saveBlogButton').textContent='Save blog changes';
      $('#cancelBlogEdit').hidden=false;
      blogForm.scrollIntoView({behavior:'smooth',block:'center'});
    }));
    $$('[data-blog-toggle]').forEach(button=>button.addEventListener('click',()=>{
      const posts=readBlogPosts(),post=posts.find(item=>item.id===button.dataset.blogToggle);
      if(!post)return;
      post.status=post.status==='published'?'draft':'published';
      try{saveBlogPosts(posts);renderAdminBlogs();toast(post.status==='published'?'Blog published in this browser preview.':'Blog moved to drafts.');}
      catch(error){toast('Browser storage is full. Remove an old photo or post and try again.');}
    }));
    $$('[data-blog-delete]').forEach(button=>button.addEventListener('click',()=>{
      if(!confirm('Delete this blog post from this browser?'))return;
      saveBlogPosts(readBlogPosts().filter(item=>item.id!==button.dataset.blogDelete));
      renderAdminBlogs();
      toast('Blog post deleted.');
    }));
  }
  blogForm.addEventListener('submit',event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(blogForm).entries());
    const posts=readBlogPosts(),id=data.postId||('blog-'+Date.now());
    const existing=posts.find(post=>post.id===id);
    const cover=selectedBlogCover||editingBlogImage||existing?.image||'';
    if(!cover){
      toast('Please upload a cover photo before saving this blog.');
      blogCoverInput.focus();
      return;
    }
    const post={
      id,title:data.title.trim(),category:data.category,date:data.date,
      author:(data.author||"Anuradha's Cakes").trim(),image:cover,
      excerpt:data.excerpt.trim(),content:data.content.trim(),
      status:data.status||'draft',featured:$('#blogFeatured').checked,
      createdAt:existing?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()
    };
    try{
      saveBlogPosts(existing?posts.map(item=>item.id===id?post:item):[post,...posts]);
      renderAdminBlogs();
      resetBlogForm();
      toast(post.status==='published'?'Blog saved and published in this browser preview.':'Blog draft saved in this browser.');
    }catch(error){
      toast('Browser storage is full. Try a smaller cover photo or remove older blog posts.');
    }
  });
  $('#cancelBlogEdit').addEventListener('click',resetBlogForm);
  resetBlogForm();
  renderAdminBlogs();

  $('#resetDemo').addEventListener('click',()=>{if(!confirm('Reset local product and banner changes in this browser?'))return;localStorage.removeItem(STORE);localStorage.removeItem('anuradha-cakes-extra-products');state=read();renderProducts();renderBanners();renderPermanentBanners();bindImageFallbacks();bindImageFallbacks();toast('Local preview changes reset.');});
  function $$(s){return [...document.querySelectorAll(s)]}
  renderProducts();renderBanners();renderPermanentBanners();
})();
