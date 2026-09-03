/* ============================================================
   Touch by Laura — shared behaviour. Vanilla JS, no libraries.
   ============================================================ */
(function () {
  'use strict';

  /* Verified from her Google Business listing (0715 695871) and the booking
     address she gives herself in her TikTok bio. Both live in one place so
     there is exactly one line to change if either ever moves. */
  var BIZ = {
    tel: '+254715695871',
    telDisplay: '0715 695871',
    wa: '254715695871',
    email: 'touchbylaurake@gmail.com'
  };

  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------- splash ---------------- */
  var splash = $('.splash');
  if (splash) {
    var kill = function () {
      splash.setAttribute('data-done', '1');
      setTimeout(function () { splash.remove(); }, 700);
    };
    window.addEventListener('load', function () { setTimeout(kill, RM ? 100 : 720); });
    setTimeout(kill, 3200); // never let it trap anyone
  }
  requestAnimationFrame(function () { document.body.classList.add('ready'); });

  /* ---------------- smart sticky header ---------------- */
  var hdr = $('.hdr');
  if (hdr) {
    var last = window.pageYOffset, tick = false;
    var onScroll = function () {
      var y = Math.max(0, window.pageYOffset);
      hdr.setAttribute('data-top', y < 40 ? '1' : '0');
      // hide going down, reappear on any upward scroll from anywhere
      if (y > last && y > 220) hdr.setAttribute('data-hide', '1');
      else if (y < last - 4) hdr.setAttribute('data-hide', '0');
      last = y; tick = false;
    };
    window.addEventListener('scroll', function () {
      if (!tick) { tick = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();
  }

  /* ---------------- mobile drawer ---------------- */
  var burger = $('.burger'), drawer = $('.drawer');
  if (burger && drawer) {
    var setDrawer = function (open) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.setAttribute('data-open', open ? '1' : '0');
      document.body.classList.toggle('lock', open);
      if (open) hdr && hdr.setAttribute('data-hide', '0');
    };
    burger.addEventListener('click', function () {
      setDrawer(burger.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false); });
    window.addEventListener('resize', function () { if (innerWidth > 940) setDrawer(false); });
  }

  /* ---------------- scroll reveal + brow draw ---------------- */
  var revs = $$('.rv'), brows = $$('.brow');
  brows.forEach(function (b) {
    var p = $('path', b);
    if (p && p.getTotalLength) {
      var L = Math.ceil(p.getTotalLength());
      b.style.setProperty('--len', L);
    }
  });
  if (RM) {
    revs.forEach(function (n) { n.classList.add('on'); });
    brows.forEach(function (n) { n.classList.add('on'); });
  } else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -9% 0px', threshold: 0.08 });
    revs.concat(brows).forEach(function (n) { io.observe(n); });
  } else {
    revs.forEach(function (n) { n.classList.add('on'); });
    brows.forEach(function (n) { n.classList.add('on'); });
  }

  /* ---------------- reels: autoplay in view + brand sound toggle ---------------- */
  var reels = $$('.reel');
  if (reels.length) {
    reels.forEach(function (r) {
      var v = $('video', r), snd = $('.reel__btn', r), play = $('.reel__play', r);
      if (!v) return;
      var manual = r.hasAttribute('data-manual');

      if (snd) {
        snd.addEventListener('click', function () {
          var on = v.muted;                       // about to unmute?
          if (on) {                                // only one reel with sound at a time
            reels.forEach(function (o) {
              var ov = $('video', o), ob = $('.reel__btn', o);
              if (ov && ov !== v) { ov.muted = true; if (ob) { ob.setAttribute('aria-pressed', 'false'); ob.setAttribute('aria-label', 'Unmute video'); paintSnd(ob, true); } }
            });
          }
          v.muted = !on;
          snd.setAttribute('aria-pressed', v.muted ? 'false' : 'true');
          snd.setAttribute('aria-label', v.muted ? 'Unmute video' : 'Mute video');
          paintSnd(snd, v.muted);
          if (!v.muted && v.paused) v.play().catch(function () { });
        });
      }
      if (play) {
        play.addEventListener('click', function () {
          play.hidden = true;
          v.muted = false;
          if (snd) { snd.setAttribute('aria-pressed', 'true'); snd.setAttribute('aria-label', 'Mute video'); paintSnd(snd, false); }
          v.play().catch(function () { });
        });
      }
      if (!manual && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) { v.play().catch(function () { }); }
            else { v.pause(); }
          });
        }, { threshold: 0.4 }).observe(r);
      }
    });
  }
  function paintSnd(btn, muted) {
    btn.innerHTML = muted
      ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z"/><path d="M16.5 8.5 21 13m0-4.5L16.5 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z"/><path d="M15.2 8.6a4.5 4.5 0 0 1 0 6.8M17.8 6a8 8 0 0 1 0 12" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none"/></svg>';
  }
  $$('.reel__btn').forEach(function (b) { paintSnd(b, true); });

  /* ---------------- lightbox ---------------- */
  var lb = $('.lb');
  if (lb) {
    var items = [], idx = 0;
    var lbImg = $('.lb__stage img', lb), lbCap = $('.lb__cap', lb), lbCount = $('.lb__count', lb);
    var lastFocus = null;

    var collect = function () {
      items = $$('[data-lb]');
      items.forEach(function (el, i) {
        if (el.__bound) return;
        el.__bound = 1;
        el.addEventListener('click', function () { open(items.indexOf(el)); });
      });
    };
    var show = function (i) {
      idx = (i + items.length) % items.length;
      var el = items[idx];
      lbImg.classList.remove('swap');
      void lbImg.offsetWidth;
      lbImg.classList.add('swap');
      lbImg.src = el.getAttribute('data-full');
      lbImg.alt = el.getAttribute('data-alt') || '';
      lbCap.textContent = el.getAttribute('data-cap') || '';
      lbCount.textContent = (idx + 1) + ' / ' + items.length;
      // warm the neighbours so prev/next feel instant
      [items[(idx + 1) % items.length], items[(idx - 1 + items.length) % items.length]]
        .forEach(function (n) { if (n) { var p = new Image(); p.src = n.getAttribute('data-full'); } });
    };
    var open = function (i) {
      lastFocus = document.activeElement;
      lb.setAttribute('data-open', '1');
      document.body.classList.add('lock');
      show(i);
      $('.lb__x', lb).focus();
    };
    var close = function () {
      lb.setAttribute('data-open', '0');
      document.body.classList.remove('lock');
      lbImg.removeAttribute('src');
      if (lastFocus) lastFocus.focus();
    };
    collect();
    $('.lb__x', lb).addEventListener('click', close);
    $('[data-p]', lb).addEventListener('click', function () { show(idx - 1); });
    $('[data-n]', lb).addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.classList.contains('lb__stage')) close();
    });
    window.addEventListener('keydown', function (e) {
      if (lb.getAttribute('data-open') !== '1') return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
    // swipe
    var sx = 0, sy = 0;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* ---------------- about: interactive portrait stack ---------------- */
  var stack = $('.stack');
  if (stack) {
    var cards = $$('.stack__c', stack), cap = $('.stack__cap', stack), n = cards.length;
    var front = 0;
    var paint = function () {
      cards.forEach(function (c, i) {
        var pos = (i - front + n) % n;
        c.setAttribute('data-pos', String(pos));
        // no aria-hidden: these stay focusable, and hiding a focusable node breaks AT
        c.setAttribute('aria-current', pos === 0 ? 'true' : 'false');
        c.tabIndex = 0;
      });
      var f = cards[front];
      cap.innerHTML = '<b>' + f.getAttribute('data-t') + '</b> &nbsp;<span>' + f.getAttribute('data-s') + '</span>';
    };
    var go = function (i) { front = (i + n) % n; paint(); };
    cards.forEach(function (c, i) {
      c.addEventListener('click', function () { go(i === front ? front + 1 : i); });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i === front ? front + 1 : i); }
        if (e.key === 'ArrowRight') { e.preventDefault(); go(front + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(front - 1); }
      });
    });
    // the front card overlaps the centre of the side cards, so tapping a card alone
    // is not a reliable hit target — these controls always work
    var nav = document.querySelector('.stack__nav');
    if (nav) {
      nav.querySelector('[data-sp]').addEventListener('click', function () { go(front - 1); });
      nav.querySelector('[data-sn]').addEventListener('click', function () { go(front + 1); });
    }
    var dx0 = null;
    stack.addEventListener('touchstart', function (e) { dx0 = e.touches[0].clientX; }, { passive: true });
    stack.addEventListener('touchend', function (e) {
      if (dx0 === null) return;
      var d = e.changedTouches[0].clientX - dx0;
      if (Math.abs(d) > 45) go(front + (d < 0 ? 1 : -1));
      dx0 = null;
    }, { passive: true });
    paint();
  }

  /* ---------------- booking wizard ---------------- */
  var book = $('.book');
  if (book) {
    var SERVICES = {
      'Bridal': ['Bridal makeup', 'Bridal hair & styling', 'Full bridal package (hair + makeup)', 'Bridal party (bridesmaids / mum)', 'Trial session before the day', 'Not sure yet — please advise'],
      'Event or celebration': ['Full glam', 'Soft / natural glam', 'Hair styling', 'Lash application', 'Nails', 'Not sure yet — please advise'],
      'Photoshoot or production': ['Editorial / campaign makeup', 'Photography & production makeup', 'Special effects (SPX)', 'Neon / UV body art', 'Hair styling', 'Not sure yet — please advise'],
      'Makeup class or mentoring': ['One-on-one mentoring', 'Group class', 'Bridal masterclass', 'Beginner course', 'Not sure yet — please advise']
    };

    var state = { occasion: '', service: [], party: '', date: '', time: '', place: '', venue: '', name: '', phone: '', notes: '', channel: 'WhatsApp' };
    var steps = $$('.step', book), bar = $$('.book__bar div'), fill = $('.book__bar i');
    var cur = 0;

    try { var saved = JSON.parse(localStorage.getItem('tbl_booking') || '{}'); Object.keys(saved).forEach(function (k) { if (k in state) state[k] = saved[k]; }); } catch (e) { }
    var save = function () { try { localStorage.setItem('tbl_booking', JSON.stringify(state)); } catch (e) { } };

    var dateEl = $('#bk-date');
    if (dateEl) {
      var t = new Date(); t.setHours(0, 0, 0, 0);
      dateEl.min = t.toISOString().slice(0, 10);
    }

    /* --- render service chips for the chosen occasion --- */
    var svcWrap = $('#bk-services'), svcField = $('#bk-service-field'), partyField = $('#bk-party-field');
    function renderServices() {
      var list = SERVICES[state.occasion] || [];
      svcWrap.innerHTML = '';
      list.forEach(function (s) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'chip'; b.textContent = s;
        b.setAttribute('aria-pressed', state.service.indexOf(s) > -1 ? 'true' : 'false');
        b.addEventListener('click', function () {
          var i = state.service.indexOf(s);
          if (i > -1) state.service.splice(i, 1); else state.service.push(s);
          b.setAttribute('aria-pressed', i > -1 ? 'false' : 'true');
          save(); paint();
        });
        svcWrap.appendChild(b);
      });
      svcField.hidden = !state.occasion;
      partyField.hidden = state.occasion !== 'Bridal';
    }

    /* --- generic chip / option groups --- */
    $$('[data-group]', book).forEach(function (b) {
      var g = b.getAttribute('data-group'), v = b.getAttribute('data-value') || b.textContent.trim();
      if (state[g] === v) b.setAttribute('aria-pressed', 'true');
      b.addEventListener('click', function () {
        state[g] = v;
        $$('[data-group="' + g + '"]', book).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        if (g === 'occasion') { state.service = []; renderServices(); }
        if (g === 'place') { $('#bk-venue-field').hidden = v.indexOf('come to') === -1; }
        save(); paint();
      });
    });

    /* --- free text fields --- */
    [['#bk-date', 'date'], ['#bk-venue', 'venue'], ['#bk-name', 'name'], ['#bk-phone', 'phone'], ['#bk-notes', 'notes']].forEach(function (p) {
      var el = $(p[0]); if (!el) return;
      if (state[p[1]]) el.value = state[p[1]];
      el.addEventListener('input', function () { state[p[1]] = el.value.trim(); save(); paint(); });
    });

    /* --- channel toggle --- */
    $$('[data-chan]', book).forEach(function (b) {
      b.addEventListener('click', function () {
        state.channel = b.getAttribute('data-chan');
        $$('[data-chan]', book).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        save(); paint();
      });
    });

    function niceDate(iso) {
      if (!iso) return '';
      var d = new Date(iso + 'T00:00:00');
      if (isNaN(d)) return iso;
      var s = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      var days = Math.round((d - new Date().setHours(0, 0, 0, 0)) / 86400000);
      if (days === 0) return s + ' (today)';
      if (days === 1) return s + ' (tomorrow)';
      if (days > 1) return s + ' (' + days + ' days away)';
      return s;
    }

    function message() {
      var L = [];
      L.push('Hi Laura — I would like to book Touch by Laura.');
      L.push('');
      if (state.occasion) L.push('Occasion: ' + state.occasion);
      if (state.service.length) L.push('Looking for: ' + state.service.join(', '));
      if (state.party && state.occasion === 'Bridal') L.push('Party size: ' + state.party);
      if (state.date) L.push('Preferred date: ' + niceDate(state.date));
      if (state.time) L.push('Preferred time: ' + state.time);
      if (state.place) L.push('Location: ' + state.place);
      if (state.venue) L.push('Venue / area: ' + state.venue);
      L.push('');
      if (state.name) L.push('Name: ' + state.name);
      if (state.phone) L.push('Phone: ' + state.phone);
      if (state.notes) L.push('Notes: ' + state.notes);
      L.push('');
      L.push('(Sent from the Touch by Laura website)');
      return L.join('\n');
    }

    var prev = $('.preview pre');
    function paint() {
      if (fill) fill.style.transform = 'translateX(' + (cur * 100) + '%)';
      bar.forEach(function (d, i) { if (i <= cur) d.setAttribute('data-on', '1'); else d.removeAttribute('data-on'); });
      steps.forEach(function (s, i) { s.classList.toggle('on', i === cur); });
      var set = function (id, v) { var e = $(id); if (e) e.textContent = v || '—'; };
      set('#s-occasion', state.occasion);
      set('#s-service', state.service.join(', '));
      set('#s-when', [niceDate(state.date), state.time].filter(Boolean).join(' · '));
      set('#s-place', [state.place, state.venue].filter(Boolean).join(' — '));
      if (prev) prev.textContent = message();
      var send = $('#bk-send');
      if (send) {
        send.innerHTML = (state.channel === 'WhatsApp')
          ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.46 0 9.92-4.45 9.92-9.91C21.96 6.45 17.5 2 12.04 2Zm5.8 14.16c-.24.68-1.42 1.32-1.95 1.36-.5.04-.97.22-3.28-.68-2.77-1.09-4.51-3.93-4.65-4.11-.13-.18-1.1-1.46-1.1-2.79 0-1.33.7-1.98.95-2.25.24-.27.53-.34.71-.34.18 0 .35 0 .51.01.16.01.38-.06.6.46.23.55.77 1.89.84 2.03.07.14.11.3.02.48-.09.18-.14.29-.27.45-.13.16-.28.35-.4.47-.13.13-.27.28-.12.55.15.27.66 1.09 1.42 1.76.97.87 1.79 1.14 2.06 1.27.27.14.42.11.58-.07.16-.18.67-.78.85-1.05.18-.27.36-.22.6-.13.24.09 1.55.73 1.81.86.27.13.45.2.51.31.07.11.07.63-.17 1.31Z"/></svg> Send on WhatsApp'
          : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3 6.5 9 6 9-6"/></svg> Send by email';
      }
    }

    function fail(step, msg) {
      var e = $('.err', steps[step]);
      if (e) { e.textContent = msg; }
      return false;
    }
    function clearErr(step) { var e = $('.err', steps[step]); if (e) e.textContent = ''; }

    function valid(step) {
      clearErr(step);
      if (step === 0) {
        if (!state.occasion) return fail(0, 'Pick what the booking is for.');
        if (!state.service.length) return fail(0, 'Choose at least one service — or "Not sure yet".');
      }
      if (step === 1) {
        if (!state.date) return fail(1, 'Please choose a date.');
        if (!state.time) return fail(1, 'Please choose a time that suits you.');
      }
      if (step === 2) {
        if (!state.place) return fail(2, 'Let Laura know where the session should happen.');
        if (state.place.indexOf('come to') > -1 && !state.venue) return fail(2, 'Add the venue or area so Laura can plan travel.');
      }
      if (step === 3) {
        if (!state.name || state.name.length < 2) return fail(3, 'Please add your name.');
      }
      return true;
    }

    $$('[data-next]', book).forEach(function (b) {
      b.addEventListener('click', function () {
        if (!valid(cur)) return;
        steps[cur].classList.remove('back');
        cur = Math.min(cur + 1, steps.length - 1);
        paint();
        book.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
      });
    });
    $$('[data-back]', book).forEach(function (b) {
      b.addEventListener('click', function () {
        clearErr(cur);
        cur = Math.max(cur - 1, 0);
        steps[cur].classList.add('back');
        paint();
        book.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
      });
    });
    bar.forEach(function (d, i) {
      d.addEventListener('click', function () { if (i < cur) { cur = i; paint(); } });
      d.style.cursor = 'pointer';
    });

    var copyBtn = $('.copy');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var txt = message();
        var done = function () { copyBtn.textContent = 'Copied ✓'; setTimeout(function () { copyBtn.textContent = 'Copy text'; }, 1800); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done);
        else { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { } ta.remove(); done(); }
      });
    }

    var sendBtn = $('#bk-send');
    if (sendBtn) {
      sendBtn.addEventListener('click', function () {
        if (!valid(3)) return;
        var body = message(), url;
        if (state.channel === 'WhatsApp') {
          url = 'https://wa.me/' + BIZ.wa + '?text=' + encodeURIComponent(body);
        } else {
          var subj = 'Booking request — ' + (state.occasion || 'Touch by Laura') + (state.date ? ' — ' + state.date : '');
          url = 'mailto:' + BIZ.email + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
        }
        window.open(url, '_blank', 'noopener');
        cur = 4; paint();
        try { localStorage.removeItem('tbl_booking'); } catch (e) { }
      });
    }

    /* deep link from the services page: contact.html?service=Bridal%20makeup */
    var qs = new URLSearchParams(location.search);
    var wanted = qs.get('service'), occ = qs.get('for');
    if (occ && SERVICES[occ]) state.occasion = occ;
    if (!state.occasion && wanted) {
      Object.keys(SERVICES).forEach(function (k) { if (SERVICES[k].indexOf(wanted) > -1 && !state.occasion) state.occasion = k; });
    }
    if (state.occasion) {
      $$('[data-group="occasion"]', book).forEach(function (o) {
        o.setAttribute('aria-pressed', o.getAttribute('data-value') === state.occasion ? 'true' : 'false');
      });
    }
    if (wanted && state.occasion && SERVICES[state.occasion].indexOf(wanted) > -1 && state.service.indexOf(wanted) === -1) {
      state.service.push(wanted);
    }
    renderServices();
    if (state.place) $('#bk-venue-field').hidden = state.place.indexOf('come to') === -1;
    $$('[data-chan]', book).forEach(function (o) { o.setAttribute('aria-pressed', o.getAttribute('data-chan') === state.channel ? 'true' : 'false'); });
    paint();
  }

  /* ---------------- year ---------------- */
  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
})();
