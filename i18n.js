// ==================== 小站多语言（中英文） ====================
// 每个键对应页面上带 data-i18n="key" 的元素，value 是 { zh: '...', en: '...' }
// 同时也供 script.js / theme.js 中 JS 生成的内容调用
const I18N = {
  // ---------- 页面标题 ----------
  title: { zh: 'Small Moss | Minecraft 模组开发者', en: 'Small Moss | Minecraft Mod Developer' },

  // ---------- 左侧边栏 ----------
  nav_github: { zh: 'GitHub', en: 'GitHub' },
  nav_bilibili: { zh: 'B站', en: 'Bilibili' },
  nav_modrinth: { zh: 'Modrinth', en: 'Modrinth' },
  nav_discord: { zh: 'Discord', en: 'Discord' },

  // ---------- 进度线 ----------
  side_home: { zh: '首页', en: 'Home' },
  side_about: { zh: '关于', en: 'About' },
  side_works: { zh: '作品', en: 'Works' },

  // ---------- Hero ----------
  hero_greeting: { zh: '你好，我是', en: 'Hello, I am' },
  hero_subtitle: { zh: 'Minecraft 模组开发者 · 天体干预局组织的组长', en: 'Minecraft mod developer · Leader of the Celestial Intervention Agency' },
  hero_scroll_hint: { zh: '往下看 ↓', en: 'Scroll ↓' },

  // ---------- 关于 ----------
  about_title: { zh: '关于我', en: 'About Me' },
  about_bio: { zh: 'Minecraft 模组开发者，写 Java、用 Fabric。', en: 'Minecraft mod developer working in Java on Fabric.' },
  about_label_location: { zh: '位置', en: 'Location' },
  about_value_location: { zh: '🇨🇳 中国', en: '🇨🇳 China' },
  about_label_age: { zh: '年龄', en: 'Age' },
  about_value_age: { zh: '17 岁 · 高三', en: '17 · Senior Year' },
  name_origin_quote: {
    zh: '550W 听起来不像是一个名字，<br>但是把它反过来，叫 MOSS，<br>中文直译名为<b>小苔藓</b>，听起来是不是可爱多了？',
    en: '“550W” doesn’t sound like a name,<br>but reversed, it’s MOSS,<br>literally translated as <b>Small Moss</b>, isn’t that cuter?'
  },
  name_origin_source: { zh: '— 《流浪地球 2》· 550W / MOSS', en: '— The Wandering Earth 2 · 550W / MOSS' },
  name_origin_note: { zh: '我的名字 <b>Small Moss</b>，正是取自这里。', en: 'My name <b>Small Moss</b> comes from right here.' },

  // ---------- 联系 ----------
  contact_title: { zh: '联系', en: 'Contact' },
  contact_github_title: { zh: 'GitHub', en: 'GitHub' },
  contact_github_desc: { zh: '@smallmoss233', en: '@smallmoss233' },
  contact_steam_title: { zh: 'Steam', en: 'Steam' },
  contact_steam_desc: { zh: '/id/smallmoss233', en: '/id/smallmoss233' },
  contact_bilibili_title: { zh: 'Bilibili', en: 'Bilibili' },
  contact_bilibili_desc: { zh: '@SmallMoss', en: '@SmallMoss' },
  contact_qq_title: { zh: 'QQ 群', en: 'QQ Group' },
  contact_qq_desc: { zh: '群号：654700630', en: 'Group: 654700630' },
  contact_discord_title: { zh: 'Discord', en: 'Discord' },
  contact_discord_loading: { zh: '加载中…', en: 'Loading…' },
  contact_discord_click: { zh: '点击加入', en: 'Click to join' },

  // ---------- 作品 ----------
  works_title: { zh: '我的作品', en: 'My Works' },
  works_subtitle: { zh: '我的作品都是免费发布的，如果遇到付费二次分发，请联系我。', en: 'All my works are free. If you encounter paid redistribution, please contact me.' },
  work_doctorm_name: { zh: 'DOCTOR M', en: 'DOCTOR M' },
  work_doctorm_desc: { zh: 'AIT 扩展模组，让 AIT 变得更好更棒！', en: 'AIT extension mod, making AIT better and greater!' },
  work_doctorm_stats_label: { zh: '下载', en: 'Downloads' },
  work_eternal_name: { zh: '永恒的旅行 [Eternal Travel]', en: 'Eternal Travel' },
  work_eternal_desc: { zh: '筹划中的 DOCTOR M-Next 附属模组', en: 'A DOCTOR M-Next sub-mod in planning' },
  work_eternal_stats_label: { zh: '暂无下载', en: 'No downloads yet' },
  work_dmn_name: { zh: 'DOCTOR M-Next', en: 'DOCTOR M-Next' },
  work_dmn_desc: { zh: 'DOCTOR M模组的下一代---DOCTOR M-Next ！', en: 'The next generation of the DOCTOR M module --- DOCTOR M-Next!' },
  work_dmn_stats_label: { zh: '暂无下载', en: 'No downloads yet' },
  work_ghostrunner_name: { zh: 'Ghostrunner', en: 'Ghostrunner' },
  work_ghostrunner_desc: { zh: '以《幽灵行者》为主题的模组，快、狠、准。', en: 'A Ghostrunner-themed mod, fast, fierce, precise.' },
  work_ghostrunner_stats_label: { zh: '暂无下载', en: 'No downloads yet' },
  work_mosslib_name: { zh: 'MossLib', en: 'MossLib' },
  work_mosslib_desc: { zh: '我的模组使用的前置 API 库，Ghostrunner 与 DOCTOR M-Next 都基于它。', en: 'Core API library for my mods — used by Ghostrunner and DOCTOR M-Next.' },
  work_mosslib_stats_label: { zh: '开源协议', en: 'License' },
  works_maven_title: { zh: 'Maven 仓库', en: 'Maven Repository' },
  works_maven_desc: { zh: 'MossLib 等由这个仓库分发，在 Gradle 里直接引用即可。', en: 'MossLib and friends are distributed through this repository — reference it directly in Gradle.' },
  works_maven_hint: { zh: '用法：在 build.gradle 的 repositories 里加上 maven { url = "上面的地址" }', en: 'Usage: add maven { url = "<url above>" } under repositories in build.gradle' },
  works_copy: { zh: '复制', en: 'Copy' },
  works_copied: { zh: '已复制 ✓', en: 'Copied ✓' },
  works_github_stats: { zh: 'GitHub 活跃度', en: 'GitHub Activity' },
  works_github_chart_alt: { zh: 'Small Moss 的 GitHub 贡献图', en: "Small Moss's GitHub contribution graph" },
  works_recent_commits: { zh: '最近提交', en: 'Recent Commits' },
  works_commit_loading: { zh: '加载中…', en: 'Loading…' },
  works_commit_empty: { zh: '最近没有公开提交', en: 'No recent public commits' },
  works_commit_error: { zh: '暂时无法加载提交记录', en: 'Unable to load commit records at the moment' },

  // ---------- 页脚 ----------
  footer_agency: { zh: 'CELESTIAL INTERVENTION AGENCY', en: 'CELESTIAL INTERVENTION AGENCY' },
  footer_copyright: { zh: '© 2026 Small Moss', en: '© 2026 Small Moss' },

  // ---------- 语言切换按钮 ----------
  lang_zh: { zh: '中文', en: '中文' },
  lang_en: { zh: 'English', en: 'English' },

  // ---------- 主题切换按钮（theme.js 渲染） ----------
  theme_light: { zh: '亮色', en: 'Light' },
  theme_dark: { zh: '暗色', en: 'Dark' },
  theme_auto: { zh: '自动', en: 'Auto' },
};

