document.addEventListener('DOMContentLoaded', () => {
  // ============ 多语言 + 主题初始化（自动匹配 + 手动切换） ============
  const i18n = window.smI18n;
  i18n.initLang();
  i18n.renderLangSwitcher();
  window.smTheme.initTheme();          // 头部内联脚本已先套过一次，这里正式初始化
  window.smTheme.renderThemeSwitcher();
  i18n.applyLang();                    // 主题按钮文案带 data-i18n，放最后一起翻

  // 从 i18n 字典取当前语言文本
  function langText(key) {
    const entry = window.smI18n.I18N[key];
    if (!entry) return key;
    const lang = window.smI18n.getLang();
    return entry[lang] || entry.zh || key;
  }

  // ============ 板块滚动淡入淡出 ============
  // 往下滚：上方板块离开视口顶部时淡出；往回滚：从上方回来时淡入。
  // 只用 opacity 控制（不用 transform），避免干扰 getBoundingClientRect 和 scroll-snap。
  const fadeSections = [...document.querySelectorAll('.hero, .section')];

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = motionQuery.matches;
  motionQuery.addEventListener?.('change', e => {
    reduceMotion = e.matches;
    updateSectionFade();
  });

  // 视口顶部 35% 为“上方淡出区”；视口底部 25% 为“下方淡入区”
  const FADE_OUT_ZONE = 0.35;
  const FADE_IN_ZONE = 0.25;
  let fadeRafPending = false;

  function updateSectionFade() {
    if (reduceMotion) {
      fadeSections.forEach(el => { el.style.opacity = ''; });
      return;
    }
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const topZone = vh * FADE_OUT_ZONE;
    const bottomStart = vh * (1 - FADE_IN_ZONE);

    for (const el of fadeSections) {
      const rect = el.getBoundingClientRect();
      let opacity = 1;

      if (rect.top >= vh) {
        // 完全在视口下方（还没滚到）
        opacity = 0;
      } else if (rect.bottom <= 0) {
        // 完全滚出视口上方
        opacity = 0;
      } else {
        // 底部进入顶部淡出区 → 淡出
        if (rect.bottom < topZone) {
          opacity = Math.min(opacity, Math.max(0, rect.bottom / topZone));
        }
        // 顶部进入底部淡入区 → 淡入
        if (rect.top > bottomStart) {
          opacity = Math.min(opacity, Math.max(0, (vh - rect.top) / (vh - bottomStart)));
        }
      }

      el.style.opacity = opacity.toFixed(3);
    }
  }

  function requestSectionFade() {
    if (fadeRafPending) return;
    fadeRafPending = true;
    requestAnimationFrame(() => {
      updateSectionFade();
      fadeRafPending = false;
    });
  }

  window.addEventListener('scroll', requestSectionFade, { passive: true });
  window.addEventListener('resize', requestSectionFade);
  window.addEventListener('load', requestSectionFade);
  updateSectionFade();

  // ============ 从 Modrinth API 获取下载量 ============
  async function fetchModrinthDownloads() {
    const elements = document.querySelectorAll('[data-modrinth-project]');
    for (const el of elements) {
      const projectId = el.getAttribute('data-modrinth-project');
      if (!projectId) continue;
      try {
        const response = await fetch(`https://api.modrinth.com/v2/project/${projectId}`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        el.textContent = data.downloads.toLocaleString('en-US');
      } catch (error) {
        console.warn(`无法获取 ${projectId} 的下载量:`, error);
        el.textContent = 'N/A';
      }
    }
  }
  fetchModrinthDownloads();

  // ============ 分段进度线：段变长，每段标签常显（当前放大变蓝） ============
  const railTrack = document.querySelector('.rail-track');
  const railSegs = [...document.querySelectorAll('.rail-seg')];
  const railLabels = [...document.querySelectorAll('.rail-label')];
  const SEG_LEN = 28, SEG_GAP = 6;
  const railSections = [
    { id: 'home' }, { id: 'about' }, { id: 'works' }
  ].map(s => ({ ...s, el: document.getElementById(s.id) })).filter(s => s.el);
  let railIndex = -1;

  // 当前段高度会变，所有标签位置跟着重排（和段伸缩同步过渡）
  function layoutRail(activeIndex) {
    if (!railTrack) return;
    const trackH = railTrack.clientHeight;
    const activeH = trackH - (railSegs.length - 1) * (SEG_LEN + SEG_GAP);
    let y = 0;
    railSegs.forEach((seg, i) => {
      const h = (i === activeIndex) ? activeH : SEG_LEN;
      if (railLabels[i]) railLabels[i].style.top = (y + h / 2) + 'px';
      y += h + SEG_GAP;
    });
  }
  function updateRail() {
    const probe = window.scrollY + window.innerHeight / 2;   // 视口中心所在板块
    let index = 0;
    for (let i = 0; i < railSections.length; i++) {
      if (railSections[i].el.offsetTop <= probe) index = i;
    }
    if (index === railIndex) return;
    railIndex = index;
    const currentId = railSections[index] ? railSections[index].id : 'home';
    railSegs.forEach(seg => seg.classList.toggle('active', seg.dataset.seg === currentId));
    railLabels.forEach(l => l.classList.toggle('active', l.dataset.seg === currentId));
    layoutRail(index);
  }
  window.addEventListener('scroll', updateRail, { passive: true });
  window.addEventListener('resize', () => { railIndex = -1; updateRail(); });
  updateRail();

  // ============ Maven 仓库地址一键复制 ============
  const copyBtn = document.getElementById('copy-maven');
  const mavenUrl = document.getElementById('maven-url');
  if (copyBtn && mavenUrl) {
    copyBtn.addEventListener('click', async () => {
      const text = mavenUrl.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
      } catch (e) {
        // 非安全上下文（如 file://）的兜底
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove();
      }
      copyBtn.classList.add('done');
      copyBtn.textContent = langText('works_copied');
      setTimeout(() => {
        copyBtn.classList.remove('done');
        copyBtn.textContent = langText('works_copy');
      }, 1600);
    });
  }

  // ============ 最近提交 ============
  async function fetchRecentCommits() {
    const list = document.getElementById('commit-list');
    if (!list) return;
    const username = 'smallmoss233';
    const maxCommits = 10;
    const CACHE_KEY = 'doctor_m_commits_cache';
    const CACHE_TTL = 5 * 60 * 1000;
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (cached && (Date.now() - cached.time < CACHE_TTL)) {
        renderCommits(list, cached.commits);
        return;
      }
    } catch (e) {}
    try {
      const reposRes = await fetch(
        `https://api.github.com/users/${username}/repos?sort=updated&per_page=15`,
        { headers: { 'Accept': 'application/vnd.github+json' } }
      );
      if (!reposRes.ok) throw new Error(`Repos HTTP ${reposRes.status}`);
      const repos = await reposRes.json();
      const ownRepos = repos.filter(r => !r.fork);
      const allCommits = [];
      const promises = ownRepos.slice(0, 8).map(async repo => {
        try {
          const res = await fetch(
            `https://api.github.com/repos/${username}/${repo.name}/commits?author=${username}&per_page=10`,
            { headers: { 'Accept': 'application/vnd.github+json' } }
          );
          if (!res.ok) return [];
          const commits = await res.json();
          return commits.map(c => ({
            message: (c.commit.message || '').split('\n')[0],
            sha: c.sha.substring(0, 7),
            repo: repo.name,
            url: c.html_url,
            date: c.commit.author?.date || ''
          }));
        } catch (e) { return []; }
      });
      const results = await Promise.all(promises);
      results.forEach(arr => allCommits.push(...arr));
      allCommits.sort((a, b) => new Date(b.date) - new Date(a.date));
      const top = allCommits.slice(0, maxCommits);
      if (top.length === 0) {
        list.innerHTML = `<div class="commit-empty">${langText('works_commit_empty')}</div>`;
        return;
      }
      renderCommits(list, top);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), commits: top }));
      } catch (e) {}
    } catch (err) {
      console.error('获取提交失败:', err);
      list.innerHTML = `<div class="commit-empty">${langText('works_commit_error')}</div>`;
    }
  }
  function renderCommits(list, commits) {
    list.innerHTML = commits.map(c => `
      <a class="commit-item" href="${c.url}" target="_blank" rel="noopener">
        <span class="commit-icon">◉</span>
        <span class="commit-message" title="${escapeHtml(c.message)}">${escapeHtml(c.message)}</span>
        <span class="commit-repo">${escapeHtml(c.repo)}</span>
        <span class="commit-hash">${escapeHtml(c.sha)}</span>
      </a>
    `).join('');
  }
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  fetchRecentCommits();
});

