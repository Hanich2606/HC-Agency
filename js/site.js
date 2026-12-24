// HC Agency website: the glass, the phone menu, the brand switcher and the small forms.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Seasonal sections leave on their own once their date has passed.
  const now = new Date();
  $$('[data-until]').forEach(el => { if (now > new Date(el.dataset.until + 'T23:59:59')) el.hidden = true; });

  // The WhatsApp bar on phones, once the first screen is gone.
  const bar = $('.wabar'), form = $('.contact-form');
  const onScroll = () => {
    const end = $('.end')?.getBoundingClientRect();
    bar?.classList.toggle('up', !form && scrollY > innerHeight * .8 && !(end && end.top < innerHeight * .6));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Phone menu: the bar opens, its glass runs down to the end of the sheet. The page
  // waits behind it: no scrolling, no focus, and the live metal rests (js/metal.js).
  const burger = $('.burger'), sheet = $('.sheet'), list = $('.sheet nav'), pane = $('.bar'), page = document.body;
  const hold = e => { if (e.cancelable && !(e.touches?.length > 1) && !(list.contains(e.target) && list.scrollHeight > list.clientHeight + 1)) e.preventDefault(); };
  const setNav = open => {
    if (open) pane.classList.remove('bent'); else setTimeout(() => { if (!isOpen() && pane.dataset.map) pane.classList.add('bent'); }, 380);   // the bent edge is made for the closed bar
    page.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.firstElementChild.textContent = burger.firstElementChild.dataset[open ? 'close' : 'open'];
    $$('main, .foot, aside').forEach(el => { el.inert = open; });
    for (const type of ['touchmove', 'wheel']) document[open ? 'addEventListener' : 'removeEventListener'](type, hold, { passive: false });
  };
  const isOpen = () => page.classList.contains('nav-open');
  if (burger) {
    new ResizeObserver(() => pane.style.setProperty('--sheet', sheet.offsetHeight + 'px')).observe(sheet);
    burger.addEventListener('click', () => setNav(!isOpen()));
    $('.top').addEventListener('click', e => { if (isOpen() && !e.target.closest('.bar')) setNav(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { setNav(false); burger.focus(); } });
    addEventListener('pageshow', e => { if (e.persisted && isOpen()) setNav(false); });
    matchMedia('(min-width: 1221px)').addEventListener('change', () => { if (isOpen()) setNav(false); });
  }

  // Liquid glass: bend what lies behind the edge of a pane, as thick glass does.
  // The bend is a picture: red and green say how far each point looks inwards.
  // Only Chromium runs such a filter on a backdrop; elsewhere the pane just blurs.
  const NS = 'http://www.w3.org/2000/svg';
  const bend = (el, id) => {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2), rim = Math.min(h / 2, 34), step = 2;
    const W = Math.ceil(w / step), H = Math.ceil(h / step), c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = W; c.height = H;
    const map = x.createImageData(W, H), d = map.data;
    for (let j = 0, i = 0; j < H; j++) for (let k = 0; k < W; k++, i += 4) {
      const px = (k + .5) * step - w / 2, py = (j + .5) * step - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy), deep = r - len - Math.min(Math.max(qx, qy), 0);
      const n = Math.max(0, 1 - Math.max(deep, 0) / rim), pull = n * n * n * 127;
      const nx = len ? ox / len : qx > qy ? 1 : 0, ny = len ? oy / len : qx > qy ? 0 : 1;
      d[i] = 128 - Math.sign(px) * nx * pull; d[i + 1] = 128 - Math.sign(py) * ny * pull; d[i + 2] = 128; d[i + 3] = 255;
    }
    x.putImageData(map, 0, 0);
    let svg = $('#lenses');
    if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.id = 'lenses'; svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;width:0;height:0'; document.body.append(svg); }
    $('#' + id)?.remove();
    svg.insertAdjacentHTML('beforeend', `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="${Math.round(rim * 2.1)}" xChannelSelector="R" yChannelSelector="G"/></filter>`);
    el.style.setProperty('--lens', `url(#${id})`); el.dataset.map = '1'; if (!el.closest('.nav-open .bar')) el.classList.add('bent');
  };
  if (navigator.userAgentData?.brands.some(b => b.brand === 'Chromium') && !matchMedia('(prefers-reduced-transparency: reduce)').matches) {
    const seen = new ResizeObserver(list => list.forEach(({ target }) => bend(target, target.dataset.lens)));
    $$('.lens').forEach((el, i) => { el.dataset.lens = 'lens-' + i; seen.observe(el); });
  }

  // Pick another trade: the glass thumb slides, the scene changes.
  const tabs = $$('.tab'), scenes = $$('.show .scene'), thumb = $('.thumb');
  const slide = tab => { thumb.style.setProperty('--x', tab.offsetLeft + 'px'); thumb.style.setProperty('--w', tab.offsetWidth + 'px'); };
  if (thumb) new ResizeObserver(() => slide(tabs.find(t => t.getAttribute('aria-pressed') === 'true'))).observe(thumb.parentElement);
  tabs.forEach(tab => {
    const scene = $('#scene-' + tab.dataset.scene);
    tab.addEventListener('pointerenter', () => { const i = $('picture img', scene); if (i) i.loading = 'eager'; }, { once: true });
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.setAttribute('aria-pressed', t === tab));
      scenes.forEach(s => s.classList.toggle('on', s === scene));
      slide(tab);
      const row = tab.parentElement; row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
    });
  });

  // Price list: tick lines, read the bill, send it on WhatsApp.
  const bill = $('.bill');
  if (bill) {
    const fr = bill.dataset.l === 'fr', boxes = $$('.pl input'), on = $('.bill-on', bill), send = $('a.btn', on), tip = $('.bill-tip', bill);
    const who = $('#bill-nom', bill), copy = $('.bill-copy', bill), label = copy.textContent;
    let text = '';
    const dt = n => (fr ? String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f') : n.toLocaleString('en-GB')) + '\u00a0DT';
    const each = n => dt(n) + (fr ? ' par mois' : ' a month');
    const val = (b, k) => Number(b.dataset[k]);
    const inside = b => (b.dataset.in || '').split(' ').filter(Boolean);
    const priceOf = b => b.hasAttribute('data-quote') ? (fr ? 'sur devis' : 'on quote') : [val(b, 'once') && dt(val(b, 'once')), val(b, 'month') && each(val(b, 'month'))].filter(Boolean).join(' + ');
    const barText = bar && $('span', bar).textContent, barLink = bar?.href;

    const draw = () => {
      const picked = boxes.filter(b => b.checked), covered = new Set(picked.flatMap(inside));
      const paid = picked.filter(b => !covered.has(b.value));
      const once = paid.reduce((n, b) => n + val(b, 'once'), 0), month = paid.reduce((n, b) => n + val(b, 'month'), 0);
      $('.bill-empty', bill).hidden = picked.length > 0; on.hidden = !picked.length;
      $('ul', on).replaceChildren(...picked.map(b => {
        const li = document.createElement('li'), n = document.createElement('span'), p = document.createElement('b');
        n.textContent = b.dataset.name; p.textContent = covered.has(b.value) ? (fr ? 'compris' : 'included') : priceOf(b);
        li.append(n, p); return li;
      }));
      $('.bill-once', on).hidden = !once; $('.bill-once dd', on).textContent = dt(once);
      $('.bill-month', on).hidden = !month; $('.bill-month dd', on).textContent = each(month);

      // A pack that costs no more than the lines already ticked is worth saying.
      tip.hidden = true;
      const pack = boxes.find(b => inside(b).length > 2 && !b.checked && picked.filter(x => inside(b).includes(x.value) && !covered.has(x.value)).reduce((n, x) => n + val(x, 'once') + val(x, 'month'), 0) >= val(b, 'once') + val(b, 'month'));
      if (pack) {
        const p = document.createElement('p'), k = document.createElement('button');
        const sum = picked.filter(x => inside(pack).includes(x.value) && !covered.has(x.value)).reduce((n, x) => n + val(x, 'once') + val(x, 'month'), 0);
        const adds = boxes.filter(x => inside(pack).includes(x.value) && x.value !== 'logo' && !x.checked).map(x => x.dataset.name);
        const { name } = pack.dataset, cost = priceOf(pack);
        p.textContent = adds.length
          ? (fr ? `Le ${name} coûte ${cost} et ajoute : ${adds.join(', ')}.` : `The ${name} costs ${cost} and adds: ${adds.join(', ')}.`)
          : (fr ? `Le ${name} contient les mêmes services pour ${cost} au lieu de ${dt(sum)}.` : `The ${name} covers the same services for ${cost} instead of ${dt(sum)}.`);
        k.type = 'button'; k.className = 'btn ghost sm'; k.textContent = fr ? 'Prendre le pack' : 'Take the pack';
        k.addEventListener('click', () => { boxes.forEach(b => { if (inside(pack).includes(b.value)) b.checked = false; }); pack.checked = true; draw(); send.focus(); });
        tip.replaceChildren(p, k); tip.hidden = false;
      }

      const lines = picked.map(b => `- ${b.dataset.name}${covered.has(b.value) ? '' : (fr ? ' : ' : ': ') + priceOf(b)}`).join('\n');
      const total = [once && dt(once), month && each(month)].filter(Boolean).join(' + ');
      text = fr ? `Bonjour HC Agency, voici ma liste :\n${lines}\nTotal : ${total || 'sur devis'}\nMon commerce : ` : `Hello HC Agency, here is my list:\n${lines}\nTotal: ${total || 'on quote'}\nMy business is: `;
      if (bar) {
        $('span', bar).textContent = picked.length ? `${bill.dataset.sum}, ${total.replace(fr ? ' par mois' : ' a month', fr ? '/mois' : '/month') || (fr ? 'sur devis' : 'on quote')}` : barText;
        bar.classList.toggle('stay', picked.length > 0);
      }
      address();
    };
    const address = () => {
      send.href = `https://wa.me/${bill.dataset.wa}?text=${encodeURIComponent(text + who.value.trim())}`;
      if (bar) bar.href = on.hidden ? barLink : send.href;
      copy.textContent = label;
    };
    const alone = b => { if (b.checked && b.dataset.one) boxes.forEach(x => { if (x !== b && x.dataset.one === b.dataset.one) x.checked = false; }); };
    boxes.forEach(b => b.addEventListener('change', () => { alone(b); draw(); }));
    who.addEventListener('input', address);

    // A link made for one client: ?pour=El+Mida&liste=menu,google
    const asked = new URLSearchParams(location.search), name = (asked.get('pour') || '').trim().slice(0, 60), ids = (asked.get('liste') || '').split(',');
    if (name) { who.value = name; $('h1').textContent = bill.dataset.pour.replace('{nom}', () => name); }
    boxes.forEach(b => { if (ids.includes(b.value)) { b.checked = true; alone(b); } });
    $$('a[hreflang]').forEach(a => { a.search = location.search; });
    copy.addEventListener('click', async () => {
      const nom = encodeURIComponent(who.value.trim()).replace(/%20/g, '+');
      const link = `${location.origin}${location.pathname}?${nom ? `pour=${nom}&` : ''}liste=${boxes.filter(b => b.checked).map(b => b.value).join(',')}`;
      history.replaceState(null, '', link);
      try { await navigator.clipboard.writeText(link); copy.textContent = copy.dataset.done; } catch { copy.textContent = copy.dataset.manual; }
    });
    draw();
  }

  // "Three free ideas": opens WhatsApp with the message written.
  $$('.ideas').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const text = f.dataset.msg.replace('{nom}', f.elements.nom.value.trim());
    open(`https://wa.me/${f.dataset.wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }));

  // Questions: ask the assistant, and hand over to WhatsApp if it can't answer.
  $$('.ask').forEach(f => {
    const fr = f.dataset.l === 'fr', log = $('.ask-log', f), history = [];
    const say = (text, cls) => { const p = document.createElement('p'); if (cls) p.className = cls; p.textContent = text; log.hidden = false; log.append(p); log.scrollTop = log.scrollHeight; return p; };
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const input = f.elements.q, q = input.value.trim(), btn = $('button', f);
      if (!q) return;
      input.value = ''; btn.disabled = true;
      say(q, 'me'); history.push({ role: 'user', content: q });
      const wait = say(fr ? 'Un instant…' : 'One moment…');
      try {
        const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: f.dataset.l, messages: history }) });
        const d = await r.json();
        if (!r.ok || !d.content) throw new Error('no answer');
        wait.textContent = d.content.replace(/\*\*/g, ''); history.push({ role: 'assistant', content: d.content });
      } catch {
        history.pop();
        wait.textContent = fr ? 'L’assistant ne répond pas. ' : 'The assistant isn’t answering. ';
        const a = document.createElement('a');
        a.href = f.dataset.wa + encodeURIComponent(q); a.target = '_blank'; a.rel = 'noopener';
        a.textContent = fr ? 'Envoyez votre question sur WhatsApp' : 'Send your question on WhatsApp';
        wait.append(a);
      }
      btn.disabled = false; log.scrollTop = log.scrollHeight;
    });
  });

  // Contact form: stays on the page, and says what to do if it fails.
  $$('.contact-form').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('button[type=submit]', f), out = $('.form-out', f);
    btn.disabled = true; out.hidden = true;
    try {
      const r = await fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      out.className = 'form-out ok'; out.textContent = f.dataset.ok; f.reset();
    } catch { out.className = 'form-out no'; out.textContent = f.dataset.no; }
    out.hidden = false; btn.disabled = false; out.focus();
  }));
})();
