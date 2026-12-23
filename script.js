// Scroll reveal for anything marked .reveal / .reveal-stagger
(function initReveal() {
  const targets = document.querySelectorAll('.reveal, .reveal-stagger');
  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('in'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    },
    // threshold 0: long elements (e.g. a full article body) can never reach
    // a fractional threshold on short viewports and would stay invisible.
    { threshold: 0, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach((el) => io.observe(el));
})();

// Company directory search, used on the "find my portal" section for parents/operators.
(function initFinder() {
  const input = document.getElementById('finder-input');
  const results = document.getElementById('finder-results');
  if (!input || !results || typeof LIFTME_TENANTS === 'undefined') return;

  function render(list) {
    if (!list.length) {
      results.innerHTML = `
        <div class="finder-empty">
          Can't see your company listed?
          <a href="mailto:liftme.demo@gmail.com?subject=Which%20LiftMe%20company%20am%20I%20looking%20for%3F&body=My%20child%27s%20school%20or%20transport%20company%20is%3A%20">Ask us to find it</a>
        </div>`;
      return;
    }
    results.innerHTML = list
      .map(
        (t) => `
        <a class="finder-result" href="https://${t.slug}.liftme.co.za" target="_blank" rel="noopener">
          <div>
            <div class="fr-name">${t.name}</div>
            <div class="fr-url">${t.slug}.liftme.co.za</div>
          </div>
          <span class="fr-go">Open →</span>
        </a>`
      )
      .join('');
  }

  render(LIFTME_TENANTS);

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    const filtered = !q
      ? LIFTME_TENANTS
      : LIFTME_TENANTS.filter(
          (t) => t.name.toLowerCase().includes(q) || t.slug.toLowerCase().includes(q)
        );
    render(filtered);
  });
})();

// Media page category filter
(function initMediaTabs() {
  const tabs = document.querySelectorAll('.media-tab');
  if (!tabs.length) return;

  const tiles = document.querySelectorAll('[data-media-category]');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const cat = tab.dataset.category;
      tiles.forEach((tile) => {
        const show = cat === 'all' || tile.dataset.mediaCategory === cat;
        tile.style.display = show ? '' : 'none';
      });
    });
  });
})();

// Mobile nav: hamburger toggle + drawer of links (all links stay reachable
// on small screens instead of disappearing).
(function initNavToggle() {
  const topbar = document.querySelector('.topbar');
  const toggle = document.querySelector('.nav-toggle');
  const links = document.getElementById('nav-links');
  if (!topbar || !toggle || !links) return;

  function setOpen(open) {
    topbar.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  toggle.addEventListener('click', () => {
    setOpen(!topbar.classList.contains('open'));
  });

  links.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && topbar.classList.contains('open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 900) setOpen(false);
  });
})();

// Pricing page: monthly/annual billing toggle
(function initBillingToggle() {
  const sw = document.getElementById('billing-switch');
  if (!sw) return;

  const labels = document.querySelectorAll('.billing-label');
  const amounts = document.querySelectorAll('[data-monthly]');
  const pers = document.querySelectorAll('[data-per-monthly]');

  function setAnnual(annual) {
    sw.setAttribute('aria-checked', String(annual));
    labels.forEach((l) => l.classList.toggle('active', (l.dataset.billing === 'annual') === annual));
    amounts.forEach((el) => { el.textContent = annual ? el.dataset.annual : el.dataset.monthly; });
    pers.forEach((el) => { el.textContent = annual ? el.dataset.perAnnual : el.dataset.perMonthly; });
  }

  sw.addEventListener('click', () => setAnnual(sw.getAttribute('aria-checked') !== 'true'));
  labels.forEach((l) => l.addEventListener('click', () => setAnnual(l.dataset.billing === 'annual')));
  setAnnual(false);
})();

// Features page: showcase Phone / Desktop view switcher
(function initShowcaseTabs() {
  const tabs = document.querySelectorAll('.showcase-tab');
  if (!tabs.length) return;

  const panels = document.querySelectorAll('.showcase[data-view-panel]');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const view = tab.dataset.view;
      tabs.forEach((t) => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      panels.forEach((p) => { p.hidden = p.dataset.viewPanel !== view; });
    });
  });
})();

// Pricing page: mobile plan-comparison tabs
(function initCompareTabs() {
  const tabs = document.querySelectorAll('.compare-tab');
  if (!tabs.length) return;

  const panels = document.querySelectorAll('.compare-panel');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const plan = tab.dataset.plan;
      tabs.forEach((t) => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      panels.forEach((p) => { p.hidden = p.dataset.plan !== plan; });
    });
  });
})();

