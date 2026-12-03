// ═══════════ 03 · TELAS DE EXECUÇÃO ═══════════
const VIEWS = {};
const TIMER_KEY = 'mylife.timer.v1';
function tGet() { try { return JSON.parse(localStorage.getItem(TIMER_KEY) || 'null'); } catch (e) { return null; } }
function tSet(v) { try { v ? localStorage.setItem(TIMER_KEY, JSON.stringify(v)) : localStorage.removeItem(TIMER_KEY); } catch (e) {} }
const tElapsed = t => t ? (t.acc || 0) + (t.run ? Date.now() - t.start : 0) : 0;
const mmss = ms => { const s = Math.floor(Math.abs(ms) / 1000); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };

// ── PLACAR DO DIA (3.1) ──
function porqueBox() { return `<div class="porque"><div class="eyebrow">Meu porquê</div><div class="pq">${esc(porque())}</div></div>`; }
function placarCard(opts = {}) {
  const t = today(), pl = placarOf(t), n = PLACAR.filter(p => pl[p.id]).length, m = placarMes(t);
  const rows = PLACAR.map(p => `<button class="pl-item${pl[p.id] ? ' on' : ''}" style="--hc:${p.c}" data-a="pl-tog" data-k="${p.id}"><span class="hc">${ic('check')}</span><span class="pl-t"><b>${esc(p.l)}</b><small>${esc(p.d)}</small></span><span class="pl-m">${m.per[p.id]}/${m.days}<small>no mês</small></span></button>`).join('');
  return `<div class="card placar"><div class="card-h"><div class="h3">${ic('flag', 'sm')}Placar do dia</div><div class="acts"><span class="sub tnum">${m.full} de ${m.days} dias completos em ${MESES[parseD(t).getMonth()]}</span><div class="ring" style="--p:${Math.round(100 * n / PLACAR.length)};--c:var(--green)" data-l="${n}/${PLACAR.length}"></div></div></div>
    <div class="card-b">${opts.noWhy ? '' : porqueBox()}<div class="pl-grid">${rows}</div><div class="sub" style="margin-top:10px">Conta o mês, não a sequência. Um dia ruim não apaga os outros.</div></div></div>`;
}
function ruimView() {
  const t = today(), o = S.ops.get(t) || {}, c = o.coach || {}, hl = highlights().filter(x => !x.done)[0];
  const f = (lab, key, ph) => `<div class="field"><label>${lab}</label><input class="inp" data-coach="${key}" value="${esc(c[key] || '')}" placeholder="${esc(ph)}"></div>`;
  return {
    html: `<div class="ruim-banner"><div><div class="h1">Modo dia ruim</div><div class="sub" style="margin-top:6px">Hoje não precisa ser perfeito. Só o próximo passo. O resto do escritório fica escondido até você sair daqui.</div></div><button class="btn" data-a="ruim-off">${ic('x', 'sm')}Sair do modo dia ruim</button></div>
      ${porqueBox()}
      <div class="dash"><div class="c7 stack">${placarCard({ noWhy: true })}
        <div class="card"><div class="card-h"><div class="h3">${ic('compass', 'sm')}Autocoaching em 3 passos</div></div><div class="card-b">
          ${f('1. O que estou sentindo agora? (perceber e aceitar)', 'sinto', 'ex.: cansado, entediado, com vontade de fugir')}
          ${f('2. Que ferramenta vou usar?', 'ferramenta', 'ex.: timer de 10 min, sair do cômodo, um Pomodoro curto')}
          ${f('3. O que um bom treinador me diria?', 'frase', 'ex.: faz só 10 minutos; amanhã sobra menos')}
          <div class="row-g"><button class="btn pri" data-a="coach-save">${ic('check', 'sm')}Salvar</button><span class="sub" id="coachMsg">${c.at ? 'Salvo' : ''}</span></div></div></div></div>
      <div class="c5 stack">
        <div class="card"><div class="card-h"><div class="h3">${ic('bolt', 'sm')}Próximo passo</div></div><div class="card-b">${hl ? `<div class="hl" style="margin:0 0 12px"><button class="chk${hl.prio ? ' p' + hl.prio : ''}" data-a="t-done" data-id="${esc(hl.id)}">${ic('check')}</button><div class="t-title" data-a="t-open" data-id="${esc(hl.id)}" style="cursor:pointer">${esc(hl.title)}</div></div>` : ''}<button class="btn pri" data-a="focus-start" data-n="10">${ic('play', 'sm')}Só 10 minutos</button><div class="sub" style="margin-top:8px">Começar pequeno costuma puxar o resto.</div></div></div>
        <div class="card"><div class="card-h"><div class="h3">${ic('alert', 'sm')}Pensamentos de alerta</div></div><div class="card-b"><div class="sub" style="margin-bottom:8px">Se aparecer um destes, você está num ponto de escolha.</div><div class="row-g">${alertasList().map(x => `<span class="chip today" style="height:26px">${esc(x)}</span>`).join('') || '<span class="sub">Defina no Manual.</span>'}</div></div></div>
        <div class="card"><div class="card-h"><div class="h3">${ic('sparkle', 'sm')}Cardápio de fuga</div><div class="acts"><a class="card-link" href="#/manual">Editar ${ic('right', 'sm')}</a></div></div><div class="card-b"><div class="sub" style="margin-bottom:8px">Trocar uma fuga ruim por uma boa:</div><ul class="fuga">${fugaList().map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
      </div></div>`,
  };
}

