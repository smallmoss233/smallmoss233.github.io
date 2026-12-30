// ==================== 小站主题：亮色 / 暗色 / 跟随系统 ====================
// 偏好存在 localStorage('sm_theme')：'light' | 'dark'；没存 = 跟随系统（自动）
// 配色本身全在 CSS 里（light-dark() 按 color-scheme 取值），这里只负责：
//   1. 把偏好写到 <html data-theme="auto|light|dark">，CSS 据此决定是否看系统
//   2. 渲染左下角那叠主题按钮，并高亮当前项
// index.html 头部有一段内联脚本会在首屏渲染前先做第 1 步，避免闪一下亮色

const THEME_KEY = 'sm_theme';
let themePref = 'auto'; // 'auto' | 'light' | 'dark'

function getSavedTheme() {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === 'light' || v === 'dark' ? v : 'auto';
  } catch (e) { return 'auto'; }
}

// 跟随系统时"实际"是哪套（CSS 自己会实时跟随，这里只是给脚本查）
function systemPrefersDark() {
  return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
}
function getEffectiveTheme() {
  return themePref === 'auto' ? (systemPrefersDark() ? 'dark' : 'light') : themePref;
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', themePref);
}

function setTheme(pref) {
  if (pref !== 'auto' && pref !== 'light' && pref !== 'dark') return;
  themePref = pref;
  try {
    if (pref === 'auto') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, pref);
  } catch (e) {}
  applyTheme();
  refreshThemeSwitcher();
}

function initTheme() {
  themePref = getSavedTheme();
  applyTheme();
  return themePref;
}

function t(key) {
  const entry = window.smI18n && window.smI18n.I18N[key];
  if (!entry) return key;
  const lang = window.smI18n.getLang();
  return entry[lang] || entry.zh || key;
}

// 左下角叠三个小按钮：☀ 亮色 / ☾ 暗色 / ◐ 自动（样式复用语言按钮的 .lang-btn）
function renderThemeSwitcher() {
  const zone = document.querySelector('.lang-zone');
  if (!zone) return;
  if (document.getElementById('theme-switcher')) { refreshThemeSwitcher(); return; }
  const wrap = document.createElement('div');
  wrap.id = 'theme-switcher';
  wrap.className = 'mini-switcher';
  wrap.setAttribute('role', 'group');
  wrap.setAttribute('aria-label', '主题 / Theme');
  [['theme_light', 'light', '☀'],
   ['theme_dark', 'dark', '☾'],
   ['theme_auto', 'auto', '◐']].forEach(([key, code, icon]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lang-btn';
    btn.setAttribute('data-theme-btn', code);
    const ic = document.createElement('span');
    ic.className = 'theme-icon';
    ic.setAttribute('aria-hidden', 'true');
    ic.textContent = icon;
    const label = document.createElement('span');
    label.setAttribute('data-i18n', key); // 之后切语言由 applyLang() 自动翻
    label.textContent = t(key);
    btn.append(ic, label);
    btn.setAttribute('aria-label', '主题 / Theme: ' + label.textContent);
    btn.addEventListener('click', () => setTheme(code));
    wrap.appendChild(btn);
  });
  zone.appendChild(wrap);
  refreshThemeSwitcher();
}

function refreshThemeSwitcher() {
  document.querySelectorAll('#theme-switcher .lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-theme-btn') === themePref);
  });
}

// 切语言后按钮文字由 applyLang() 翻好，aria-label 跟着重写一遍
window.__onLangChange = () => document.querySelectorAll('#theme-switcher .lang-btn').forEach(btn => {
  const span = btn.querySelector('[data-i18n]');
  if (span) btn.setAttribute('aria-label', '主题 / Theme: ' + span.textContent);
});

window.smTheme = {
  initTheme,
  setTheme,
  getThemePref: () => themePref,
  getEffectiveTheme,
  renderThemeSwitcher,
  refreshThemeSwitcher,
};