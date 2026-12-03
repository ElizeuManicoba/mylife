// ═══════════ 02 · SHELL: navegação, rotas, componentes, captura, paleta, gaveta ═══════════
const NAV = [
  { g: 'Visão geral', items: [
    { r: 'painel', l: 'Painel', i: 'home' },
    { r: 'entrada', l: 'Entrada', i: 'inbox', c: () => S.inbox.size, cls: () => S.inbox.size ? 'hot' : '' },
    { r: 'foco', l: 'Foco', i: 'target' },
  ] },
  { g: 'Execução', items: [
    { r: 'tarefas', l: 'Tarefas', i: 'tasks', c: () => dueToday().length || '', cls: () => overdue().length ? 'alert' : '' },
    { r: 'pendencias', l: 'Pendências', i: 'wait', c: () => pendOpen().length || '', cls: () => pendDue().length ? 'hot' : '' },
    { r: 'projetos', l: 'Projetos', i: 'folder', c: () => activeProjects().length || '' },
    { r: 'quadro', l: 'Quadro', i: 'board' },
  ] },
  { g: 'Memória', items: [
    { r: 'notas', l: 'Notas', i: 'note' },
    { r: 'habitos', l: 'Hábitos', i: 'flame' },
    { r: 'diario', l: 'Diário', i: 'book' },
  ] },
  { g: 'Gestão', items: [
    { r: 'revisao', l: 'Revisão semanal', i: 'review', cls: () => reviewDue() ? 'hot' : '', c: () => reviewDue() ? '•' : '' },
    { r: 'manual', l: 'Manual', i: 'compass' },
  ] },
];
const TITLES = { painel: 'Painel', entrada: 'Entrada', foco: 'Foco', tarefas: 'Tarefas', pendencias: 'Pendências', projetos: 'Projetos', projeto: 'Projeto', quadro: 'Quadro', notas: 'Notas', habitos: 'Hábitos', diario: 'Diário', revisao: 'Revisão semanal', manual: 'Manual', config: 'Configurações', area: 'Departamento' };
function reviewDue() { const ws = weekStart(today()), r = S.reviews.get(ws); return wdIdx(today()) >= 4 && !(r && r.doneAt); }