// ── PAINEL ──
VIEWS.painel = () => {
  if (ruimOn()) return ruimView();
  const t = today(), hr = new Date().getHours(), o = S.ops.get(t) || {};
  const greet = hr < 5 ? 'Boa madrugada' : hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite';
  const due = dueToday(), od = overdue(), hl = highlights(), ap = activeProjects();
  const noNext = ap.filter(p => !nextAction(p.id)).length;
  const fT = focusMin(t, t), fW = focusMin(weekStart(t), t);
  const kpi = (k, v, d, r, cls, kc, icn) => `<button class="kpi ${cls || ''}" style="--kc:${kc}" data-a="go" data-r="${r}"><div class="k">${ic(icn, 'sm')}${k}</div><div class="v">${v}</div><div class="d">${d}</div></button>`;
  const kpis = `<div class="kpis">
    ${kpi('Para hoje', due.length, od.length ? `<span style="color:var(--red)">${plural(od.length, 'atrasada', 'atrasadas')}</span>` : 'nada atrasado', 'tarefas', od.length ? 'warn' : '', 'var(--accent)', 'tasks')}
    ${kpi('Entrada', S.inbox.size, S.inbox.size ? 'para processar' : 'zerada', 'entrada', S.inbox.size > 5 ? 'hot' : '', 'var(--amber)', 'inbox')}
    ${kpi('Pendências', pendOpen().length, pendDue().length ? `<span style="color:var(--amber)">${pendDue().length} para cobrar</span>` : 'nenhuma a cobrar', 'pendencias', '', 'var(--cyan)', 'wait')}
    ${kpi('Projetos ativos', ap.length, noNext ? `<span style="color:var(--amber)">${noNext} sem próxima ação</span>` : 'todos com próxima ação', 'projetos', '', 'var(--accent-2)', 'folder')}
    ${kpi('Foco hoje', fmtH(fT), fmtH(fW) + ' na semana', 'foco', '', 'var(--green)', 'target')}
  </div>`;

  // Plano do dia
  let plan;
  if (!o.briefAt || UI.rebrief === t) {
    const e = UI.briefE || o.energia || 0;
    plan = `<div class="eyebrow" style="margin-bottom:8px">Energia agora</div><div class="energy">${[1, 2, 3, 4, 5].map(n => `<button class="${e === n ? 'on' : ''}" data-a="brief-e" data-n="${n}">${n}</button>`).join('')}</div>
      ${e ? `<div class="mode" style="margin-top:8px"><b>${MODOS[e].t}.</b> ${MODOS[e].d}</div>` : ''}
      <div class="row-g" style="margin-top:12px"><input class="inp" id="briefM" placeholder="A missão do dia: a única coisa que faz o dia valer" value="${esc(o.missao || prevNext())}" style="flex:1;min-width:200px"><button class="btn pri" data-a="brief-save">Confirmar</button></div>`;
  } else {
    plan = `<div class="row-g" style="align-items:flex-start"><div style="flex:1;min-width:0"><div class="eyebrow">Missão do dia</div><div class="mission" style="margin-top:4px">${esc(o.missao || '—')}</div><div class="mode">Energia ${o.energia} · ${MODOS[o.energia] ? MODOS[o.energia].t : ''}</div></div><button class="ibtn" data-a="brief-edit" title="Refazer">${ic('edit', 'sm')}</button></div>`;
  }
  const slots = [0, 1, 2].map(i => { const x = hl[i]; return x ? `<div class="hl${x.done ? ' done' : ''}"><span class="n">${i + 1}</span><button class="chk${x.prio ? ' p' + x.prio : ''}" data-a="t-done" data-id="${esc(x.id)}">${ic('check')}</button><div class="t-title" data-a="t-open" data-id="${esc(x.id)}" style="cursor:pointer">${esc(x.title)}</div>${areaChip(x.area)}</div>` : `<button class="hl empty-slot" data-a="go" data-r="tarefas" style="width:100%"><span class="n" style="background:var(--panel2);color:var(--faint)">${i + 1}</span>Escolher destaque com ★ em Tarefas</button>`; }).join('');
  const planCard = `<div class="card"><div class="card-h"><div class="h3">${ic('sparkle', 'sm')}Plano do dia</div><div class="acts"><span class="sub">${longDate(t)}</span></div></div><div class="card-b">${plan}<div class="eyebrow" style="margin:16px 0 0">Destaques · máx. 3</div>${slots}</div></div>`;

  // Hoje
  const rest = due.filter(x => !x.amanha).sort(sortTasks);
  const todayCard = `<div class="card"><div class="card-h"><div class="h3">${ic('tasks', 'sm')}Para hoje <span class="badge">${rest.length}</span></div><div class="acts"><a class="card-link" href="#/tarefas">Todas ${ic('right', 'sm')}</a></div></div><div class="card-b">${qaddBox({ date: t }, 'Adicionar para hoje…')}<div class="list">${rest.length ? rest.slice(0, 12).map(x => taskRow(x)).join('') : emptyBox('check', 'Dia limpo', 'Nada vencendo hoje além dos destaques.')}</div>${rest.length > 12 ? `<a class="card-link" href="#/tarefas" style="margin-top:8px">+${rest.length - 12} tarefas</a>` : ''}</div></div>`;

  // Hábitos
  const habs = habitsList(), hd = (S.hlog.get(t) || {}).done || {};
  const hn = habs.filter(h => hd[h.id]).length;
  const habCard = `<div class="card"><div class="card-h"><div class="h3">${ic('flame', 'sm')}Hábitos de hoje</div><div class="acts"><div class="ring" style="--p:${habs.length ? Math.round(100 * hn / habs.length) : 0};--c:var(--green);width:34px;height:34px" data-l="${hn}/${habs.length}"></div></div></div><div class="card-b">${habs.length ? habs.map(h => { const st = habitStats(h); return `<button class="habit-q${hd[h.id] ? ' on' : ''}" style="--hc:${hbColor(h)}" data-a="h-tog" data-d="${t}" data-id="${esc(h.id)}"><span class="hc">${ic('check')}</span><span class="hn">${esc(h.name)}</span><span class="hs" title="no mês">${st.mN}/${st.mExp}</span></button>`; }).join('') : emptyBox('flame', 'Sem hábitos', '<a href="#/habitos">Criar o primeiro</a>')}</div></div>`;

  // Foco
  const tm = tGet();
  const focusCard = `<div class="card"><div class="card-h"><div class="h3">${ic('target', 'sm')}Foco</div><div class="acts"><a class="card-link" href="#/foco">Abrir ${ic('right', 'sm')}</a></div></div><div class="card-b">${tm && !tm.log
    ? `<div style="text-align:center;padding:6px 0"><div class="tnum" id="miniTimer" style="font-size:2.2rem;font-weight:750;letter-spacing:-.04em">--:--</div><div class="sub">${esc((areaOf(tm.area) || {}).nome || 'Bloco')} ${tm.tema ? '· ' + esc(tm.tema) : ''}</div><a class="btn sm" href="#/foco" style="margin-top:10px">Ver bloco</a></div>`
    : `<div class="row-g" style="justify-content:space-between"><div><div class="tnum" style="font-size:1.6rem;font-weight:750;letter-spacing:-.03em">${fmtH(fW)}</div><div class="sub">foco na semana</div></div><div class="row-g">${[25, 50, 90].map(n => `<button class="btn sm" data-a="focus-start" data-n="${n}">${ic('play', 'sm')}${n}</button>`).join('')}</div></div>${weekMiniBars()}`}</div></div>`;

  // Projetos
  const projCard = `<div class="card"><div class="card-h"><div class="h3">${ic('folder', 'sm')}Projetos em execução <span class="badge">${ap.length}</span></div><div class="acts"><a class="card-link" href="#/projetos">Todos ${ic('right', 'sm')}</a></div></div><div class="card-b"><div class="pgrid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${ap.length ? ap.sort((a, b) => (a.prazo || '9').localeCompare(b.prazo || '9')).slice(0, 6).map(p => projCard_(p, true)).join('') : emptyBox('folder', 'Nenhum projeto em execução', '')}</div></div></div>`;

  // Departamentos
  const depCard = `<div class="card"><div class="card-h"><div class="h3">${ic('layers', 'sm')}Departamentos</div></div><div class="card-b" style="padding-top:6px">${areasList().map(a => { const ot = openTasks().filter(x => x.area === a.id), late = ot.filter(x => x.date && x.date < t).length, pa = activeProjects().filter(p => p.area === a.id).length; return `<div class="dept" style="--ac:${esc(a.cor)}" data-a="go" data-r="area" data-id="${esc(a.id)}"><div class="di">${esc(a.icone)}</div><div style="min-width:0"><div class="dn">${esc(a.nome)}</div><div class="ds">${plural(pa, 'projeto ativo', 'projetos ativos')}${late ? ` · <span style="color:var(--red)">${late} atrasada${late > 1 ? 's' : ''}</span>` : ''}</div></div><div class="dv"><b>${ot.length}</b>abertas</div></div>`; }).join('')}</div></div>`;

  const nudges = [];
  if (hr >= 17 && !o.debriefAt) nudges.push(`<div class="card pad row-g" style="margin-bottom:16px;border-color:var(--accent-bd)">${ic('book')}<div style="flex:1;min-width:200px"><b>Fechar o dia</b><div class="sub">3 linhas: planejado × realizado, por quê, primeira ação de amanhã.</div></div><a class="btn pri sm" href="#/diario">Fazer agora</a></div>`);
  if (reviewDue()) nudges.push(`<div class="card pad row-g" style="margin-bottom:16px;border-color:var(--amber-bg)">${ic('review')}<div style="flex:1;min-width:200px"><b>Revisão semanal pendente</b><div class="sub">20 minutos para zerar a Entrada, revisar projetos e planejar a semana.</div></div><a class="btn sm" href="#/revisao">Revisar</a></div>`);

  return {
    html: `<div class="hello"><div><div class="h1">${greet}, <span>Elizeu</span>.</div><div class="sub" style="margin-top:6px">${longDate(t).replace(/^./, c => c.toUpperCase())} · ${plural(due.length, 'tarefa', 'tarefas')} para hoje · ${plural(hl.filter(x => !x.done).length, 'destaque', 'destaques')}</div></div><div class="row-g"><button class="btn" data-a="ruim-on" title="Mostra só o placar, o autocoaching e o próximo passo">${ic('moon', 'sm')}Dia ruim</button><a class="btn" href="https://calendar.google.com" target="_blank" rel="noopener">${ic('cal', 'sm')}Agenda</a><button class="btn pri" data-a="capture">${ic('plus', 'sm')}Capturar <span class="kbd hide-m" style="background:rgba(255,255,255,.15);border-color:transparent;color:#fff">N</span></button></div></div>
      ${placarCard()}${nudges.join('')}${kpis}
      <div class="dash"><div class="c8 stack">${planCard}${todayCard}${projCard}</div><div class="c4 stack">${habCard}${focusCard}${depCard}</div></div>`,
    after: () => { updMiniTimer(); },
  };
};
function prevNext() { const y = S.ops.get(addDays(today(), -1)); return (y && y.aar && y.aar.next) || ''; }
function weekMiniBars() {
  const ws = weekStart(today()), vals = [0, 1, 2, 3, 4, 5, 6].map(i => focusMin(addDays(ws, i), addDays(ws, i))), mx = Math.max(60, ...vals);
  return `<div class="bars" style="height:80px;margin-top:10px">${vals.map((v, i) => `<div class="bc"><div class="stk" style="height:${Math.max(4, Math.round(80 * v / mx))}%;background:${addDays(ws, i) === today() ? 'var(--accent)' : 'var(--border2)'}"></div><span class="bl${addDays(ws, i) === today() ? ' today' : ''}">${WD1[i]}</span></div>`).join('')}</div>`;
}
function updMiniTimer() { const el = $('#miniTimer'), tm = tGet(); if (!el || !tm) return; const rem = tm.dur * 60000 - tElapsed(tm); el.textContent = (rem < 0 ? '+' : '') + mmss(rem); el.style.color = rem < 0 ? 'var(--green)' : tm.run ? 'var(--accent)' : 'var(--muted)'; }

