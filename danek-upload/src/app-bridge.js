/*
 * Danek Books — мост между сайтом и телефоном.
 * Сайт (www/index.html) остаётся тем же самым; этот файл только добавляет
 * поведение настоящего приложения:
 *   • системная кнопка «Назад» на Android (закрывает окно → идёт назад → выходит из приложения);
 *   • тёмные значки статус-бара на белой шапке;
 *   • ссылки WhatsApp, телефон, e-mail и карты открываются в приложениях телефона;
 *   • заставка (splash) прячется, как только магазин отрисован.
 */
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';

const isNative = Capacitor.isNativePlatform();
const root = document.documentElement;
root.classList.add('is-app', 'platform-' + Capacitor.getPlatform());

/* ---------- Внешние ссылки ---------- */
const EXTERNAL = /^(https?:|tel:|mailto:|sms:|whatsapp:|geo:)/i;

document.addEventListener('click', (e) => {
  if (!isNative) { return; }
  const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
  if (!a) { return; }
  const href = a.getAttribute('href') || '';
  if (!href || href.charAt(0) === '#' || !EXTERNAL.test(href)) { return; }
  let url;
  try { url = new URL(href, window.location.href); } catch (err) { return; }
  if (/^https?:$/.test(url.protocol) && url.host === window.location.host) { return; }
  e.preventDefault();
  /* Capacitor передаёт переход на чужой адрес системе: WhatsApp, «Телефон», почта, карты */
  window.location.href = url.href;
}, true);

/* ---------- Кнопка «Назад» (Android) ---------- */
function closeOpenModal() {
  const ov = document.querySelector('#modalRoot .modal-ov');
  if (!ov) { return false; }
  const btn = ov.querySelector('[data-act="modal-close"]');
  if (btn) { btn.click(); } else { ov.remove(); document.body.classList.remove('modal-open'); }
  return true;
}

function closeFilters() {
  const panel = document.querySelector('#filtersPanel.open');
  if (!panel) { return false; }
  const toggle = document.querySelector('[data-act="filters-toggle"]');
  if (toggle) { toggle.click(); } else { panel.classList.remove('open'); }
  return true;
}

function isHome() {
  const h = window.location.hash.replace(/^#\/?/, '');
  return h === '' || h.charAt(0) === '?';
}

if (isNative) {
  App.addListener('backButton', () => {
    if (closeOpenModal()) { return; }
    if (closeFilters()) { return; }
    if (isHome()) { App.exitApp(); return; }
    if (window.history.length > 1) { window.history.back(); } else { window.location.hash = '#/'; }
  });

  /* ---------- Статус-бар: белый фон шапки, тёмные значки ---------- */
  StatusBar.setStyle({ style: Style.Light }).catch(() => {});
  if (Capacitor.getPlatform() === 'android') {
    StatusBar.setBackgroundColor({ color: '#ffffff' }).catch(() => {});
  }

  /* ---------- Заставка ---------- */
  const hideSplash = () => { SplashScreen.hide({ fadeOutDuration: 250 }).catch(() => {}); };
  if (document.readyState === 'complete') { setTimeout(hideSplash, 150); }
  else { window.addEventListener('load', () => setTimeout(hideSplash, 150)); }
}
