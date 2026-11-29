/**
 * fork-report/fork-report.js — the fork's "Something wrong?" bubble (it can be
 * dragged anywhere in the window; its place is kept in tigertag.forkReport.pos).
 *
 * A round button at the bottom right of the window opens a small card: the
 * tester describes the problem, may give a Discord name, may attach a capture of
 * the window (taken with the card and the bubble hidden), and presses Send. The
 * main process (main.js `forkReport:send`) posts it to the fork's Discord
 * channel through a webhook, with the app version, the system and the last lines
 * of the log (scrubbed of e-mails, IPs and keys).
 *
 * Why not the "Bug or idea?" card (renderer/report): that one files issues on
 * the OFFICIAL project's tracker, which must not receive reports about this
 * unofficial fork.
 *
 * Shown only in the desktop app and only when the build carries a webhook
 * (`forkReport.available()`); otherwise nothing is added to the page. The draft
 * (text, name, capture) survives closing the card until it is sent.
 *
 * Public API: initForkReport({ t })
 */

const NAME_KEY = 'tigertag.forkReport.name';   // the Discord name last typed (per device)

let _t = k => k;
let _bubble, _card, _text, _name, _shotRow, _shotImg, _shotTake, _status, _sendBtn;
let _image = null;     // JPEG data URL of the capture, or null
let _busy = false;

const $el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

const BUG_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5.5V4h6v1.5"/><rect x="6.5" y="6" width="11" height="13" rx="5.5"/><path d="M12 10v6M3 13h3.5M17.5 13H21M4.5 8l2 2M19.5 8l-2 2M4.5 18l2-2M19.5 18l-2-2"/></svg>';

// data-i18n / data-i18n-placeholder: applyTranslations() (inventory.js) redraws
// them when the language changes.
function _i18n(el, key) { el.dataset.i18n = key; el.textContent = _t(key); }
function _i18nPh(el, key) { el.dataset.i18nPlaceholder = key; el.placeholder = _t(key); }

function _setStatus(msg, kind) {
  _status.textContent = msg || '';
  _status.className = 'fr-status' + (kind ? ` fr-status--${kind}` : '');
}

// ── Moving the bubble ────────────────────────────────────────────────────────
// Dragged anywhere in the window (it may cover something), its place kept as its
// distance from the bottom-right corner (POS_KEY), pulled back inside the window
// when that shrinks. The card opens beside it: above when the bubble sits in the
// lower half, below otherwise, its right edge on the bubble's, never off screen.
const POS_KEY = 'tigertag.forkReport.pos';
const EDGE = 8, DRAG_PX = 5;
let _pos = null, _dragged = false;
function _place() {
  if (!_bubble) return;
  const w = _bubble.offsetWidth, h = _bubble.offsetHeight;
  const vw = window.innerWidth, vh = window.innerHeight;
  if (_pos) {
    _pos.right = Math.min(Math.max(EDGE, _pos.right), Math.max(EDGE, vw - w - EDGE));
    _pos.bottom = Math.min(Math.max(EDGE, _pos.bottom), Math.max(EDGE, vh - h - EDGE));
    _bubble.style.right = _pos.right + 'px';
    _bubble.style.bottom = _pos.bottom + 'px';
  }
  if (!_card) return;
  const r = _bubble.getBoundingClientRect();
  const cw = Math.min(320, vw - 2 * EDGE);
  const right = Math.min(Math.max(EDGE, vw - r.right), vw - cw - EDGE);
  _card.style.right = right + 'px';
  if (r.top + h / 2 > vh / 2) { _card.style.bottom = (vh - r.top + 12) + 'px'; _card.style.top = ''; _card.style.transformOrigin = 'bottom right'; }
  else { _card.style.top = (r.bottom + 12) + 'px'; _card.style.bottom = ''; _card.style.transformOrigin = 'top right'; }
}
function _dragStart(e) {
  if (e.button !== 0) return;
  const r = _bubble.getBoundingClientRect();
  const x0 = e.clientX, y0 = e.clientY;
  const right0 = window.innerWidth - r.right, bottom0 = window.innerHeight - r.bottom;
  let moving = false;
  const move = m => {
    const dx = m.clientX - x0, dy = m.clientY - y0;
    if (!moving && Math.hypot(dx, dy) < DRAG_PX) return;
    if (!moving) { moving = true; _bubble.setPointerCapture?.(e.pointerId); _bubble.classList.add('is-dragging'); }
    _pos = { right: right0 - dx, bottom: bottom0 - dy };
    _place();
  };
  const up = () => {
    _bubble.removeEventListener('pointermove', move);
    _bubble.removeEventListener('pointerup', up);
    _bubble.removeEventListener('pointercancel', up);
    if (!moving) return;
    _dragged = true;   // the click that follows a drag is not a click
    _bubble.classList.remove('is-dragging');
    try { localStorage.setItem(POS_KEY, JSON.stringify(_pos)); } catch { /* private mode */ }
  };
  _bubble.addEventListener('pointermove', move);
  _bubble.addEventListener('pointerup', up);
  _bubble.addEventListener('pointercancel', up);
}

function _open() {
  _place();
  _card.hidden = false;
  requestAnimationFrame(() => _card.classList.add('open'));
  _bubble.setAttribute('aria-expanded', 'true');
  setTimeout(() => _text.focus(), 60);
}
function _close() {
  _card.classList.remove('open');
  _bubble.setAttribute('aria-expanded', 'false');
  setTimeout(() => { if (!_card.classList.contains('open')) _card.hidden = true; }, 180);
}
const _isOpen = () => _card.classList.contains('open');

