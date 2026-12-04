(() => {
  const API = "https://anuradhacake.agrawalanuj1a.workers.dev";
  const TOKEN_KEY = "anuradha-owner-session-v1";
  const IMAGE_BASE = "/anuradhacake/";
  const $ = selector => document.querySelector(selector);
  const editor = $("#cmsEditor");
  if (!editor) return;

  const imageFiles = [
    "cricket-theme-cake.jpeg","pokemon-theme-cake.jpeg","chocolate-drip-cake.webp",
    "pink-floral-cake.webp","celebration-hamper.jpeg","boss-baby-theme-cake.jpeg",
    "dry-fruit-tea-cake.jpeg","coffee-mug-cake.jpeg","half-chocolate-vanilla-cake.jpeg",
    "floral-celebration-cake.jpeg","chocolate-cream-cake.jpeg","heart-message-cake.jpeg",
    "white-cherry-cake.jpeg","oreo-drip-cake.jpeg","fruit-tea-cake.jpeg",
    "vanilla-rosette-cake.jpeg","dry-fruit-bites.jpeg","chocolate-donuts.webp",
    "chocolate-brownies.jpeg","anuradhas-cakes-logo.webp","real-buttercream-roses.webp"
  ];
  const imageLabels = {
    "cricket-theme-cake.jpeg":"Cricket theme cake","pokemon-theme-cake.jpeg":"Pokémon theme cake",
    "chocolate-drip-cake.webp":"Chocolate drip cake","pink-floral-cake.webp":"Pink floral cake",
    "celebration-hamper.jpeg":"Celebration hamper","boss-baby-theme-cake.jpeg":"Boss Baby theme cake",
    "dry-fruit-tea-cake.jpeg":"Dry fruit tea cake","coffee-mug-cake.jpeg":"Coffee mug cake",
    "half-chocolate-vanilla-cake.jpeg":"Half chocolate / vanilla","floral-celebration-cake.jpeg":"Floral celebration cake",
    "chocolate-cream-cake.jpeg":"Chocolate cream cake","heart-message-cake.jpeg":"Heart message cake",
    "white-cherry-cake.jpeg":"White cherry cake","oreo-drip-cake.jpeg":"Oreo drip cake",
    "fruit-tea-cake.jpeg":"Fruit tea cake","vanilla-rosette-cake.jpeg":"Vanilla rosette cake",
    "dry-fruit-bites.jpeg":"Dry fruit bites","chocolate-donuts.webp":"Chocolate donuts",
    "chocolate-brownies.jpeg":"Chocolate brownies","anuradhas-cakes-logo.webp":"Bakery logo",
    "real-buttercream-roses.webp":"Buttercream roses"
  };

  let items = [];
  function token() {
    try { return sessionStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; }
  }
  function showToast(message) {
    const toast = $("#adminToast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 3200);
  }
  function assetUrl(value) {
    const source = String(value || "");
    if (!source) return "";
    if (source.startsWith("http://") || source.startsWith("https://") || source.startsWith("//") || source.startsWith("data:image/") || source.startsWith("/")) return source;
    return IMAGE_BASE + source.split("/").pop();
  }
  function slug(value) {
    return String(value || "").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60);
  }
  function sortItems(type) {
    return items.filter(item => item.type === type).sort((a,b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
  }
  function fillImageSelects() {
    document.querySelectorAll(".cms-image-select").forEach(select => {
      select.innerHTML = imageFiles.map(file => '<option value="' + file + '">' + (imageLabels[file] || file) + '</option>').join("");
    });
  }
  function setFormImage(form, image) {
    if (imageFiles.includes(image)) {
      form.elements.image.value = image;
      form.elements.imageUrl.value = "";
    } else {
      form.elements.image.value = imageFiles[0];
      form.elements.imageUrl.value = image || "";
    }
  }
  function imageForForm(form) {
    const url = String(form.elements.imageUrl.value || "").trim();
    return url || String(form.elements.image.value || "");
  }
  async function uploadedImageForForm(form) {
    const file = form.elements.imageFile?.files?.[0];
    if (!file) return imageForForm(form);
    if (file.size > 8 * 1024 * 1024) throw new Error("Choose an image smaller than 8 MB.");
    const allowed = ["image/jpeg","image/png","image/webp","image/gif","image/avif"];
    if (!allowed.includes(file.type)) throw new Error("Use a JPG, PNG, WEBP, GIF or AVIF image.");
    showToast("Uploading image to Cloudflare storage…");
    const body = new FormData();
    body.append("file", file, file.name);
    const headers = new Headers();
    const session = token();
    if (session) headers.set("Authorization", "Bearer " + session);
    const response = await fetch(API + "/api/admin/uploads", {
      method: "POST",
      headers,
      body
    });
    let result = {};
    try { result = await response.json(); } catch {}
    if (!response.ok || !result.ok || !result.url) {
      throw new Error(result.error || "Image upload failed (" + response.status + ").");
    }
    form.elements.imageUrl.value = result.url;
    return result.url;
  }
  function showForm(form, show = true) {
    form.hidden = !show;
    if (show) form.scrollIntoView({behavior:"smooth",block:"center"});
  }
  function resetForm(form) {
    form.reset();
    if (form.elements.id) form.elements.id.value = "";
    if (form.elements.active) form.elements.active.checked = true;
    if (form.elements.enabled) form.elements.enabled.checked = true;
    if (form.elements.author) form.elements.author.value = "Anuradha's Cakes";
    if (form.elements.date) form.elements.date.value = new Date().toISOString().slice(0,10);
    if (form.elements.image) form.elements.image.value = imageFiles[0];
    if (form.elements.imageUrl) form.elements.imageUrl.value = "";
    showForm(form,false);
  }
  async function api(path, options = {}) {
    const headers = new Headers(options.headers || {});
    headers.set("Content-Type","application/json");
    if (token()) headers.set("Authorization","Bearer " + token());
    const response = await fetch(API + path,{...options,headers});
    let data = {};
    try { data = await response.json(); } catch {}
    if (response.status === 401) {
      window.dispatchEvent(new CustomEvent("owner:auth-changed",{detail:{signedIn:false}}));
    }
    if (!response.ok || !data.ok) throw new Error(data.error || ("Request failed (" + response.status + ")."));
    return data;
  }
  async function loadContent() {
    $("#cmsConnectionStatus").textContent = "LOADING CLOUD CONTENT…";
    try {
      const result = await api("/api/admin/content");
      items = Array.isArray(result.items) ? result.items : [];
      renderAll();
      $("#cmsConnectionStatus").textContent = "CONNECTED TO CLOUDFLARE";
      $("#cmsConnectionStatus").classList.add("is-connected");
    } catch (error) {
      $("#cmsConnectionStatus").textContent = "CONTENT NOT LOADED";
      showToast(error.message + " Apply the site content migration if the table is missing.");
    }
  }
  async function saveContent(type,id,payload,sortOrder = 0) {
    const result = await api("/api/admin/content",{
      method:"POST",body:JSON.stringify({type,id,payload,sortOrder})
    });
    const old = items.find(item => item.type===type && item.id===id);
    const entry={type,id,payload:{...payload,id},sortOrder,updatedAt:new Date().toISOString()};
    if (old) Object.assign(old,entry); else items.push(entry);
    renderAll();
    showToast(result.message || "Website content saved.");
  }
  async function deleteContent(type,id) {
    await api("/api/admin/content/"+encodeURIComponent(type)+"/"+encodeURIComponent(id),{method:"DELETE"});
    items=items.filter(item=>!(item.type===type&&item.id===id));
    renderAll();
    showToast("Content removed from the website.");
  }
  function itemCard(item,subtitle,actions = []) {
    const card=document.createElement("article");
    card.className="cms-item";
    const img=document.createElement("img");
    img.src=assetUrl(item.payload.image); img.alt=""; img.loading="lazy";
    img.onerror=()=>{img.style.visibility="hidden";};
    const main=document.createElement("div"); main.className="cms-item-main";
    const title=document.createElement("strong");
    title.textContent=item.payload.name||item.payload.title||item.payload.line1||item.id;
    const note=document.createElement("small"); note.textContent=subtitle;
    main.append(title,note);
    const actionWrap=document.createElement("div"); actionWrap.className="cms-item-actions";
    actions.forEach(action=>{
      const button=document.createElement("button"); button.type="button"; button.textContent=action.label;
      if(action.danger)button.classList.add("danger");
      button.addEventListener("click",action.run); actionWrap.append(button);
    });
    card.append(img,main,actionWrap);
    return card;
  }
  function showEmpty(target,message) {
    target.replaceChildren();
    const empty=document.createElement("div"); empty.className="cms-empty"; empty.textContent=message;
    target.append(empty);
  }
  function renderProducts() {
    const target=$("#cmsProductList"); target.replaceChildren();
    const products=sortItems("products");
    if(!products.length)return showEmpty(target,"No products found. Add the first product above.");
    products.forEach(item=>{
      const p=item.payload;
      target.append(itemCard(item,(p.category||"Product")+" · "+(p.active===false?"Hidden":"Visible"),[
        {label:"Edit",run:()=>editProduct(item)},
        {label:p.active===false?"Show":"Hide",run:()=>saveContent("products",item.id,{...p,active:p.active===false},item.sortOrder).catch(err=>showToast(err.message))},
        {label:"Delete",danger:true,run:()=>{if(confirm("Delete "+(p.name||"this product")+" from the website?"))deleteContent("products",item.id).catch(err=>showToast(err.message));}}
      ]));
    });
    $("#productCount").textContent=products.length+" products";
  }
  function editProduct(item) {
    const form=$("#cmsProductForm"),p=item.payload; resetForm(form);
    form.elements.id.value=item.id; form.elements.name.value=p.name||"";
    form.elements.category.value=p.category||"Celebration Cakes";
    form.elements.description.value=p.description||""; form.elements.tag.value=p.tag||"";
    form.elements.active.checked=p.active!==false; setFormImage(form,p.image||""); showForm(form,true);
  }
  $("#cmsNewProduct").addEventListener("click",()=>{
    const form=$("#cmsProductForm"); resetForm(form); form.elements.name.value=""; form.elements.description.value=""; showForm(form,true);
  });
  $("#cmsProductForm").addEventListener("submit",async event=>{
    event.preventDefault(); const form=event.currentTarget; if(!form.reportValidity())return;
    const name=form.elements.name.value.trim(),id=form.elements.id.value||slug(name);
    if(!id)return showToast("Please enter a product name.");
    const payload={name,category:form.elements.category.value,description:form.elements.description.value.trim(),tag:form.elements.tag.value.trim(),image:await uploadedImageForForm(form),active:form.elements.active.checked};
    const sortOrder=items.find(item=>item.type==="products"&&item.id===id)?.sortOrder??(sortItems("products").length+1);
    const button=form.querySelector('button[type="submit"]'); button.disabled=true;
    try{await saveContent("products",id,payload,sortOrder);resetForm(form);}catch(error){showToast(error.message);}finally{button.disabled=false;}
  });

  function renderHero() {
    const target=$("#cmsHeroList"); target.replaceChildren();
    const banners=sortItems("banners").filter(item=>item.payload.slot==="hero");
    if(!banners.length)return showEmpty(target,"No homepage banners found. Run the site content migration.");
    banners.forEach(item=>{
      const p=item.payload;
      target.append(itemCard(item,(p.eyebrow||"Homepage slide")+" · "+(p.enabled===false?"Hidden":"Visible"),[
        {label:"Edit",run:()=>editHero(item)},
        {label:p.enabled===false?"Show":"Hide",run:()=>saveContent("banners",item.id,{...p,enabled:p.enabled===false},item.sortOrder).catch(err=>showToast(err.message))}
      ]));
    });
  }
  function editHero(item) {
    const form=$("#cmsHeroForm"),p=item.payload; resetForm(form); form.elements.id.value=item.id;
    ["name","eyebrow","line1","line2","copy","cta","link"].forEach(key=>form.elements[key].value=p[key]||"");
    form.elements.enabled.checked=p.enabled!==false; setFormImage(form,p.image||""); showForm(form,true);
  }
  $("#cmsHeroForm").addEventListener("submit",async event=>{
    event.preventDefault(); const form=event.currentTarget; if(!form.reportValidity())return;
    const id=form.elements.id.value; if(!id)return showToast("Select a homepage slide to edit.");
    const payload={slot:"hero",name:form.elements.name.value.trim(),eyebrow:form.elements.eyebrow.value.trim(),line1:form.elements.line1.value.trim(),line2:form.elements.line2.value.trim(),copy:form.elements.copy.value.trim(),cta:form.elements.cta.value.trim(),link:form.elements.link.value.trim()||"#cakes",image:await uploadedImageForForm(form),enabled:form.elements.enabled.checked};
    const order=items.find(item=>item.type==="banners"&&item.id===id)?.sortOrder||1;
    const button=form.querySelector('button[type="submit"]');button.disabled=true;
    try{await saveContent("banners",id,payload,order);resetForm(form);}catch(error){showToast(error.message);}finally{button.disabled=false;}
  });

  function renderSeasonal() {
    const target=$("#cmsSeasonalList"); target.replaceChildren();
    const banners=sortItems("banners").filter(item=>item.payload.slot==="seasonal");
    if(!banners.length)return showEmpty(target,"No seasonal banners yet. Add one and set its active dates.");
    banners.forEach(item=>{
      const p=item.payload,range=[p.start||"No start date",p.end||"No end date"].join(" → ");
      target.append(itemCard(item,range+" · "+(p.enabled===false?"Disabled":"Enabled"),[
        {label:"Edit",run:()=>editSeasonal(item)},
        {label:p.enabled===false?"Enable":"Disable",run:()=>saveContent("banners",item.id,{...p,enabled:p.enabled===false},item.sortOrder).catch(err=>showToast(err.message))},
        {label:"Delete",danger:true,run:()=>{if(confirm("Delete this seasonal banner?"))deleteContent("banners",item.id).catch(err=>showToast(err.message));}}
      ]));
    });
  }
  function editSeasonal(item) {
    const form=$("#cmsSeasonalForm"),p=item.payload; resetForm(form); form.elements.id.value=item.id;
    ["name","eyebrow","title","copy","start","end","cta"].forEach(key=>form.elements[key].value=p[key]||"");
    form.elements.enabled.checked=p.enabled!==false;setFormImage(form,p.image||"");showForm(form,true);
  }
  $("#cmsNewSeasonal").addEventListener("click",()=>{
    const form=$("#cmsSeasonalForm");resetForm(form);form.elements.eyebrow.value="SEASONAL COLLECTION";form.elements.cta.value="Explore the collection";showForm(form,true);
  });
  $("#cmsSeasonalForm").addEventListener("submit",async event=>{
    event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;
    const name=form.elements.name.value.trim(),id=form.elements.id.value||("season-"+slug(name)+"-"+Date.now().toString(36));
    const payload={slot:"seasonal",name,eyebrow:form.elements.eyebrow.value.trim()||"SEASONAL COLLECTION",title:form.elements.title.value.trim(),copy:form.elements.copy.value.trim(),start:form.elements.start.value,end:form.elements.end.value,cta:form.elements.cta.value.trim()||"Explore the collection",link:"#cakes",image:await uploadedImageForForm(form),enabled:form.elements.enabled.checked};
    const sortOrder=items.find(item=>item.type==="banners"&&item.id===id)?.sortOrder??(sortItems("banners").length+1);
    const button=form.querySelector('button[type="submit"]');button.disabled=true;
    try{await saveContent("banners",id,payload,sortOrder);resetForm(form);}catch(error){showToast(error.message);}finally{button.disabled=false;}
  });

  function renderOffers() {
    const target=$("#cmsOfferList");target.replaceChildren();
    const offers=sortItems("offers");
    if(!offers.length)return showEmpty(target,"No offers yet. Add your first special promotion.");
    offers.forEach(item=>{
      const p=item.payload;
      const dates=[p.start||"No start date",p.end||"No end date"].join(" → ");
      target.append(itemCard(item,(p.badge||"Special offer")+" · "+dates+" · "+(p.enabled===false?"Hidden":"Live when dates match"),[
        {label:"Edit",run:()=>editOffer(item)},
        {label:p.enabled===false?"Show":"Hide",run:()=>saveContent("offers",item.id,{...p,enabled:p.enabled===false},item.sortOrder).catch(err=>showToast(err.message))},
        {label:"Delete",danger:true,run:()=>{if(confirm("Permanently delete this offer?"))deleteContent("offers",item.id).catch(err=>showToast(err.message));}}
      ]));
    });
  }
  function editOffer(item) {
    const form=$("#cmsOfferForm"),p=item.payload;resetForm(form);form.elements.id.value=item.id;
    ["title","badge","description","start","end","cta","link"].forEach(key=>form.elements[key].value=p[key]||"");
    form.elements.enabled.checked=p.enabled!==false;form.elements.featured.checked=p.featured!==false;
    setFormImage(form,p.image||"");showForm(form,true);
  }
  $("#cmsNewOffer").addEventListener("click",()=>{
    const form=$("#cmsOfferForm");resetForm(form);
    form.elements.enabled.checked=true;form.elements.featured.checked=true;
    form.elements.cta.value="Explore this offer";form.elements.link.value="#cakes";showForm(form,true);
  });
  $("#cmsOfferForm").addEventListener("submit",async event=>{
    event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;
    const title=form.elements.title.value.trim();
    const id=form.elements.id.value||("offer-"+slug(title)+"-"+Date.now().toString(36));
    const payload={
      title,badge:form.elements.badge.value.trim(),description:form.elements.description.value.trim(),
      start:form.elements.start.value,end:form.elements.end.value,
      cta:form.elements.cta.value.trim()||"Explore this offer",link:form.elements.link.value.trim()||"#cakes",
      image:await uploadedImageForForm(form),enabled:form.elements.enabled.checked,featured:form.elements.featured.checked
    };
    const sortOrder=items.find(item=>item.type==="offers"&&item.id===id)?.sortOrder??(sortItems("offers").length+1);
    const submit=form.querySelector('button[type="submit"]');submit.disabled=true;
    try{await saveContent("offers",id,payload,sortOrder);resetForm(form);}
    catch(error){showToast(error.message);}finally{submit.disabled=false;}
  });

  function renderBlogs() {
    const target=$("#cmsBlogList"); target.replaceChildren();
    const blogs=sortItems("blogs").sort((a,b)=>(b.payload.date||"").localeCompare(a.payload.date||""));
    if(!blogs.length)return showEmpty(target,"No blog posts yet. Write your first bakery story.");
    blogs.forEach(item=>{
      const p=item.payload;
      target.append(itemCard(item,(p.category||"Blog")+" · "+(p.date||"No date")+" · "+(p.status==="published"?"Published":"Draft"),[
        {label:"Edit",run:()=>editBlog(item)},
        {label:p.status==="published"?"Unpublish":"Publish",run:()=>saveContent("blogs",item.id,{...p,status:p.status==="published"?"draft":"published"},item.sortOrder).catch(err=>showToast(err.message))},
        {label:"Delete",danger:true,run:()=>{if(confirm("Delete this blog post?"))deleteContent("blogs",item.id).catch(err=>showToast(err.message));}}
      ]));
    });
    $("#blogCount").textContent=blogs.length+(blogs.length===1?" post":" posts");
  }
  function editBlog(item) {
    const form=$("#cmsBlogForm"),p=item.payload;resetForm(form);form.elements.id.value=item.id;
    ["title","category","date","author","status","excerpt","content"].forEach(key=>form.elements[key].value=p[key]||"");
    form.elements.featured.checked=!!p.featured;setFormImage(form,p.image||"");showForm(form,true);
  }
  $("#cmsNewBlog").addEventListener("click",()=>{
    const form=$("#cmsBlogForm");resetForm(form);form.elements.date.value=new Date().toISOString().slice(0,10);form.elements.author.value="Anuradha's Cakes";form.elements.status.value="draft";showForm(form,true);
  });
  $("#cmsBlogForm").addEventListener("submit",async event=>{
    event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;
    const title=form.elements.title.value.trim(),id=form.elements.id.value||("blog-"+slug(title)+"-"+Date.now().toString(36));
    const payload={title,category:form.elements.category.value,date:form.elements.date.value,author:form.elements.author.value.trim()||"Anuradha's Cakes",image:await uploadedImageForForm(form),excerpt:form.elements.excerpt.value.trim(),content:form.elements.content.value.trim(),status:form.elements.status.value,featured:form.elements.featured.checked};
    const sortOrder=items.find(item=>item.type==="blogs"&&item.id===id)?.sortOrder??(sortItems("blogs").length+1);
    const button=form.querySelector('button[type="submit"]');button.disabled=true;
    try{await saveContent("blogs",id,payload,sortOrder);resetForm(form);}catch(error){showToast(error.message);}finally{button.disabled=false;}
  });

  function renderAll(){renderProducts();renderHero();renderSeasonal();renderOffers();renderBlogs();}
  function unlock(value) {
    editor.hidden=!value;
    $("#cmsLockedNotice").hidden=value;
    $("#cmsConnectionStatus").textContent=value?"PRIVATE OWNER ACCESS":"SIGN IN TO MANAGE";
    $("#cmsConnectionStatus").classList.toggle("is-connected",value);
    if(!value)items=[];
  }
  function selectTab(tab) {
    document.querySelectorAll("[data-cms-tab]").forEach(button=>button.classList.toggle("active",button.dataset.cmsTab===tab));
    document.querySelectorAll("[data-cms-panel]").forEach(panel=>panel.classList.toggle("active",panel.dataset.cmsPanel===tab));
  }
  document.querySelectorAll("[data-cms-tab]").forEach(button=>button.addEventListener("click",()=>selectTab(button.dataset.cmsTab)));
  document.querySelectorAll("[data-cms-cancel]").forEach(button=>button.addEventListener("click",()=>{const form=button.closest("form");if(form)resetForm(form);}));
  window.addEventListener("owner:auth-changed",event=>{
    const value=!!event.detail?.signedIn;unlock(value);if(value)loadContent();
  });
  fillImageSelects();
  ["#cmsProductForm","#cmsHeroForm","#cmsSeasonalForm","#cmsOfferForm","#cmsBlogForm"].forEach(selector=>resetForm($(selector)));
  selectTab("products");
  if(token()){unlock(true);loadContent();}else unlock(false);
})();
