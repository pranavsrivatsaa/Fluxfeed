/* ============================================================
   NEXORA — Frontend Logic
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initParticles();
  createToastContainer();

  if (document.getElementById('get-feed-btn')) initLandingPage();
  if (document.getElementById('articles-grid'))  initFeedPage();
});

/* ─── Custom Cursor ──────────────────────────────────── */
function initCursor() {
  const dot  = document.querySelector('.cursor');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  let rx = 0, ry = 0, mx = 0, my = 0;

  gsap.ticker.add(() => {
    rx += (mx - rx) * 0.13;
    ry += (my - ry) * 0.13;
    gsap.set(dot,  { x: mx - 4,  y: my - 4  });
    gsap.set(ring, { x: rx - 18, y: ry - 18 });
  });

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  document.addEventListener('mouseover', e => {
    if (e.target.closest('button, a, input, [data-hover]')) {
      dot.classList.add('hovered');
      ring.classList.add('hovered');
    }
  });

  document.addEventListener('mouseout', e => {
    if (e.target.closest('button, a, input, [data-hover]')) {
      dot.classList.remove('hovered');
      ring.classList.remove('hovered');
    }
  });
}

/* ─── Particles ──────────────────────────────────────── */
function initParticles() {
  if (!window.particlesJS || !document.getElementById('particles-js')) return;
  particlesJS('particles-js', {
    particles: {
      number: { value: 45, density: { enable: true, value_area: 900 } },
      color:  { value: ['#6366f1', '#8b5cf6', '#06b6d4'] },
      opacity: { value: 0.14, random: true, anim: { enable: true, speed: 0.4, opacity_min: 0.04 } },
      size:    { value: 2.2, random: true },
      line_linked: { enable: true, distance: 155, color: '#6366f1', opacity: 0.06, width: 1 },
      move: { enable: true, speed: 0.55, random: true, out_mode: 'out' }
    },
    interactivity: {
      events: {
        onhover: { enable: true, mode: 'grab' },
        onclick: { enable: true, mode: 'push' }
      },
      modes: {
        grab: { distance: 160, line_linked: { opacity: 0.22 } },
        push: { particles_nb: 2 }
      }
    },
    retina_detect: true
  });
}

/* ─── Toast System ───────────────────────────────────── */
function createToastContainer() {
  if (document.getElementById('toast-container')) return;
  const el = document.createElement('div');
  el.id = 'toast-container';
  document.body.appendChild(el);
}

function showToast(message, type = 'info', duration = 3500) {
  const icons = { info: 'ℹ️', success: '✅', error: '❌', warning: '⚠️' };
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('out');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, duration);
}

/* ─── Loading Overlay ────────────────────────────────── */
function showLoading(msg = 'Loading…') {
  let ov = document.querySelector('.loading-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.className = 'loading-overlay';
    document.body.appendChild(ov);
  }
  ov.innerHTML = `
    <div class="loading-logo glow-text">NEXORA</div>
    <div class="loading-bar-track"><div class="loading-bar-fill"></div></div>
    <p class="loading-text">${msg}</p>
  `;
  ov.style.display = 'flex';
  gsap.fromTo(ov, { opacity: 0 }, { opacity: 1, duration: 0.25 });
}

function hideLoading() {
  const ov = document.querySelector('.loading-overlay');
  if (!ov) return;
  gsap.to(ov, { opacity: 0, duration: 0.25, onComplete: () => { ov.style.display = 'none'; } });
}

/* ─── Landing Page ───────────────────────────────────── */
const selectedTopics = new Set();

