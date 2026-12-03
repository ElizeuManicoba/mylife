// ═══════════ 05 · GAVETAS, EVENTOS, ARRASTAR, INICIALIZAÇÃO ═══════════
const sel = (f, opts, cur, extra = '') => `<select class="sel" data-f="${f}" ${extra}>${opts.map(o => `<option value="${esc(o.id)}"${String(o.id) === String(cur) ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
const clHTML = t => (t.checklist || []).map((c, i) => `<div class="cl-item${c.d ? ' done' : ''}"><input type="checkbox" ${c.d ? 'checked' : ''} data-a="cl-tog" data-i="${i}"><input class="inp" value="${esc(c.t)}" data-cl="${i}"><button class="ibtn danger" data-a="cl-del" data-i="${i}">${ic('x', 'sm')}</button></div>`).join('') + `<div class="cl-item"><span style="width:16px;display:grid;place-items:center;color:var(--muted)">${ic('plus', 'sm')}</span><input class="inp" id="clNew" placeholder="Adicionar item"></div>`;
const DRAWERS = {
  task(id) {
    const t = S.tasks.get(id); if (!t) return '';
    return `<div class="drawer-h"><span class="eyebrow">Tarefa</span><span class="saved"></span><button class="ibtn${t.amanha ? ' on' : ''}" data-a="t-hl" data-id="${esc(id)}" title="Destaque do dia">${ic('star', 'sm')}</button><button class="ibtn" data-a="drawer-close" aria-label="Fechar">${ic('x')}</button></div>
      <div class="drawer-b"><textarea class="d-title" data-f="title" rows="1">${esc(t.title)}</textarea>
      <div class="props"><span class="pl">${ic('check', 'sm')}Status</span>${sel('status', TASK_STATUS, tStatus(t))}
        <span class="pl">${ic('cal', 'sm')}Prazo</span><div class="row-g" style="flex-wrap:nowrap;gap:4px"><input class="inp" type="date" data-f="date" value="${esc(t.date || '')}"><button class="btn sm ghost" data-a="t-date" data-v="0">Hoje</button><button class="btn sm ghost" data-a="t-date" data-v="1">Amanhã</button></div>
        <span class="pl">${ic('flag', 'sm')}Prioridade</span>${sel('prio', PRIOS, t.prio || 0, 'data-num')}
        <span class="pl">${ic('layers', 'sm')}Depto.</span><select class="sel" data-f="area" data-rerender>${areaOptions(t.area)}</select>
        <span class="pl">${ic('folder', 'sm')}Projeto</span><select class="sel" data-f="projeto">${projOptions(t.projeto, t.area)}</select></div>
      <div class="lab" style="margin-bottom:4px">Checklist</div><div id="clBox">${clHTML(t)}</div>
      <div class="field" style="margin-top:16px"><label>Notas</label><textarea class="ta" data-f="notas" placeholder="Detalhes, links, contexto…">${esc(t.notas || '')}</textarea></div>
      <div class="sub" style="font-size:.72rem">Criada ${t.createdAt ? relDate(ymd(new Date(t.createdAt))) : '—'}${t.doneAt ? ' · concluída ' + relDate(ymd(new Date(t.doneAt))) : ''}</div></div>
      <div class="drawer-f"><button class="btn sm danger" data-a="t-del" data-id="${esc(id)}">${ic('trash', 'sm')}Excluir</button><span class="sp"></span><button class="btn ${t.done ? '' : 'ok'}" data-a="t-done-d" data-id="${esc(id)}">${ic(t.done ? 'left' : 'check', 'sm')}${t.done ? 'Reabrir' : 'Concluir'}</button></div>`;
  },
  project(id) {
    const p = S.projects.get(id); if (!p) return '';
    return `<div class="drawer-h"><span class="eyebrow">Projeto</span><span class="saved"></span><button class="ibtn" data-a="drawer-close">${ic('x')}</button></div>
      <div class="drawer-b"><textarea class="d-title" data-f="titulo" rows="1" data-autofocus>${esc(p.titulo)}</textarea>
      <div class="props"><span class="pl">${ic('check', 'sm')}Status</span>${sel('status', PROJ_STATUS, p.status)}<span class="pl">${ic('layers', 'sm')}Depto.</span><select class="sel" data-f="area">${areaOptions(p.area)}</select><span class="pl">${ic('cal', 'sm')}Prazo</span><input class="inp" type="date" data-f="prazo" value="${esc(p.prazo || '')}"></div>
      <div class="field"><label>Objetivo (resultado esperado)</label><textarea class="ta" data-f="objetivo" style="min-height:70px">${esc(p.objetivo || '')}</textarea></div>
      <div class="field"><label>Notas do projeto</label><textarea class="ta" data-f="notas" style="min-height:140px" placeholder="Contexto, decisões, links…">${esc(p.notas || '')}</textarea></div></div>
      <div class="drawer-f"><button class="btn sm danger" data-a="pr-del" data-id="${esc(id)}">${ic('trash', 'sm')}Excluir projeto</button><span class="sp"></span><button class="btn" data-a="drawer-close">Pronto</button></div>`;
  },
  pend(id) {
    const x = S.pend.get(id); if (!x) return '';
    return `<div class="drawer-h"><span class="eyebrow">Pendência</span><span class="saved"></span><button class="ibtn" data-a="drawer-close">${ic('x')}</button></div>
      <div class="drawer-b"><textarea class="d-title" data-f="titulo" rows="1">${esc(x.titulo)}</textarea>
      <div class="props"><span class="pl">${ic('user', 'sm')}Quem</span><input class="inp" data-f="quem" value="${esc(x.quem || '')}" placeholder="Pessoa ou empresa">
        <span class="pl">${ic('bolt', 'sm')}Cobrar em</span><input class="inp" type="date" data-f="cobrarEm" value="${esc(x.cobrarEm || '')}">
        <span class="pl">${ic('clock', 'sm')}Desde</span><input class="inp" type="date" data-f="desde" value="${esc(x.desde || '')}">
        <span class="pl">${ic('check', 'sm')}Status</span>${sel('status', [{ id: 'aberta', label: 'Aguardando' }, { id: 'resolvida', label: 'Resolvida' }], x.status || 'aberta')}
        <span class="pl">${ic('layers', 'sm')}Depto.</span><select class="sel" data-f="area">${areaOptions(x.area)}</select>
        <span class="pl">${ic('folder', 'sm')}Projeto</span><select class="sel" data-f="projeto">${projOptions(x.projeto, '')}</select></div>
      <div class="field"><label>Notas</label><textarea class="ta" data-f="nota" placeholder="O que foi combinado, histórico de cobranças…">${esc(x.nota || '')}</textarea></div>${x.cobrancas ? `<div class="sub">${plural(x.cobrancas, 'cobrança registrada', 'cobranças registradas')}${x.ultimaCobranca ? ', a última ' + relDate(x.ultimaCobranca) : ''}.</div>` : ''}</div>
      <div class="drawer-f"><button class="btn sm danger" data-a="p-del" data-id="${esc(id)}">${ic('trash', 'sm')}</button><button class="btn sm" data-a="p-totask" data-id="${esc(id)}">${ic('tasks', 'sm')}Virar tarefa</button><span class="sp"></span>${x.status !== 'resolvida' ? `<button class="btn sm" data-a="p-cobrei" data-id="${esc(id)}">${ic('bolt', 'sm')}Cobrei</button><button class="btn sm ok" data-a="p-ok" data-id="${esc(id)}">${ic('check', 'sm')}Resolvida</button>` : ''}</div>`;
  },
  area(id) {
    const a = S.areas.get(id); if (!a) return '';
    return `<div class="drawer-h"><span class="eyebrow">Departamento</span><span class="saved"></span><button class="ibtn" data-a="drawer-close">${ic('x')}</button></div>
      <div class="drawer-b"><div class="row-g" style="flex-wrap:nowrap;margin-bottom:12px"><input class="inp" style="width:56px;height:48px;font-size:1.4rem;text-align:center;padding:0" data-f="icone" value="${esc(a.icone || '')}" maxlength="4"><textarea class="d-title" data-f="nome" rows="1" style="margin:0">${esc(a.nome)}</textarea></div>
      <div class="props"><span class="pl">Cor</span><input type="color" data-f="cor" value="${esc(a.cor || '#3B82F6')}" style="width:60px;height:32px;border:1px solid var(--border2);border-radius:8px;background:var(--panel);padding:3px"><span class="pl">Meta de foco</span><div class="row-g" style="flex-wrap:nowrap"><input class="inp" data-f="metaFocoH" inputmode="decimal" value="${a.metaFoco ? Math.round(a.metaFoco / 6) / 10 : ''}" placeholder="horas por semana" style="width:120px"><span class="sub">h/semana</span></div></div>
      <div class="field"><label>Descrição</label><textarea class="ta" data-f="desc">${esc(a.desc || '')}</textarea></div></div>
      <div class="drawer-f"><span class="sp"></span><button class="btn" data-a="drawer-close">Pronto</button></div>`;
  },
};

// ── Foco helpers ──
function audioUnlock() { try { const C = window.AudioContext || window.webkitAudioContext; if (C && !actx) actx = new C(); if (actx && actx.state === 'suspended') actx.resume(); } catch (e) {} }
function startFocus(min, extra = {}) { audioUnlock(); tSet({ dur: min, start: Date.now(), acc: 0, run: true, area: UI.fArea || 'concurso', ...extra }); }

// ── Foco preservado ao redesenhar ──
function renderKeepFocus() {
  const a = document.activeElement, host = $('#content');
  let k = null, pos = null;
  if (a && host.contains(a) && a.matches('input,textarea')) {
    pos = a.selectionStart;
    if (a.id) k = { q: '#' + a.id }; else if (a.dataset.ui) k = { q: `[data-ui="${a.dataset.ui}"]` }; else if (a.dataset.qadd != null) k = { q: '[data-qadd]', i: $$('[data-qadd]', host).indexOf(a) };
  }
  renderAll(true);
  if (k) { const el = k.i != null ? $$(k.q, host)[k.i] : $(k.q, host); if (el) { el.focus(); try { if (pos != null) el.setSelectionRange(pos, pos); } catch (e) {} } }
}
function parseHM(s) {
  s = String(s || '').trim().toLowerCase(); if (!s) return null;
  let m = s.match(/^(\d{1,2})\s*[:h]\s*(\d{1,2})?\s*(min)?$/); if (m) return (+m[1]) * 60 + (+(m[2] || 0));
  m = s.match(/^(\d+(?:[.,]\d+)?)$/); if (m) { const v = parseFloat(m[1].replace(',', '.')); return v <= 24 ? Math.round(v * 60) : Math.round(v); }
  return null;
}
const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'depto';
const num = v => { const n = parseInt(String(v == null ? '' : v).replace(/\D/g, ''), 10); return isNaN(n) ? 0 : n; };

// ── Clique (delegação única) ──
let dragEndAt = 0;
document.addEventListener('click', async e => {
  if (Date.now() - dragEndAt < 350) { e.preventDefault(); return; }
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, id = b.dataset.id;
  if (b.tagName === 'A' || (b.tagName === 'INPUT' && b.type !== 'checkbox')) { if (a !== 'cl-tog') return; }
  if (a === 'modal-bg' && e.target !== b) return;
  if (!['cl-tog'].includes(a)) e.preventDefault();
  const T = today();
  try {
    switch (a) {
      // navegação e shell
      case 'go': if (b.dataset.r === 'projeto' || b.dataset.r === 'area') go(b.dataset.r, id); else go(b.dataset.r); break;
      case 'menu': openSide(); break;
      case 'scrim': closeSide(); closeDrawer(); break;
      case 'cmdk': openCmdk(); break;
      case 'capture': openCapture(b.dataset.k); break;
      case 'sync': go('config'); break;
      case 'theme': toggleTheme(); break;
      case 'theme-set': try { localStorage.setItem('mylife.theme', b.dataset.k); } catch (err) {} applyTheme(b.dataset.k); renderAll(true); break;
      case 'ui': setUI(b.dataset.k, b.dataset.num != null ? Number(b.dataset.v) : b.dataset.v); if (b.dataset.k === 'tView' || b.dataset.k === 'prView') window.scrollTo(0, 0); renderAll(true); break;
      case 'modal-bg': case 'modal-close': closeModal(); break;
      case 'cap-type': { const area = ($('#capArea') || {}).value || '', proj = ($('#capProj') || {}).value || '', txt = ($('#capTitle') || {}).value || ''; capType = b.dataset.k; $('#modal').innerHTML = capHTML(area, proj); $('#capTitle').value = txt; $('#capTitle').focus(); break; }
      case 'cap-save': capSave(false); break;
      case 'cmd-run': cmdRun(Number(b.dataset.i)); break;
      case 'drawer-close': closeDrawer(); break;
      // tarefas
      case 't-done': await toggleTask(id, b); break;
      case 't-done-d': await toggleTask(id); openDrawer('task', id); break;
      case 't-open': openDrawer('task', id); break;
      case 't-hl': await toggleHL(id); if (drawerState && drawerState.type === 'task') openDrawer('task', drawerState.id); break;
      case 't-del': await delTask(id); break;
      case 't-date': { const d = addDays(T, Number(b.dataset.v)); await api.upd('tasks', drawerState.id, { date: d }); const inp = $('#drawer [data-f="date"]'); if (inp) inp.value = d; savedFlash(); break; }
      case 'cl-tog': case 'cl-del': {
        const t = S.tasks.get(drawerState.id); if (!t) break; const cl = (t.checklist || []).map(x => ({ ...x })), i = Number(b.dataset.i);
        if (a === 'cl-tog') cl[i].d = !cl[i].d; else cl.splice(i, 1);
        await api.upd('tasks', t.id, { checklist: cl }); $('#clBox').innerHTML = clHTML({ checklist: cl }); savedFlash(); break;
      }
      // plano do dia
      case 'brief-e': setUI('briefE', Number(b.dataset.n)); renderAll(true); break;
      case 'brief-edit': setUI('rebrief', T); setUI('briefE', (S.ops.get(T) || {}).energia || 0); renderAll(true); break;
      case 'brief-save': {
        const o = S.ops.get(T) || {}, en = UI.briefE || o.energia, mis = ($('#briefM') || {}).value || '';
        if (!en) { toast('Escolha a energia de 1 a 5.'); break; } if (!mis.trim()) { toast('Escreva a missão do dia.'); $('#briefM').focus(); break; }
        const first = !o.briefAt; setUI('rebrief', null); setUI('briefE', 0);
        await safe(api.upd('ops', T, { energia: en, missao: mis.trim(), briefAt: o.briefAt || Date.now() }));
        if (first) flyXP(2, b); renderAll(true); break;
      }
      case 'focus-start': if ([25, 30, 50, 90].includes(Number(b.dataset.n))) setUI('fPreset', Number(b.dataset.n)); startFocus(Number(b.dataset.n)); go('foco'); break;
      // placar e modo dia ruim (3.1)
      case 'pl-tog': {
        const pl = { ...placarOf(T) }, k = b.dataset.k, on = !pl[k];
        if (on) pl[k] = true; else delete pl[k];
        b.classList.toggle('on', on); if (on) flyXP(1, b);
        await safe(api.upd('ops', T, { placar: pl }));
        if (on && PLACAR.every(p => pl[p.id])) toast('Placar completo hoje.');
        checkLevel(); break;
      }
      case 'ruim-on': setUI('ruim', T); window.scrollTo(0, 0); if (R.name !== 'painel') go('painel'); else renderAll(true); break;
      case 'ruim-off': setUI('ruim', null); renderAll(true); break;
      case 'coach-save': {
        const c = {}; $$('[data-coach]').forEach(el => { c[el.dataset.coach] = el.value.trim(); }); c.at = Date.now();
        await safe(api.upd('ops', T, { coach: c })); const m = $('#coachMsg'); if (m) m.textContent = 'Salvo ✓'; break;
      }
      case 'def-save': {
        await safe(api.upd('cfg', 'perfil', { porque: $('#dfPorque').value.trim(), fuga: $('#dfFuga').value, alertas: $('#dfAlertas').value, updatedAt: Date.now() }));
        toast('Plano de defesa salvo'); break;
      }
      // hábitos
      case 'h-tog': toggleHabit(b.dataset.d, id, b); break;
      case 'h-day': setUI('hDate', addDays(UI.hDate && UI.hDate <= T ? UI.hDate : T, Number(b.dataset.n))); renderAll(true); break;
      case 'h-week': setUI('hWeek', addDays(UI.hWeek && UI.hWeek <= weekStart(T) ? UI.hWeek : weekStart(T), Number(b.dataset.n))); renderAll(true); break;
      case 'h-move': { const hs = habitsList(), i = hs.findIndex(h => h.id === id), j = i + Number(b.dataset.n); if (j < 0 || j >= hs.length) break; const oi = hs[i].order || i, oj = hs[j].order || j; await api.upd('habits', hs[i].id, { order: oj === oi ? oi + Number(b.dataset.n) : oj }); await api.upd('habits', hs[j].id, { order: oi }); break; }
      case 'h-arch': await api.upd('habits', id, { archived: true }); toast('Hábito arquivado. O histórico fica guardado.', { label: 'Desfazer', fn: () => api.upd('habits', id, { archived: false }) }); break;
      case 'h-add': { const n = ($('#hbNew') || {}).value || ''; if (!n.trim()) break; const used = habitsList().map(h => h.color); await api.add('habits', { name: n.trim(), target: Number($('#hbNewT').value) || 7, color: HB_COLORS.find(c => !used.includes(c)) || HB_COLORS[habitsList().length % HB_COLORS.length], order: Date.now(), createdAt: Date.now(), archived: false }); renderKeepFocus(); break; }
      case 'lock-save': saveLock(); break;
      // entrada
      case 'in-task': case 'in-pend': case 'in-note': case 'in-proj': case 'in-incub': case 'in-del': {
        const x = S.inbox.get(id); if (!x) break; const tx = x.texto || '';
        if (a === 'in-del') { await api.del('inbox', id); toast('Item descartado', { label: 'Desfazer', fn: () => api.set('inbox', id, { texto: tx, createdAt: x.createdAt }) }); break; }
        let r;
        if (a === 'in-task') { r = await addTaskFrom(tx); await api.del('inbox', id); if (r) openDrawer('task', r.id); }
        else if (a === 'in-pend') { r = await api.add('pend', { titulo: tx, quem: '', desde: T, cobrarEm: addDays(T, 3), status: 'aberta', createdAt: Date.now() }); await api.del('inbox', id); openDrawer('pend', r.id); }
        else if (a === 'in-note') { r = await api.add('notes', { titulo: tx.slice(0, 70), corpo: tx.length > 70 ? tx : '', fixada: false, createdAt: Date.now(), updatedAt: Date.now() }); await api.del('inbox', id); go('notas', r.id); }
        else if (a === 'in-proj') { r = await api.add('projects', { titulo: tx, status: 'ativo', area: guessArea(tx), createdAt: Date.now(), order: Date.now() }); await api.del('inbox', id); go('projeto', r.id); }
        else { await api.add('projects', { titulo: tx, status: 'incubadora', area: guessArea(tx), createdAt: Date.now(), order: Date.now() }); await api.del('inbox', id); toast('Na Incubadora de projetos'); }
        break;
      }
      // pendências
      case 'p-open': openDrawer('pend', id); break;
      case 'p-cobrei': { const x = S.pend.get(id); await api.upd('pend', id, { cobrancas: (x.cobrancas || 0) + 1, ultimaCobranca: T, cobrarEm: addDays(T, 3) }); toast('Cobrança registrada. Próxima em 3 dias.'); if (drawerState && drawerState.type === 'pend') openDrawer('pend', id); break; }
      case 'p-ok': await api.upd('pend', id, { status: 'resolvida', resolvidaAt: Date.now() }); toast('Pendência resolvida', { label: 'Desfazer', fn: () => api.upd('pend', id, { status: 'aberta' }) }); if (drawerState) closeDrawer(); break;
      case 'p-reopen': await api.upd('pend', id, { status: 'aberta', resolvidaAt: 0 }); break;
      case 'p-del': { const x = S.pend.get(id), { id: _, ...d } = x; await api.del('pend', id); closeDrawer(); toast('Pendência excluída', { label: 'Desfazer', fn: () => api.set('pend', id, d) }); break; }
      case 'p-totask': { const x = S.pend.get(id); const r = await api.add('tasks', { title: x.titulo + (x.quem ? ' (' + x.quem + ')' : ''), area: x.area || '', projeto: x.projeto || '', date: x.cobrarEm || '', prio: 0, status: 'todo', done: false, createdAt: Date.now(), order: Date.now(), notas: x.nota || '' }); await api.del('pend', id); openDrawer('task', r.id); break; }
      // projetos
      case 'pr-edit': openDrawer('project', id); break;
      case 'pr-done': await api.upd('projects', id, { status: 'concluido', doneAt: Date.now() }); toast('Projeto concluído 🎉', { label: 'Desfazer', fn: () => api.upd('projects', id, { status: 'ativo', doneAt: 0 }) }); break;
      case 'pr-del': { if (!confirm('Excluir este projeto? As tarefas continuam, sem vínculo.')) break; await api.del('projects', id); closeDrawer(); go('projetos'); break; }
      case 'b-add': setUI('bAdd', UI.bAdd === b.dataset.k ? null : b.dataset.k); renderAll(true); break;
      // departamentos
      case 'area-edit': openDrawer('area', id); break;
      case 'a-move': { const as = [...S.areas.values()].sort((x, y) => (x.ordem || 0) - (y.ordem || 0)), i = as.findIndex(x => x.id === id), j = i + Number(b.dataset.n); if (j < 0 || j >= as.length) break; await api.upd('areas', as[i].id, { ordem: j + 1 }); await api.upd('areas', as[j].id, { ordem: i + 1 }); as.forEach((x, k) => { if (k !== i && k !== j && x.ordem !== k + 1) api.upd('areas', x.id, { ordem: k + 1 }); }); break; }
      case 'a-arch': { const x = S.areas.get(id); await api.upd('areas', id, { arquivada: !x.arquivada }); break; }
      case 'a-add': { const n = ($('#arNew') || {}).value || ''; if (!n.trim()) break; let sid = slug(n); while (S.areas.has(sid)) sid += '-2'; const used = [...S.areas.values()].map(x => x.cor); await api.set('areas', sid, { nome: n.trim(), icone: '📁', cor: AREA_COLORS.find(c => !used.includes(c)) || AREA_COLORS[0], ordem: S.areas.size + 1, createdAt: Date.now() }); renderKeepFocus(); break; }
      // notas
      case 'note-go': setUI('noteSel', id); go('notas', id); break;
      case 'note-new': { const r = await api.add('notes', { titulo: '', corpo: '', area: UI.nArea || '', fixada: false, createdAt: Date.now(), updatedAt: Date.now() }); setUI('nPrev', false); go('notas', r.id); setTimeout(() => { const t = $('.ntitle'); if (t) t.focus(); }, 80); break; }
      case 'note-pin': { const n = S.notes.get(R.id); if (n) await api.upd('notes', n.id, { fixada: !n.fixada }); break; }
      case 'note-prev': setUI('nPrev', !UI.nPrev); renderAll(true); break;
      case 'note-del': { const n = S.notes.get(R.id); if (!n) break; const { id: _, ...d } = n; await api.del('notes', n.id); go('notas'); toast('Nota excluída', { label: 'Desfazer', fn: () => api.set('notes', n.id, d) }); break; }
      // foco
      case 'f-start': startFocus(UI.fPreset || 50, { projeto: ($('#fProj') || {}).value || '', tema: (($('#fTema') || {}).value || '').trim() }); renderAll(true); break;
      case 'f-pause': { const tm = tGet(); if (tm) { tm.acc = tElapsed(tm); tm.run = false; tSet(tm); } renderAll(true); break; }
      case 'f-resume': { const tm = tGet(); if (tm) { tm.start = Date.now(); tm.run = true; tSet(tm); } audioUnlock(); renderAll(true); break; }
      case 'f-end': { const tm = tGet(); if (tm) { tm.acc = tElapsed(tm); tm.run = false; tm.log = true; tm.min = Math.max(1, Math.round(tm.acc / 60000)); tSet(tm); } document.title = 'Foco · MyLife'; renderAll(true); break; }
      case 'f-manual': tSet({ log: true, manual: true, min: '', area: UI.fArea || 'concurso' }); renderAll(true); break;
      case 'f-discard': tSet(null); document.title = 'Foco · MyLife'; renderAll(true); break;
      case 'f-save': {
        const min = num($('#lgMin').value), q = num($('#lgQ').value), ac = Math.min(q, num($('#lgAc').value)), date = $('#lgDate').value && $('#lgDate').value <= T ? $('#lgDate').value : T;
        if (min <= 0) { toast('Informe os minutos.'); break; } if (min > 600) { toast('Mais de 10 h num bloco? Confira.'); break; }
        const rec = { date, min, q, ac, tema: $('#lgTema').value.trim(), area: $('#lgArea').value, projeto: $('#lgProj').value, at: Date.now() };
        await safe(api.add('blocks', rec)); tSet(null); flyXP(Math.floor(min / 5) + q + ac, b); checkLevel(); renderAll(true); break;
      }
      case 'f-del': { const x = S.blocks.get(id), { id: _, ...d } = x; await api.del('blocks', id); toast('Bloco excluído', { label: 'Desfazer', fn: () => api.set('blocks', id, d) }); break; }
      // diário
      case 'd-day': setUI('dDate', addDays(UI.dDate && UI.dDate <= T ? UI.dDate : T, Number(b.dataset.n))); renderAll(true); break;
      case 'd-save': { const r = await saveDiary(true); if (r) flyXP(3, b); const m = $('#dMsg'); if (m) m.textContent = 'Salvo ✓'; break; }
      // revisão
      case 'rv-step': { const ws = weekStart(T), r = S.reviews.get(ws) || {}, st = { ...(r.steps || {}) }, n = b.dataset.n; st[n] = !st[n]; await api.upd('reviews', ws, { steps: st }); break; }
      case 'rv-att': { const mm = parseHM($('#atMed').value); if (mm == null || mm > 1440) { toast('Use h:mm, ex.: 3:20'); break; } await api.set('atenc', addDays(weekStart(T), -7), { mediaMin: mm, top: $('#atTop').value.trim(), at: Date.now() }); toast('Tempo de Uso registrado'); break; }
      case 'rv-done': { const ws = weekStart(T), r = S.reviews.get(ws) || {}; await api.upd('reviews', ws, { notas: ($('#rvNotes') || {}).value || '', doneAt: r.doneAt || Date.now() }); if (!r.doneAt) { flyXP(15, b); toast('Revisão concluída. Boa semana!'); } checkLevel(); break; }
      // manual / config
      case 'or-open': { const pw = $('#orPass').value; if (!pw) break; try { orientHTML = await orientOpen(pw); try { sessionStorage.setItem('mylife.or', pw); } catch (err) {} renderAll(true); } catch (err) { $('#orErr').textContent = 'Senha incorreta.'; } break; }
      case 'sy-save': { const t = $('#syTok').value.trim(); if (!t) break; await window.mylifeSync.setToken(t); renderAll(true); break; }
      case 'sy-now': await window.mylifeSync.syncNow(); renderAll(true); break;
      case 'sy-del': if (confirm('Remover o token deste aparelho? Os dados locais continuam.')) { window.mylifeSync.clearToken(); renderAll(true); } break;
      case 'bk-export': {
        const data = localStorage.getItem('mylife.db.v1') || '{}', blob = new Blob([JSON.stringify({ app: 'mylife', v: 3, at: new Date().toISOString(), docs: JSON.parse(data) }, null, 1)], { type: 'application/json' });
        const dl = await window.claude.use('downloads'); await dl.save({ filename: 'mylife-backup-' + T + '.json', data: blob }); toast('Backup exportado'); break;
      }
    }
  } catch (err) { /* toast já exibido */ }
});
async function saveDiary(explicit) {
  const T = today(), d = UI.dDate && UI.dDate <= T ? UI.dDate : T, v = k => (($(`[data-df="${k}"]`) || {}).value || '').trim();
  const o = S.ops.get(d) || {}, aar = { plan: v('plan'), why: v('why'), next: v('next') }, hasAar = aar.plan || aar.why || aar.next;
  await api.upd('diary', d, { q1: v('q1'), q2: v('q2'), free: v('free'), m2: v('m2'), act: aar.next, updatedAt: Date.now() });
  const patch = { aar }; let first = false;
  if (explicit && hasAar && !o.debriefAt) { patch.debriefAt = Date.now(); first = true; }
  await api.upd('ops', d, patch);
  return first;
}
const diaryAuto = debounce(() => { saveDiary(false).then(() => { const m = $('#dMsg'); if (m) m.textContent = 'Salvo automaticamente'; }); }, 900);

// ── Entrada de texto ──
const uiTextRender = debounce(() => renderKeepFocus(), 220);
document.addEventListener('input', e => {
  const el = e.target;
  if ($('#drawer').contains(el) && el.dataset.f) return onDrawerInput(e);
  if (el.dataset.ui && el.tagName === 'INPUT') { setUI(el.dataset.ui, el.value); uiTextRender(); return; }
  if (el.dataset.nf && R.id) { if (el.dataset.nf === 'corpo' || el.dataset.nf === 'titulo' || el.dataset.nf === 'tags') { const s = $('#noteSaved'); if (s) s.textContent = 'Editando…'; noteSave(R.id, { [el.dataset.nf]: el.value }); } return; }
  if (el.dataset.df) { const m = $('#dMsg'); if (m) m.textContent = ''; diaryAuto(); return; }
  if (el.id === 'capTitle' && capType === 'task') { const p = parseQuick(el.value); $('#capPrev').innerHTML = parsedChips(p); return; }
  if (el.id === 'cmdQ') { cmdSel = 0; cmdRender(el.value); }
});
document.addEventListener('change', async e => {
  const el = e.target;
  if ($('#drawer').contains(el)) {
    if (el.dataset.cl != null && drawerState) { const t = S.tasks.get(drawerState.id); const cl = (t.checklist || []).map(x => ({ ...x })); const i = Number(el.dataset.cl); if (!el.value.trim()) cl.splice(i, 1); else cl[i].t = el.value.trim(); await api.upd('tasks', t.id, { checklist: cl }); savedFlash(); return; }
    if (el.dataset.f === 'metaFocoH') { const h = parseFloat(String(el.value).replace(',', '.')); await api.upd('areas', drawerState.id, { metaFoco: h > 0 ? Math.round(h * 60) : 0 }); savedFlash(); return; }
    if (el.dataset.f) return onDrawerInput(e);
    return;
  }
  if (el.dataset.ui && el.tagName === 'SELECT') { setUI(el.dataset.ui, el.value); renderAll(true); return; }
  if (el.dataset.prStatus) { await api.upd('projects', el.dataset.prStatus, { status: el.value, doneAt: el.value === 'concluido' ? Date.now() : 0 }); return; }
  if (el.dataset.hf) { const v = el.dataset.hf === 'target' ? Number(el.value) : el.value.trim(); if (v === '') { renderAll(true); return; } await api.upd('habits', el.dataset.id, { [el.dataset.hf]: v }); return; }
  if (el.dataset.af) { let v = el.value.trim(); if (el.dataset.af === 'metaFoco') { const h = parseFloat(v.replace(',', '.')); v = h > 0 ? Math.round(h * 60) : 0; } else if (!v) { renderAll(true); return; } await api.upd('areas', el.dataset.id, { [el.dataset.af]: v }); return; }
  if (el.dataset.nf && R.id && el.tagName === 'SELECT') { await api.upd('notes', R.id, { [el.dataset.nf]: el.value, updatedAt: Date.now() }); return; }
  if (el.id === 'bkFile' && el.files[0]) {
    try {
      const j = JSON.parse(await el.files[0].text()), docs = j.docs || j; let cur = {}; try { cur = JSON.parse(localStorage.getItem('mylife.db.v1') || '{}'); } catch (err) {}
      let n = 0; Object.keys(docs).forEach(p => Object.keys(docs[p] || {}).forEach(id => { if (!(cur[p] && cur[p][id])) { DB.collection(p).doc(id).set(docs[p][id]); n++; } }));
      toast(n ? plural(n, 'registro importado', 'registros importados') : 'Nada novo para importar');
    } catch (err) { toast('Arquivo inválido.'); }
    el.value = '';
  }
});
document.addEventListener('keydown', async e => {
  const el = e.target, k = e.key;
  if ((e.metaKey || e.ctrlKey) && k.toLowerCase() === 'k') { e.preventDefault(); modalKind === 'cmdk' ? closeModal() : openCmdk(); return; }
  if (k === 'Escape') { if (modalKind) closeModal(); else if (drawerState) closeDrawer(); else closeSide(); return; }
  if (modalKind === 'cmdk') {
    if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); cmdSel = (cmdSel + (k === 'ArrowDown' ? 1 : -1) + cmdItems.length) % Math.max(1, cmdItems.length); $$('.cmd-i').forEach((x, i) => x.classList.toggle('on', i === cmdSel)); const on = $('.cmd-i.on'); if (on) on.scrollIntoView({ block: 'nearest' }); return; }
    if (k === 'Enter') { e.preventDefault(); cmdRun(cmdSel); return; }
  }
  if (modalKind === 'capture' && k === 'Enter' && (el.id !== 'capBody' || e.metaKey || e.ctrlKey)) { e.preventDefault(); capSave(e.metaKey || e.ctrlKey); return; }
  if (k === 'Enter' && !e.shiftKey && el.matches('input')) {
    if (el.dataset.qadd != null) { e.preventDefault(); const v = el.value; if (!v.trim()) return; let ctx = {}; try { ctx = JSON.parse(el.dataset.qadd || '{}'); } catch (err) {} el.value = ''; await addTaskFrom(v, ctx); renderKeepFocus(); return; }
    if (el.id === 'inboxAdd') { e.preventDefault(); const v = el.value.trim(); if (!v) return; el.value = ''; await safe(api.add('inbox', { texto: v, createdAt: Date.now() })); renderKeepFocus(); return; }
    if (el.id === 'pendAdd') {
      e.preventDefault(); let v = ' ' + el.value + ' ', quem = ''; if (!v.trim()) return;
      v = v.replace(/\s@([\p{L}\p{N}._-]+)(?=\s)/u, (m, s) => { quem = s.replace(/[_.]/g, ' '); return ' '; });
      const p = parseQuick(v); if (!p.title) return; el.value = '';
      await safe(api.add('pend', { titulo: p.title, quem, area: p.area, desde: today(), cobrarEm: p.date || addDays(today(), 3), status: 'aberta', createdAt: Date.now() })); renderKeepFocus(); return;
    }
    if (el.id === 'clNew' && drawerState) { e.preventDefault(); const v = el.value.trim(); if (!v) return; const t = S.tasks.get(drawerState.id); const cl = [...(t.checklist || []), { t: v, d: false }]; await api.upd('tasks', t.id, { checklist: cl }); $('#clBox').innerHTML = clHTML({ checklist: cl }); $('#clNew').focus(); savedFlash(); return; }
    if (el.id === 'hbNew') { e.preventDefault(); $('[data-a="h-add"]').click(); return; }
    if (el.id === 'arNew') { e.preventDefault(); $('[data-a="a-add"]').click(); return; }
    if (el.id === 'briefM') { e.preventDefault(); $('[data-a="brief-save"]').click(); return; }
    if (el.id === 'orPass') { e.preventDefault(); $('[data-a="or-open"]').click(); return; }
    if (el.id === 'syTok') { e.preventDefault(); $('[data-a="sy-save"]').click(); return; }
  }
  if (isTyping() || e.metaKey || e.ctrlKey || e.altKey) return;
  if (k === 'n' || k === 'N') { e.preventDefault(); openCapture(); }
  else if (k === '/') { e.preventDefault(); openCmdk(); }
});

