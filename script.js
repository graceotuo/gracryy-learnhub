// Show main pages
function showPage(pageId) {
  const pages = document.querySelectorAll('.page');
  pages.forEach(page => page.style.display = 'none');
  const el = document.getElementById(pageId);
  if (el) el.style.display = 'block';
  // close mobile sidebar after navigation
  try{ if(window.innerWidth <= 900){ const sb = document.querySelector('.sidebar'); if(sb) sb.classList.remove('open'); const ov = document.getElementById('mobile-overlay'); if(ov) ov.classList.remove('show'); } }catch(_){ }
}

// Show past question categories
function showPast(type) {
  document.getElementById('marketing').style.display = 'none';
  document.getElementById('generic').style.display = 'none';

  const el = document.getElementById(type);
  if (el) el.style.display = 'block';
}

// Set active sidebar link (basic)
function setActive(linkEl){
  document.querySelectorAll('.nav-link').forEach(a=> a.classList.remove('active'));
  if(linkEl) linkEl.classList.add('active');
}

// Toggle Past Questions submenu in the sidebar
function togglePastSubmenu(btn){
  const submenu = document.getElementById('past-submenu');
  if(!submenu) return;
  const isOpen = submenu.classList.toggle('open');
  // set aria-expanded on the toggle button
  try{ btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false'); }catch(_){}
}

// Enhanced setActive: if a submenu item is activated, ensure submenu is open
const originalSetActive = setActive;
function setActive(linkEl){
  document.querySelectorAll('.nav-link').forEach(a=> a.classList.remove('active'));
  if(linkEl) linkEl.classList.add('active');
  // if clicked element is a sub-link, open the submenu
  if(linkEl && linkEl.classList.contains('sub-link')){
    const submenu = document.getElementById('past-submenu');
    if(submenu && !submenu.classList.contains('open')) submenu.classList.add('open');
    const toggle = document.getElementById('past-toggle');
    if(toggle) toggle.setAttribute('aria-expanded','true');
  }
}

// Initialize default view on load
document.addEventListener('DOMContentLoaded', function(){
  showPage('dashboard');
  // mark first link active
  const first = document.querySelector('.nav-link');
  if(first) first.classList.add('active');

  // register local PDFs (files present in project folder)
  addLocalFiles();
  // pre-render lists so they are ready when user opens them
  renderUploads('marketing');
  renderUploads('generic');

  // initialize banner carousel if present
  try{ initBannerCarousel(); }catch(e){ /* ignore if not present */ }
  // wire footer subscribe
  try{ initFooterSubscribe(); }catch(e){ /* ignore if missing */ }
  // wire mobile menu toggle for small screens
  try{ initMobileMenu(); }catch(e){ /* ignore if missing */ }
});

// Footer subscribe handling
function initFooterSubscribe(){
  const btn = document.getElementById('footer-subscribe-btn');
  const input = document.getElementById('footer-email');
  if(!btn || !input) return;
  btn.addEventListener('click', handleSubscribe);
  input.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ handleSubscribe(); e.preventDefault(); } });
}

// Mobile menu behavior: toggle sidebar and overlay
function initMobileMenu(){
  const btn = document.getElementById('mobile-menu-toggle');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.getElementById('mobile-overlay');
  if(!btn || !sidebar || !overlay) return;
  btn.addEventListener('click', function(){
    const isOpen = sidebar.classList.toggle('open');
    overlay.classList.toggle('show', isOpen);
    overlay.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if(isOpen){
      // move focus into the sidebar for accessibility
      const firstLink = sidebar.querySelector('.nav-link');
      if(firstLink) firstLink.focus();
    } else {
      // restore focus to toggle
      btn.focus();
    }
  });
  // close on Escape key when sidebar is open
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){
      if(sidebar.classList.contains('open')){
        sidebar.classList.remove('open');
        overlay.classList.remove('show');
        overlay.setAttribute('aria-hidden','true');
        btn.setAttribute('aria-expanded','false');
        btn.focus();
      }
    }
  });
  // wire the in-sidebar close button (for mobile)
  const sbClose = document.getElementById('sidebar-close');
  if(sbClose){
    sbClose.addEventListener('click', function(){
      sidebar.classList.remove('open');
      overlay.classList.remove('show');
      overlay.setAttribute('aria-hidden','true');
      btn.setAttribute('aria-expanded','false');
      btn.focus();
    });
  }
  overlay.addEventListener('click', function(){
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
    overlay.setAttribute('aria-hidden','true');
    btn.setAttribute('aria-expanded','false');
  });
  // close sidebar when clicking any navigation link on mobile
  document.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', function(){ if(window.innerWidth <= 900){ sidebar.classList.remove('open'); overlay.classList.remove('show'); overlay.setAttribute('aria-hidden','true'); } }));
}