function initLandingPage() {
  // Staggered entrance
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.fromTo('.hero-eyebrow', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 })
    .fromTo('.hero-title',   { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, '-=0.5')
    .fromTo('.hero-sub',     { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, '-=0.5')
    .fromTo('.form-card',    { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, '-=0.5');

  // Pill toggle
  document.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const topic = pill.dataset.topic;
      if (selectedTopics.has(topic)) {
        selectedTopics.delete(topic);
        pill.classList.remove('active');
      } else {
        selectedTopics.add(topic);
        pill.classList.add('active');
      }
      gsap.fromTo(pill, { scale: 0.93 }, { scale: 1, duration: 0.3, ease: 'back.out(2.5)' });
    });
  });

  // Submit
  const submitBtn = document.getElementById('get-feed-btn');
  submitBtn.addEventListener('click', handleSubmit);
  document.getElementById('username').addEventListener('keydown', e => {
    if (e.key === 'Enter') handleSubmit();
  });
}

function handleSubmit() {
  const username = document.getElementById('username').value.trim();
  if (!username) {
    showToast('Enter your name to get started.', 'warning');
    document.getElementById('username').focus();
    return;
  }
  if (selectedTopics.size === 0) {
    showToast('Pick at least one topic you care about.', 'warning');
    return;
  }
  localStorage.setItem('nexora_user', JSON.stringify({
    username,
    interests: [...selectedTopics]
  }));
  showLoading('Personalizing your experience…');
  setTimeout(() => { window.location.href = 'feed.html'; }, 550);
}

/* ─── Feed Page ──────────────────────────────────────── */
let allArticles   = [];
let currentFilter = 'all';