// ── Rotas ──
let R = { name: 'painel', id: null };
function parseHash() { const h = (location.hash || '').replace(/^#\/?/, ''); const [name, id] = h.split('/'); return { name: TITLES[name] ? name : 'painel', id: id ? decodeURIComponent(id) : null }; }
const go = (name, id) => { const h = '#/' + name + (id ? '/' + encodeURIComponent(id) : ''); if (location.hash === h) renderAll(true); else location.hash = h; };
window.addEventListener('hashchange', () => { R = parseHash(); closeSide(); renderAll(true); window.scrollTo(0, 0); });

// ── Sidebar ──
function renderSide() {
  const el = $('#side'); if (!el) return;
  const cur = R.name === 'projeto' ? 'projetos' : R.name;
  const quiet = ruimOn();
  const navItem = it => { const c = it.c && !quiet ? it.c() : ''; const cls = it.cls ? it.cls() : ''; return `<button class="nav-i${cur === it.r ? ' on' : ''}" data-a="go" data-r="${it.r}">${ic(it.i)}<span>${it.l}</span>${c !== '' && c !== 0 ? `<span class="cnt ${cls}">${c}</span>` : ''}</button>`; };
  const areas = areasList().map(a => {
    const n = quiet ? 0 : openTasks().filter(t => t.area === a.id).length;
    return `<button class="nav-i${R.name === 'area' && R.id === a.id ? ' on' : ''}" data-a="go" data-r="area" data-id="${esc(a.id)}"><span class="emo">${esc(a.icone || '•')}</span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(a.nome)}</span>${n ? `<span class="cnt">${n}</span>` : ''}</button>`;
  }).join('');
  el.innerHTML = `<div class="brand"><div class="brand-mark">EM</div><div><div class="brand-t">MyLife</div><div class="brand-s">Escritório · Elizeu Maniçoba</div></div></div>
    <div class="side-actions"><button class="search-btn" data-a="cmdk">${ic('search', 'sm')}<span style="white-space:nowrap">Buscar…</span><kbd>⌘K</kbd></button><button class="cap-btn" data-a="capture" title="Capturar (N)" aria-label="Capturar">${ic('plus')}</button></div>
    <div class="side-scroll">${NAV.map(g => `<div class="nav-g"><div class="nav-h">${g.g}</div>${g.items.map(navItem).join('')}</div>`).join('')}
      <div class="nav-g"><div class="nav-h">Departamentos<button data-a="go" data-r="config" title="Gerenciar departamentos">${ic('settings', 'sm')}</button></div>${areas || '<div class="sub" style="padding:4px 10px">Carregando…</div>'}</div>
    </div>
    <div class="side-foot" id="sideFoot"></div>`;
  renderSideFoot();
}
function renderSideFoot() {
  const el = $('#sideFoot'); if (!el) return;
  const xp = computeXP(), L = levelOf(xp), a = lvlXP(L), b = lvlXP(L + 1);
  const Y = window.mylifeSync, st = Y ? Y.state : 'off';
  const stl = { off: 'Sem sincronizar', syncing: 'Sincronizando…', error: 'Erro de sync', idle: 'Sincronizado' }[st] || st;
  el.innerHTML = `<button class="lvl" data-a="go" data-r="foco" title="Patente e XP"><div class="lvl-badge">${L}</div><div style="flex:1;min-width:0"><div class="lvl-t">${rankOf(L)}</div><div class="lvl-s">${xp} XP · próximo em ${b}</div><div class="lvl-bar"><i style="width:${Math.round(100 * (xp - a) / (b - a))}%"></i></div></div></button>
    <div class="foot-row"><button class="foot-btn" data-a="sync" title="${esc(Y && Y.error ? Y.error : stl)}"><span class="sync-dot" data-s="${st}"></span>${stl}</button><button class="foot-btn" style="flex:none;width:34px" data-a="theme" title="Alternar tema">${ic(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', 'sm')}</button><button class="foot-btn" style="flex:none;width:34px" data-a="go" data-r="config" title="Configurações">${ic('settings', 'sm')}</button></div>`;
}
function renderBnav() {
  const cur = R.name === 'projeto' ? 'projetos' : R.name;
  const b = (r, i, l) => `<button class="${cur === r ? 'on' : ''}" data-a="go" data-r="${r}">${ic(i)}<span>${l}</span></button>`;
  $('#bnav').innerHTML = b('painel', 'home', 'Painel') + b('tarefas', 'tasks', 'Tarefas') + `<button data-a="capture" aria-label="Capturar"><span class="fab">${ic('plus')}</span></button>` + b('projetos', 'folder', 'Projetos') + `<button data-a="menu">${ic('menu')}<span>Menu</span></button>`;
}
const openSide = () => { $('#side').classList.add('open'); $('#scrim').classList.add('on'); };
const closeSide = () => { $('#side').classList.remove('open'); if (!$('#drawer').classList.contains('on')) $('#scrim').classList.remove('on'); };

// ── Render principal ──
let pendingRender = false;
function renderAll(force) {
  renderSide(); renderBnav();
  const host = $('#content');
  if (!force && isTyping() && (host.contains(document.activeElement))) { pendingRender = true; return; }
  pendingRender = false;
  if (S.ready && lastLevel === null) lastLevel = levelOf(computeXP());
  if (!S.ready) { host.innerHTML = '<div class="empty"><div class="ei">' + ic('layers') + '</div>Carregando escritório…</div>'; return; }
  const V = VIEWS[R.name] || VIEWS.painel;
  const out = V(R.id) || {};
  $('#crumbs').innerHTML = out.crumbs || `<b>${esc(TITLES[R.name] || '')}</b>`;
  $('#topActions').innerHTML = out.actions != null ? out.actions : `<button class="btn sm icon show-m" data-a="cmdk" aria-label="Buscar">${ic('search', 'sm')}</button><button class="btn sm hide-m" data-a="cmdk">${ic('search', 'sm')}Buscar <span class="kbd">⌘K</span></button><button class="btn sm pri hide-m" data-a="capture">${ic('plus', 'sm')}Capturar</button>`;
  host.innerHTML = out.html || '';
  if (out.after) out.after();
  document.title = (TITLES[R.name] || 'MyLife') + ' · MyLife';
  if (drawerState) refreshDrawerMeta();
}
document.addEventListener('focusout', () => { setTimeout(() => { if (pendingRender && !isTyping()) renderAll(); }, 260); });

// ── Toast / XP ──
function toast(msg, action) {
  const el = document.createElement('div'); el.className = 'toast';
  el.innerHTML = `<span>${esc(msg)}</span>` + (action ? `<button>${esc(action.label)}</button>` : '');
  if (action) el.querySelector('button').onclick = () => { action.fn(); el.remove(); };
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), action ? 5200 : 2600);
}
function flyXP(n, from) {
  if (!n) return;
  const el = document.createElement('div'); el.className = 'xp-fly'; el.textContent = '+' + n + ' XP';
  const r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
  el.style.left = (r.left + r.width / 2 - 24) + 'px'; el.style.top = (r.top - 6) + 'px';
  document.body.appendChild(el); setTimeout(() => el.remove(), 1200);
}
let lastLevel = null;
function checkLevel() {
  const L = levelOf(computeXP());
  if (lastLevel !== null && L > lastLevel) toast('Promovido a ' + rankOf(L) + ' · nível ' + L);
  lastLevel = L;
}

