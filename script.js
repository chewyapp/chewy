
// ── State ──────────────────────────────────
let vault         = [];
let sortKey       = 'watches_desc';
let isSorted      = false;   // vault only sorts when a button is clicked
let currentType   = 'movie';
let currentRating = 0;
let watchCount    = 1;
let traceVisible  = true;

// ── Sort key metadata ──────────────────────
const SORT_META = {
  watches_desc: { label: 'most watched',   key: e => e.watches, desc: true  },
  watches_asc:  { label: 'least watched',  key: e => e.watches, desc: false },
  rating_desc:  { label: 'highest rated',  key: e => e.rating,  desc: true  },
  rating_asc:   { label: 'lowest rated',   key: e => e.rating,  desc: false },
};

// ── Suggestion pool ─────────────────────────
const SUGGESTIONS = [
  // Films
  { type:'movie', title:'Casablanca',               year:1942, genre:'Romance'  },
  { type:'movie', title:'Singin\' in the Rain',     year:1952, genre:'Musical'  },
  { type:'movie', title:'Rear Window',              year:1954, genre:'Thriller' },
  { type:'movie', title:'Some Like It Hot',         year:1959, genre:'Comedy'   },
  { type:'movie', title:'Vertigo',                  year:1958, genre:'Thriller' },
  { type:'movie', title:'Sunset Boulevard',         year:1950, genre:'Drama'    },
  { type:'movie', title:'The Wizard of Oz',         year:1939, genre:'Musical'  },
  { type:'movie', title:'Citizen Kane',             year:1941, genre:'Drama'    },
  { type:'movie', title:'North by Northwest',       year:1959, genre:'Action'   },
  { type:'movie', title:'Double Indemnity',         year:1944, genre:'Crime'    },
  { type:'movie', title:'Roman Holiday',            year:1953, genre:'Romance'  },
  { type:'movie', title:'All About Eve',            year:1950, genre:'Drama'    },
  { type:'movie', title:'Psycho',                   year:1960, genre:'Horror'   },
  { type:'movie', title:'The Philadelphia Story',   year:1940, genre:'Comedy'   },
  { type:'movie', title:'It\'s a Wonderful Life',   year:1946, genre:'Drama'    },
  { type:'movie', title:'To Kill a Mockingbird',    year:1962, genre:'Drama'    },
  { type:'movie', title:'Parasite',                 year:2019, genre:'Thriller' },
  { type:'movie', title:'La La Land',               year:2016, genre:'Musical'  },
  { type:'movie', title:'Get Out',                  year:2017, genre:'Horror'   },
  { type:'movie', title:'Moonlight',                year:2016, genre:'Drama'    },
  { type:'movie', title:'The Grand Budapest Hotel', year:2014, genre:'Comedy'   },
  { type:'movie', title:'Mad Max: Fury Road',       year:2015, genre:'Action'   },
  { type:'movie', title:'Whiplash',                 year:2014, genre:'Drama'    },
  { type:'movie', title:'Interstellar',             year:2014, genre:'Sci-Fi'   },
  { type:'movie', title:'Hereditary',               year:2018, genre:'Horror'   },
  { type:'movie', title:'Everything Everywhere',    year:2022, genre:'Sci-Fi'   },
  { type:'movie', title:'Aftersun',                 year:2022, genre:'Drama'    },
  { type:'movie', title:'Portrait of a Lady',       year:2019, genre:'Romance'  },
  { type:'movie', title:'The Lighthouse',           year:2019, genre:'Horror'   },
  { type:'movie', title:'Once Upon a Time in HW',   year:2019, genre:'Drama'    },
  // Shows
  { type:'show',  title:'Twin Peaks',               year:1990, genre:'Thriller' },
  { type:'show',  title:'The Twilight Zone',        year:1959, genre:'Sci-Fi'   },
  { type:'show',  title:'Seinfeld',                 year:1989, genre:'Comedy'   },
  { type:'show',  title:'I Love Lucy',              year:1951, genre:'Comedy'   },
  { type:'show',  title:'Breaking Bad',             year:2008, genre:'Crime'    },
  { type:'show',  title:'The Sopranos',             year:1999, genre:'Crime'    },
  { type:'show',  title:'Fleabag',                  year:2016, genre:'Comedy'   },
  { type:'show',  title:'Succession',               year:2018, genre:'Drama'    },
  { type:'show',  title:'Chernobyl',                year:2019, genre:'Drama'    },
  { type:'show',  title:'The Bear',                 year:2022, genre:'Drama'    },
  { type:'show',  title:'Severance',                year:2022, genre:'Sci-Fi'   },
  { type:'show',  title:'Shogun',                   year:2024, genre:'Drama'    },
  { type:'show',  title:'The Wire',                 year:2002, genre:'Crime'    },
  { type:'show',  title:'Bojack Horseman',          year:2014, genre:'Comedy'   },
  { type:'show',  title:'Peaky Blinders',           year:2013, genre:'Crime'    },
  { type:'show',  title:'Atlanta',                  year:2016, genre:'Comedy'   },
  { type:'show',  title:'Barry',                    year:2018, genre:'Comedy'   },
  { type:'show',  title:'The Last of Us',           year:2023, genre:'Drama'    },
  { type:'show',  title:'M*A*S*H',                  year:1972, genre:'Drama'    },
  { type:'show',  title:'Cheers',                   year:1982, genre:'Comedy'   },
  { type:'show',  title:'The X-Files',              year:1993, genre:'Sci-Fi'   },
];