async function initFeedPage() {
  const userData = JSON.parse(localStorage.getItem('nexora_user'));
  if (!userData) { window.location.href = 'index.html'; return; }

  // Nav entrance
  gsap.fromTo('.top-nav', { y: -60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' });

  // Populate user chip
  const nameEl   = document.getElementById('user-chip-name');
  const avatarEl = document.getElementById('user-avatar-initials');
  if (nameEl)   nameEl.textContent   = userData.username;
  if (avatarEl) avatarEl.textContent = userData.username.charAt(0).toUpperCase();

  // Greeting
  const greetEl = document.getElementById('feed-greeting');
  if (greetEl) {
    greetEl.innerHTML = `${getGreeting()}, <span class="glow-text">${escHtml(userData.username)}</span> ✦`;
  }

  // Buttons
  document.getElementById('switch-user-btn')?.addEventListener('click', () => {
    localStorage.removeItem('nexora_user');
    window.location.href = 'index.html';
  });
  document.getElementById('refresh-btn')?.addEventListener('click', () => fetchFeed(userData, true));
  document.getElementById('stats-btn')?.addEventListener('click', fetchStats);

  await fetchFeed(userData, false);
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

/* ─── Fetch Feed ─────────────────────────────────────── */
async function fetchFeed(userData, forceRefresh) {
  showLoading(forceRefresh ? 'Refreshing your feed…' : 'Fetching your feed…');
  try {
    const res = await fetch('/api/feed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username:  userData.username,
        interests: userData.interests,
        refresh:   forceRefresh
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    hideLoading();
    allArticles = data.feed || [];
    renderCacheStatus(data);
    buildFilterTabs(allArticles);
    renderArticles(allArticles);
    showToast(
      data.is_hit ? 'Served from cache ⚡ — instant load!' : 'Fresh feed computed via Lookup Table 🔧',
      data.is_hit ? 'success' : 'info'
    );
  } catch (err) {
    hideLoading();
    showToast('Cannot reach the backend. Make sure Flask is running on port 5000.', 'error', 5000);
  }
}

/* ─── Cache Status ───────────────────────────────────── */
function renderCacheStatus(data) {
  const badge  = document.getElementById('cache-badge');
  const timeEl = document.getElementById('compute-time');
  if (!badge) return;

  if (data.is_hit) {
    badge.className = 'cache-badge hit';
    badge.innerHTML = '<span class="badge-dot"></span> Cache HIT — Served instantly';
    if (timeEl) timeEl.textContent = '';
  } else {
    badge.className = 'cache-badge miss';
    badge.innerHTML = '<span class="badge-dot"></span> Cache MISS — Computed fresh';
    if (timeEl) timeEl.textContent = `Lookup Table → ${(data.compute_time * 1000).toFixed(2)} ms`;
  }

  gsap.fromTo(badge, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2)' });
}

/* ─── Filter Tabs ────────────────────────────────────── */
const TOPIC_ICONS = {
  sports:     '⚽',
  technology: '💻',
  finance:    '📈',
  health:     '🏥',
  science:    '🔬'
};

function buildFilterTabs(articles) {
  const bar = document.getElementById('filter-bar');
  if (!bar) return;

  const counts = {};
  articles.forEach(a => { counts[a.topic] = (counts[a.topic] || 0) + 1; });

  bar.innerHTML = '';

  // "All" tab
  bar.appendChild(makeTab('all', '✦ All', articles.length, true));

  Object.keys(counts).sort().forEach(topic => {
    bar.appendChild(makeTab(topic, `${TOPIC_ICONS[topic] || '📌'} ${topic}`, counts[topic], false));
  });

  gsap.fromTo('.filter-tab',
    { y: 10, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.4, stagger: 0.07, ease: 'power3.out' }
  );
}

function makeTab(value, label, count, isActive) {
  const btn = document.createElement('button');
  btn.className = 'filter-tab' + (isActive ? ' active' : '');
  btn.dataset.filter = value;
  btn.innerHTML = `${label} <span class="filter-count">${count}</span>`;
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = value;
    const filtered = value === 'all' ? allArticles : allArticles.filter(a => a.topic === value);
    renderArticles(filtered);
    gsap.fromTo(btn, { scale: 0.93 }, { scale: 1, duration: 0.25, ease: 'back.out(2.5)' });
  });
  return btn;
}

/* ─── Render Articles ────────────────────────────────── */
function renderArticles(articles) {
  const grid = document.getElementById('articles-grid');
  if (!grid) return;
  grid.innerHTML = '';

  if (!articles.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <div class="empty-title">No articles here</div>
        <div class="empty-sub">Try a different topic filter above.</div>
      </div>`;
    return;
  }

  const frag = document.createDocumentFragment();
  articles.forEach(article => frag.appendChild(buildCard(article)));
  grid.appendChild(frag);

  // 3-D tilt
  grid.querySelectorAll('.article-card').forEach(card => {
    card.addEventListener('mousemove',  onCardTilt);
    card.addEventListener('mouseleave', onCardReset);
    card.setAttribute('data-hover', '');
  });

  // Stagger entrance
  gsap.fromTo('.article-card',
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.55, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' }
  );
}

/* ─── Build Card ─────────────────────────────────────── */
function buildCard(article) {
  const card = document.createElement('article');
  card.className = 'article-card';

  const icon    = TOPIC_ICONS[article.topic] || '📰';
  const readUrl = article.url || '#';
  const source  = article.source
    ? `<span class="card-source">${escHtml(article.source)}</span>` : '';
  const trending = article.is_trending
    ? `<span class="card-trending">🔥 Trending</span>` : '';

  const imgHtml = article.image_url
    ? `<img class="card-img"
           src="${escHtml(article.image_url)}"
           alt="${escHtml(article.title)}"
           loading="lazy"
           onerror="this.outerHTML='<div class=\\'card-img-fallback\\' data-topic=\\'${article.topic}\\'>${icon}</div>'">`
    : `<div class="card-img-fallback" data-topic="${article.topic}">${icon}</div>`;

  card.innerHTML = `
    <div class="card-img-wrap">
      ${imgHtml}
      <span class="card-topic-tag">${icon} ${article.topic}</span>
      ${trending}
    </div>
    <div class="card-body">
      <h3 class="card-title">${escHtml(article.title)}</h3>
      <p  class="card-desc">${escHtml(article.description || 'Click to read the full article.')}</p>
      <div class="card-footer">
        <div class="card-meta">
          <span class="card-score">★ ${article.score.toFixed(1)}</span>
          ${source}
        </div>
        <a href="${escHtml(readUrl)}"
           target="_blank"
           rel="noopener noreferrer"
           class="card-read-btn"
           ${readUrl === '#' ? 'aria-disabled="true"' : ''}>
          Read ↗
        </a>
      </div>
    </div>`;

  return card;
}

/* ─── 3-D Tilt Effect ────────────────────────────────── */
function onCardTilt(e) {
  const card = e.currentTarget;
  const r    = card.getBoundingClientRect();
  const rx   = ((e.clientY - r.top  - r.height / 2) / (r.height / 2)) * -6;
  const ry   = ((e.clientX - r.left - r.width  / 2) / (r.width  / 2)) *  6;
  gsap.to(card, { rotateX: rx, rotateY: ry, duration: 0.4, ease: 'power2.out', transformPerspective: 900 });
}

function onCardReset(e) {
  gsap.to(e.currentTarget, { rotateX: 0, rotateY: 0, duration: 0.5, ease: 'power2.out' });
}

/* ─── Stats Modal ────────────────────────────────────── */
async function fetchStats() {
  try {
    showLoading('Fetching analytics…');
    const res = await fetch('/api/stats');
    if (!res.ok) throw new Error('fetch failed');
    const data = await res.json();
    hideLoading();
    openStatsModal(data);
  } catch {
    hideLoading();
    showToast('Failed to load analytics. Is the backend running?', 'error');
  }
}

function openStatsModal(data) {
  const existing = document.getElementById('stats-modal');
  if (existing) existing.remove();

  const lruRatio  = parseFloat(data.lru.hit_ratio)     || 0;
  const fifoRatio = parseFloat(data.fifo.hit_ratio)     || 0;
  const optRatio  = parseFloat(data.optimal.hit_ratio)  || 0;
  const speedup   = data.speed.speedup.toFixed(2);
  const linearMs  = (data.speed.linear_time  * 1000).toFixed(3);
  const lookupMs  = (data.speed.lookup_time  * 1000).toFixed(3);

  // Cache slot chips
  const slots = (data.lru.state || []).map(s => {
    const label = s.startsWith('custom_') ? s.replace('custom_', '').toUpperCase() : s;
    return `<div class="cache-slot">
               <div class="slot-icon">${label.charAt(0)}</div>
               ${label}
             </div>`;
  }).join('') || '<span style="color:var(--text-3);font-size:.82rem">Cache is empty</span>';

  const backdrop = document.createElement('div');
  backdrop.id        = 'stats-modal';
  backdrop.className = 'modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'System Analytics');

  backdrop.innerHTML = `
    <div class="modal">

      <div class="modal-header">
        <div>
          <div class="modal-title glow-text">System Analytics</div>
          <div class="modal-subtitle">Live performance metrics for this session</div>
        </div>
        <button class="modal-close" id="close-stats" aria-label="Close">✕</button>
      </div>

      <div class="modal-body">

        <!-- Algorithm Speed -->
        <div class="stats-section">
          <div class="section-heading">Algorithm Speed</div>
          <div class="stats-grid">
            <div class="stat-card" style="grid-column: 1 / -1;">
              <div class="stat-label">Speedup Factor — Lookup Table vs. Linear Scan</div>
              <div class="stat-value glow-text" id="val-speedup">0×</div>
              <div class="stat-sub">The lookup table retrieves articles in O(1) vs O(N)</div>
              <div class="speed-compare" style="margin-top:1.25rem">
                <div class="speed-row">
                  <span class="speed-label">Linear</span>
                  <div class="speed-bar"><div class="speed-bar-fill linear" id="bar-linear"></div></div>
                  <span class="speed-time">${linearMs} ms</span>
                </div>
                <div class="speed-row">
                  <span class="speed-label">Lookup</span>
                  <div class="speed-bar"><div class="speed-bar-fill lookup" id="bar-lookup"></div></div>
                  <span class="speed-time">${lookupMs} ms</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Cache Performance -->
        <div class="stats-section">
          <div class="section-heading">Cache Hit Ratios</div>
          <div class="stats-grid">

            <div class="stat-card">
              <div class="stat-label">LRU Cache</div>
              <div class="stat-value" id="val-lru" style="color:var(--blue)">0%</div>
              <div class="stat-sub">${data.lru.hits} hits · ${data.lru.misses} misses · ${data.lru.evictions} evictions</div>
              <div class="prog-wrap">
                <div class="prog-track"><div class="prog-fill lru" id="prog-lru"></div></div>
              </div>
            </div>

            <div class="stat-card">
              <div class="stat-label">FIFO Cache</div>
              <div class="stat-value" id="val-fifo" style="color:var(--purple)">0%</div>
              <div class="stat-sub">First-in, first-out eviction policy</div>
              <div class="prog-wrap">
                <div class="prog-track"><div class="prog-fill fifo" id="prog-fifo"></div></div>
              </div>
            </div>

            <div class="stat-card">
              <div class="stat-label">Optimal Cache</div>
              <div class="stat-value" id="val-opt" style="color:var(--emerald)">0%</div>
              <div class="stat-sub">Theoretical maximum — oracle eviction</div>
              <div class="prog-wrap">
                <div class="prog-track"><div class="prog-fill optimal" id="prog-opt"></div></div>
              </div>
            </div>

          </div>
        </div>

        <!-- LRU State -->
        <div class="stats-section">
          <div class="section-heading">LRU Cache State (MRU → LRU)</div>
          <div class="stat-card">
            <div class="stat-label">Current slots (capacity: ${(data.lru.state || []).length || '—'}/${data.lru.hits + data.lru.misses > 0 ? 5 : '—'})</div>
            <div class="cache-slots">${slots}</div>
          </div>
        </div>

      </div>
    </div>`;

  document.body.appendChild(backdrop);

  // Entrance animation
  gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.25 });
  gsap.fromTo('.modal',  { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' });

  // Animate numbers and bars after a short delay
  setTimeout(() => {
    counter('val-speedup', 0, parseFloat(speedup), v => `${v.toFixed(2)}×`, 900);
    counter('val-lru',     0, lruRatio,             v => `${v.toFixed(1)}%`, 1000);
    counter('val-fifo',    0, fifoRatio,            v => `${v.toFixed(1)}%`, 1000);
    counter('val-opt',     0, optRatio,             v => `${v.toFixed(1)}%`, 1000);

    setBar('prog-lru',  lruRatio);
    setBar('prog-fifo', fifoRatio);
    setBar('prog-opt',  optRatio);

    const linNum  = parseFloat(linearMs);
    const lookNum = parseFloat(lookupMs);
    const maxMs   = Math.max(linNum, lookNum, 0.001);
    setBar('bar-linear', (linNum  / maxMs) * 100);
    setBar('bar-lookup', (lookNum / maxMs) * 100);
  }, 120);

  // Close handlers
  document.getElementById('close-stats').addEventListener('click', closeStatsModal);
  backdrop.addEventListener('click', e => { if (e.target === backdrop) closeStatsModal(); });

  const onEsc = e => {
    if (e.key === 'Escape') { closeStatsModal(); document.removeEventListener('keydown', onEsc); }
  };
  document.addEventListener('keydown', onEsc);
}

function closeStatsModal() {
  const m = document.getElementById('stats-modal');
  if (!m) return;
  gsap.to(m, { opacity: 0, duration: 0.22, onComplete: () => m.remove() });
}

/* ─── Animated Counter ───────────────────────────────── */
function counter(id, from, to, format, duration) {
  const el = document.getElementById(id);
  if (!el) return;
  const start = performance.now();
  const tick  = now => {
    const t    = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - t, 3); // cubic ease-out
    el.textContent = format(from + (to - from) * ease);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function setBar(id, pct) {
  const el = document.getElementById(id);
  if (el) el.style.width = `${Math.min(pct, 100)}%`;
}

/* ─── Helpers ────────────────────────────────────────── */
function escHtml(s) {
  if (s == null) return '';
  return String(s)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#39;');
}