// ── Componentes ──
function areaChip(id) { const a = areaOf(id); return a ? `<span class="chip"><span class="d" style="background:${esc(a.cor)}"></span>${esc(a.nome)}</span>` : ''; }
function areaTag(id) { const a = areaOf(id); return a ? `<span class="area-tag"><span class="d" style="background:${esc(a.cor)}"></span>${esc(a.icone || '')} ${esc(a.nome)}</span>` : '<span class="area-tag muted">Sem departamento</span>'; }
function dateChip(d, done) {
  if (!d) return '';
  const t = today(), cls = done ? '' : d < t ? 'late' : d === t ? 'today' : '';
  return `<span class="chip ${cls}">${ic('cal', 'sm')}${relDate(d)}</span>`;
}
function taskRow(t, o = {}) {
  const p = projOf(t.projeto), st = tStatus(t);
  const cl = (t.checklist || []), cld = cl.filter(x => x.d).length;
  const meta = [
    dateChip(t.date, t.done),
    t.prio ? `<span class="chip p${t.prio}">${ic('flag', 'sm')}P${t.prio}</span>` : '',
    st === 'doing' ? '<span class="chip acc">Fazendo</span>' : st === 'waiting' ? '<span class="chip today">Aguardando</span>' : '',
    !o.noArea ? areaChip(t.area) : '',
    p && !o.noProj ? `<span class="chip">${ic('folder', 'sm')}${esc(p.titulo)}</span>` : '',
    cl.length ? `<span class="chip">${ic('check', 'sm')}${cld}/${cl.length}</span>` : '',
    t.notas ? `<span class="chip">${ic('note', 'sm')}</span>` : '',
  ].filter(Boolean).join('');
  return `<div class="task${t.done ? ' done' : ''}" data-id="${esc(t.id)}">
    <button class="chk${t.prio ? ' p' + t.prio : ''}" data-a="t-done" data-id="${esc(t.id)}" aria-label="${t.done ? 'Reabrir' : 'Concluir'}">${ic('check')}</button>
    <div class="t-main" data-a="t-open" data-id="${esc(t.id)}"><div class="t-title">${esc(t.title)}</div>${meta ? `<div class="t-meta">${meta}</div>` : ''}</div>
    <div class="t-acts">${t.done ? '' : `<button class="ibtn${t.amanha ? ' on' : ''}" data-a="t-hl" data-id="${esc(t.id)}" title="${t.amanha ? 'Tirar dos destaques' : 'Destaque do dia'}">${ic('star', 'sm')}</button>`}<button class="ibtn danger" data-a="t-del" data-id="${esc(t.id)}" title="Excluir">${ic('trash', 'sm')}</button></div>
  </div>`;
}
const emptyBox = (icon, title, sub) => `<div class="empty"><div class="ei">${ic(icon)}</div><b>${esc(title)}</b>${sub ? `<span>${sub}</span>` : ''}</div>`;
function areaOptions(sel, none = 'Sem departamento') { return `<option value="">${none}</option>` + areasList().map(a => `<option value="${esc(a.id)}"${a.id === sel ? ' selected' : ''}>${esc(a.icone || '')} ${esc(a.nome)}</option>`).join(''); }
function projOptions(sel, area) {
  const ps = [...S.projects.values()].filter(p => p.status !== 'concluido' && (!area || p.area === area || p.id === sel)).sort((a, b) => a.titulo.localeCompare(b.titulo));
  return '<option value="">Sem projeto</option>' + ps.map(p => `<option value="${esc(p.id)}"${p.id === sel ? ' selected' : ''}>${esc(p.titulo)}</option>`).join('');
}
const qaddBox = (ctx, ph) => `<div class="qadd">${ic('plus')}<input data-qadd='${esc(JSON.stringify(ctx || {}))}' placeholder="${esc(ph || 'Adicionar tarefa…')}" aria-label="Nova tarefa"><span class="hint hide-m">hoje · amanhã · sex · 12/03 · !1 · #xp</span></div>`;