// ── ENTRADA (caixa de captura, estilo GTD) ──
VIEWS.entrada = () => {
  const items = [...S.inbox.values()].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  const row = x => `<div class="inbox-i"><div class="it">${esc(x.texto)}<small>${x.createdAt ? relDate(ymd(new Date(x.createdAt))) : ''}</small></div><div class="proc">
    <button class="btn sm" data-a="in-task" data-id="${esc(x.id)}">${ic('tasks', 'sm')}<span class="hide-m">Tarefa</span></button>
    <button class="btn sm" data-a="in-pend" data-id="${esc(x.id)}" title="Pendência">${ic('wait', 'sm')}</button>
    <button class="btn sm" data-a="in-note" data-id="${esc(x.id)}" title="Nota">${ic('note', 'sm')}</button>
    <button class="btn sm" data-a="in-proj" data-id="${esc(x.id)}" title="Projeto">${ic('folder', 'sm')}</button>
    <button class="btn sm" data-a="in-incub" data-id="${esc(x.id)}" title="Incubadora (algum dia)">${ic('archive', 'sm')}</button>
    <button class="ibtn danger" data-a="in-del" data-id="${esc(x.id)}" title="Excluir">${ic('trash', 'sm')}</button></div></div>`;
  return {
    html: `<div class="page-head"><div><div class="h1">Entrada</div><div class="sub">Tudo que chega cai aqui primeiro. Processe de cima para baixo: virou tarefa, pendência, nota, projeto, incubadora ou lixo.</div></div><span class="badge" style="height:26px;font-size:.8rem;padding:0 10px">${items.length}</span></div>
      <div class="qadd">${ic('inbox')}<input id="inboxAdd" placeholder="Despeje uma ideia, pedido ou lembrete e tecle Enter" aria-label="Nova entrada"></div>
      ${items.length ? items.map(row).join('') : emptyBox('inbox', 'Entrada zerada', 'Cabeça livre. Use N ou o botão + para capturar de qualquer tela.')}`,
  };
};