// ==================== Discord 在线人数 ====================
const DISCORD_SERVER_ID = '1548521178006560831';
const DISCORD_CACHE_KEY = 'cia_discord_cache';
const DISCORD_CACHE_TTL = 5 * 60 * 1000;
async function fetchDiscordStatus() {
  const el = document.getElementById('discord-status');
  if (!el || !DISCORD_SERVER_ID) return;
  const lang = (typeof window.smI18n !== 'undefined' && window.smI18n.getLang) ? window.smI18n.getLang() : 'zh';
  try {
    const cached = JSON.parse(localStorage.getItem(DISCORD_CACHE_KEY) || 'null');
    if (cached && cached.lang === lang && (Date.now() - cached.time < DISCORD_CACHE_TTL)) {
      el.textContent = cached.text;
      return;
    }
  } catch (e) {}
  try {
    const res = await fetch(`https://discord.com/api/guilds/${DISCORD_SERVER_ID}/widget.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const count = data.presence_count || 0;
    const text = lang === 'en' ? `${count} online` : `${count} 人在线`;
    el.textContent = text;
    try {
      localStorage.setItem(DISCORD_CACHE_KEY, JSON.stringify({ time: Date.now(), lang, text }));
    } catch (e) {}
  } catch (e) {
    console.warn('无法获取 Discord 状态:', e);
    el.textContent = lang === 'en' ? 'Click to join' : '点击加入';
  }
}
document.addEventListener('DOMContentLoaded', fetchDiscordStatus);