// ── Arrastar e soltar (mouse e toque; no toque, segurar ~220 ms) ──
let drag = null;
document.addEventListener('pointerdown', e => {
  const c = e.target.closest('[data-drag]'); if (!c || e.button > 0 || e.target.closest('button:not([data-drag]),input,select,a')) return;
  drag = { el: c, id: c.dataset.id, kind: c.dataset.drag, x0: e.clientX, y0: e.clientY, started: false, touch: e.pointerType !== 'mouse', armed: e.pointerType === 'mouse', ghost: null, over: null };
  if (drag.touch) drag.timer = setTimeout(() => { if (drag) { drag.armed = true; if (navigator.vibrate) navigator.vibrate(15); } }, 220);
});
document.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0, dist = Math.hypot(dx, dy);
  if (!drag.started) {
    if (!drag.armed) { if (dist > 8) { clearTimeout(drag.timer); drag = null; } return; }
    if (dist < 6) return;
    const r = drag.el.getBoundingClientRect(), g = drag.el.cloneNode(true);
    g.classList.add('kdrag'); g.style.width = r.width + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px';
    drag.offX = drag.x0 - r.left; drag.offY = drag.y0 - r.top; document.body.appendChild(g); drag.ghost = g; drag.el.classList.add('ghost'); drag.started = true;
  }
  drag.ghost.style.left = (e.clientX - drag.offX) + 'px'; drag.ghost.style.top = (e.clientY - drag.offY) + 'px';
  const t = document.elementFromPoint(e.clientX, e.clientY), col_ = t && t.closest('[data-drop]');
  const ok = col_ && col_.dataset.dropkind === drag.kind ? col_ : null;
  if (ok !== drag.over) { if (drag.over) drag.over.classList.remove('drop'); if (ok) ok.classList.add('drop'); drag.over = ok; }
  const board = drag.el.closest('.board'); if (board) { const br = board.getBoundingClientRect(); if (e.clientX > br.right - 40) board.scrollLeft += 12; else if (e.clientX < br.left + 40) board.scrollLeft -= 12; }
});
document.addEventListener('touchmove', e => { if (drag && (drag.started || drag.armed)) e.preventDefault(); }, { passive: false });
async function endDrag(cancel) {
  if (!drag) return; const d = drag; drag = null; clearTimeout(d.timer);
  if (!d.started) return;
  dragEndAt = Date.now(); d.ghost.remove(); d.el.classList.remove('ghost'); if (d.over) d.over.classList.remove('drop');
  if (cancel || !d.over) return;
  const to = d.over.dataset.drop;
  try {
    if (d.kind === 'task') { const t = S.tasks.get(d.id); if (!t || tStatus(t) === to) return; await api.upd('tasks', d.id, to === 'done' ? { status: 'done', done: true, doneAt: Date.now(), amanha: false, korder: Date.now() } : { status: to, done: false, doneAt: 0, korder: Date.now() }); if (to === 'done') { flyXP(2 + (t.prio === 1 ? 3 : 0), d.over); checkLevel(); } }
    else if (d.kind === 'proj') { const p = S.projects.get(d.id); if (!p || p.status === to) return; await api.upd('projects', d.id, { status: to, doneAt: to === 'concluido' ? Date.now() : 0, order: Date.now() }); }
  } catch (err) { toast('Não deu pra mover agora.'); }
}
document.addEventListener('pointerup', () => endDrag(false));
document.addEventListener('pointercancel', () => endDrag(true));
document.addEventListener('contextmenu', e => { if (drag && drag.touch) e.preventDefault(); });