// 当前语言：'zh' | 'en'
let currentLang = 'zh';

// 用户手动选择：'zh' | 'en'；没选过 = null → 每次访问按浏览器语言自动判断
function getSavedLang() {
  try {
    const saved = localStorage.getItem('sm_lang');
    if (saved === 'zh' || saved === 'en') return saved;
  } catch (e) {}
  return null;
}

// 浏览器语言自动匹配（只在没有手动选择时生效）
// 1) 优先 navigator.languages（按用户偏好排序的完整列表），比单个 navigator.language 准
//    例：首选 fr、次选 zh-CN 的用户，旧逻辑只看 fr 直接判英文；新逻辑顺着列表找到中文
// 2) 只比主语言子标签：'zh-Hant-TW' / 'zh-CN' / 'en-GB' 统统归到 'zh' / 'en'
// 3) 列表里一个都不认识 → 兜底中文
function detectBrowserLang() {
  const list = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || navigator.userLanguage || 'zh-CN'];
  for (const raw of list) {
    if (!raw) continue;
    const code = String(raw).toLowerCase().split('-')[0];
    if (code === 'zh') return 'zh';
    if (code === 'en') return 'en';
  }
  return 'zh';
}

// <html lang> 与 data-lang 同步（无障碍 / 浏览器翻译提示都看它）
function syncHtmlLang() {
  document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
  document.documentElement.setAttribute('data-lang', currentLang);
}

