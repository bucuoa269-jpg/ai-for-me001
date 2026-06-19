const data = window.APP_DATA;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const storeKey = 'ai-for-me-favorites';
const state = { query: '', category: 'all', level: 'all', stage: 'all', qaSection: 'all', qaQuery: '', qaExpanded: false };

function savedFavorites() {
  try { return new Set(JSON.parse(localStorage.getItem(storeKey) || '[]')); }
  catch { return new Set(); }
}
function saveFavorites(set) { localStorage.setItem(storeKey, JSON.stringify([...set])); }
function escapeHtml(str = '') { return String(str).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
function uniq(arr) { return [...new Set(arr.filter(Boolean))]; }
function byId(id) { return data.opportunities.find(item => item.id === id); }

function initTheme() {
  const saved = localStorage.getItem('ai-for-me-theme');
  if (saved) document.documentElement.dataset.theme = saved;
  $('#themeToggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? '' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('ai-for-me-theme', next);
    $('#themeToggle').textContent = next === 'dark' ? '切换日间' : '切换夜间';
  });
  $('#themeToggle').textContent = document.documentElement.dataset.theme === 'dark' ? '切换日间' : '切换夜间';
}

function renderTrustStrip() {
  const items = ['150 题产品宪法', '公开脱敏版', 'S/A/B/C/D 信源', '7 天行动', 'GitHub Pages 可部署'];
  $('#trustStrip').innerHTML = items.map(x => `<span class="trust-pill">${x}</span>`).join('');
}

function renderHeroMini() {
  const metrics = [
    [data.opportunities.length, '首批机会样例'],
    [data.meta.questionCount, '题问卷对齐'],
    [data.sourceRules.length, '级信源规则'],
    [data.learning.length, '天小白路线']
  ];
  $('#heroMiniGrid').innerHTML = metrics.map(([num, label]) => `<div class="mini-card"><strong>${num}</strong><span>${label}</span></div>`).join('');
  $('#todayDate').textContent = data.meta.generatedAt.replaceAll('-', '.');
}

function renderPrinciples() {
  const principles = [
    ['01', '反焦虑，不卖焦虑', '所有内容都要帮用户更清楚、更安全、更能行动，而不是制造时代恐慌。'],
    ['02', '先来源，后结论', '越靠近官方、规则页、公开数据，优先级越高；社交案例只做信号。'],
    ['03', '先付款人，再机会', '每条线索都要回答谁可能付钱、为什么付钱、交付物是什么。'],
    ['04', '先 7 天验证，再长期幻想', '任何宏大方向都要被拆成 7 天内能做完的最小动作。'],
    ['05', '信息平权，但不替你决策', '网站提供地图、证据和风险，不承诺收益，不代替个人判断。'],
    ['06', '年轻、温暖、可信', '像苹果一样克制，像地图一样有方向，像一个真诚的同路人。']
  ];
  $('#principleGrid').innerHTML = principles.map(([num, title, desc]) => `<article class="principle-card"><span>${num}</span><h3>${title}</h3><p>${desc}</p></article>`).join('');
}