function _showShot() {
  _shotRow.classList.toggle('has-shot', !!_image);
  if (_image) _shotImg.src = _image; else _shotImg.removeAttribute('src');
  _i18n(_shotTake, _image ? 'forkReportRecapture' : 'forkReportCapture');
}

async function _capture() {
  // Hide the card and the bubble for the very next frame, so the capture shows
  // the app as the tester sees it.
  _card.style.visibility = 'hidden'; _bubble.style.visibility = 'hidden';
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  try { _image = await window.electronAPI.captureWindow(); }
  catch { _image = null; }
  finally { _card.style.visibility = ''; _bubble.style.visibility = ''; }
  _showShot();
}

function _done() {
  _card.classList.add('sent');
  setTimeout(() => {
    _close();
    setTimeout(() => {
      _card.classList.remove('sent');
      _text.value = ''; _image = null; _showShot(); _setStatus('');
    }, 220);
  }, 2600);
}

async function _send() {
  if (_busy) return;
  const text = _text.value.trim();
  if (!text) { _setStatus(_t('forkReportEmpty'), 'err'); _text.focus(); return; }
  _busy = true; _sendBtn.disabled = true; _setStatus(_t('forkReportSending'));
  const pseudo = _name.value.trim();
  try { localStorage.setItem(NAME_KEY, pseudo); } catch { /* private mode */ }
  let res;
  try { res = await window.electronAPI.forkReport.send({ text, pseudo, image: _image }); }
  catch { res = { ok: false, error: 'network' }; }
  _busy = false; _sendBtn.disabled = false;
  if (res?.ok) { _setStatus(''); _done(); return; }
  _setStatus(res?.error === 'too-soon' ? _t('forkReportTooSoon') : _t('forkReportFailed'), 'err');
}

function _build() {
  _bubble = $el('button', 'fr-bubble', `${BUG_SVG}<span></span>`);
  _bubble.type = 'button';
  _i18n(_bubble.querySelector('span'), 'forkReportBubble');
  _bubble.setAttribute('aria-label', _t('forkReportTitle'));
  _bubble.setAttribute('aria-expanded', 'false');
  // A press that moves is a drag (the bubble goes where it is dropped, kept for the
  // next launch); a press that stays put opens or closes the card.
  _bubble.addEventListener('click', e => { if (_dragged) { e.preventDefault(); _dragged = false; return; } _isOpen() ? _close() : _open(); });
  _bubble.addEventListener('pointerdown', _dragStart);

  _card = $el('div', 'fr-card');
  _card.hidden = true;
  _card.setAttribute('role', 'dialog');
  _card.setAttribute('aria-label', _t('forkReportTitle'));
  _card.innerHTML = `
    <div class="fr-form">
      <div class="fr-head"><b class="fr-title"></b><button type="button" class="fr-x" aria-label="">✕</button></div>
      <textarea class="fr-text" rows="4" maxlength="3500"></textarea>
      <input class="fr-name" type="text" maxlength="60" autocomplete="off">
      <div class="fr-shot">
        <img class="fr-shot-img" alt="">
        <button type="button" class="fr-btn fr-shot-take"></button>
        <button type="button" class="fr-btn fr-shot-drop"></button>
      </div>
      <p class="fr-auto"></p>
      <p class="fr-status" aria-live="polite"></p>
      <button type="button" class="fr-send"></button>
    </div>
    <div class="fr-sent"><span class="fr-check">✓</span><b></b><p></p></div>`;
  const q = s => _card.querySelector(s);
  _i18n(q('.fr-title'), 'forkReportTitle');
  q('.fr-x').setAttribute('aria-label', _t('forkReportClose'));
  q('.fr-x').addEventListener('click', _close);
  _text = q('.fr-text'); _i18nPh(_text, 'forkReportPlaceholder');
  _name = q('.fr-name'); _i18nPh(_name, 'forkReportName');
  try { _name.value = localStorage.getItem(NAME_KEY) || ''; } catch { /* private mode */ }
  _shotRow = q('.fr-shot'); _shotImg = q('.fr-shot-img');
  const take = _shotTake = q('.fr-shot-take');
  _i18n(take, 'forkReportCapture');
  take.addEventListener('click', _capture);
  const drop = q('.fr-shot-drop');
  _i18n(drop, 'forkReportRemove');
  drop.addEventListener('click', () => { _image = null; _showShot(); });
  _i18n(q('.fr-auto'), 'forkReportAuto');
  _status = q('.fr-status');
  _sendBtn = q('.fr-send'); _i18n(_sendBtn, 'forkReportSend');
  _sendBtn.addEventListener('click', _send);
  _text.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) _send(); });
  _card.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); _close(); } });
  _i18n(q('.fr-sent b'), 'forkReportSent');
  _i18n(q('.fr-sent p'), 'forkReportSentSub');

  document.body.append(_card, _bubble);
  try {
    const p = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
    if (p && Number.isFinite(p.right) && Number.isFinite(p.bottom)) _pos = p;
  } catch { /* private mode */ }
  _place();
  window.addEventListener('resize', _place);
  _showShot();
}

export async function initForkReport({ t } = {}) {
  if (typeof t === 'function') _t = t;
  const api = window.electronAPI?.forkReport;
  if (!api) return;                         // the browser build (Studio Web) has no bubble
  let ok = false;
  try { ok = await api.available(); } catch { ok = false; }
  if (ok) _build();
}
