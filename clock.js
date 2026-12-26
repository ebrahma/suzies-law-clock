{
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  let data = null, override = null, bump = 0, lastKey = '';

  // Stable "random" pick: same law for the same date and minute on every device.
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const localDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bold = marked => esc(marked).replace(/\[(\d+)\]/g, '<b>$1</b>');
  const label = (h, m) => `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'a.m.' : 'p.m.'}`;

  function render() {
    const now = new Date();
    const [h, m] = override || [now.getHours(), now.getMinutes()];
    const key = `${pad(h)}:${pad(m)}`;
    if (key !== lastKey) { bump = 0; lastKey = key; }
    const pool = data.slots[key];
    const i = (hash(localDate(now) + ' ' + key) + bump) % pool.length;
    const law = data.laws[pool[i]];

    $('time').textContent = label(h, m);
    $('cite').innerHTML = bold(law.cite_marked);
    $('title').textContent = law.title;
    $('summary').textContent = law.summary || '[Summarization of Law Coming Soon]';
    $('summary').classList.toggle('soon', !law.summary);
    $('act').textContent = law.act;
    $('src').href = law.source_url;
    $('pick').value = key;
    $('another').hidden = pool.length < 2;
    $('pool').textContent = pool.length > 1 ? `Law ${i + 1} of ${pool.length} for this minute` : 'One law for this minute';
    $('now').hidden = !override;
  }

  function tick() {
    clearTimeout(tick.t);
    render();
    if (!override) tick.t = setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  }

  function fromHash() {
    const m = location.hash.match(/^#t-(\d{2})-(\d{2})$/);
    override = m && +m[1] < 24 && +m[2] < 60 ? [+m[1], +m[2]] : null;
    // Preview controls only appear at #preview (or while previewing a time).
    $('tools').hidden = !(override || location.hash === '#preview');
  }

  $('pick').addEventListener('change', e => {
    const [h, m] = (e.target.value || '').split(':');
    if (h == null || m == null) return;
    location.hash = `t-${h}-${m}`;
  });
  $('now').addEventListener('click', () => { location.hash = 'preview'; });
  $('another').addEventListener('click', () => { bump++; render(); });
  addEventListener('hashchange', () => { fromHash(); tick(); });

  fetch('law_clock.json')
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => { data = d; fromHash(); tick(); })
    .catch(() => { $('time').textContent = 'Could not load the law list.'; });
}