// ── Interpretação de texto livre (captura rápida) ──
function findArea(s) {
  const q = norm(s); if (!q) return null;
  return areasList().find(a => norm(a.id) === q) || areasList().find(a => norm(a.nome).startsWith(q)) || areasList().find(a => norm(a.nome).split(/[\s·&-]+/).some(w => w && w.startsWith(q))) || null;
}
function parseQuick(text) {
  let t = ' ' + text + ' ', date = '', prio = 0, area = '';
  t = t.replace(/\s!([1-3])(?=\s)/, (m, p) => { prio = +p; return ' '; });
  t = t.replace(/\s#([\p{L}\p{N}_-]+)(?=\s)/u, (m, s) => { const a = findArea(s); if (a) { area = a.id; return ' '; } return m; });
  const T = today();
  t = t.replace(/\s(hoje)(?=\s)/i, () => { date = T; return ' '; });
  if (!date) t = t.replace(/\s(amanh[ãa])(?=\s)/i, () => { date = addDays(T, 1); return ' '; });
  if (!date) t = t.replace(/\s(seg|ter|qua|qui|sex|s[áa]b|dom)(?:unda|ça|ca|rta|nta|ta|ado|ingo)?(?:-feira)?(?=\s)/i, (m, w) => {
    const i = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'].indexOf(norm(w)); if (i < 0) return m;
    let d = addDays(T, 1); while (wdIdx(d) !== i) d = addDays(d, 1); date = d; return ' ';
  });
  if (!date) t = t.replace(/\s(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?(?=\s)/, (m, d, mo, y) => {
    const now = new Date(); let yy = y ? (+y < 100 ? 2000 + +y : +y) : now.getFullYear();
    let s = yy + '-' + pad(+mo) + '-' + pad(+d); if (!y && s < T) s = (yy + 1) + '-' + pad(+mo) + '-' + pad(+d);
    if (+mo < 1 || +mo > 12 || +d < 1 || +d > 31) return m; date = s; return ' ';
  });
  return { title: t.replace(/\s+/g, ' ').trim(), date, prio, area };
}
function parsedChips(p) {
  return [p.date ? `<span class="chip today">${ic('cal', 'sm')}${relDate(p.date)}</span>` : '', p.prio ? `<span class="chip p${p.prio}">${ic('flag', 'sm')}P${p.prio}</span>` : '', p.area ? areaChip(p.area) : ''].join('');
}
async function addTaskFrom(text, ctx = {}) {
  const p = parseQuick(text); if (!p.title) return null;
  const proj = ctx.projeto ? projOf(ctx.projeto) : null;
  const d = { title: p.title, date: p.date || ctx.date || '', prio: p.prio || 0, area: p.area || ctx.area || (proj && proj.area) || '', projeto: ctx.projeto || '', status: ctx.status || 'todo', done: false, amanha: !!ctx.amanha, hlAt: ctx.amanha ? Date.now() : 0, createdAt: Date.now(), order: Date.now() };
  return safe(api.add('tasks', d));
}

// ── Ações de tarefa ──
async function toggleTask(id, btn) {
  const t = S.tasks.get(id); if (!t) return;
  const done = !t.done;
  if (btn) { btn.classList.add('pop'); btn.closest('.task') && btn.closest('.task').classList.toggle('done', done); }
  await safe(api.upd('tasks', id, { done, doneAt: done ? Date.now() : 0, status: done ? 'done' : 'todo', amanha: done ? false : t.amanha }));
  if (done) { flyXP(2 + (t.prio === 1 ? 3 : 0), btn); toast('Tarefa concluída', { label: 'Desfazer', fn: () => api.upd('tasks', id, { done: false, doneAt: 0, status: 'todo' }) }); }
  checkLevel();
}
async function toggleHL(id) {
  const t = S.tasks.get(id); if (!t) return;
  if (!t.amanha && highlights().length >= 3) { toast('Máximo de 3 destaques. Tire um antes.'); return; }
  await safe(api.upd('tasks', id, { amanha: !t.amanha, hlAt: Date.now() }));
}
async function delTask(id) {
  const t = S.tasks.get(id); if (!t) return;
  const { id: _, ...data } = t;
  await safe(api.del('tasks', id));
  if (drawerState && drawerState.id === id) closeDrawer();
  toast('Tarefa excluída', { label: 'Desfazer', fn: () => api.set('tasks', id, data) });
}

// ── Gaveta de detalhes ──
let drawerState = null;
function openDrawer(type, id) {
  drawerState = { type, id };
  const d = $('#drawer'); d.innerHTML = DRAWERS[type](id); d.classList.add('on'); d.setAttribute('aria-hidden', 'false');
  $('#scrim').classList.add('on');
  autoGrow(d);
  const f = d.querySelector('[data-autofocus]'); if (f) setTimeout(() => f.focus(), 120);
}
function closeDrawer() {
  if (pendingPatches.size) flushPatches.now ? flushPatches.now() : null;
  drawerState = null; const d = $('#drawer'); d.classList.remove('on'); d.setAttribute('aria-hidden', 'true');
  if (!$('#side').classList.contains('open')) $('#scrim').classList.remove('on');
  if (pendingRender) renderAll();
}
function refreshDrawerMeta() {
  if (!drawerState) return;
  const exists = { task: S.tasks, project: S.projects, pend: S.pend, area: S.areas, habit: S.habits }[drawerState.type];
  if (exists && drawerState.id && !exists.has(drawerState.id)) closeDrawer();
}
const autoGrow = root => $$('textarea.d-title', root).forEach(ta => { const f = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }; f(); ta.addEventListener('input', f); });
const savedFlash = () => { const s = $('#drawer .saved'); if (s) { s.textContent = 'Salvo'; s.style.opacity = 1; clearTimeout(s._t); s._t = setTimeout(() => { s.style.opacity = 0; }, 1200); } };
// campos com data-f salvam sozinhos (texto com atraso; selects na hora)
// acumula alterações de vários campos antes de gravar (nada se perde ao digitar rápido)
const pendingPatches = new Map();
const flushPatches = debounce(() => { const all = [...pendingPatches.entries()]; pendingPatches.clear(); all.forEach(([key, patch]) => { const [k, id] = key.split('|'); api.upd(k, id, patch).then(savedFlash, () => toast('Não deu pra salvar agora.')); }); }, 450);
function fieldSave(k, id, patch) { const key = k + '|' + id; pendingPatches.set(key, { ...(pendingPatches.get(key) || {}), ...patch }); flushPatches(); }
function onDrawerInput(e) {
  const el = e.target, f = el.dataset.f; if (!f || !drawerState || f === 'metaFocoH') return;
  const k = { task: 'tasks', project: 'projects', pend: 'pend', area: 'areas', habit: 'habits' }[drawerState.type];
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.dataset.num != null) v = Number(v) || 0;
  const patch = { [f]: v };
  if (f === 'title' || f === 'titulo') { if (!String(v).trim()) return; patch[f] = String(v).trim(); }
  if (k === 'tasks' && f === 'status') { patch.done = v === 'done'; patch.doneAt = v === 'done' ? Date.now() : 0; }
  if (k === 'tasks' && f === 'projeto' && v) { const p = projOf(v); if (p && p.area) patch.area = p.area; }
  if (k === 'projects' && f === 'status') patch.doneAt = v === 'concluido' ? Date.now() : 0;
  if (e.type === 'change' || el.tagName === 'SELECT' || el.type === 'date' || el.type === 'checkbox') { api.upd(k, drawerState.id, patch).then(savedFlash); if (el.tagName === 'SELECT' && el.dataset.rerender != null) setTimeout(() => openDrawer(drawerState.type, drawerState.id), 60); }
  else fieldSave(k, drawerState.id, patch);
}