function handleSubscribe(){
  const input = document.getElementById('footer-email');
  if(!input) return;
  const email = (input.value || '').trim();
  if(!isValidEmail(email)){
    showToast('Please enter a valid email address.');
    return;
  }
  // store in localStorage list (demo)
  try{
    const key = 'gracey_subscribers_v1';
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    if(arr.includes(email)){
      showToast('You are already subscribed.');
      input.value = '';
      return;
    }
    arr.push(email);
    localStorage.setItem(key, JSON.stringify(arr));
    showToast('Thanks — you are subscribed.');
    input.value = '';
  }catch(e){
    console.error('Subscribe failed', e);
    showToast('Could not subscribe — try again.');
  }
}

function isValidEmail(email){
  // simple RFC-5322-lite check
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// Toast helper
function showToast(msg, timeout=3000){
  let t = document.getElementById('global-toast');
  if(!t){
    t = document.createElement('div');
    t.id = 'global-toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  if(t._hideTimer) clearTimeout(t._hideTimer);
  t._hideTimer = setTimeout(()=>{ t.classList.remove('show'); }, timeout);
}

// Banner carousel implementation
function initBannerCarousel(){
  const carousel = document.getElementById('banner-carousel');
  if(!carousel) return;
  const slidesWrap = carousel.querySelector('.slides');
  const slides = slidesWrap.querySelectorAll('.slide');
  if(slides.length === 0) return;
  let current = 0;
  const total = slides.length;
  const dotsEl = document.getElementById('carousel-dots');

  // create dots with aria
  for(let i=0;i<total;i++){
    const b = document.createElement('button');
    b.dataset.index = i;
    b.setAttribute('role','tab');
    b.setAttribute('aria-selected','false');
    b.setAttribute('aria-controls', `slide-${i}`);
    b.title = `Go to slide ${i+1}`;
    b.onclick = function(){ show(i); resetAuto(); };
    dotsEl.appendChild(b);
  }

  const dots = Array.from(dotsEl.querySelectorAll('button'));

  // prepare slides with ids and hide them
  slides.forEach((s,i)=>{
    s.id = `slide-${i}`;
    s.classList.remove('active');
    s.setAttribute('aria-hidden','true');
  });

  function show(index){
    if(index < 0) index = total - 1;
    if(index >= total) index = 0;
    // deactivate previous
    slides[current].classList.remove('active');
    slides[current].setAttribute('aria-hidden','true');
    dots[current].classList.remove('active');
    dots[current].setAttribute('aria-selected','false');

    current = index;

    // activate new
    slides[current].classList.add('active');
    slides[current].setAttribute('aria-hidden','false');
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-selected','true');
  }

  // prev/next
  const prevBtn = carousel.querySelector('.carousel-prev');
  const nextBtn = carousel.querySelector('.carousel-next');
  prevBtn.addEventListener('click', ()=>{ show(current-1); resetAuto(); });
  nextBtn.addEventListener('click', ()=>{ show(current+1); resetAuto(); });

  // keyboard navigation (left/right) when carousel focused
  carousel.tabIndex = 0;
  carousel.addEventListener('keydown', function(e){
    if(e.key === 'ArrowLeft') { show(current-1); resetAuto(); e.preventDefault(); }
    if(e.key === 'ArrowRight') { show(current+1); resetAuto(); e.preventDefault(); }
  });

  // auto slide
  let autoId = null;
  function startAuto(){ autoId = setInterval(()=> show(current+1), 5000); }
  function stopAuto(){ if(autoId) clearInterval(autoId); autoId = null; }
  function resetAuto(){ stopAuto(); startAuto(); }

  // init
  show(0);
  startAuto();
}

// Register existing local PDFs that live in the project folder so they appear
// under Past Questions. Filenames must match files in the same folder as index.html.
function addLocalFiles(){
  try{
    uploads.marketing.push({
      name: 'Knowledge Management 21-22.pdf',
      url: encodeURI('./Knowledge Management 21-22.pdf'),
      time: Date.now() - 1000 * 60 * 60 * 24 * 30
    });
    uploads.marketing.push({
      name: 'RETAILING LEVEL 400 20212022.pdf',
      url: encodeURI('./RETAILING LEVEL 400 20212022.pdf'),
      time: Date.now() - 1000 * 60 * 60 * 24 * 10
    });

    uploads.generic.push({
      name: 'Managerial Economics Resit 2019.pdf',
      url: encodeURI('./Managerial Economics Resit 2019.pdf'),
      time: Date.now() - 1000 * 60 * 60 * 24 * 5
    });
  }catch(e){
    console.warn('Auto-register local files failed', e);
  }
}

// In-memory stores for uploaded files (session only)
const uploads = {
  marketing: [],
  generic: []
};

// IndexedDB persistence
const DB_NAME = 'gracey-hub-db';
const DB_VERSION = 1;
const STORE_FILES = 'files';

function openDB(){
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = function(e){
      const db = e.target.result;
      if(!db.objectStoreNames.contains(STORE_FILES)){
        const store = db.createObjectStore(STORE_FILES, { keyPath: 'id', autoIncrement: true });
        store.createIndex('category', 'category', { unique: false });
      }
    };
    req.onsuccess = function(){ resolve(req.result); };
    req.onerror = function(){ reject(req.error); };
  });
}