// ── Render suggestion shelf ─────────────────
function renderSuggestions() {
  const shelf = document.getElementById('suggest-shelf');
  const pool = SUGGESTIONS.filter(s => s.type === currentType);
  shelf.innerHTML = pool.map(s => `
    <div class="suggest-card ${s.type === 'movie' ? 'movie-card' : 'show-card'}"
         onclick="fillFromSuggestion(${JSON.stringify(s).split('"').join('&quot;')})">
      ${s.title}
      <span class="sc-year">${s.year} · ${s.genre}</span>
    </div>
  `).join('');
}

function fillFromSuggestion(s) {
  if (typeof s === 'string') s = JSON.parse(s.split('&quot;').join('"'));
  document.getElementById('inp-title').value = s.title;
  document.getElementById('inp-year').value  = s.year;
  document.getElementById('inp-genre').value = s.genre;
  document.getElementById('inp-title').focus();
}

// ── Type Selection ─────────────────────────
function setType(type, btn) {
  currentType = type;
  document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderSuggestions();
}

// ── Star Rating ────────────────────────────
function setRating(val) {
  currentRating = val;
  const labels = ['tap a star', '😬 poor', '🤔 fair', '👍 good', '😍 great', '🤩 masterpiece!'];
  document.getElementById('star-label').textContent = labels[val];
  document.querySelectorAll('.star').forEach(s => {
    s.classList.toggle('lit', parseInt(s.dataset.v) <= val);
  });
}

// ── Watch Counter ──────────────────────────
function changeCount(delta) {
  watchCount = Math.max(1, watchCount + delta);
  document.getElementById('cnt-val').textContent = watchCount;
}

// ── Add Entry ──────────────────────────────
function addEntry() {
  const title  = document.getElementById('inp-title').value.trim();
  const year   = parseInt(document.getElementById('inp-year').value) || new Date().getFullYear();
  const genre  = document.getElementById('inp-genre').value;
  const review = document.getElementById('inp-review').value.trim();

  if (!title) { flashField('inp-title'); return; }

  vault.push({
    id:      Date.now(),
    title, year, genre, review,
    type:    currentType,
    rating:  currentRating,
    watches: watchCount,
  });

  resetForm();
  renderVault();
  updateStats();
}

function flashField(id) {
  const el = document.getElementById(id);
  el.style.borderColor = '#FF2D55';
  el.style.boxShadow   = '3px 3px 0 #FF2D55';
  el.focus();
  setTimeout(() => { el.style.borderColor = ''; el.style.boxShadow = ''; }, 900);
}

function resetForm() {
  document.getElementById('inp-title').value  = '';
  document.getElementById('inp-year').value   = '';
  document.getElementById('inp-review').value = '';
  currentRating = 0;
  watchCount    = 1;
  document.getElementById('cnt-val').textContent = '1';
  document.getElementById('star-label').textContent = 'tap a star';
  document.querySelectorAll('.star').forEach(s => s.classList.remove('lit'));
  document.getElementById('inp-title').focus();
}

// ── Delete Entry ───────────────────────────
function deleteEntry(id) {
  vault = vault.filter(e => e.id !== id);
  renderVault();
  updateStats();
}

// ── Clear All ──────────────────────────────
function clearAll() {
  if (vault.length && !confirm('Clear the entire vault? 😱')) return;
  vault    = [];
  isSorted = false;
  renderVault();
  updateStats();
  const tp = document.getElementById('trace-panel'); if(tp) tp.classList.remove('show');
  const an = document.getElementById('algo-note'); if(an) an.classList.remove('show');
}