// ── TAREFAS ──
VIEWS.tarefas = () => {
  const v = UI.tView || 'hoje', fa = UI.tArea || '', q = norm(UI.tQ || '');
  const T = today();
  let all = tasksList().filter(t => (!fa || t.area === fa) && (!q || norm(t.title).includes(q) || norm(t.notas).includes(q)));
  const open = all.filter(t => !t.done);
  const grp = (title, list, cls = '') => list.length ? `<div class="grp"><div class="grp-h"><span class="${cls}">${title}</span><span class="badge">${list.length}</span></div><div class="list">${list.map(x => taskRow(x, { noArea: !!fa })).join('')}</div></div>` : '';
  let body = '', ctx = {};
  if (v === 'hoje') {
    ctx = { date: T };
    const od = open.filter(t => t.date && t.date < T).sort(sortTasks), hl = open.filter(t => t.amanha && !(t.date && t.date < T)), td = open.filter(t => t.date === T && !t.amanha).sort(sortTasks);
    body = grp('Atrasadas', od, 'late') + grp('★ Destaques', hl) + grp('Hoje', td);
    if (!body) body = emptyBox('check', 'Nada para hoje', 'Puxe algo de “Próximos 7 dias” ou “Sem data”.');
  } else if (v === 'prox') {
    for (let i = 0; i < 7; i++) { const d = addDays(T, i), l = open.filter(t => t.date === d).sort(sortTasks); body += grp(i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : WDF[wdIdx(d)].replace(/^./, c => c.toUpperCase()) + ' · ' + dm(d), l); }
    const later = open.filter(t => t.date && t.date > addDays(T, 6)).sort(sortTasks); body += grp('Depois', later);
    if (!body) body = emptyBox('cal', 'Semana livre', 'Nenhuma tarefa com prazo nos próximos dias.');
  } else if (v === 'todas') {
    const by = UI.tGroup || 'area';
    if (by === 'area') { areasList().forEach(a => { body += grp(esc(a.icone) + ' ' + esc(a.nome), open.filter(t => t.area === a.id).sort(sortTasks)); }); body += grp('Sem departamento', open.filter(t => !areaOf(t.area)).sort(sortTasks)); }
    else { [...S.projects.values()].forEach(p => { body += grp(esc(p.titulo), open.filter(t => t.projeto === p.id).sort(sortTasks)); }); body += grp('Avulsas', open.filter(t => !projOf(t.projeto)).sort(sortTasks)); }
    if (!body) body = emptyBox('tasks', 'Nenhuma tarefa aberta', '');
  } else if (v === 'semdata') {
    const l = open.filter(t => !t.date).sort((a, b) => (a.prio || 9) - (b.prio || 9) || (a.createdAt || 0) - (b.createdAt || 0));
    body = l.length ? `<div class="list">${l.map(x => taskRow(x)).join('')}</div>` : emptyBox('cal', 'Tudo tem data', '');
  } else {
    const l = all.filter(t => t.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0)).slice(0, 80);
    const days = {}; l.forEach(t => { const d = t.doneAt ? ymd(new Date(t.doneAt)) : 'antes'; (days[d] = days[d] || []).push(t); });
    body = Object.keys(days).map(d => grp(d === 'antes' ? 'Antes' : relDate(d).replace(/^./, c => c.toUpperCase()), days[d])).join('') || emptyBox('check', 'Nada concluído ainda', '');
  }
  if (fa) ctx.area = fa;
  const cnt = { hoje: open.filter(t => (t.date && t.date <= T) || t.amanha).length, prox: open.filter(t => t.date && t.date >= T && t.date <= addDays(T, 6)).length, todas: open.length, semdata: open.filter(t => !t.date).length };
  const tabs = [['hoje', 'Hoje'], ['prox', 'Próximos 7 dias'], ['todas', 'Todas'], ['semdata', 'Sem data'], ['feitas', 'Concluídas']];
  return {
    html: `<div class="page-head"><div><div class="h1">Tarefas</div><div class="sub">${plural(open.length, 'aberta', 'abertas')} · ${plural(tasksList().filter(t => t.done && t.doneAt && ymd(new Date(t.doneAt)) >= weekStart(T)).length, 'concluída', 'concluídas')} nesta semana</div></div></div>
      <div class="toolbar"><div class="seg">${tabs.map(([k, l]) => `<button class="${v === k ? 'on' : ''}" data-a="ui" data-k="tView" data-v="${k}">${l}${cnt[k] != null ? ` <span class="badge">${cnt[k]}</span>` : ''}</button>`).join('')}</div><span class="sp"></span>
        ${v === 'todas' ? `<div class="seg"><button class="${(UI.tGroup || 'area') === 'area' ? 'on' : ''}" data-a="ui" data-k="tGroup" data-v="area">Por depto.</button><button class="${UI.tGroup === 'proj' ? 'on' : ''}" data-a="ui" data-k="tGroup" data-v="proj">Por projeto</button></div>` : ''}
        <select class="sel" style="width:auto;height:32px" data-ui="tArea">${areaOptions(fa, 'Todos os departamentos')}</select>
        <input class="inp" style="width:180px;height:32px" placeholder="Filtrar…" data-ui="tQ" value="${esc(UI.tQ || '')}"></div>
      ${v !== 'feitas' ? qaddBox(ctx) : ''}${body}`,
  };
};