function saveFileToDB(meta){
  // meta: { name, category, blob, time }
  return openDB().then(db => new Promise((resolve, reject)=>{
    const tx = db.transaction(STORE_FILES, 'readwrite');
    const store = tx.objectStore(STORE_FILES);
    const r = store.add(meta);
    r.onsuccess = function(){ resolve(r.result); };
    r.onerror = function(){ reject(r.error); };
  }));
}

function deleteFileFromDB(id){
  return openDB().then(db => new Promise((resolve,reject)=>{
    const tx = db.transaction(STORE_FILES,'readwrite');
    const store = tx.objectStore(STORE_FILES);
    const r = store.delete(id);
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
  }));
}

function loadFilesFromDB(){
  return openDB().then(db => new Promise((resolve,reject)=>{
    const tx = db.transaction(STORE_FILES,'readonly');
    const store = tx.objectStore(STORE_FILES);
    const req = store.openCursor();
    req.onsuccess = function(e){
      const cursor = e.target.result;
      if(cursor){
        const rec = cursor.value;
        // create object URL for blob stored in DB
        let url = '';
        try{ url = URL.createObjectURL(rec.blob); }catch(_){ url = ''; }
        uploads[rec.category].push({ id: rec.id, name: rec.name, url: url, time: rec.time });
        cursor.continue();
      } else {
        resolve();
      }
    };
    req.onerror = function(){ reject(req.error); };
  }));
}

function uploadFile(){
  const fileInput = document.getElementById('upload-file');
  const category = document.getElementById('upload-category').value;
  if(!fileInput || !fileInput.files || fileInput.files.length === 0){
    alert('Please pick a PDF to upload.');
    return;
  }
  const file = fileInput.files[0];
  if(file.type !== 'application/pdf'){
    alert('Only PDF files are allowed.');
    return;
  }

  // store blob in IndexedDB for persistence
  const blob = file.slice(0, file.size, file.type);
  const meta = { name: file.name, category: category, blob: blob, time: Date.now() };
  saveFileToDB(meta).then(id => {
    // create object URL for immediate use
    const url = URL.createObjectURL(blob);
    uploads[category].push({ id: id, name: file.name, url: url, time: meta.time });
    renderUploads(category);
    fileInput.value = '';
  }).catch(err => {
    console.error('Failed saving file to DB', err);
    alert('Could not save file locally.');
  });
}