// ── Sort Mode ──
function setSort(key, btn) {
  sortKey  = key;
  isSorted = true;
  document.querySelectorAll('.sort-pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('sort-active-label').textContent = SORT_META[key].label;
  if (vault.length > 0) renderVault();
}

// ── Stars HTML ─────────────────────────────
function starsHTML(rating) {
  if (!rating) return '<span style="font-size:10px;opacity:.4;font-family:\'Space Mono\',monospace">unrated</span>';
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}


function comparisonCountingSort(arr) {
  const n     = arr.length;
  const count = new Array(n).fill(0); // Phase 0
  const trace = [];
  const meta  = SORT_META[sortKey];

  for (let i = 0; i <= n - 2; i++) {
    for (let j = i + 1; j <= n - 1; j++) {
      const vi = meta.key(arr[i]);
      const vj = meta.key(arr[j]);

      if (meta.desc ? vi < vj : vi > vj) {
        count[j]++;
        trace.push({ nameI: arr[j].title, nameJ: arr[i].title, vi: vj, vj: vi, countAfter: count[j], isTie: false });
      } else if (meta.desc ? vi > vj : vi < vj) {
        count[i]++;
        trace.push({ nameI: arr[i].title, nameJ: arr[j].title, vi, vj, countAfter: count[i], isTie: false });
      } else {
        count[j]++;
        trace.push({ nameI: arr[j].title, nameJ: arr[i].title, vi: vj, vj: vi, countAfter: count[j], isTie: true });
      }
    }
  }

  
  const S = new Array(n);
  for (let i = 0; i < n; i++) {
    S[(n - 1) - count[i]] = arr[i];
  }

  return { sorted: S, count, trace };
}

// ── Render Vault ───────────────────────────
function renderVault() {
  const wrap = document.getElementById('vault-wrap');

  if (vault.length === 0) {
    wrap.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🎭</div>
        <p>nothing here yet!<br/>log something above ↑</p>
      </div>`;
    const tp = document.getElementById('trace-panel'); if(tp) tp.classList.remove('show');
    const an = document.getElementById('algo-note'); if(an) an.classList.remove('show');
    document.getElementById('sort-active-label').textContent = 'unsorted';
    return;
  }


  if (!isSorted) {
    const html = vault.map((e, idx) => {
      const typeClass = e.type === 'show' ? 'show' : '';
      const typeLabel = e.type === 'show' ? '📺 show' : '🎬 film';
      return `
      <div class="entry-card" style="animation-delay:${idx * 0.045}s">
        <div class="entry-rank" style="font-size:1.1rem;padding-top:8px;opacity:.3">#${idx+1}</div>
        <div class="entry-info">
          <div class="entry-top">
            <span class="entry-title">${e.title}</span>
            <span class="entry-type ${typeClass}">${typeLabel}</span>
          </div>
          <div class="entry-meta">
            <span class="entry-genre">${e.genre}</span>
            <span class="entry-year">${e.year}</span>
            <span class="entry-stars">${starsHTML(e.rating)}</span>
          </div>
          ${e.review ? `<div class="entry-review">"${e.review}"</div>` : ''}
        </div>
        <div class="entry-scores">
          <div class="score-watches">${e.watches}×</div>
          <span class="score-watches-lbl">watched</span>
          <div class="score-rating-row">${e.rating ? '★'.repeat(e.rating) : '—'}</div>
        </div>
        <button class="entry-del" onclick="deleteEntry(${e.id})" title="remove">✕</button>
      </div>`;
    }).join('');
    wrap.innerHTML = `<div class="entry-list">${html}</div>`;
    document.getElementById('sort-active-label').textContent = 'log order — pick a sort ↙';
    const tp = document.getElementById('trace-panel'); if(tp) tp.classList.remove('show');
    const an = document.getElementById('algo-note'); if(an) an.classList.remove('show');
    return;
  }

  // Sort button was clicked — run Comparison Counting Sort
  const { sorted, trace } = comparisonCountingSort([...vault]);

  const meta      = SORT_META[sortKey];
  const valCounts = {};
  sorted.forEach(e => {
    const k = meta.key(e);
    valCounts[k] = (valCounts[k] || 0) + 1;
  });

  const html = sorted.map((e, idx) => {
    const rank      = idx + 1;
    const rankClass = rank === 1 ? 'r1' : rank === 2 ? 'r2' : rank === 3 ? 'r3' : '';
    const isTied    = valCounts[meta.key(e)] > 1;
    const tiedBadge = isTied ? '<span class="tied-tag">tied</span>' : '';
    const typeClass = e.type === 'show' ? 'show' : '';
    const typeLabel = e.type === 'show' ? '📺 show' : '🎬 film';

    return `
    <div class="entry-card" style="animation-delay:${idx * 0.045}s">
      <div class="entry-rank ${rankClass}">${rank}</div>
      <div class="entry-info">
        <div class="entry-top">
          <span class="entry-title">${e.title}</span>
          <span class="entry-type ${typeClass}">${typeLabel}</span>
          ${tiedBadge}
        </div>
        <div class="entry-meta">
          <span class="entry-genre">${e.genre}</span>
          <span class="entry-year">${e.year}</span>
          <span class="entry-stars">${starsHTML(e.rating)}</span>
        </div>
        ${e.review ? `<div class="entry-review">"${e.review}"</div>` : ''}
      </div>
      <div class="entry-scores">
        <div class="score-watches">${e.watches}×</div>
        <span class="score-watches-lbl">watched</span>
        <div class="score-rating-row">${e.rating ? '★'.repeat(e.rating) : '—'}</div>
      </div>
      <button class="entry-del" onclick="deleteEntry(${e.id})" title="remove">✕</button>
    </div>`;
  }).join('');

  wrap.innerHTML = `<div class="entry-list">${html}</div>`;
  document.getElementById('sort-active-label').textContent = meta.label;

  renderTrace(trace, vault.length);
  const an2 = document.getElementById('algo-note'); if(an2) an2.classList.add('show');
}

// ── Render Trace ───────────────────────────
function renderTrace(trace, n) {
  const panel = document.getElementById('trace-panel');
  panel.classList.add('show');

  const meta    = SORT_META[sortKey];
  const keyWord = sortKey.startsWith('watches') ? 'watches' : 'rating';
  const shown   = trace.slice(0, 10);

  const html = shown.map(s => {
    const reason = s.isTie
      ? `<span class="val">${s.vj}</span> = <span class="val">${s.vi}</span> <span class="tie">(tied → input order)</span>`
      : `${keyWord} <span class="val">${s.vj}</span> ${meta.desc ? '&lt;' : '&gt;'} <span class="val">${s.vi}</span>`;
    return `<div class="trace-step">Count[<b>${s.nameI}</b>]++ ← <b>${s.nameJ}</b> has ${reason} → count = <b>${s.countAfter}</b></div>`;
  }).join('');

  const more = trace.length > 10
    ? `<div class="trace-step" style="opacity:.4;margin-top:4px">… +${trace.length - 10} more comparisons (${trace.length} total, ${n} entries)</div>`
    : '';

  const p2 = `<div class="trace-step" style="margin-top:8px;color:#00C9A7"><b>phase 2:</b> S[(n−1) − count[i]] = entry → direct placement, zero overwrites.</div>`;

  const contentDiv = document.getElementById('trace-content');
  contentDiv.innerHTML = html + more + p2;
  contentDiv.className = traceVisible ? '' : 'trace-hidden';
  document.querySelector('.trace-toggle').textContent = traceVisible ? 'hide' : 'show';
}

// ── Toggle Trace ───────────────────────────
function toggleTrace() {
  traceVisible = !traceVisible;
  document.getElementById('trace-content').className = traceVisible ? '' : 'trace-hidden';
  document.querySelector('.trace-toggle').textContent = traceVisible ? 'hide' : 'show';
}

// ── Stats Bar ──────────────────────────────
function updateStats() {
  const bar = document.getElementById('stats-bar');
  if (!vault.length) { bar.style.display = 'none'; return; }
  bar.style.display = 'flex';

  const films  = vault.filter(e => e.type === 'movie').length;
  const shows  = vault.filter(e => e.type === 'show').length;
  const rated  = vault.filter(e => e.rating > 0);
  const avg    = rated.length ? (rated.reduce((s,e) => s + e.rating, 0) / rated.length).toFixed(1) : '—';
  const totalW = vault.reduce((s, e) => s + e.watches, 0);

  document.getElementById('stat-total').textContent   = vault.length;
  document.getElementById('stat-films').textContent   = films;
  document.getElementById('stat-shows').textContent   = shows;
  document.getElementById('stat-avg').textContent     = avg !== '—' ? avg + '★' : '—';
  document.getElementById('stat-watches').textContent = totalW;
}

// ── Enter key shortcut ─────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && ['INPUT','SELECT'].includes(document.activeElement.tagName)) {
    addEntry();
  }
});

// ── Init ───────────────────────────────────
renderSuggestions();