// 初始化语言：优先用户保存的选择，其次浏览器自动匹配
function initLang() {
  currentLang = getSavedLang() || detectBrowserLang();
  syncHtmlLang();
  return currentLang;
}

function getLang() { return currentLang; }
function isAutoLang() { return !getSavedLang(); }

// 切换语言并持久化
function setLang(lang) {
  if (lang !== 'zh' && lang !== 'en') return;
  currentLang = lang;
  try { localStorage.setItem('sm_lang', lang); } catch (e) {}
  syncHtmlLang();
  applyLang();
  refreshLangSwitcher();
  if (typeof window.__onLangChange === 'function') window.__onLangChange();
}

// 页面开着的时候浏览器语言变了（系统切换 / Chrome 语言设置变动）：
// 没手动选过就跟着变，手动选过的尊重用户
window.addEventListener('languagechange', () => {
  if (getSavedLang()) return;
  const next = detectBrowserLang();
  if (next === currentLang) return;
  currentLang = next;
  syncHtmlLang();
  applyLang();
  refreshLangSwitcher();
});

// 给带 data-i18n 的元素应用翻译
function applyLang() {
  const code = currentLang;
  const titleEl = document.querySelector('title');
  if (titleEl && I18N.title) titleEl.textContent = I18N.title[code];
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const entry = I18N[key];
    if (!entry) return;
    // 结构化导航项（icon + text 子节点）：只更新文本子节点，
    // 避免整块 textContent 赋值把 <span> 结构抹掉（图标消失 / 手机端 nav-text 藏不住）
    const textTarget = el.querySelector(':scope > .nav-text, :scope > .side-label');
    if (textTarget) {
      textTarget.textContent = entry[code];
    } else {
      el.textContent = entry[code];
    }
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const key = el.getAttribute('data-i18n-html');
    const entry = I18N[key];
    if (!entry) return;
    el.innerHTML = entry[code];
  });
}

function renderLangSwitcher() {
  const langZone = document.querySelector('.lang-zone');
  if (!langZone) return;
  if (document.getElementById('lang-switcher-btns')) {
    refreshLangSwitcher();
    return;
  }
  const wrapper = document.createElement('div');
  wrapper.id = 'lang-switcher';
  const btnsContainer = document.createElement('div');
  btnsContainer.id = 'lang-switcher-btns';
  btnsContainer.className = 'mini-switcher';
  const makeBtn = (label, code, active) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-link lang-btn' + (active ? ' active' : '');
    btn.textContent = label;
    btn.setAttribute('aria-label', '切换语言 / Switch language: ' + label);
    btn.setAttribute('data-lang', code);
    btn.addEventListener('click', () => setLang(code));
    return btn;
  };
  btnsContainer.appendChild(makeBtn(I18N.lang_zh.zh, 'zh', currentLang === 'zh'));
  btnsContainer.appendChild(makeBtn(I18N.lang_en.en, 'en', currentLang === 'en'));
  wrapper.appendChild(btnsContainer);
  langZone.appendChild(wrapper);
}

// 刷新语言切换按钮的选中状态
function refreshLangSwitcher() {
  document.querySelectorAll('#lang-switcher .lang-btn').forEach(btn => {
    const code = btn.getAttribute('data-lang');
    btn.classList.toggle('active', code === currentLang);
  });
}

// 对外暴露，供 script.js / theme.js 调用
window.smI18n = { I18N, initLang, getLang, isAutoLang, setLang, applyLang, renderLangSwitcher, refreshLangSwitcher, getSavedLang, detectBrowserLang };