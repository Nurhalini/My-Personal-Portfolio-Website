/* Edit your content in data.js or use the separate editor.html. */
function portfolioApp() {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const mode = document.documentElement.dataset.storage;
  const editing = mode === 'editor';
  const snapshot = mode === 'visitor';
  // Only include the portfolio shell. Exclude any browser extension markup.
  const template = !snapshot && [
    '.skip', '.top', 'main', 'footer', '#editor', '#lightbox', '#toast', 'noscript'
  ].map(selector=>$(selector)?.outerHTML || '').join('\n');
  const editor = $('#editor'), form = $('#form'), lightbox = $('#lightbox');
  const placeholder = {
    name:'[Your Name]', program:'[Your Programme]', university:'[Your University]',
    bio:'[Write a short introduction about yourself, your interests, and your goals here.]'
  };
  const avatar = 'assets/portrait.webp';
  const channels = {github:'GitHub', linkedin:'LinkedIn', instagram:'Instagram', email:'Email'};
  // index.html always reads data.js. Only editor.html can save a browser draft.
  const blank = {profile:{name:'', program:'', university:'', bio:'', photo:'', cv:''},
    contacts:{github:'',linkedin:'',instagram:'',email:''},posts:[]};
  let initial = blank;
  let state = initial, revision = 0, editable = false, db;
  let draft, saving = false, processing = false, currentPost = '', viewer, toastTimer;
  const urls = new Set();
  const icons = {
    pen:'<path d="m14.7 5.3 4 4M16.1 3.9a2.8 2.8 0 1 1 4 4L8 20l-5 1 1-5Z"/>',
    spark:'<path fill="currentColor" stroke="none" d="M12 0Q13 11 23 12Q13 13 12 24Q11 13 1 12Q11 11 12 0Z"/>',
    stars:'<g fill="currentColor" stroke="none"><path d="M9 3Q10 13 18 14Q10 15 9 24Q8 15 0 14Q8 13 9 3M19 0Q19.5 5 24 6Q19.5 7 19 12Q18.5 7 14 6Q18.5 5 19 0"/></g>',
    cap:'<path d="m2 9 10-5 10 5-10 5ZM6 11v5c4 3 8 3 12 0v-5m4-2v7"/>',
    school:'<path d="m2 8 10-5 10 5H2Zm0 13h20M4 18h16M6 11v5m4-5v5m4-5v5m4-5v5"/>',
    file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h6"/>',
    github:'<path stroke="none" fill="currentColor" d="M12 .6A11.7 11.7 0 0 0 8.3 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.8.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.7.4-1.2.8-1.5-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2A11 11 0 0 1 12 6.1c1 0 2 .1 2.9.4 2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.7.9 1.2 1.9 1.2 3.2 0 4.5-2.8 5.5-5.4 5.8.4.4.8 1.1.8 2.2v3.1c0 .3.2.7.8.6A11.7 11.7 0 0 0 12 .6Z"/>',
    linkedin:'<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M3.4 1.4h17.2q2 0 2 2v17.2q0 2-2 2H3.4q-2 0-2-2V3.4q0-2 2-2ZM6.3 4.4a1.76 1.76 0 1 0 .01 3.52 1.76 1.76 0 0 0-.01-3.52ZM4.77 9.37h3.1v10h-3.1ZM10 9.37h2.98v1.36h.05c.41-.8 1.43-1.61 2.94-1.61 3.14 0 3.72 2.07 3.72 4.76v5.49h-3.1v-4.86c0-1.16-.03-2.65-1.62-2.65-1.62 0-1.86 1.26-1.86 2.57v4.94H10Z"/>',
    instagram:'<rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5" stroke-width="2.2"/><circle cx="12" cy="12" r="4.25" stroke-width="2.2"/><circle cx="17.7" cy="6.5" r="1.2" fill="currentColor" stroke="none"/>',
    email:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
    camera:'<path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
    list:'<path d="M9 5h12M9 12h12M9 19h12" stroke-width="2"/><path d="M3 5h.1M3 12h.1M3 19h.1" stroke-width="3"/>',
    plus:'<path d="M5 12h14M12 5v14" stroke-width="2.1"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    link:'<path d="m9 15 6-6M7 11 5 13a4.3 4.3 0 0 0 6 6l2-2m-2-10 2-2a4.3 4.3 0 0 1 6 6l-2 2"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>'
  };
  function icon(key){
    return `<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
  }
  $$('[data-icon]').forEach(el=>el.outerHTML = icon(el.dataset.icon));
  const esc = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const external = 'target="_blank" rel="noopener noreferrer"';
  const isoDate = () => {
    const d = new Date();
    return new Date(d - d.getTimezoneOffset()*60000).toISOString().slice(0,10);
  };
  const uid = () => crypto.randomUUID();
  const date = day => `<time datetime="${day}">${new Date(day+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</time>`;
  const author = () => state.profile.name || placeholder.name;
  const avatarUrl = () => state.profile.photo || avatar;
  function notify(message) {
    clearTimeout(toastTimer);
    $('#toast').textContent = message;
    $('#toast').hidden = false;
    toastTimer = setTimeout(()=>$('#toast').hidden=true,3200);
  }
  function setError(message='') {
    $('#error').textContent = message;
    $('#error').hidden = !message;
  }
  function contactLink(key, brief) {
    const value = state.contacts[key], label = channels[key];
    if (!value && !editable) return '';
    let detail = value ? value.replace(/^https?:\/\/(www\.)?/i,'').replace(/\/$/,'') : '['+label+(key==='email'?' address':' link')+']';
    const html = icon(key) + (brief ? `<span><strong>${label}</strong><small>${esc(detail)}</small></span>` : '');
    const aria = `aria-label="${value ? '' : 'Add '}${label}" title="${value ? '' : 'Add '}${label}" class="${brief?'contact':'social'}"`;
    if (!value) return `<button ${aria} data-action="contacts" data-field="${key}">${html}</button>`;
    return `<a ${aria} href="${key==='email'?'mailto:':''}${esc(value)}" ${external}>${html}</a>`;
  }
  function drawProfile() {
    const p = state.profile;
    for (const key of Object.keys(placeholder)) $('#'+key).textContent = p[key] || (editable || key==='name' ? placeholder[key] : '');
    $('#name').classList.toggle('long',p.name.length>15);
    for (const key of ['program','university']) $('#'+key).parentElement.hidden = !$('#'+key).textContent;
    $('#portrait').src = avatarUrl();
    $('#portrait').alt = p.photo ? 'Profile picture of '+author() : 'Illustrated profile placeholder';
    const cvLabel = icon('file') + 'View CV';
    $('#cv').innerHTML = p.cv ? (p.cv.startsWith('data:') ?
      `<button class="button primary" data-action="cv">${cvLabel}</button>` :
      `<a class="button primary" ${external} href="${esc(p.cv)}">${cvLabel}</a>`) :
      (editable ? `<button class="button primary" data-action="cv" title="Add your CV">${cvLabel}</button>` : '');
    $('#quickLinks').innerHTML = Object.keys(channels).map(k=>contactLink(k,false)).join('');
    $('#contactLinks').innerHTML = Object.keys(channels).map(k=>contactLink(k,true)).join('');
    const hasLinks = !!$('#quickLinks').children.length;
    $('.divider').hidden = !hasLinks || !$('#cv').children.length;
    $('#contacts').hidden = !hasLinks;
    $('nav [href="#contacts"]').hidden = !hasLinks;
    $('#copyright').textContent = '© '+ new Date().getFullYear()+' '+author();
  }
  function drawAssignments() {
    $('#count').textContent = state.posts.length;
    $('#list').innerHTML = state.posts.map(p=>`
      <a class="entry" href="#post-${p.id}" data-post="${p.id}">
        ${p.photos.length ? `<img alt="" loading="lazy" src="${esc(p.photos[0])}">` : `<span class="no-img">${icon('file')}</span>`}
        <span><strong>${esc(p.title)}</strong>${date(p.date)}</span>
      </a>`).join('') || '<p class="empty">No assignments yet</p>';
    $('#feed').innerHTML = state.posts.map(p=>`
      <article class="paper post" id="post-${p.id}" aria-labelledby="title-${p.id}" tabindex="-1">
        <div class="byline">
          <img src="${esc(avatarUrl())}" alt="">
          <div class="who">
            <strong>${esc(author())}</strong>
            <div class="meta">${date(p.date)}${p.subject ? '<span>'+esc(p.subject)+'</span>' : ''}${p.sample?'<span>Sample post</span>':''}</div>
          </div>
          <button class="editor text-button" data-action="edit" data-id="${p.id}" aria-label="Edit ${esc(p.title)}">${icon('pen')}Edit</button>
        </div>
        <h3 id="title-${p.id}">${esc(p.title)}</h3>
        <p>${esc(p.body)}</p>
        ${p.photos.length ? `<div class="gallery">${p.photos.map((src,i)=>`
          <button data-action="view" data-id="${p.id}" data-idx="${i}" class="${src.startsWith('assets/') ? '' : 'uploaded'}" aria-label="Enlarge picture ${i+1} of ${p.photos.length}">
            <img loading="lazy" src="${esc(src)}" alt="${esc(p.title)} — picture ${i+1}">
          </button>`).join('')}</div>` : ''}
        ${p.link ? `<a class="resource" href="${esc(p.link)}" ${external}>${icon('link')}View assignment materials</a>` : ''}
      </article>`).join('') || `<div class="paper empty"><h3>No posts yet</h3>${editable?'Use Add assignment to write your first post.':''}</div>`;
    currentPost = '';
  }
  function render() {
    document.body.classList.toggle('visitor',!editable);
    drawProfile();
    drawAssignments();
    track();
  }
  // Match the highlighted item to the post under the sticky navigation.
  function track(){
    const edge = $('.top').offsetHeight + 40;
    const atEnd = window.scrollY>0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const contacts = !$('#contacts').hidden && ($('#contacts').getBoundingClientRect().top<edge || atEnd);
    const section = contacts ? 'contacts' : $('#assignments').getBoundingClientRect().top < edge ? 'assignments' : 'profile';
    for (const a of $$('nav a')) {
      if(a.hash==='#'+section) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    const posts = $$('.post');
    const focus = posts.filter(p=>p.getBoundingClientRect().top<=edge+40).pop() || posts[0];
    if (!focus || focus.id === currentPost) return;
    currentPost = focus.id;
    for (const entry of $$('.entry')) {
      if(entry.hash==='#'+currentPost) {
        entry.setAttribute('aria-current','true');
        const list = $('#list');
        if(list.scrollHeight>list.clientHeight) list.scrollTop = entry.offsetTop - list.clientHeight/2;
        if(list.scrollWidth>list.clientWidth) list.scrollLeft = entry.offsetLeft - 10;
      } else entry.removeAttribute('aria-current');
    }
  }
  let pending = false;
  function scheduleTrack(){
    if(!pending) requestAnimationFrame(()=>{pending=false;track()});
    pending = true;
  }
  window.addEventListener('scroll',scheduleTrack,{passive:true});
  window.addEventListener('resize',scheduleTrack);


  // Forms edit a working copy. Cancelling leaves the stored document alone.
  function field(name,label,value='',hint='',limit=130,options='') {
    return `<label>${label}<input name="${name}" maxlength="${limit}" placeholder="${esc(hint)}" value="${esc(value)}" ${options}></label>`;
  }
  function area(name,label,value,hint,limit,rows,required=''){
    return `<label>${label}<textarea name="${name}" rows="${rows}" maxlength="${limit}" placeholder="${esc(hint)}" ${required}>${esc(value)}</textarea></label>`;
  }
  function photosField(single) {
    return `<label>${single?'Profile photo':'Pictures'}<input id="pictures" type="file" accept="image/jpeg,image/png,image/webp" ${single?'':'multiple'}></label>
      <div id="uploads"></div>
      <p class="help">${single?'Choose a JPG, PNG or WebP image.':'Add up to 12 pictures. Each JPG, PNG or WebP appears directly in your post.'}</p>`;
  }
  function cvFields(){
    return `<label>CV file (PDF, up to 10 MB)<input id="pdf" type="file" accept=".pdf,application/pdf"></label>
      <div class="current-cv" hidden>${icon('file')} <span id="pdfName"></span><button class="text-button" data-action="remove-cv" type="button">Remove</button></div>
      ${field('cv','Or link to your CV',draft.cv,'[CV link]',2048,'inputmode="url"')}`;
  }
  function refreshFiles() {
    if ($('#uploads')) {
      $('#uploads').innerHTML = draft.photos.map((src,i)=>`<div>
        <img src="${esc(src)}" alt="Preview ${i+1}">
        <button type="button" class="icon-btn" aria-label="Remove picture ${i+1}" data-action="remove-photo" data-idx="${i}">${icon('close')}</button></div>`).join('');
    }
    if ($('#pdf')) {
      $('.current-cv').hidden = !draft.pdf;
      $('#pdfName').textContent = draft.files.get(draft.pdf)?.name || 'Current CV.pdf';
      form.elements.cv.disabled = !!draft.pdf;
    }
  }
  function openEditor(kind, id, focus) {
    if(!editable || saving) return;
    const p = state.profile, contacts = state.contacts;
    const isPdf = p.cv.startsWith('data:');
    draft = {kind,id,photos:p.photo?[p.photo]:[],files:new Map(),cv:isPdf?'':p.cv,pdf:isPdf?p.cv:''};
    const post = state.posts.find(a=>a.id===id);
    const names = {profile:'Edit profile',photo:'Profile photo',cv:'Add your CV',contacts:'Edit contacts',new:'Add assignment',edit:'Edit assignment'};
    $('#dialogTitle').textContent = names[kind];
    $('#submit').textContent = kind==='new'?'Add assignment':'Save changes';
    $('#submit').classList.remove('danger');
    $('.remove').hidden = kind!=='edit';
    setError();
    let content;
    if(kind==='contacts'){
      content = field('github','GitHub',contacts.github,'[GitHub link]',2048,'inputmode="url"')+
        field('linkedin','LinkedIn',contacts.linkedin,'[LinkedIn link]',2048,'inputmode="url"')+
        field('instagram','Instagram',contacts.instagram,'[Instagram link]',2048,'inputmode="url"')+
        field('email','Email',contacts.email,'[Email address]',320,'type="email"');
    } else if(kind==='profile'){
      content = field('name','Name',p.name,placeholder.name,90)+field('program','Programme or role',p.program,placeholder.program)+
        field('university','University or organisation',p.university,placeholder.university,150)+
        area('bio','About me',p.bio,placeholder.bio,900,3)+photosField(true)+cvFields();
    } else if(kind==='cv'){
      content = cvFields();
    } else if(kind==='photo'){
      content = photosField(true);
    } else {
      if(kind==='edit' && !post) return;
      draft.photos = post ? [...post.photos] : [];
      content = (post?.sample?'<p class="help">Saving replaces this sample with your own post.</p>':'')+
        field('title','Title',post?.title||'','[Assignment title]',160,'required')+
        '<div class="pair">'+field('subject','Course (optional)',post?.subject||'','[Course name]',95)+
        field('date','Date',post?.date||isoDate(),'',10,'type="date" required max="9999-12-31"')+'</div>'+
        area('body','Post content',post?.body||'','What did you work on? What did you learn?',20000,5,'required')+
        photosField(false)+field('link','Assignment link (optional)',post?.link||'','[Project or attachment link]',2048,'inputmode="url"');
    }
    $('#fields').innerHTML = content;
    refreshFiles();
    $('#fields').scrollTop=0;
    editor.showModal();
    (focus ? form.elements.namedItem(focus) : $('#fields input:not([type=file])'))?.focus({preventScroll:true});
  }
  function confirmDelete(){
    if(saving || processing) return;
    draft.kind='delete';
    const post = state.posts.find(p=>p.id===draft.id);
    $('#dialogTitle').textContent='Delete assignment?';
    $('#fields').innerHTML=`<p>“${esc(post.title)}” and its pictures will be removed. This cannot be undone.</p>`;
    $('.remove').hidden=true;
    $('#submit').textContent='Delete post';
    $('#submit').classList.add('danger');
    setError();
    $('.actions [data-action=cancel]').focus();
  }
  function closeEditor() {
    if(!saving && !processing) editor.close();
  }
  editor.addEventListener('cancel',event=>{if(saving || processing)event.preventDefault()});
  editor.addEventListener('close',()=>{
    for(const src of urls) URL.revokeObjectURL(src);
    urls.clear();
    draft = null;
    $('#fields').replaceChildren();
  });
  function remember(file) {
    const src = URL.createObjectURL(file);
    urls.add(src);
    draft.files.set(src,file);
    return src;
  }
  async function preparePhoto(file) {
    if(!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>25*1024*1024)
      throw Error('Choose a JPG, PNG or WebP picture up to 25 MB.');
    const source = await createImageBitmap(file).catch(()=>{throw Error('This picture could not be opened. Try a JPG or PNG.')});
    const scale = Math.min(1,1920/Math.max(source.width,source.height));
    if (scale===1 && file.size<1200000) {source.close();return file}
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1,Math.round(source.width*scale));
    canvas.height = Math.max(1,Math.round(source.height*scale));
    canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);
    source.close();
    const blob = await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.88));
    if (!blob || blob.size>10000000) throw Error('Use a smaller picture and try again.');
    return new File([blob],file.name,{type:blob.type});
  }
  form.addEventListener('change', async event=>{
    const input = event.target;
    if(!input.files?.length) return;
    const files = [...input.files];
    input.value='';
    processing=true;
    $('#submit').disabled=true;
    input.disabled=true;
    setError();
    try {
      if(input.id==='pictures') {
        const single = ['profile','photo'].includes(draft.kind);
        if (!single && draft.photos.length+files.length>12) throw Error('Each post can have up to 12 pictures.');
        const prepared=[];
        for(const file of files) prepared.push(remember(await preparePhoto(file)));
        draft.photos = single ? prepared : draft.photos.concat(prepared);
      } else {
        const pdf = files[0];
        if (pdf.size>10485760 || await pdf.slice(0,5).text()!=='%PDF-') throw Error('Choose a valid PDF up to 10 MB.');
        draft.pdf=remember(new File([pdf],pdf.name,{type:'application/pdf'}));
        form.elements.cv.value='';
      }
      refreshFiles();
    } catch(e) {setError(e.message)}
    finally {processing=false;input.disabled=false;$('#submit').disabled=false}
  });
  function address(value, label) {
    if(!value) return '';
    if (['CV','project'].includes(label) && isPath(value)) return value;
    try {
      const withScheme = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : 'https://'+value;
      const url = new URL(withScheme);
      if(!['https:','http:'].includes(url.protocol)||!url.hostname.includes('.')||url.username||url.password) throw Error();
      return url.href;
    } catch {throw Error('Enter a complete '+label+' link, including the website name.')}
  }
  function readForm(){
    const next = {...state,profile:{...state.profile},contacts:{...state.contacts},posts:[...state.posts]};
    const value = key => form.elements.namedItem(key).value.trim();
    const {kind,id,photos} = draft;
    if(kind==='profile') for(const key of Object.keys(placeholder)) next.profile[key]=value(key);
    if(kind==='profile' || kind==='photo') next.profile.photo = photos[0]||'';
    if(kind==='profile' || kind==='cv') next.profile.cv = draft.pdf || address(value('cv'),'CV');
    if(kind==='contacts'){
      for(const key of Object.keys(channels)) next.contacts[key]=key==='email'?value(key):address(value(key),channels[key]);
    }
    if(kind==='delete') next.posts = next.posts.filter(a=>a.id!==id);
    if(kind==='new' || kind==='edit'){
      const post = {id:id||uid(),title:value('title'),subject:value('subject'),date:value('date'),body:value('body'),photos,
        link:address(value('link'),'project'),sample:false};
      if (!post.title || !post.body) throw Error('Enter both a title and post content.');
      if(id) next.posts[next.posts.findIndex(a=>a.id===id)] = post;
      else next.posts.unshift(post);
      next.posts.sort((a,b)=>b.date.localeCompare(a.date));
      draft.savedId=post.id;
    }
    return next;
  }
  const asData = file => new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(Error('Could not read a selected file.'));
    reader.readAsDataURL(file);
  });
  function openStorage(){
    return new Promise((resolve,reject)=>{
      const request = indexedDB.open('my-e-portfolio-files:'+location.pathname,1);
      request.onupgradeneeded=()=>request.result.createObjectStore('data');
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
  }
  function localDocument(write){
    return new Promise((resolve,reject)=>{
      const tx = db.transaction('data',write?'readwrite':'readonly');
      const store=tx.objectStore('data');
      const read=store.get('portfolio');
      let result;
      read.onsuccess=()=>{
        result=read.result||{revision:0,portfolio:initial};
        if(write){
          if(result.revision!==revision){reject(Error('A newer copy has been saved. Reload before editing again.'));tx.abort();return}
          result={revision:revision+1,portfolio:write};
          store.put(result,'portfolio');
        }
      };
      tx.oncomplete=()=>resolve({...result,editable:true});
      tx.onabort=()=>reject(Error('Could not save in this browser. Check the available storage space.'));
    });
  }
  async function save(next){
    const changes = new Map();
    const used = new Set([next.profile.photo,next.profile.cv,...next.posts.flatMap(p=>p.photos)]);
    for(const [src,file] of draft.files) {
      if(used.has(src)) changes.set(src,await asData(file));
    }
    const nextState = JSON.parse(JSON.stringify(next,(_k,v)=>changes.get(v) || v));
    return storeDraft(nextState);
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if (saving || processing || !editable) return;
    const btn=$('#submit'),original=btn.textContent;
    try {
      setError();
      const next=readForm();
      saving=true;
      form.inert=true;
      btn.textContent='Saving…';
      const result=await save(next);
      state=result.portfolio;
      revision=result.revision;
      const {kind,savedId}=draft;
      editor.close();
      render();
      if(savedId) {
        history.replaceState(null,'','#post-'+savedId);
        $('#post-'+savedId).scrollIntoView({block:'start'});
      } else if(kind==='delete') {
        history.replaceState(null,'','#assignments');
        $('#assignments').scrollIntoView();
      }
      notify(db?'Draft saved. Download data.js to publish.':'Download data.js before closing this tab.');
    } catch(e){setError(e.message)}
    finally{btn.textContent=original;form.inert=false;saving=false}
  });


  // Create a read-only, single-file visitor copy. Stored files travel with the page.
  async function exportPage(button) {
    const label = button.innerHTML;
    button.disabled=true;
    button.textContent='Preparing copy…';
    try {
      const files = new Map();
      const data = async src => {
        if (!src || src.startsWith('data:') || /^https?:/i.test(src)) return src;
        if (window.portableAssets?.[src]) return window.portableAssets[src];
        if(!files.has(src)) files.set(src,(async()=>{
          const r = await fetch(src);
          if(!r.ok) throw Error('A picture or file is unavailable. Check your uploads.');
          return asData(await r.blob());
        })());
        return files.get(src);
      };
      const page = new DOMParser().parseFromString(
        '<!doctype html><html lang="en"><head><meta charset="utf-8">'+
        '<meta name="viewport" content="width=device-width, initial-scale=1">'+
        '<title>My E-Portfolio</title><link rel="icon"></head><body>'+template+'</body></html>',
        'text/html'
      );
      const css = location.protocol==='file:' && window.portableAssets?.css || await fetch('style.css').then(r=>r.text());
      let inline = css;
      for(const [,path] of css.matchAll(/url\('(assets\/[^']+|fonts\/[^']+)'\)/g)) {
        inline=inline.replaceAll(path,await data(path));
      }
      const style=page.createElement('style');
      style.textContent=inline;
      page.head.append(style);
      page.querySelectorAll('script').forEach(s=>s.remove());
      page.querySelector('[rel="icon"]').href=await data('favicon.svg');
      page.querySelector('.brand img').src=await data('favicon.svg');
      const copy = structuredClone(state);
      copy.profile.photo = await data(avatarUrl());
      copy.profile.cv = await data(copy.profile.cv);
      page.querySelector('#portrait').src=copy.profile.photo;
      for (const post of copy.posts) post.photos=await Promise.all(post.photos.map(data));
      page.documentElement.dataset.storage='visitor';
      page.body.classList.add('visitor');
      const script = page.createElement('script');
      const json = JSON.stringify(copy).replace(/</g,'\\u003c');
      script.textContent='window.visitorPortfolio='+json+';\n('+portfolioApp.toString()+')();';
      page.body.append(script);
      const blob=new Blob(['<!doctype html>\n',page.documentElement.outerHTML],{type:'text/html'});
      const a=document.createElement('a');
      a.href=URL.createObjectURL(blob);
      a.download='My-E-Portfolio.html';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      notify('Visitor copy prepared');
    } catch(e) { notify('Could not prepare the copy. '+e.message); }
    finally {button.disabled=false;button.innerHTML=label}
  }
  function drawImage(step=0) {
    const count = viewer.post.photos.length;
    viewer.index = (viewer.index+step+count)%count;
    $('#position').textContent=(viewer.index+1)+' / '+count;
    $('#fullImage').src=viewer.post.photos[viewer.index];
    $('#fullImage').alt=viewer.post.title+' — picture '+(viewer.index+1);
    $('.viewer-controls').hidden = count<2;
    if (!lightbox.open) lightbox.showModal();
  }
  lightbox.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft') drawImage(-1);
    if(event.key==='ArrowRight') drawImage(1);
  });
  function openCV(){
    const cv = state.profile.cv;
    if (!cv) {openEditor('cv');return}
    const content = Uint8Array.from(atob(cv.split(',')[1]),c=>c.charCodeAt(0));
    const href = URL.createObjectURL(new Blob([content],{type:'application/pdf'}));
    window.open(href,'_blank','noopener,noreferrer');
    setTimeout(()=>URL.revokeObjectURL(href),120000);
  }
  document.addEventListener('click',event=>{
    if (event.target===lightbox) lightbox.close();
    const button=event.target.closest('[data-action]');
    if(!button) return;
    const {action,id,idx,field}=button.dataset;
    switch(action) {
      case 'cancel':closeEditor();break;
      case 'view':viewer={post:state.posts.find(p=>p.id===id),index:Number(idx)};drawImage();break;
      case 'prev':drawImage(-1);break;
      case 'next':drawImage(1);break;
      case 'close-view':lightbox.close();break;
      case 'cv':openCV();break;
      case 'remove-photo':draft.photos.splice(Number(idx),1);refreshFiles();break;
      case 'remove-cv':draft.pdf='';refreshFiles();break;
      case 'delete':confirmDelete();break;
      case 'download-data':if(editable) downloadData();break;
      case 'import':if(editable) $('#visitorFile').click();break;
      case 'reset-data':if(editable) restoreFile();break;
      case 'export':if(editable) exportPage(button);break;
      default:openEditor(action,id,field);
    }
  });
  function isPath(value){
    return /^(?:\.\/)?(?:assets|images|documents|files)\/[^\x00-\x1f\\:<>"]+$/i.test(value)
      && !value.split('/').includes('..');
  }

  // Only read known, typed fields from an import. Never execute imported HTML.
  function checkPortfolio(raw) {
    if (!raw?.profile || !raw.contacts || !Array.isArray(raw.posts)) {
      throw Error('Expected profile, contacts and posts in the portfolio.');
    }
    const text = value => typeof value === 'string' ? value.trim() : '';
    function source(value,type) {
      const src=text(value);
      if(!src) return '';
      if(type==='image' && /^data:image\/(?:webp|jpeg|png|gif|avif);base64,[a-z0-9+/=]+$/i.test(src)) return src;
      if(type==='CV' && /^data:application\/pdf;base64,[a-z0-9+/=]+$/i.test(src)) return src;
      if(type!=='social' && isPath(src)) return src;
      if(/^https?:\/\/[^\s]+$/i.test(src)) return address(src,type);
      throw Error('Check the '+type+' link. Use a full URL or a supported file path.');
    }
    const p = raw.profile;
    const profile = {name:text(p.name),program:text(p.program),university:text(p.university),
      bio:text(p.bio),photo:source(p.photo,'image'),cv:source(p.cv,'CV')};
    const contacts = {};
    for (const key of Object.keys(channels)){
      contacts[key]=key==='email' ? text(raw.contacts[key]) : source(raw.contacts[key],'social');
    }
    const ids = new Set();
    const posts = raw.posts.map((entry,index)=>{
      const id=text(entry.id) || 'assignment-'+(index+1);
      if(ids.has(id) || !/^[a-z0-9_-]+$/i.test(id)) throw Error('Each assignment needs a unique id using letters, numbers, hyphens or underscores.');
      ids.add(id);
      const date=text(entry.date);
      if(!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10)!==date) {
        throw Error('Use YYYY-MM-DD for the date of '+id+'.');
      }
      if(!text(entry.title)) throw Error('Add a title for '+id+'.');
      return {id,title:text(entry.title),subject:text(entry.subject),date,body:text(entry.body),
        photos:(entry.photos || []).map(s=>source(s,'image')).filter(Boolean),
        link:source(entry.link,'project'),sample:entry.sample===true};
    }).sort((a,b)=>b.date.localeCompare(a.date));
    return {profile,contacts,posts};
  }
  function readVisitorCopy(html) {
    const marker='window.visitorPortfolio=';
    const start=html.indexOf(marker);
    const end=html.indexOf(';\n(',start+marker.length);
    if(start<0 || end<0) throw Error('Choose the HTML created by Download visitor copy in the original editor.');
    let raw;
    try {raw=JSON.parse(html.slice(start+marker.length,end))}
    catch {throw Error('This visitor copy could not be read. Try a fresh download.')}
    return checkPortfolio(raw);
  }
  function dataScript(portfolio) {
    // Keep long uploads below the editable text.
    const media = new Map();
    const json = JSON.stringify(portfolio,null,2);
    const body = json.replace(/"data:(?:image\/(?:webp|jpeg|png|gif|avif)|application\/pdf);base64,[a-z0-9+/=]+"/gi,src=>{
      if(!media.has(src)) media.set(src,'portfolioFile'+(media.size+1));
      return media.get(src)+'()';
    });
    let output = '// Edit profile, contacts and posts below. Keep the file functions at the end.\nwindow.portfolioData = '+body+';\n';
    if (media.size) output+='\n// Embedded uploads\n';
    for(const [src,name] of media) output+='function '+name+'(){ return '+src+'; }\n';
    return output;
  }
  function downloadData(){
    const link=document.createElement('a');
    link.download='data.js';
    link.href=URL.createObjectURL(new Blob([dataScript(state)],{type:'text/javascript;charset=utf-8'}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    fileStatus('Replace data.js beside index.html with the download. Upload that file to GitHub to share your changes.');
  }
  const fileStatus = text => {if(editing) $('#fileStatus').textContent=text};
  async function storeDraft(next) {
    if(db){
      const saved = await localDocument(next);
      fileStatus('Draft saved in this browser. Download data.js to update the public page.');
      return saved;
    }
    fileStatus('This tab only. Download data.js before closing.');
    return {portfolio:next,revision:revision+1};
  }
  async function replaceDraft(next,message) {
    if(!editable || saving || processing) return;
    if(JSON.stringify(state)!==JSON.stringify(initial) && !confirm(message+' Replace this editor draft? Download data.js first to keep a backup.')) return;
    saving=true;
    try {
      const saved=await storeDraft(next);
      state=saved.portfolio;
      revision=saved.revision;
      render();
      fileStatus(message+' Review the content and download data.js.');
      notify(message);
    } finally {saving=false}
  }
  async function restoreFile(){
    try {await replaceDraft(initial,'Loaded the data.js from when you opened this page.')}
    catch(e){fileStatus(e.message)}
  }
  async function start(){
    try {
      initial=checkPortfolio(snapshot?window.visitorPortfolio:window.portfolioData);
      state=initial;
      if(editing){
        editable=true;
        $('#visitorFile').addEventListener('change',async event=>{
          const file=event.target.files[0];
          event.target.value='';
          if(!file) return;
          try {
            const imported=readVisitorCopy(await file.text());
            await replaceDraft(imported,'Visitor copy imported.');
          } catch(e) {fileStatus(e.message);notify('Import failed. Your draft is unchanged.')}
        });
        try {
          db=await openStorage();
          const saved=await localDocument();
          state=saved.portfolio;
          revision=saved.revision;
          fileStatus(revision?'Showing the draft saved in this browser. Reload data.js to use the file instead.':'Editing data.js. Changes stay in this browser until you download the file.');
        } catch {
          db=null;
          fileStatus('Browser storage unavailable. Download data.js before closing this tab.');
        }
      }
    } catch(e) {
      $('#notice').textContent='Check data.js in the same folder as index.html. '+e.message;
      $('#notice').hidden=false;
    }
    render();
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});
  }
  start();
}
portfolioApp();