// FAQ page: accordion + category tabs + live search
(function initFaq() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;

  items.forEach((item, i) => {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    answer.id = answer.id || `faq-answer-${i + 1}`;
    btn.setAttribute('aria-controls', answer.id);
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      const open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      answer.style.maxHeight = open ? answer.scrollHeight + 'px' : '0px';
    });
  });

  const tabs = document.querySelectorAll('.faq-tab');
  const searchInput = document.getElementById('faq-search');
  const categoryBlocks = document.querySelectorAll('[data-faq-category]');
  const emptyState = document.getElementById('faq-empty');

  function applyFilters() {
    const activeTab = document.querySelector('.faq-tab.active');
    const cat = activeTab ? activeTab.dataset.category : 'all';
    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    let anyVisibleTotal = false;

    categoryBlocks.forEach((block) => {
      const blockCat = block.dataset.faqCategory;
      const catMatch = cat === 'all' || cat === blockCat;
      let anyVisible = false;
      block.querySelectorAll('.faq-item').forEach((item) => {
        const text = item.textContent.toLowerCase();
        const show = catMatch && (!q || text.includes(q));
        item.style.display = show ? '' : 'none';
        if (show) anyVisible = true;
      });
      block.style.display = anyVisible ? '' : 'none';
      if (anyVisible) anyVisibleTotal = true;
    });

    if (emptyState) emptyState.style.display = anyVisibleTotal ? 'none' : '';
  }

  tabs.forEach((tab) => {
    tab.setAttribute('aria-pressed', String(tab.classList.contains('active')));
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-pressed', String(t === tab));
      });
      applyFilters();
    });
  });

  if (searchInput) searchInput.addEventListener('input', applyFilters);
})();

// Shared enquiry sending. The site has no backend, so a message goes out through
// the visitor's own WhatsApp or email app, with a copy option if neither opens.
const LIFTME_EMAIL = 'liftme.demo@gmail.com';
const LIFTME_WHATSAPP = '27748606814';

function sendEnquiry(channel, subject, text, status) {
  const viaWhatsApp = channel === 'whatsapp';
  if (viaWhatsApp) {
    window.open(`https://wa.me/${LIFTME_WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  } else {
    window.location.href = `mailto:${LIFTME_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  }

  status.hidden = false;
  status.textContent = `Your message is ready in ${viaWhatsApp ? 'WhatsApp' : 'your email app'}. Press send there to reach us. Nothing opened? `;
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'link-btn';
  copy.textContent = 'Copy the message';
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = `Copied. Send it to ${LIFTME_EMAIL}, or WhatsApp 074 860 6814.`;
    } catch (err) {
      status.textContent = `Your browser blocked copying. Email ${LIFTME_EMAIL}, or WhatsApp 074 860 6814.`;
    }
  });
  status.append(copy);
}