// ── PENDÊNCIAS (aguardando terceiros) ──
VIEWS.pendencias = () => {
  const v = UI.pView || 'abertas', T = today();
  const row = x => { const age = x.desde ? diffDays(x.desde, T) : 0, late = x.cobrarEm && x.cobrarEm <= T && x.status !== 'resolvida';
    return `<div class="pend"><div class="pa">${esc(initials(x.quem))}</div><div class="pm" data-a="p-open" data-id="${esc(x.id)}"><div class="pt">${esc(x.titulo)}</div><div class="ps">${x.quem ? `<span>${ic('user', 'sm')} ${esc(x.quem)}</span>` : ''}<span>${age > 0 ? 'há ' + plural(age, 'dia', 'dias') : 'desde hoje'}</span>${x.cobrarEm && x.status !== 'resolvida' ? `<span class="chip ${late ? 'late' : ''}">${ic('bolt', 'sm')}cobrar ${relDate(x.cobrarEm)}</span>` : ''}${x.cobrancas ? `<span>${plural(x.cobrancas, 'cobrança', 'cobranças')}</span>` : ''}${areaChip(x.area)}</div></div>
      ${x.status !== 'resolvida' ? `<button class="btn sm" data-a="p-cobrei" data-id="${esc(x.id)}" title="Registrar cobrança (+3 dias)">${ic('bolt', 'sm')}<span class="hide-m">Cobrei</span></button><button class="btn sm ok" data-a="p-ok" data-id="${esc(x.id)}">${ic('check', 'sm')}<span class="hide-m">Resolvida</span></button>` : `<button class="btn sm ghost" data-a="p-reopen" data-id="${esc(x.id)}">Reabrir</button>`}</div>`; };
  const open = pendOpen().sort((a, b) => (a.cobrarEm || '9').localeCompare(b.cobrarEm || '9'));
  const now = open.filter(x => x.cobrarEm && x.cobrarEm <= T), wait = open.filter(x => !(x.cobrarEm && x.cobrarEm <= T));
  const done = [...S.pend.values()].filter(x => x.status === 'resolvida').sort((a, b) => (b.resolvidaAt || 0) - (a.resolvidaAt || 0));
  const card = (t, l, c) => l.length ? `<div class="grp"><div class="grp-h"><span class="${c || ''}">${t}</span><span class="badge">${l.length}</span></div><div class="card" style="padding:4px">${l.map(row).join('')}</div></div>` : '';
  return {
    html: `<div class="page-head"><div><div class="h1">Pendências</div><div class="sub">O que depende de outra pessoa. Cada item tem data para cobrar. Assim nada fica esquecido.</div></div></div>
      <div class="toolbar"><div class="seg"><button class="${v === 'abertas' ? 'on' : ''}" data-a="ui" data-k="pView" data-v="abertas">Abertas <span class="badge">${open.length}</span></button><button class="${v === 'resolvidas' ? 'on' : ''}" data-a="ui" data-k="pView" data-v="resolvidas">Resolvidas</button></div></div>
      <div class="qadd">${ic('wait')}<input id="pendAdd" placeholder="Ex.: Retorno da proposta @Carlos sex #xp" aria-label="Nova pendência"><span class="hint hide-m">@pessoa · data de cobrança · #depto</span></div>
      ${v === 'abertas' ? (card('Cobrar agora', now, 'late') + card('Aguardando', wait) || emptyBox('wait', 'Nada pendente com terceiros', 'Quando delegar ou pedir algo, registre aqui.')) : (done.length ? `<div class="card" style="padding:4px">${done.slice(0, 60).map(row).join('')}</div>` : emptyBox('check', 'Nenhuma resolvida ainda', ''))}`,
  };
};