// ── Modal: paleta de comandos e captura ──
let modalKind = null;
function openModal(kind, html) { modalKind = kind; $('#modal').innerHTML = html; $('#modalWrap').classList.add('on'); const f = $('#modal [data-autofocus]'); if (f) setTimeout(() => f.focus(), 30); }
function closeModal() { modalKind = null; $('#modalWrap').classList.remove('on'); $('#modal').innerHTML = ''; }

// Captura rápida
let capType = 'task';
const CAP_TYPES = [['task', 'Tarefa', 'tasks'], ['inbox', 'Entrada', 'inbox'], ['pend', 'Pendência', 'wait'], ['note', 'Nota', 'note'], ['project', 'Projeto', 'folder']];
function openCapture(type, ctx = {}) {
  capType = type || UI.capType || 'task';
  const area = ctx.area || (R.name === 'area' ? R.id : '') || (R.name === 'projeto' && projOf(R.id) ? projOf(R.id).area : '');
  const proj = ctx.projeto || (R.name === 'projeto' ? R.id : '');
  openModal('capture', capHTML(area, proj));
}
function capHTML(area, proj) {
  const ph = { task: 'O que precisa ser feito? Ex.: Enviar proposta ao cliente sex !1 #xp', inbox: 'Despeje aqui. Você organiza depois.', pend: 'O que você está aguardando?', note: 'Título da nota', project: 'Nome do projeto' }[capType];
  return `<div class="cap-types">${CAP_TYPES.map(([k, l, i]) => `<button class="${capType === k ? 'on' : ''}" data-a="cap-type" data-k="${k}">${ic(i, 'sm')}${l}</button>`).join('')}</div>
    <div class="cap-main"><input class="inp" id="capTitle" data-autofocus placeholder="${esc(ph)}" autocomplete="off"><div class="qadd-prev" id="capPrev" style="margin:4px 0 0"></div>
    ${capType === 'note' ? '<textarea class="ta" id="capBody" placeholder="Escreva… (aceita markdown simples)"></textarea>' : ''}
    ${capType === 'project' ? '<input class="inp" id="capObj" placeholder="Objetivo (resultado esperado)" style="height:36px;font-size:.9rem">' : ''}</div>
    <div class="cap-opts">
      ${capType !== 'inbox' ? `<select class="sel" id="capArea">${areaOptions(area)}</select>` : ''}
      ${['task', 'pend', 'note'].includes(capType) ? `<select class="sel" id="capProj">${projOptions(proj, '')}</select>` : ''}
      ${capType === 'task' ? `<input class="inp" type="date" id="capDate" title="Prazo"><select class="sel" id="capPrio">${PRIOS.map(p => `<option value="${p.id}">${p.id ? 'P' + p.id : 'Prioridade'}</option>`).join('')}</select>` : ''}
      ${capType === 'pend' ? `<input class="inp" id="capWho" placeholder="Quem?" style="width:140px"><input class="inp" type="date" id="capDate" title="Cobrar em" value="${addDays(today(), 3)}">` : ''}
      ${capType === 'project' ? `<select class="sel" id="capStatus">${PROJ_STATUS.filter(s => s.id !== 'concluido').map(s => `<option value="${s.id}">${s.label}</option>`).join('')}</select><input class="inp" type="date" id="capDate" title="Prazo">` : ''}
    </div>
    <div class="cap-foot"><span class="hint hide-m">Enter salva · Ctrl+Enter salva e continua · Esc fecha</span><span class="hint show-m"></span><button class="btn sm ghost" data-a="modal-close">Cancelar</button><button class="btn sm pri" data-a="cap-save">Salvar</button></div>`;
}
async function capSave(keep) {
  const title = ($('#capTitle') || {}).value || ''; if (!title.trim()) { $('#capTitle').focus(); return; }
  const v = id => ($('#' + id) || {}).value || '';
  const area = v('capArea'), proj = v('capProj');
  try {
    if (capType === 'task') {
      const p = parseQuick(title);
      await safe(api.add('tasks', { title: p.title, date: v('capDate') || p.date, prio: Number(v('capPrio')) || p.prio, area: p.area || area || (proj && projOf(proj) ? projOf(proj).area : ''), projeto: proj, status: 'todo', done: false, amanha: false, createdAt: Date.now(), order: Date.now() }));
    } else if (capType === 'inbox') await safe(api.add('inbox', { texto: title.trim(), createdAt: Date.now() }));
    else if (capType === 'pend') await safe(api.add('pend', { titulo: title.trim(), quem: v('capWho'), area, projeto: proj, desde: today(), cobrarEm: v('capDate'), status: 'aberta', createdAt: Date.now() }));
    else if (capType === 'note') { const r = await safe(api.add('notes', { titulo: title.trim(), corpo: v('capBody'), area, projeto: proj, fixada: false, createdAt: Date.now(), updatedAt: Date.now() })); if (!keep) { closeModal(); setUI('noteSel', r.id); go('notas', r.id); return; } }
    else if (capType === 'project') { const r = await safe(api.add('projects', { titulo: title.trim(), objetivo: v('capObj'), area, status: v('capStatus') || 'ativo', prazo: v('capDate'), createdAt: Date.now(), order: Date.now() })); if (!keep) { closeModal(); go('projeto', r.id); return; } }
    setUI('capType', capType);
    toast({ task: 'Tarefa criada', inbox: 'Na Entrada', pend: 'Pendência registrada', note: 'Nota criada', project: 'Projeto criado' }[capType]);
    if (keep) { $('#capTitle').value = ''; $('#capPrev').innerHTML = ''; $('#capTitle').focus(); } else closeModal();
  } catch (e) {}
}