function enquiryText(intro, rows) {
  return [intro, '', ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`)].join('\n');
}

// "Book a demo" dialog, opened by any link with data-demo. Without JavaScript (or
// <dialog>) those links simply go to the contact page.
const openDemoDialog = (function initDemoDialog() {
  if (typeof HTMLDialogElement === 'undefined') return null;
  let dialog;

  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'demo-dialog';
    dialog.setAttribute('aria-labelledby', 'demo-title');
    dialog.innerHTML = `
      <div class="demo-head">
        <h2 id="demo-title">Book a demo</h2>
        <button type="button" class="demo-close" aria-label="Close"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
      <p class="demo-intro">Tell us a little about your school run and we'll reply within one working day.</p>
      <form>
        <div class="form-row two">
          <div class="form-field"><label for="dd-name">Your name</label><input id="dd-name" name="name" type="text" required autocomplete="name"></div>
          <div class="form-field"><label for="dd-business">Business name <span class="optional">(optional)</span></label><input id="dd-business" name="business" type="text" autocomplete="organization"></div>
        </div>
        <div class="form-row two">
          <div class="form-field"><label for="dd-vehicles">Vehicles</label>
            <select id="dd-vehicles" name="vehicles"><option value="">Not sure yet</option><option>1 to 2</option><option>3 to 8</option><option>9 or more</option></select></div>
          <div class="form-field"><label for="dd-time">Best time to reach you <span class="optional">(optional)</span></label><input id="dd-time" name="time" type="text" placeholder="Weekdays after 9"></div>
        </div>
        <div class="send-row">
          <button type="submit" class="btn btn-wa" value="whatsapp">Send on WhatsApp</button>
          <button type="submit" class="btn btn-outline" value="email">Send by email</button>
        </div>
        <p class="form-note">This opens WhatsApp or your email app with the message filled in. This website doesn't store it.</p>
        <div class="send-status" role="status" hidden></div>
      </form>`;
    document.body.append(dialog);

    dialog.querySelector('.demo-close').addEventListener('click', () => dialog.close());
    // Only a press that starts on the backdrop closes it, so dragging a text
    // selection out of a field doesn't lose what was typed.
    dialog.addEventListener('mousedown', (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) dialog.close();
    });

    const form = dialog.querySelector('form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = (n) => form.elements[n].value.trim();
      const channel = e.submitter ? e.submitter.value : 'whatsapp';
      const text = enquiryText("Hi LiftMe, I'd like a demo.", [
        ['Name', value('name')],
        ['Business', value('business')],
        ['Vehicles', value('vehicles')],
        ['Best time to reach me', value('time')],
        ['Interested in', dialog.dataset.topic],
      ]);
      sendEnquiry(channel, `LiftMe demo: ${value('business') || value('name')}`, text, form.querySelector('.send-status'));
    });
  }

  function open(topic, business) {
    if (!dialog) build();
    dialog.dataset.topic = topic || '';
    dialog.querySelector('.send-status').hidden = true;
    if (business) dialog.querySelector('#dd-business').value = business;
    dialog.showModal();
    dialog.querySelector('#dd-name').focus();
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-demo]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    open(link.dataset.demo);
  });

  return open;
})();

// Contact page form
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = (n) => form.elements[n].value.trim();
    const channel = e.submitter ? e.submitter.value : 'whatsapp';
    const text = enquiryText('Hi LiftMe,', [
      ['Name', value('name')],
      ['Company / school', value('company')],
      ['Email', value('email')],
      ['Plan interested in', value('plan')],
      ['Message', value('message')],
    ]);
    sendEnquiry(channel, `LiftMe enquiry: ${value('company') || value('name')}`, text, form.querySelector('.send-status'));
  });
})();

// Homepage hero: business name, then the demo dialog with it filled in
(function initHeroDemoForm() {
  const form = document.getElementById('hero-demo-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (openDemoDialog) openDemoDialog('', form.elements.business.value.trim());
    else window.location.href = 'contact.html';
  });
})();

// A small combi drives along the bottom edge of the header as the page scrolls
(function initRoad() {
  const topbar = document.querySelector('.topbar');
  if (!topbar) return;

  const road = document.createElement('div');
  road.className = 'road';
  road.setAttribute('aria-hidden', 'true');
  road.innerHTML = `<div class="road-line"></div><div class="road-bus"><svg viewBox="0 0 61 28"><path fill="#FBB02D" d="M3 5Q3 2 6 2H40Q43 2 45 4L52 11 57 12.5Q59 13 59 16V21Q59 23 57 23H4Q2 23 2 21V6Z"/><path fill="#03045E" d="M6 5H14V11H6ZM17 5H25V11H17ZM28 5H36V11H28ZM39 5H42L48 11H39Z"/><path d="M2 16H59" stroke="#03045E" stroke-width="2.4" stroke-dasharray="6 2"/><g fill="#03045E"><circle cx="14" cy="23" r="5"/><circle cx="46" cy="23" r="5"/></g></svg></div>`;
  topbar.append(road);
  const line = road.querySelector('.road-line');
  const bus = road.querySelector('.road-bus');

  let queued = false;
  function draw() {
    queued = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    const x = p * (road.clientWidth - bus.offsetWidth);
    bus.style.transform = `translateX(${x}px)`;
    line.style.transform = `scaleX(${road.clientWidth ? (x + 4) / road.clientWidth : 0})`;
  }
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(draw);
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  queue();
})();

// Phones: the hero already has WhatsApp and call buttons, so the floating pair
// waits until those have scrolled away.
(function initQuickContact() {
  const quick = document.querySelector('.quick-contact');
  const hero = document.querySelector('.hero-contact');
  if (!quick || !hero || !('IntersectionObserver' in window)) return;
  quick.classList.add('is-tucked');
  new IntersectionObserver(([entry]) => {
    quick.classList.toggle('is-tucked', entry.isIntersecting || entry.boundingClientRect.top > 0);
  }).observe(hero);
})();

// Homepage: follow one morning run. Everything on screen is a function of t (0 to 1).
// Set up only when it is close to the screen, to keep the page load light.
(function initRunDemo() {
  const root = document.getElementById('run-demo');
  if (!root) return;
  if (!('IntersectionObserver' in window)) { setUpRunDemo(root); return; }
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    setUpRunDemo(root);
  }, { rootMargin: '400px 0px' });
  near.observe(root);
})();

function setUpRunDemo(root) {
  const route = root.querySelector('#run-route');
  const bus = root.querySelector('#run-bus');
  const clock = root.querySelector('#run-clock');
  const feed = root.querySelectorAll('#run-feed li');
  const play = root.querySelector('#run-play');
  const range = root.querySelector('#run-range');
  const slot = (n) => root.querySelector(`[data-run="${n}"]`);

  const length = route.getTotalLength();
  const lengthAt = (x, y) => {
    let best = 0;
    let gap = Infinity;
    for (let l = 0; l <= length; l += 4) {
      const p = route.getPointAtLength(l);
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < gap) { gap = d; best = l; }
    }
    return best;
  };

  // [time, distance along the route]; equal distances are stops
  const thandi = lengthAt(210, 290);
  const sipho = lengthAt(360, 170);
  const keys = [[0, 0], [0.08, 0], [0.32, thandi], [0.38, thandi], [0.6, sipho], [0.66, sipho], [0.94, length], [1, length]];
  const RUN_MS = 15000;
  const STATUS = ['Scheduled', 'On the way', 'Picked up', 'Dropped off'];

  let t = 0;
  let playing = false;
  let last = 0;

  function setTag(name, s) {
    const el = slot(name);
    el.dataset.s = s;
    el.textContent = STATUS[s];
  }

  function render() {
    const i = Math.max(1, keys.findIndex(([k]) => k >= t));
    const [t0, d0] = keys[i - 1];
    const [t1, d1] = keys[i];
    const distance = d0 + (d1 - d0) * ((t - t0) / (t1 - t0));
    const at = route.getPointAtLength(distance);
    bus.setAttribute('transform', `translate(${at.x} ${at.y})`);
    route.setAttribute('stroke-dasharray', `${distance} ${length + 20}`);

    const minutes = 6 * 60 + 40 + Math.floor(t * 32);
    const time = `0${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
    clock.textContent = time;

    const started = t >= 0.08;
    const done = t >= 0.94;
    const a = done ? 3 : t >= 0.35 ? 2 : started ? 1 : 0;
    const b = done ? 3 : t >= 0.63 ? 2 : started ? 1 : 0;
    setTag('thandi', a);
    setTag('sipho', b);
    slot('trips').textContent = done ? '2' : '0';
    feed.forEach((li, n) => {
      li.classList.toggle('done', n <= a);
      li.classList.toggle('now', n === a && !done);
    });

    range.value = Math.round(t * 1000);
    range.setAttribute('aria-valuetext', `${time}, Thandi: ${STATUS[a]}, Sipho: ${STATUS[b]}`);
    play.textContent = playing ? 'Pause' : t >= 1 ? 'Replay' : 'Play';
  }

  function tick(now) {
    if (!playing) return;
    t = Math.min(1, t + (now - last) / RUN_MS);
    last = now;
    if (t >= 1) playing = false;
    render();
    if (playing) requestAnimationFrame(tick);
  }

  function start() {
    if (t >= 1) t = 0;
    playing = true;
    last = performance.now();
    render();
    requestAnimationFrame(tick);
  }

  let touched = false;
  play.addEventListener('click', () => {
    touched = true;
    if (playing) { playing = false; render(); } else start();
  });
  range.addEventListener('input', () => {
    touched = true;
    playing = false;
    t = range.value / 1000;
    render();
  });

  root.querySelector('#run-controls').hidden = false;
  render();

  // Play once when it comes into view, unless the visitor prefers less motion
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    if (!touched) start();
  }, { threshold: 0.45 });
  io.observe(root);
}

