/* Drummer in the Kitchen – Seiten-Skript (ohne externe Bibliotheken) */
(function () {
  'use strict';

  /* ---------- Navigation ---------- */
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    nav.classList.toggle('is-open', open);
    if (header) header.classList.toggle('is-solid', open || window.scrollY > 40);
  }
  if (toggle) {
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  }

  // Header wird beim Scrollen hell
  function onScroll() {
    if (!header || header.classList.contains('always-solid')) return;
    const open = nav && nav.classList.contains('is-open');
    header.classList.toggle('is-solid', open || window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Einblenden beim Scrollen ---------- */
  const revealObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    : null;
  function initReveal(root) {
    root.querySelectorAll('.reveal:not(.is-visible)').forEach(x => {
      if (revealObserver) revealObserver.observe(x); else x.classList.add('is-visible');
    });
  }
  initReveal(document);

  /* ---------- Zwei-Klick-Lösung für YouTube & Google Kalender ----------
     Externe Inhalte werden erst nach einem Klick geladen (Datenschutz). */
  function initEmbeds(root) {
  root.querySelectorAll('.embed:not([data-ready])').forEach(box => {
    box.dataset.ready = '1';
    const yt = box.dataset.youtube;
    const src = yt
      ? 'https://www.youtube-nocookie.com/embed/' + yt + '?autoplay=1&rel=0'
      : box.dataset.iframe;
    const provider = yt ? 'YouTube' : (box.dataset.provider || 'einem externen Anbieter');
    const icon = box.dataset.icon === 'calendar' ? '#i-calendar' : '#i-play';
    const label = yt ? 'Video abspielen' : 'Kalender laden';

    box.innerHTML =
      '<div class="embed-consent">' +
        '<button class="play" type="button" aria-label="' + label + ': ' + (box.dataset.title || '') + '">' +
          '<svg aria-hidden="true"><use href="' + icon + '"/></svg>' +
        '</button>' +
        '<span class="title">' + (box.dataset.title || '') + '</span>' +
        '<small>Mit dem Klick wird ein Video von ' + provider + ' geladen. Dabei werden Daten an Google übertragen. ' +
        '<a href="datenschutz.html#externe-inhalte">Mehr erfahren</a></small>' +
      '</div>';

    box.querySelector('.play').addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = src;
      iframe.title = box.dataset.title || provider;
      iframe.loading = 'lazy';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      box.innerHTML = '';
      box.appendChild(iframe);
    });
  });
  }

  /* ---------- Bandmitglieder-Pop-up ---------- */
  const memberDialog = document.getElementById('member-dialog');
  function openMember(m) {
    if (!memberDialog || typeof memberDialog.showModal !== 'function') return;
    const img = memberDialog.querySelector('img');
    img.src = m.bild; img.alt = m.name;
    const txt = memberDialog.querySelector('.txt');
    txt.innerHTML = '';
    txt.appendChild(el('p', 'card-meta', m.instrument));
    txt.appendChild(el('h3', '', m.name));
    paragraphs(m.text).forEach(p => txt.appendChild(p));
    if (m.link) {
      const a = el('a', 'btn btn-primary', 'Mehr erfahren →');
      a.href = m.link;
      txt.appendChild(a);
    }
    memberDialog.showModal();
  }

  /* ---------- Galerie-Lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  let galleryItems = [];
  let current = 0;
  function showImage(i) {
    current = (i + galleryItems.length) % galleryItems.length;
    const g = galleryItems[current];
    const big = lightbox.querySelector('img');
    big.src = g.bild; big.alt = g.beschreibung || '';
    lightbox.querySelector('figcaption').textContent = g.beschreibung || '';
  }
  if (lightbox) {
    lightbox.querySelector('.prev').addEventListener('click', () => showImage(current - 1));
    lightbox.querySelector('.next').addEventListener('click', () => showImage(current + 1));
    lightbox.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') showImage(current - 1);
      if (e.key === 'ArrowRight') showImage(current + 1);
    });
  }

  // Dialoge: Schließen-Button und Klick auf den Hintergrund
  document.querySelectorAll('dialog').forEach(d => {
    d.querySelector('.dialog-close').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
  });

  /* ---------- Kontaktformular -> E-Mail-Programm ---------- */
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const f = new FormData(form);
      const date = f.get('date')
        ? new Date(f.get('date')).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
        : '';
      const subject = f.get('topic') + (date ? ' am ' + date : '') + ' – ' + f.get('name');
      const body = f.get('message') + '\n\n' + (date ? 'Datum: ' + date + '\n' : '') + 'Viele Grüße\n' + f.get('name');
      window.location.href = 'mailto:ditk.kontakt@gmail.com?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
    });
  }


  /* ==========================================================
     Inhalte aus den Dateien im Ordner content/ laden.
     Diese Dateien werden mit Pages CMS bearbeitet.
     ========================================================== */
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function paragraphs(text) {
    return String(text || '').split(/\n\s*\n/).filter(t => t.trim()).map(t => el('p', '', t.trim()));
  }
  function parseDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  const fmtMonth = d => d.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
  function youtubeId(v) {
    v = String(v || '').trim();
    const m = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(v) ? v : '');
  }
  function img(src, alt, cls) {
    const i = el('img', cls);
    i.src = src; i.alt = alt || ''; i.loading = 'lazy';
    return i;
  }

  // Zeigt nur die ersten `n` Kinder und einen Button für den Rest
  function showMore(box, n, label) {
    const items = Array.from(box.children);
    if (items.length <= n) return;
    items.slice(n).forEach(x => { x.hidden = true; });
    const wrap = el('div', 'more-wrap');
    const btn = el('button', 'btn btn-outline', label + ' (' + (items.length - n) + ')');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      items.slice(n).forEach(x => { x.hidden = false; });
      initReveal(box);
      wrap.remove();
    });
    wrap.appendChild(btn);
    box.after(wrap);
  }

  const renderers = {
    news(list, box) {
      list.slice().sort((a, b) => String(b.datum).localeCompare(String(a.datum))).forEach(n => {
        const card = el('article', 'card reveal');
        if (n.bild) card.appendChild(img(n.bild, n.bild_text || n.titel, 'card-media'));
        else {
          const ph = el('div', 'card-media placeholder');
          ph.innerHTML = '<svg aria-hidden="true"><use href="#i-note"/></svg>';
          card.appendChild(ph);
        }
        const body = el('div', 'card-body');
        const d = parseDate(n.datum);
        if (n.datum_text) body.appendChild(el('span', 'card-meta', n.datum_text));
        else if (d) body.appendChild(el('span', 'card-meta', fmtMonth(d)));
        body.appendChild(el('h3', '', n.titel));
        paragraphs(n.text).forEach(p => body.appendChild(p));
        if (n.link) {
          const p = el('p'); const a = el('a', '', (n.link_text || 'Mehr erfahren') + ' →');
          a.href = n.link;
          if (/^https?:/.test(n.link)) { a.target = '_blank'; a.rel = 'noopener'; }
          p.appendChild(a); body.appendChild(p);
        }
        card.appendChild(body);
        box.appendChild(card);
      });
      showMore(box, 9, 'Vergangenes anzeigen');
    },

    band(list, box) {
      list.forEach(m => {
        const b = el('button', 'member reveal');
        b.type = 'button';
        const fig = el('figure'); fig.appendChild(img(m.bild, m.name)); b.appendChild(fig);
        const info = el('div', 'member-info');
        info.appendChild(el('strong', '', m.name));
        info.appendChild(el('small', '', m.instrument));
        b.appendChild(info);
        b.addEventListener('click', () => openMember(m));
        box.appendChild(b);
      });
    },

    videos(list, box) {
      list.forEach(v => {
        const id = youtubeId(v.youtube);
        if (!id) return;
        const art = el('article', 'video reveal');
        const emb = el('div', 'embed');
        emb.dataset.youtube = id; emb.dataset.title = v.titel || '';
        art.appendChild(emb);
        const t = el('div');
        if (v.info) t.appendChild(el('span', 'card-meta', v.info));
        t.appendChild(el('h3', '', v.titel));
        paragraphs(v.text).forEach(p => t.appendChild(p));
        art.appendChild(t);
        box.appendChild(art);
      });
      initEmbeds(box);
      showMore(box, 4, 'Weitere Videos anzeigen');
    },

    termine(list, box) {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const upcoming = list
        .map(t => Object.assign({}, t, { d: parseDate(t.datum) }))
        .filter(t => t.d && t.d >= today)
        .sort((a, b) => a.d - b.d);
      if (!upcoming.length) {
        box.appendChild(el('li', 'gig-empty', 'Gerade stehen keine öffentlichen Auftritte an. Wollt ihr uns buchen? Schreibt uns!'));
        return;
      }
      upcoming.forEach(t => {
        const li = el('li', 'gig reveal');
        const date = el('div', 'gig-date');
        date.appendChild(el('strong', '', String(t.d.getDate())));
        date.appendChild(el('span', '', t.d.toLocaleDateString('de-DE', { month: 'short', year: 'numeric' })));
        li.appendChild(date);
        const info = el('div');
        info.appendChild(el('h3', '', t.titel));
        const meta = [t.uhrzeit ? t.uhrzeit + ' Uhr' : '', t.ort].filter(Boolean).join(' · ');
        if (meta) info.appendChild(el('p', 'gig-meta', meta));
        paragraphs(t.text).forEach(p => info.appendChild(p));
        li.appendChild(info);
        box.appendChild(li);
      });
    },

    galerie(list, box) {
      galleryItems = list.filter(g => g.bild);
      const albums = [];
      galleryItems.forEach((g, i) => {
        const name = g.album || 'Weitere Fotos';
        let a = albums.find(x => x.name === name);
        if (!a) { a = { name, items: [] }; albums.push(a); }
        a.items.push([g, i]);
      });
      albums.forEach((a, ai) => {
        const sec = el('section', 'album reveal');
        const head = el('div', 'album-head');
        head.appendChild(el('h3', '', a.name));
        head.appendChild(el('span', 'album-count', a.items.length + (a.items.length === 1 ? ' Foto' : ' Fotos')));
        sec.appendChild(head);
        const grid = el('div', 'gallery');
        a.items.forEach(([g, i]) => {
          const b = el('button');
          b.type = 'button';
          if (g.groesse === 'groß') b.className = 'wide tall';
          if (g.groesse === 'breit') b.className = 'wide';
          b.setAttribute('aria-label', 'Bild vergrößern: ' + (g.beschreibung || a.name));
          b.appendChild(img(g.bild, g.beschreibung || a.name));
          b.addEventListener('click', () => {
            if (!lightbox || typeof lightbox.showModal !== 'function') return;
            showImage(i); lightbox.showModal();
          });
          grid.appendChild(b);
        });
        sec.appendChild(grid);
        box.appendChild(sec);
        showMore(grid, 8, 'Alle Fotos anzeigen');
      });
      showMore(box, 4, 'Ältere Alben anzeigen');
    },

    'linke-saiten'(list, box) {
      const groups = [];
      list.forEach(it => {
        const k = it.kategorie || 'Sonstiges';
        let g = groups.find(x => x.name === k);
        if (!g) { g = { name: k, items: [] }; groups.push(g); }
        g.items.push(it);
      });
      galleryItems = list.filter(x => x.bild).map(x => ({ bild: x.bild, beschreibung: x.name }));
      groups.forEach(g => {
        const sec = el('section', 'inst-group');
        sec.appendChild(el('h2', '', g.name));
        const grid = el('div', 'inst-grid');
        g.items.forEach(it => {
          const card = el('article', 'card inst reveal');
          if (it.bild) {
            const b = el('button', 'inst-img');
            b.type = 'button';
            b.setAttribute('aria-label', 'Bild vergrößern: ' + it.name);
            b.appendChild(img(it.bild, it.name, 'card-media'));
            const idx = galleryItems.findIndex(x => x.bild === it.bild);
            b.addEventListener('click', () => {
              if (!lightbox || typeof lightbox.showModal !== 'function') return;
              showImage(idx); lightbox.showModal();
            });
            card.appendChild(b);
          }
          const body = el('div', 'card-body');
          body.appendChild(el('h3', '', it.name));
          paragraphs(it.text).forEach(p => body.appendChild(p));
          card.appendChild(body);
          grid.appendChild(card);
        });
        sec.appendChild(grid);
        box.appendChild(sec);
      });
    }
  };

  initEmbeds(document);

  document.querySelectorAll('[data-list]').forEach(box => {
    const name = box.dataset.list;
    fetch('content/' + name + '.json', { cache: 'no-cache' })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(data => { renderers[name](Array.isArray(data) ? data : [], box); initReveal(box); })
      .catch(() => {
        box.appendChild(el('p', 'load-error',
          'Inhalte konnten nicht geladen werden. (Hinweis: Direkt per Doppelklick geöffnet funktioniert das nicht, die Seite muss über einen Webserver laufen.)'));
      });
  });

  /* ---------- Aktuelles Jahr im Footer ---------- */
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
})();