function renderUploads(category){
  const listEl = document.getElementById(category + '-list');
  if(!listEl) return;
  const items = uploads[category];
  listEl.innerHTML = '';
  if(items.length === 0){
    const p = document.createElement('p');
    p.className = 'empty';
    p.textContent = 'No ' + category + ' past questions uploaded yet.';
    listEl.appendChild(p);
    return;
  }

  items.forEach((it, idx) => {
    const row = document.createElement('div');
    row.className = 'file-item';
    row.dataset.name = (it.name || '').toLowerCase();

    // preview anchor (opens modal)
    const a = document.createElement('a');
    a.href = '#';
    a.textContent = it.name;
    a.addEventListener('click', function(e){ e.preventDefault(); openPDFPreview(it.url, it.name); });

    const right = document.createElement('div');
    right.style.display = 'flex';
    right.style.gap = '8px';

    const time = document.createElement('span');
    const d = new Date(it.time);
    time.style.opacity = '0.8';
    time.style.fontSize = '12px';
    time.textContent = d.toLocaleString();

    // download link
    const dl = document.createElement('a');
    dl.href = it.url;
    dl.download = it.name;
    dl.textContent = 'Download';
    dl.className = 'btn-download';
    dl.style.background = 'transparent';
    dl.style.border = '1px solid rgba(11,66,110,0.08)';
    dl.style.padding = '6px 8px';
    dl.style.borderRadius = '6px';
    dl.style.color = 'var(--primary)';
    dl.style.textDecoration = 'none';

    const del = document.createElement('button');
    del.textContent = 'Remove';
    del.onclick = function(){
      // if this file is persisted in DB (has id) remove it from DB too
      if(it.id){
        deleteFileFromDB(it.id).then(()=>{
          try{ URL.revokeObjectURL(it.url); }catch(_){ }
          uploads[category].splice(idx,1);
          renderUploads(category);
        }).catch(err=>{
          console.error('Delete from DB failed', err);
        });
      } else {
        try{ URL.revokeObjectURL(it.url); }catch(_){ }
        uploads[category].splice(idx,1);
        renderUploads(category);
      }
    };

    right.appendChild(time);
    right.appendChild(dl);
    right.appendChild(del);

    row.appendChild(a);
    row.appendChild(right);
    listEl.appendChild(row);
  });
}

// PDF preview & search helpers
function openPDFPreview(url, name){
  const modal = document.getElementById('pdf-preview');
  const obj = document.getElementById('pdf-preview-object');
  const title = document.getElementById('pdf-preview-title');
  if(!modal || !obj) return;
  title.textContent = name || 'Preview';
  // set data for <object>
  obj.data = url;
  modal.classList.add('open');
  // trap focus to close button
  const close = document.getElementById('pdf-preview-close');
  if(close) close.focus();
}

function closePDFPreview(){
  const modal = document.getElementById('pdf-preview');
  const obj = document.getElementById('pdf-preview-object');
  if(!modal) return;
  modal.classList.remove('open');
  if(obj) obj.data = '';
}

function initPDFPreviewAndSearch(){
  const modal = document.getElementById('pdf-preview');
  const close = document.getElementById('pdf-preview-close');
  if(close) close.addEventListener('click', closePDFPreview);
  if(modal) modal.addEventListener('click', function(e){ if(e.target === modal) closePDFPreview(); });

  const input = document.getElementById('past-search');
  if(input){
    input.addEventListener('input', function(){
      const q = (this.value||'').trim().toLowerCase();
      filterPastLists(q);
    });
  }
}

// Accessibility and analytics hooks
document.addEventListener('DOMContentLoaded', function(){
  // initialize PDF preview search handlers
  try{ initPDFPreviewAndSearch(); }catch(e){ }
  // a11y: ensure file lists have roles
  document.querySelectorAll('.file-list').forEach(list => { list.setAttribute('role','list'); });
  document.querySelectorAll('.file-item').forEach(item => { item.setAttribute('role','listitem'); });
});

function filterPastLists(query){
  ['marketing','generic'].forEach(cat => {
    const list = document.getElementById(cat + '-list');
    if(!list) return;
    const rows = Array.from(list.querySelectorAll('.file-item'));
    rows.forEach(r => {
      const name = (r.dataset.name || '');
      if(!query) r.style.display = '';
      else r.style.display = name.includes(query) ? '' : 'none';
    });
    // if none visible show empty message
    const visible = rows.filter(r => r.style.display !== 'none');
    const empty = list.querySelector('.empty');
    if(visible.length === 0){
      if(!empty){ const p = document.createElement('p'); p.className = 'empty'; p.textContent = 'No results found.'; list.appendChild(p); }
    } else {
      if(empty) empty.remove();
    }
  });
}