// Paleta de comandos
let cmdSel = 0, cmdItems = [];
function openCmdk() {
  openModal('cmdk', `<div class="cmd-in">${ic('search')}<input id="cmdQ" data-autofocus placeholder="Buscar tarefas, projetos, notas… ou digite um comando" autocomplete="off"></div><div class="cmd-list" id="cmdList"></div><div class="cmd-foot"><span>↑↓ navegar</span><span>Enter abrir</span><span>Esc fechar</span></div>`);
  cmdSel = 0; cmdRender('');
}
function cmdRender(q) {
  const n = norm(q), hit = s => !n || norm(s).includes(n);
  const items = [];
  const pages = [...NAV.flatMap(g => g.items), { r: 'config', l: 'Configurações', i: 'settings' }];
  pages.filter(p => hit(p.l)).forEach(p => items.push({ g: 'Ir para', icon: ic(p.i, 'sm'), label: p.l, run: () => go(p.r) }));
  const acts = [
    ['Nova tarefa', 'plus', () => openCapture('task')], ['Nova nota', 'note', () => openCapture('note')], ['Novo projeto', 'folder', () => openCapture('project')],
    ['Nova pendência', 'wait', () => openCapture('pend')], ['Jogar na Entrada', 'inbox', () => openCapture('inbox')], ['Iniciar bloco de foco', 'play', () => go('foco')],
    ['Alternar tema claro/escuro', 'sun', () => toggleTheme()], ['Sincronizar agora', 'cloud', () => window.mylifeSync && window.mylifeSync.syncNow()], ['Abrir Google Agenda', 'cal', () => window.open('https://calendar.google.com', '_blank')],
  ];
  acts.filter(a => hit(a[0])).forEach(a => items.push({ g: 'Ações', icon: ic(a[1], 'sm'), label: a[0], run: a[2] }));
  if (n) {
    areasList().filter(a => hit(a.nome)).forEach(a => items.push({ g: 'Departamentos', icon: `<span class="emo">${esc(a.icone)}</span>`, label: a.nome, run: () => go('area', a.id) }));
    [...S.projects.values()].filter(p => hit(p.titulo) || hit(p.objetivo)).slice(0, 6).forEach(p => items.push({ g: 'Projetos', icon: ic('folder', 'sm'), label: p.titulo, sub: (areaOf(p.area) || {}).nome || '', run: () => go('projeto', p.id) }));
    tasksList().filter(t => hit(t.title) || hit(t.notas)).sort((a, b) => a.done - b.done).slice(0, 8).forEach(t => items.push({ g: 'Tarefas', icon: ic(t.done ? 'check' : 'tasks', 'sm'), label: t.title, sub: t.done ? 'feita' : relDate(t.date), run: () => openDrawer('task', t.id) }));
    [...S.notes.values()].filter(x => hit(x.titulo) || hit(x.corpo)).slice(0, 6).forEach(x => items.push({ g: 'Notas', icon: ic('note', 'sm'), label: x.titulo || 'Sem título', run: () => { setUI('noteSel', x.id); go('notas', x.id); } }));
    pendOpen().filter(x => hit(x.titulo) || hit(x.quem)).slice(0, 5).forEach(x => items.push({ g: 'Pendências', icon: ic('wait', 'sm'), label: x.titulo, sub: x.quem || '', run: () => openDrawer('pend', x.id) }));
    items.push({ g: 'Criar', icon: ic('plus', 'sm'), label: 'Criar tarefa “' + q.trim() + '”', run: () => addTaskFrom(q).then(() => toast('Tarefa criada')) });
  }
  cmdItems = items; if (cmdSel >= items.length) cmdSel = 0;
  let g = '', h = '';
  items.forEach((it, i) => { if (it.g !== g) { g = it.g; h += `<div class="cmd-g">${esc(g)}</div>`; } h += `<button class="cmd-i${i === cmdSel ? ' on' : ''}" data-a="cmd-run" data-i="${i}">${it.icon}<span>${esc(it.label)}</span>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</button>`; });
  $('#cmdList').innerHTML = h || '<div class="empty sm">Nada encontrado.</div>';
}
function cmdRun(i) { const it = cmdItems[i]; if (!it) return; closeModal(); it.run(); }

// ── Tema ──
function applyTheme(t) {
  const real = t === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : t;
  document.documentElement.dataset.theme = real;
  const m = $('meta[name=theme-color]'); if (m) m.content = real === 'dark' ? '#090B0F' : '#FBFBFC';
}
function toggleTheme() {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('mylife.theme', t); } catch (e) {}
  applyTheme(t); renderSideFoot();
}