// ── PROJETOS ──
function projCard_(p, compact) {
  const a = areaOf(p.area), pr = projProgress(p.id), na = nextAction(p.id), st = PROJ_STATUS.find(s => s.id === p.status) || PROJ_STATUS[3];
  const needs = ['ativo', 'continuo'].includes(p.status);
  return `<div class="pcard" style="--ac:${a ? esc(a.cor) : 'var(--muted)'}" data-a="go" data-r="projeto" data-id="${esc(p.id)}">
    <div class="row-g" style="justify-content:space-between">${areaTag(p.area)}${compact ? '' : `<span class="chip"><span class="d" style="background:${st.color}"></span>${st.label}</span>`}</div>
    <div><div class="pt">${esc(p.titulo)}</div>${p.objetivo && !compact ? `<div class="po" style="margin-top:4px">${esc(p.objetivo)}</div>` : ''}</div>
    ${needs || na ? `<div class="pna${!na ? ' none' : ''}">${ic(na ? 'right' : 'alert', 'sm')}<span>${na ? esc(na.title) : 'Sem próxima ação definida'}</span></div>` : ''}
    <div><div class="prog" style="--pc:${a ? esc(a.cor) : 'var(--accent)'}"><i style="width:${pr.pct}%"></i></div></div>
    <div class="pfoot"><span>${pr.total ? pr.done + '/' + pr.total + ' tarefas' : 'sem tarefas'}</span>${p.prazo ? `<span class="sp"></span>${dateChip(p.prazo, p.status === 'concluido')}` : ''}</div></div>`;
}
VIEWS.projetos = () => {
  const v = UI.prView || 'ativo', mode = UI.prMode || 'grid', fa = UI.prArea || '';
  const all = [...S.projects.values()].filter(p => !fa || p.area === fa);
  const cnt = s => all.filter(p => p.status === s).length;
  let body;
  if (mode === 'board') {
    body = `<div class="board">${PROJ_STATUS.map(s => { const l = all.filter(p => p.status === s.id).sort((a, b) => (a.order || 0) - (b.order || 0)); return `<div class="kcol" data-drop="${s.id}" data-dropkind="proj"><div class="kcol-h"><span class="d" style="background:${s.color}"></span>${s.label}<span class="badge">${l.length}</span></div><div class="kcol-b">${l.map(p => { const a = areaOf(p.area), pr = projProgress(p.id); return `<div class="kcard" data-drag="proj" data-id="${esc(p.id)}" data-a="go" data-r="projeto" style="border-left:3px solid ${a ? esc(a.cor) : 'var(--border2)'}"><div class="kt">${esc(p.titulo)}</div><div class="t-meta">${areaChip(p.area)}${pr.total ? `<span class="chip">${pr.done}/${pr.total}</span>` : ''}${p.prazo ? dateChip(p.prazo) : ''}</div></div>`; }).join('')}</div></div>`; }).join('')}</div>`;
  } else {
    const l = all.filter(p => p.status === v).sort((a, b) => (a.prazo || '9').localeCompare(b.prazo || '9') || (a.order || 0) - (b.order || 0));
    body = l.length ? `<div class="pgrid">${l.map(p => projCard_(p)).join('')}</div>` : emptyBox('folder', 'Nenhum projeto aqui', v === 'incubadora' ? 'Ideias para algum dia ficam aqui, sem culpa.' : '');
  }
  return {
    html: `<div class="page-head"><div><div class="h1">Projetos</div><div class="sub">Resultados com mais de uma etapa. Todo projeto em execução precisa de uma próxima ação.</div></div><button class="btn pri" data-a="capture" data-k="project">${ic('plus', 'sm')}Novo projeto</button></div>
      <div class="toolbar">${mode === 'grid' ? `<div class="seg">${PROJ_STATUS.map(s => `<button class="${v === s.id ? 'on' : ''}" data-a="ui" data-k="prView" data-v="${s.id}">${s.label} <span class="badge">${cnt(s.id)}</span></button>`).join('')}</div>` : ''}<span class="sp"></span>
        <select class="sel" style="width:auto;height:32px" data-ui="prArea">${areaOptions(fa, 'Todos os departamentos')}</select>
        <div class="seg"><button class="${mode === 'grid' ? 'on' : ''}" data-a="ui" data-k="prMode" data-v="grid" title="Cartões">${ic('grid', 'sm')}</button><button class="${mode === 'board' ? 'on' : ''}" data-a="ui" data-k="prMode" data-v="board" title="Quadro">${ic('board', 'sm')}</button></div></div>
      ${body}`,
  };
};