// grava pendências de digitação antes de trocar de tela ou fechar a aba
window.addEventListener('hashchange', () => { noteFlush.now(); flushPatches.now(); diaryAuto.now(); }, true);
window.addEventListener('pagehide', () => { noteFlush.now(); flushPatches.now(); diaryAuto.now(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { noteFlush.now(); flushPatches.now(); diaryAuto.now(); } });
// ── Inicialização ──
function boot() {
  try { applyTheme(localStorage.getItem('mylife.theme') || 'auto'); } catch (e) {}
  R = parseHash();
  renderAll(true);
  initData().then(() => {});
  setInterval(tick, 1000);
  try { const p = sessionStorage.getItem('mylife.or'); if (p) orientOpen(p).then(h => { orientHTML = h; if (R.name === 'manual') renderAll(true); }, () => {}); } catch (e) {}
  try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if ((localStorage.getItem('mylife.theme') || 'auto') === 'auto') { applyTheme('auto'); renderSideFoot(); } }); } catch (e) {}
  let day = today(); setInterval(() => { if (today() !== day) { day = today(); renderAll(); } }, 60000);
  if (window.mylifeSync) window.mylifeSync.onChange(() => { if (R.name === 'config' && !isTyping()) renderAll(true); });
  const sideEl = $('#side'); sideEl.addEventListener('click', e => { if (e.target.closest('[data-a="go"]') && innerWidth <= 960) closeSide(); });
}
boot();
