// HC Agency website: the table switcher, the phone menu, and the small forms.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Seasonal sections leave on their own once their date has passed.
  const now = new Date();
  $$('[data-until]').forEach(el => { if (now > new Date(el.dataset.until + 'T23:59:59')) el.hidden = true; });

  // Header line, and the WhatsApp bar on phones once the first screen is gone.
  const top = $('.top'), bar = $('.wabar'), form = $('.contact-form');
  const onScroll = () => {
    top?.classList.toggle('stuck', scrollY > 8);
    const end = $('.end')?.getBoundingClientRect();
    bar?.classList.toggle('up', !form && scrollY > innerHeight * .8 && !(end && end.top < innerHeight * .6));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Phone menu.
  const burger = $('.burger'), nav = $('.nav');
  const setNav = open => {
    nav.classList.toggle('open', open);
    document.body.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.textContent = open ? burger.dataset.close : burger.dataset.open;
  };
  burger?.addEventListener('click', () => setNav(!nav.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav?.classList.contains('open')) { setNav(false); burger.focus(); } });

  // The table: choose another business.
  const tabs = $$('.tab'), scenes = $$('.show .scene');
  tabs.forEach(tab => {
    const scene = $('#scene-' + tab.dataset.scene);
    tab.addEventListener('pointerenter', () => { const i = $('picture img', scene); if (i) i.loading = 'eager'; }, { once: true });
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.setAttribute('aria-pressed', t === tab));
      scenes.forEach(s => s.classList.toggle('on', s === scene));
      scene.classList.remove('lay'); void scene.offsetWidth; scene.classList.add('lay');
      tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
  });
  // Pointing at a service lifts its pieces on the table.
  $$('[data-prop]').forEach(a => {
    const lift = on => a.dataset.prop.split(' ').forEach(p => $('.show .scene.on .' + p)?.classList.toggle('up', on));
    a.addEventListener('pointerenter', () => lift(true));
    a.addEventListener('pointerleave', () => lift(false));
    a.addEventListener('focusin', () => lift(true));
    a.addEventListener('focusout', () => lift(false));
  });

  // Price list: tick lines, read the bill, send it on WhatsApp.
  const bill = $('.bill');
  if (bill) {
    const fr = bill.dataset.l === 'fr', boxes = $$('.pl input'), on = $('.bill-on', bill), send = $('.btn', on), tip = $('.bill-tip', bill);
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
      const text = (fr ? `Bonjour HC Agency, voici ma liste :\n${lines}\nTotal : ${total || 'sur devis'}\nMon commerce : ` : `Hello HC Agency, here is my list:\n${lines}\nTotal: ${total || 'on quote'}\nMy business is: `);
      send.href = `https://wa.me/${bill.dataset.wa}?text=${encodeURIComponent(text)}`;
      if (bar) {
        $('span', bar).textContent = picked.length ? `${bill.dataset.sum}, ${total.replace(fr ? ' par mois' : ' a month', fr ? '/mois' : '/month') || (fr ? 'sur devis' : 'on quote')}` : barText;
        bar.href = picked.length ? send.href : barLink;
        bar.classList.toggle('stay', picked.length > 0);
      }
    };
    boxes.forEach(b => b.addEventListener('change', () => {
      if (b.checked && b.dataset.one) boxes.forEach(x => { if (x !== b && x.dataset.one === b.dataset.one) x.checked = false; });
      draw();
    }));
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