VIEWS.projeto = id => {
  const p = projOf(id);
  if (!p) return { html: emptyBox('folder', 'Projeto não encontrado', '<a href="#/projetos">Voltar aos projetos</a>'), crumbs: '<a href="#/projetos">Projetos</a>' };
  const a = areaOf(p.area), pr = projProgress(id), ts = projTasks(id);
  const by = s => ts.filter(t => tStatus(t) === s).sort(sortTasks);
  const pends = [...S.pend.values()].filter(x => x.projeto === id && x.status !== 'resolvida');
  const notes = [...S.notes.values()].filter(x => x.projeto === id).sort((x, y) => (y.updatedAt || 0) - (x.updatedAt || 0));
  const fmin = [...S.blocks.values()].filter(b => b.projeto === id).reduce((s, b) => s + (+b.min || 0), 0);
  const na = nextAction(id);
  const grp = (t, l) => l.length ? `<div class="grp"><div class="grp-h">${t}<span class="badge">${l.length}</span></div><div class="list">${l.map(x => taskRow(x, { noProj: true, noArea: true })).join('')}</div></div>` : '';
  const done = by('done');
  return {
    crumbs: `<a href="#/projetos">Projetos</a>${ic('right', 'sm')}<b>${esc(p.titulo)}</b>`,
    actions: `<button class="btn sm" data-a="pr-edit" data-id="${esc(id)}">${ic('edit', 'sm')}<span class="hide-m">Editar</span></button>${p.status !== 'concluido' ? `<button class="btn sm ok" data-a="pr-done" data-id="${esc(id)}">${ic('check', 'sm')}<span class="hide-m">Concluir</span></button>` : ''}`,
    html: `<div class="area-hero" style="--ac:${a ? esc(a.cor) : 'var(--accent)'}"><div class="ai">${esc(a ? a.icone : '📁')}</div><div style="min-width:0;flex:1"><div class="row-g">${areaTag(p.area)}<select class="sel" style="width:auto;height:28px;font-size:.76rem" data-pr-status="${esc(id)}">${PROJ_STATUS.map(s => `<option value="${s.id}"${s.id === p.status ? ' selected' : ''}>${s.label}</option>`).join('')}</select>${p.prazo ? dateChip(p.prazo, p.status === 'concluido') : ''}</div><div class="h1" style="margin-top:8px">${esc(p.titulo)}</div>${p.objetivo ? `<div class="sub" style="margin-top:6px;max-width:720px">${esc(p.objetivo)}</div>` : ''}</div>
      <div class="mini-stats"><div><b>${pr.pct}%</b>concluído</div><div><b>${pr.total - pr.done}</b>abertas</div><div><b>${pends.length}</b>pendências</div><div><b>${fmtH(fmin)}</b>de foco</div></div></div>
      <div class="dash"><div class="c8"><div class="card"><div class="card-h"><div class="h3">${ic('tasks', 'sm')}Tarefas</div><div class="acts"><div class="prog" style="width:120px;--pc:${a ? esc(a.cor) : 'var(--accent)'}"><i style="width:${pr.pct}%"></i></div></div></div><div class="card-b">${qaddBox({ projeto: id, area: p.area }, 'Adicionar tarefa ao projeto…')}
        ${grp('Fazendo', by('doing')) + grp('A fazer', by('todo')) + grp('Aguardando', by('waiting')) || (done.length ? '' : emptyBox('tasks', 'Sem tarefas', 'Quebre o projeto em ações físicas e concretas.'))}
        ${done.length ? `<details><summary class="grp-h" style="cursor:pointer">Concluídas <span class="badge">${done.length}</span></summary><div class="list">${done.map(x => taskRow(x, { noProj: true, noArea: true })).join('')}</div></details>` : ''}</div></div></div>
      <div class="c4 stack">
        <div class="card"><div class="card-h"><div class="h3">${ic('bolt', 'sm')}Próxima ação</div></div><div class="card-b">${na ? `<div class="hl" style="margin:0"><button class="chk${na.prio ? ' p' + na.prio : ''}" data-a="t-done" data-id="${esc(na.id)}">${ic('check')}</button><div class="t-title" data-a="t-open" data-id="${esc(na.id)}" style="cursor:pointer">${esc(na.title)}</div></div>` : `<div class="sub" style="color:var(--amber)">${ic('alert', 'sm')} Defina a próxima ação física deste projeto.</div>`}</div></div>
        <div class="card"><div class="card-h"><div class="h3">${ic('wait', 'sm')}Pendências</div><div class="acts"><button class="ibtn" data-a="capture" data-k="pend" title="Nova pendência">${ic('plus', 'sm')}</button></div></div><div class="card-b" style="padding-top:6px">${pends.length ? pends.map(x => `<div class="dept" data-a="p-open" data-id="${esc(x.id)}" style="--ac:var(--cyan)"><div class="di" style="font-size:.72rem;font-weight:750">${esc(initials(x.quem))}</div><div style="min-width:0"><div class="dn">${esc(x.titulo)}</div><div class="ds">${esc(x.quem || '')}${x.cobrarEm ? ' · cobrar ' + relDate(x.cobrarEm) : ''}</div></div></div>`).join('') : '<div class="empty sm">Nenhuma pendência.</div>'}</div></div>
        <div class="card"><div class="card-h"><div class="h3">${ic('note', 'sm')}Notas</div><div class="acts"><button class="ibtn" data-a="capture" data-k="note" title="Nova nota">${ic('plus', 'sm')}</button></div></div><div class="card-b" style="padding-top:6px">${notes.length ? notes.slice(0, 6).map(n => `<button class="nitem" data-a="note-go" data-id="${esc(n.id)}"><div class="nt">${n.fixada ? ic('pin', 'sm') : ''}${esc(n.titulo || 'Sem título')}</div><div class="np">${esc((n.corpo || '').slice(0, 120))}</div></button>`).join('') : '<div class="empty sm">Nenhuma nota.</div>'}</div></div>
      </div></div>`,
  };
};

// ── QUADRO (kanban de tarefas) ──
VIEWS.quadro = () => {
  const fa = UI.bArea || '', fp = UI.bProj || '', T = today(), cut = addDays(T, -7);
  const ts = tasksList().filter(t => (!fa || t.area === fa) && (!fp || t.projeto === fp));
  const colH = TASK_STATUS.map(s => {
    let l = ts.filter(t => tStatus(t) === s.id);
    if (s.id === 'done') l = l.filter(t => t.doneAt && ymd(new Date(t.doneAt)) >= cut).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
    else l.sort((a, b) => (a.korder || a.order || a.createdAt || 0) - (b.korder || b.order || b.createdAt || 0));
    const adding = UI.bAdd === s.id;
    return `<div class="kcol" data-drop="${s.id}" data-dropkind="task"><div class="kcol-h"><span class="d" style="background:${s.color}"></span>${s.label}<span class="badge">${l.length}</span>${s.id !== 'done' ? `<button class="ibtn" data-a="b-add" data-k="${s.id}" title="Adicionar">${ic('plus', 'sm')}</button>` : ''}</div>
      <div class="kcol-b">${adding ? `<div class="qadd" style="margin:0 0 4px">${ic('plus')}<input data-qadd='${esc(JSON.stringify({ status: s.id, area: fa, projeto: fp }))}' placeholder="Nova tarefa…" data-autofocus></div>` : ''}${l.map(t => { const p = projOf(t.projeto); return `<div class="kcard" data-drag="task" data-id="${esc(t.id)}" data-a="t-open"><div class="kt">${t.prio ? `<span style="color:${['', 'var(--red)', 'var(--amber)', 'var(--accent)'][t.prio]};font-weight:800;margin-right:4px">P${t.prio}</span>` : ''}${esc(t.title)}</div><div class="t-meta">${dateChip(t.date, t.done)}${!fa ? areaChip(t.area) : ''}${p && !fp ? `<span class="chip">${ic('folder', 'sm')}${esc(p.titulo)}</span>` : ''}</div></div>`; }).join('') || (adding ? '' : '<div class="empty sm" style="padding:16px 4px">Arraste para cá</div>')}</div></div>`;
  }).join('');
  return {
    html: `<div class="page-head"><div><div class="h1">Quadro</div><div class="sub">Arraste os cartões entre as colunas. No celular, segure o cartão por um instante antes de arrastar.</div></div></div>
      <div class="toolbar"><select class="sel" style="width:auto;height:32px" data-ui="bArea">${areaOptions(fa, 'Todos os departamentos')}</select><select class="sel" style="width:auto;height:32px" data-ui="bProj">${projOptions(fp, fa).replace('Sem projeto', 'Todos os projetos')}</select></div>
      <div class="board">${colH}</div>`,
    after: () => { const f = $('#content [data-autofocus]'); if (f) f.focus(); },
  };
};