// Optional: when user navigates to past category, render its list
document.addEventListener('click', function(e){
  const tg = e.target;
  if(tg && tg.matches && tg.matches('.link-card')){
    // determine which target
    const txt = tg.textContent || '';
    if(txt.toLowerCase().includes('marketing')) renderUploads('marketing');
    if(txt.toLowerCase().includes('generic')) renderUploads('generic');
  }
});

// Chat bot behavior
const CHAT_STORAGE_KEY = 'gracey_chat_history_v1';
function initChat(){
  const toggle = document.getElementById('chat-toggle');
  const panel = document.getElementById('chat-panel');
  const close = document.getElementById('chat-close');
  const sendBtn = document.getElementById('chat-send');
  const input = document.getElementById('chat-input');
  const messages = document.getElementById('chat-messages');

  if(!toggle || !panel) return;

  toggle.addEventListener('click', ()=>{
    panel.classList.toggle('open');
    // focus input when opened
    if(panel.classList.contains('open')) setTimeout(()=> input.focus(), 200);
  });
  close.addEventListener('click', ()=> panel.classList.remove('open'));

  sendBtn.addEventListener('click', ()=> { sendChatMessage(); });
  input.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ sendChatMessage(); e.preventDefault(); } });

  // load stored messages, but filter out duplicate welcome messages
  const stored = localStorage.getItem(CHAT_STORAGE_KEY);
  let hist = [];
  if(stored){
    try{ hist = JSON.parse(stored); }catch(_){ localStorage.removeItem(CHAT_STORAGE_KEY); hist = []; }
  }
  // Remove duplicate welcome messages
  hist = hist.filter((m, i, arr) => !(m.from === 'bot' && m.text.startsWith('Hi — I\'m Gracey Bot') && arr.findIndex(x => x.text === m.text) !== i));
  if(hist.length === 0){
    // add welcome bot message only once
    addMessageToChat({from:'bot', text:'Hi — I\'m Gracey Bot. Ask me about uploading past questions, finding resources, or how this site works.'});
  } else {
    hist.forEach(m => addMessageToChat(m, false));
  }
  // Save filtered history back
  try{ localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(hist)); }catch(_){}
}

function sendChatMessage(){
  const input = document.getElementById('chat-input');
  if(!input) return;
  const txt = input.value.trim();
  if(!txt) return;
  const msg = { from:'user', text: txt, time: Date.now() };
  addMessageToChat(msg, true);
  input.value = '';
  // bot respond after short delay
  setTimeout(()=> botRespond(txt), 600);
}

function addMessageToChat(msg, save=true){
  const list = document.getElementById('chat-messages');
  if(!list) return;
  const row = document.createElement('div');
  row.className = 'msg ' + (msg.from === 'user' ? 'user' : 'bot');
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = msg.text;
  row.appendChild(bubble);
  list.appendChild(row);
  list.scrollTop = list.scrollHeight;

  if(save){
    let hist = [];
    try{ hist = JSON.parse(localStorage.getItem(CHAT_STORAGE_KEY)) || []; }catch(_){ hist = []; }
    hist.push({from: msg.from, text: msg.text, time: msg.time || Date.now()});
    try{ localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(hist)); }catch(_){ }
  }
}

function botRespond(userText){
  const t = (userText||'').toLowerCase();
  let reply = "I can help with uploads, searching past questions, or site navigation. Try: 'upload', 'past questions', 'courses', or 'support'.";
  if(t.includes('upload')) reply = 'To upload, go to Past Questions → Upload and select your file (PDF). Choose category and click Upload.';
  else if(t.includes('past') || t.includes('questions')) reply = 'Browse Past Questions → select a category or use the search in the Library to find specific topics.';
  else if(t.includes('course') || t.includes('courses')) reply = 'Explore Courses lists available courses. Click a course to see materials and related past questions.';
  else if(t.includes('support') || t.includes('help')) reply = 'Contact support at support@gracelearnhub.com or use the Contact Us form.';
  else if(t.includes('hello') || t.includes('hi') ) reply = 'Hello! How can I help you today?';

  addMessageToChat({from:'bot', text: reply});
}

// initialize chat widgets
document.addEventListener('DOMContentLoaded', function(){ try{ initChat(); }catch(e){} });