function fillFilterOptions() {
  const category = $('#categoryFilter');
  const level = $('#levelFilter');
  const stage = $('#stageFilter');
  uniq(data.opportunities.map(x => x.category)).forEach(v => category.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`));
  uniq(data.opportunities.map(x => x.sourceLevel)).sort().forEach(v => level.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(v)}">${escapeHtml(v)} 级信源</option>`));
  uniq(data.opportunities.map(x => x.stage)).forEach(v => stage.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`));
  $('#leadSelect').innerHTML = data.opportunities.map(x => `<option value="${x.id}">${escapeHtml(x.title)}</option>`).join('');
}

function renderStats(list) {
  const avg = Math.round(list.reduce((sum, x) => sum + x.score, 0) / Math.max(list.length, 1));
  const sCount = list.filter(x => ['S','A'].includes(x.sourceLevel)).length;
  $('#statStack').innerHTML = [
    [list.length, '当前结果'], [avg, '平均机会分'], [sCount, 'S/A 信源']
  ].map(([num, label]) => `<div class="stat-card"><strong>${num}</strong><span>${label}</span></div>`).join('');
}

function filteredOpportunities() {
  const q = state.query.trim().toLowerCase();
  return data.opportunities.filter(item => {
    const hay = [item.title,item.category,item.platform,item.city,item.stage,item.payer,item.audience,item.description,item.deliverable,item.risk].join(' ').toLowerCase();
    return (!q || hay.includes(q)) &&
      (state.category === 'all' || item.category === state.category) &&
      (state.level === 'all' || item.sourceLevel === state.level) &&
      (state.stage === 'all' || item.stage === state.stage);
  }).sort((a, b) => b.score - a.score);
}

function leadCard(item) {
  const favs = savedFavorites();
  const fav = favs.has(item.id);
  return `<article class="lead-card">
    <div class="card-top">
      <div class="badge-row"><span class="level-badge">${item.sourceLevel} 级信源</span><span class="badge">${escapeHtml(item.category)}</span></div>
      <div class="score"><span>${item.score}</span><small>score</small></div>
    </div>
    <h3>${escapeHtml(item.title)}</h3>
    <p>${escapeHtml(item.description)}</p>
    <div class="meta-list">
      <span><b>付款人</b><em>${escapeHtml(item.payer)}</em></span>
      <span><b>交付物</b><em>${escapeHtml(item.deliverable)}</em></span>
      <span><b>成本 / 难度</b><em>${escapeHtml(item.cost)} · ${escapeHtml(item.difficulty)}</em></span>
    </div>
    <div class="card-actions">
      <button class="secondary-button" data-open="${item.id}" type="button">查看详情</button>
      <button class="ghost-button" data-fav="${item.id}" type="button">${fav ? '已收藏' : '收藏'}</button>
    </div>
  </article>`;
}

function renderOpportunities() {
  const list = filteredOpportunities();
  renderStats(list);
  $('#opportunityGrid').innerHTML = list.length ? list.map(leadCard).join('') : `<div class="empty-state">没有匹配结果，换一个关键词或重置筛选。</div>`;
}

function renderSourceRules() {
  $('#sourceRules').innerHTML = data.sourceRules.map(rule => `<article class="rule-card"><strong>${rule.level}</strong><h3>${escapeHtml(rule.name)}</h3><p>${escapeHtml(rule.meaning)}</p></article>`).join('');
}

function renderDeep() {
  const steps = [
    ['01', '找到原始内容', '必须保留原文链接、发布时间和平台。'],
    ['02', '提炼付款信号', '没有付款人，就不能叫财富线索。'],
    ['03', '标注不可复制条件', '资源、身份、窗口期、团队能力都要写清楚。'],
    ['04', '生成第一行动', '把“很有启发”变成 7 天验证动作。']
  ];
  $('#deepTimeline').innerHTML = steps.map(([num,title,desc]) => `<div class="timeline-item"><span class="badge">${num}</span><strong>${title}</strong><p>${desc}</p></div>`).join('');
}

function renderCities(active = '杭州') {
  $('#cityMap').innerHTML = `<div class="map-grid-line"></div>` + data.cities.map(city => `<div class="city-dot" style="left:${city.position[0]}%;top:${city.position[1]}%"><button type="button" data-city="${city.name}" aria-label="${city.name}"></button><span>${city.name}</span></div>`).join('');
  $('#cityList').innerHTML = data.cities.map(city => `<article class="city-item ${city.name === active ? 'active' : ''}" data-city-card="${city.name}"><h3>${city.name}</h3><div class="badge-row">${city.focus.map(x => `<span class="badge">${escapeHtml(x)}</span>`).join('')}</div><p>${escapeHtml(city.firstMove)}</p></article>`).join('');
}

function renderLearning() {
  $('#learningRoadmap').innerHTML = data.learning.map(day => `<article class="day-card"><span class="day">${day.day}</span><h3>${escapeHtml(day.title)}</h3><p>${escapeHtml(day.goal)}</p><ul>${day.tasks.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul><a href="${day.url}" target="_blank" rel="noreferrer">${escapeHtml(day.resource)} ↗</a></article>`).join('');
}

function renderQaPills() {
  const pills = [{code:'all', title:'全部', range:'150 题'}, ...data.sections];
  $('#sectionPills').innerHTML = pills.map(p => `<button class="section-pill ${p.code === state.qaSection ? 'active' : ''}" data-section="${p.code}" type="button">${p.code === 'all' ? '全部' : p.code} · ${escapeHtml(p.title)} <small>${escapeHtml(p.range)}</small></button>`).join('');
}

function filteredQa() {
  const q = state.qaQuery.trim().toLowerCase();
  return data.constitution.filter(item => {
    const text = [item.id, item.sectionTitle, item.question, item.publicAnswer, ...(item.tags || [])].join(' ').toLowerCase();
    return (state.qaSection === 'all' || item.sectionCode === state.qaSection) && (!q || text.includes(q));
  });
}

function renderQa() {
  const list = filteredQa();
  $('#qaList').innerHTML = list.map(item => `<article class="qa-item ${state.qaExpanded ? 'open' : ''}" data-qa="${item.id}">
    <button class="qa-question" type="button"><strong>${item.id}</strong><span>${escapeHtml(item.question || '题目解析中')}</span><em>${item.sectionCode} · ${escapeHtml(item.sectionTitle)}</em></button>
    <div class="qa-answer"><p>${escapeHtml(item.publicAnswer || '暂无公开版回答。')}</p>${item.choices?.length ? `<div class="qa-choices">${item.choices.map(c => `<span>${escapeHtml(c)}</span>`).join('')}</div>` : ''}<div class="qa-tags">${(item.tags || []).map(t => `<span class="badge">${escapeHtml(t)}</span>`).join('')}</div></div>
  </article>`).join('') || `<div class="empty-state">没有找到对应题目。</div>`;
  renderQaPills();
}

function openLead(id) {
  const item = byId(id);
  if (!item) return;
  $('#modalContent').innerHTML = `<div class="modal-body">
    <div class="badge-row"><span class="level-badge">${item.sourceLevel} 级信源</span><span class="badge">${escapeHtml(item.category)}</span><span class="badge">${escapeHtml(item.stage)}</span></div>
    <h2>${escapeHtml(item.title)}</h2>
    <p>${escapeHtml(item.description)}</p>
    <div class="detail-grid">
      <div class="detail-cell"><span>付款人</span><strong>${escapeHtml(item.payer)}</strong></div>
      <div class="detail-cell"><span>适合人群</span><strong>${escapeHtml(item.audience)}</strong></div>
      <div class="detail-cell"><span>交付物</span><strong>${escapeHtml(item.deliverable)}</strong></div>
      <div class="detail-cell"><span>平台</span><strong>${escapeHtml(item.platform)}</strong></div>
      <div class="detail-cell"><span>成本</span><strong>${escapeHtml(item.cost)}</strong></div>
      <div class="detail-cell"><span>时效</span><strong>${escapeHtml(item.freshness)}</strong></div>
    </div>
    <h3>7 天动作</h3>
    <ol class="action-list">${item.action7days.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ol>
    <h3>风险与反方证据</h3>
    <p><strong>风险：</strong>${escapeHtml(item.risk)}</p>
    <p><strong>反方证据：</strong>${escapeHtml(item.counterEvidence)}</p>
    <div class="external-links">${item.links.map(link => `<a href="${link.url}" target="_blank" rel="noreferrer">${escapeHtml(link.label)} ↗</a>`).join('')}</div>
  </div>`;
  $('#leadModal').showModal();
}

function generatePlan(lead, time, base, budget) {
  const action = lead.action7days;
  return `<h3>${escapeHtml(lead.title)}｜7 天验证计划</h3>
    <p>条件：${escapeHtml(time)} · ${escapeHtml(base)} · 预算 ${escapeHtml(budget)}。目标不是幻想规模化，而是验证是否存在真实付款信号。</p>
    <div class="plan-meta"><span class="badge">${lead.sourceLevel} 级信源</span><span class="badge">${escapeHtml(lead.category)}</span><span class="badge">${escapeHtml(lead.difficulty)}</span></div>
    <ol>
      <li><strong>定义付款人：</strong>${escapeHtml(lead.payer)}。写出 20 个具体可触达对象。</li>
      <li><strong>做最小样品：</strong>${escapeHtml(lead.deliverable)}，只做一个能展示价值的版本。</li>
      <li><strong>找渠道曝光：</strong>${escapeHtml(lead.platform)}。不要等完美，先让 5-10 个人看到。</li>
      <li><strong>执行原始动作：</strong>${action.map(escapeHtml).join(' ')}</li>
      <li><strong>记录数据：</strong>曝光、询单、愿付价格、拒绝理由、返修点。</li>
      <li><strong>检查反方证据：</strong>${escapeHtml(lead.counterEvidence)}</li>
      <li><strong>复盘决策：</strong>有人付费或强意愿付费就继续；只有点赞没有付款信号就改交付物或换方向。</li>
    </ol>
    <p><strong>免责声明：</strong>本站只提供线索和验证框架，不保证收益。请以官方页面和你自己的判断为准。</p>`;
}

function bindEvents() {
  $('#searchInput').addEventListener('input', e => { state.query = e.target.value; renderOpportunities(); });
  $('#categoryFilter').addEventListener('change', e => { state.category = e.target.value; renderOpportunities(); });
  $('#levelFilter').addEventListener('change', e => { state.level = e.target.value; renderOpportunities(); });
  $('#stageFilter').addEventListener('change', e => { state.stage = e.target.value; renderOpportunities(); });
  $('#resetFilters').addEventListener('click', () => { state.query=''; state.category='all'; state.level='all'; state.stage='all'; $('#searchInput').value=''; $('#categoryFilter').value='all'; $('#levelFilter').value='all'; $('#stageFilter').value='all'; renderOpportunities(); });
  document.addEventListener('click', e => {
    const open = e.target.closest('[data-open]');
    if (open) openLead(open.dataset.open);
    const fav = e.target.closest('[data-fav]');
    if (fav) { const set = savedFavorites(); set.has(fav.dataset.fav) ? set.delete(fav.dataset.fav) : set.add(fav.dataset.fav); saveFavorites(set); renderOpportunities(); }
    const qa = e.target.closest('.qa-question');
    if (qa) qa.closest('.qa-item').classList.toggle('open');
    const pill = e.target.closest('[data-section]');
    if (pill) { state.qaSection = pill.dataset.section; state.qaExpanded = false; renderQa(); document.querySelector('#qa').scrollIntoView({behavior:'smooth'}); }
    const city = e.target.closest('[data-city]');
    if (city) { renderCities(city.dataset.city); }
    const jump = e.target.closest('[data-section-jump]');
    if (jump) { state.qaSection = jump.dataset.sectionJump; state.qaExpanded = true; setTimeout(renderQa, 0); }
  });
  $('#modalClose').addEventListener('click', () => $('#leadModal').close());
  $('#qaSearch').addEventListener('input', e => { state.qaQuery = e.target.value; renderQa(); });
  $('#expandAllQa').addEventListener('click', () => { state.qaExpanded = !state.qaExpanded; renderQa(); });
  $('#validatorForm').addEventListener('submit', e => { e.preventDefault(); const lead = byId($('#leadSelect').value); $('#planOutput').innerHTML = generatePlan(lead, $('#timeBudget').value, $('#skillBase').value, $('#budget').value); });
  window.addEventListener('scroll', markActiveNav, {passive:true});
}

function markActiveNav() {
  const ids = ['opportunities','deep','cities','learn','validator','qa'];
  const current = ids.findLast(id => document.getElementById(id).getBoundingClientRect().top < 150) || 'home';
  $$('.main-nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${current}`));
}

function init() {
  initTheme();
  renderTrustStrip();
  renderHeroMini();
  renderPrinciples();
  fillFilterOptions();
  renderOpportunities();
  renderSourceRules();
  renderDeep();
  renderCities();
  renderLearning();
  renderQa();
  $('#planOutput').innerHTML = '<h3>还没有生成计划</h3><p>选择一个线索，填写你的时间、基础和预算，然后点击生成。计划只在本地生成，不上传任何信息。</p>';
  bindEvents();
  markActiveNav();
}

document.addEventListener('DOMContentLoaded', init);