// ── DEPARTAMENTO ──
VIEWS.area = id => {
  const a = areaOf(id);
  if (!a) return { html: emptyBox('layers', 'Departamento não encontrado', '<a href="#/config">Gerenciar departamentos</a>') };
  const T = today(), ws = weekStart(T);
  const ot = openTasks().filter(t => t.area === id).sort(sortTasks), late = ot.filter(t => t.date && t.date < T);
  const projs = [...S.projects.values()].filter(p => p.area === id && p.status !== 'concluido').sort((x, y) => PROJ_STATUS.findIndex(s => s.id === x.status) - PROJ_STATUS.findIndex(s => s.id === y.status));
  const pends = pendOpen().filter(p => p.area === id);
  const notes = [...S.notes.values()].filter(n => n.area === id).sort((x, y) => (y.fixada - x.fixada) || (y.updatedAt || 0) - (x.updatedAt || 0));
  const fw = focusMin(ws, T, id), meta = +a.metaFoco || 0;
  const loose = ot.filter(t => !projOf(t.projeto)), inProj = ot.filter(t => projOf(t.projeto));
  return {
    crumbs: `<span>Departamentos</span>${ic('right', 'sm')}<b>${esc(a.nome)}</b>`,
    actions: `<button class="btn sm" data-a="area-edit" data-id="${esc(id)}">${ic('edit', 'sm')}<span class="hide-m">Editar</span></button><button class="btn sm pri hide-m" data-a="capture">${ic('plus', 'sm')}Capturar</button>`,
    html: `<div class="area-hero" style="--ac:${esc(a.cor)}"><div class="ai">${esc(a.icone)}</div><div style="min-width:0"><div class="h1">${esc(a.nome)}</div>${a.desc ? `<div class="sub" style="margin-top:4px">${esc(a.desc)}</div>` : ''}</div>
      <div class="mini-stats"><div><b>${ot.length}</b>tarefas abertas</div><div><b style="${late.length ? 'color:var(--red)' : ''}">${late.length}</b>atrasadas</div><div><b>${projs.filter(p => p.status === 'ativo').length}</b>projetos ativos</div><div><b>${fmtH(fw)}</b>foco na semana${meta ? ' / ' + fmtH(meta) : ''}</div></div></div>
      ${meta ? `<div class="card pad" style="margin-bottom:16px"><div class="row-g"><span class="h3">Meta semanal de foco</span><span class="sp"></span><span class="sub tnum">${fmtH(fw)} de ${fmtH(meta)}</span></div><div class="prog" style="margin-top:10px;height:8px;--pc:${esc(a.cor)}"><i style="width:${Math.min(100, Math.round(100 * fw / meta))}%"></i></div></div>` : ''}
      <div class="dash"><div class="c8 stack">
        <div class="card"><div class="card-h"><div class="h3">${ic('folder', 'sm')}Projetos <span class="badge">${projs.length}</span></div><div class="acts"><button class="btn sm ghost" data-a="capture" data-k="project">${ic('plus', 'sm')}Projeto</button></div></div><div class="card-b">${projs.length ? `<div class="pgrid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${projs.map(p => projCard_(p)).join('')}</div>` : '<div class="empty sm">Nenhum projeto neste departamento.</div>'}</div></div>
        <div class="card"><div class="card-h"><div class="h3">${ic('tasks', 'sm')}Tarefas</div></div><div class="card-b">${qaddBox({ area: id })}${loose.length ? `<div class="grp"><div class="grp-h">Avulsas<span class="badge">${loose.length}</span></div><div class="list">${loose.map(t => taskRow(t, { noArea: true })).join('')}</div></div>` : ''}${inProj.length ? `<div class="grp"><div class="grp-h">Em projetos<span class="badge">${inProj.length}</span></div><div class="list">${inProj.map(t => taskRow(t, { noArea: true })).join('')}</div></div>` : ''}${!ot.length ? '<div class="empty sm">Nenhuma tarefa aberta.</div>' : ''}</div></div>
      </div><div class="c4 stack">
        <div class="card"><div class="card-h"><div class="h3">${ic('wait', 'sm')}Pendências <span class="badge">${pends.length}</span></div><div class="acts"><button class="ibtn" data-a="capture" data-k="pend">${ic('plus', 'sm')}</button></div></div><div class="card-b" style="padding-top:6px">${pends.length ? pends.map(x => `<div class="dept" data-a="p-open" data-id="${esc(x.id)}" style="--ac:var(--cyan)"><div class="di" style="font-size:.72rem;font-weight:750">${esc(initials(x.quem))}</div><div style="min-width:0"><div class="dn">${esc(x.titulo)}</div><div class="ds">${esc(x.quem || '')}${x.cobrarEm ? ' · cobrar ' + relDate(x.cobrarEm) : ''}</div></div></div>`).join('') : '<div class="empty sm">Nada aguardando.</div>'}</div></div>
        <div class="card"><div class="card-h"><div class="h3">${ic('note', 'sm')}Notas <span class="badge">${notes.length}</span></div><div class="acts"><button class="ibtn" data-a="capture" data-k="note">${ic('plus', 'sm')}</button></div></div><div class="card-b" style="padding-top:6px">${notes.length ? notes.slice(0, 8).map(n => `<button class="nitem" data-a="note-go" data-id="${esc(n.id)}"><div class="nt">${n.fixada ? ic('pin', 'sm') : ''}${esc(n.titulo || 'Sem título')}</div><div class="np">${esc((n.corpo || '').slice(0, 100))}</div></button>`).join('') : '<div class="empty sm">Nenhuma nota.</div>'}</div></div>
      </div></div>`,
  };
};
