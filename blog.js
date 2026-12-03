(() => {
  const STORE='anuradha-cakes-blog-posts-v1',IMAGE_BASE='/anuradhacake/',$=selector=>document.querySelector(selector);
  const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const imagePath=name=>{const src=String(name||'');return src.startsWith('data:image/')||src.startsWith('http://')||src.startsWith('https://')||src.startsWith('//')||src.startsWith('/')?src:IMAGE_BASE+src.split('/').pop();};
  let sharedPosts=null;
  const readPosts=()=>{if(Array.isArray(sharedPosts))return sharedPosts;try{return JSON.parse(localStorage.getItem(STORE))||[]}catch{return[]}};
  const formatDate=value=>{if(!value)return '';const d=new Date(value+'T00:00:00');return Number.isNaN(d.getTime())?value:d.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});};
  const modal=$('#blogReadModal');
  function renderBlogs(){
    const grid=$('#blogGrid');if(!grid)return;
    const posts=readPosts().filter(post=>post.status==='published').sort((a,b)=>(b.date||'').localeCompare(a.date||''));
    if(!posts.length){grid.innerHTML='<div class="blog-empty"><span>🍰</span><strong>New stories are in the oven.</strong><p>Visit us again for fresh baking notes and celebration inspiration.</p></div>';return;}
    grid.innerHTML=posts.map(post=>`<article class="blog-card"><img class="blog-card-image" src="${imagePath(post.image)}" alt="${escapeHTML(post.title)}" loading="lazy"><div class="blog-card-body"><div class="blog-card-meta"><span>${escapeHTML(post.category)}</span><span>${escapeHTML(formatDate(post.date))}</span>${post.featured?'<span>Featured</span>':''}</div><h3>${escapeHTML(post.title)}</h3><p class="blog-card-excerpt">${escapeHTML(post.excerpt)}</p><button type="button" class="blog-read-link" data-read-blog="${escapeHTML(post.id)}">Read the story ↗</button></div></article>`).join('');
    grid.querySelectorAll('[data-read-blog]').forEach(button=>button.addEventListener('click',()=>openBlog(button.dataset.readBlog)));
  }
  function openBlog(id){const post=readPosts().find(item=>item.id===id&&item.status==='published');if(!post||!modal)return;$('#blogReadImage').src=imagePath(post.image);$('#blogReadImage').alt=post.title||'Blog cover';$('#blogReadMeta').textContent=[post.category,formatDate(post.date),post.author].filter(Boolean).join(' · ');$('#blogReadTitle').textContent=post.title||'';$('#blogReadExcerpt').textContent=post.excerpt||'';$('#blogReadCopy').textContent=post.content||'';modal.hidden=false;}
  function closeBlog(){if(modal)modal.hidden=true;}
  modal?.querySelectorAll('[data-blog-close]').forEach(node=>node.addEventListener('click',closeBlog));
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closeBlog();});
  window.addEventListener('storage',event=>{if(event.key===STORE)renderBlogs();});
  async function loadSharedBlogs(){
    const apiBase=String((window.BAKERY_CONFIG||{}).apiBaseUrl||'').replace(/\/+$/,'');
    if(!apiBase)return;
    try{
      const response=await fetch(apiBase+'/api/site-content',{headers:{'Accept':'application/json'}});
      if(!response.ok)return;
      const data=await response.json();
      if(data.ok&&Array.isArray(data.blogs)){sharedPosts=data.blogs;renderBlogs();}
    }catch(error){console.warn('Cloud blog content could not be loaded; using local preview content.',error);}
  }
  renderBlogs();
  loadSharedBlogs();
})();