// Pricing page: vehicles slider that points at the right plan
(function initPlanFinder() {
  const range = document.getElementById('plan-vehicles');
  if (!range) return;

  const out = document.getElementById('plan-count');
  const result = document.getElementById('plan-result');
  const sw = document.getElementById('billing-switch');
  const cards = [...document.querySelectorAll('.pricing-grid [data-plan-max]')];

  function render() {
    const n = Number(range.value);
    const card = cards.find((c) => n <= Number(c.dataset.planMax));
    const annual = sw.getAttribute('aria-checked') === 'true';
    const amount = card.querySelector('.amt');
    const price = annual ? amount.dataset.annual : amount.dataset.monthly;
    const each = Math.round(Number(price.replace(/\D/g, '')) / n).toLocaleString('en-US');
    const name = card.querySelector('h3').textContent;

    cards.forEach((c) => c.classList.toggle('is-match', c === card));
    out.textContent = n;
    range.setAttribute('aria-valuetext', `${n} ${n === 1 ? 'vehicle' : 'vehicles'}, ${name} plan`);
    const extra = name === 'Bakkie' ? ' Want live tracking? That starts on Fleet.' : '';
    result.innerHTML = `<strong>${name}</strong> covers you at ${price} a month${annual ? ', billed yearly' : ''}.${n > 1 ? ` That is about R${each} a vehicle.` : ''}${extra}`;
  }

  range.addEventListener('input', render);
  sw.addEventListener('click', render);
  document.querySelectorAll('.billing-label').forEach((l) => l.addEventListener('click', render));
  render();
})();

// Highlight the current nav link on the media page
(function initActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a[data-page]').forEach((a) => {
    if (a.dataset.page === path) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
  });
})();
