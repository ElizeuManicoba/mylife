// ═══════════ 04 · FOCO, HÁBITOS, NOTAS, DIÁRIO, REVISÃO, MANUAL, CONFIG ═══════════

// ── FOCO ──
VIEWS.foco = () => {
  const T = today(), ws = weekStart(T), tm = tGet();
  const fArea = UI.fArea || 'concurso', preset = UI.fPreset || 50;
  let timer;
  if (tm && tm.log) {
    const v = (k, d) => tm[k] != null && tm[k] !== '' ? tm[k] : d;
    timer = `<div class="eyebrow" style="margin-bottom:12px">Registrar bloco${tm.manual ? ' feito fora do app' : ''}</div>
      <div class="grid2" style="text-align:left"><div class="field"><label>Minutos</label><input class="inp" id="lgMin" inputmode="numeric" value="${esc(v('min', ''))}" placeholder="50"></div><div class="field"><label>Data</label><input class="inp" type="date" id="lgDate" value="${esc(v('date', T))}" max="${T}"></div></div>
      <div class="grid2" style="text-align:left"><div class="field"><label>Departamento</label><select class="sel" id="lgArea">${areaOptions(v('area', fArea))}</select></div><div class="field"><label>Projeto</label><select class="sel" id="lgProj">${projOptions(v('projeto', ''), '')}</select></div></div>
      <div class="field" style="text-align:left"><label>O que foi feito</label><input class="inp" id="lgTema" value="${esc(v('tema', ''))}" placeholder="ex.: Dir. Administrativo, meta 14 da Guruja"></div>
      <div class="grid2" style="text-align:left"><div class="field"><label>Questões (opcional)</label><input class="inp" id="lgQ" inputmode="numeric" placeholder="0"></div><div class="field"><label>Acertos</label><input class="inp" id="lgAc" inputmode="numeric" placeholder="0"></div></div>
      <div class="row-g" style="justify-content:center"><button class="btn ok lg" data-a="f-save">${ic('check', 'sm')}Salvar bloco</button><button class="btn ghost" data-a="f-discard">Descartar</button></div>`;
  } else if (tm) {
    timer = `<div class="tdial" id="tDial"><svg viewBox="0 0 220 220"><circle class="bgc" cx="110" cy="110" r="100"/><circle class="fg" id="tArc" cx="110" cy="110" r="100" stroke-dasharray="628.3" stroke-dashoffset="628.3"/></svg><div class="tv"><b id="tVal">--:--</b><span id="tSub"></span></div></div>
      <div class="sub" style="margin-bottom:14px">${areaTag(tm.area)}${tm.tema ? ' · ' + esc(tm.tema) : ''}</div>
      <div class="row-g" style="justify-content:center">${tm.run ? `<button class="btn lg" data-a="f-pause">${ic('pause', 'sm')}Pausar</button>` : `<button class="btn pri lg" data-a="f-resume">${ic('play', 'sm')}Retomar</button>`}<button class="btn ok lg" data-a="f-end">${ic('stop', 'sm')}Encerrar e registrar</button></div>
      ${tm.run ? '' : '<button class="btn sm ghost" data-a="f-discard" style="margin-top:10px;color:var(--red)">Descartar bloco</button>'}`;
  } else {
    timer = `<div class="tdial"><svg viewBox="0 0 220 220"><circle class="bgc" cx="110" cy="110" r="100"/></svg><div class="tv"><b>${pad(preset)}:00</b><span>pronto para começar</span></div></div>
      <div class="presets">${[25, 30, 50, 90].map(n => `<button class="${n === preset ? 'on' : ''}" data-a="ui" data-k="fPreset" data-v="${n}" data-num>${n} min</button>`).join('')}</div>
      <div class="grid2" style="text-align:left;max-width:440px;margin:0 auto"><div class="field"><label>Departamento</label><select class="sel" data-ui="fArea">${areaOptions(fArea)}</select></div><div class="field"><label>Projeto</label><select class="sel" id="fProj">${projOptions('', fArea)}</select></div></div>
      <div class="field" style="max-width:440px;margin:0 auto 14px;text-align:left"><input class="inp" id="fTema" placeholder="Em que você vai focar? (opcional)"></div>
      <button class="btn pri lg" data-a="f-start">${ic('play', 'sm')}Iniciar bloco de ${preset} min</button>
      <div style="margin-top:12px"><button class="btn sm ghost" data-a="f-manual">Registrar bloco feito fora do app</button></div>`;
  }
  // semana por departamento
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(ws, i));
  const areas = areasList();
  const perDay = days.map(d => { const m = {}; blocksOn(d).forEach(b => { const a = blockArea(b); m[a] = (m[a] || 0) + (+b.min || 0); }); return m; });
  const mx = Math.max(60, ...perDay.map(m => Object.values(m).reduce((s, v) => s + v, 0)));
  const bars = `<div class="bars">${perDay.map((m, i) => { const tot = Object.values(m).reduce((s, v) => s + v, 0); return `<div class="bc"><small>${tot ? fmtH1(tot) + 'h' : ''}</small><div class="stk" style="height:${Math.max(3, Math.round(100 * tot / mx))}%">${areas.filter(a => m[a.id]).map(a => `<i style="height:${Math.round(100 * m[a.id] / tot)}%;background:${esc(a.cor)}"></i>`).join('')}</div><span class="bl${days[i] === T ? ' today' : ''}">${WD3[i]}</span></div>`; }).join('')}</div>`;
  const used = areas.filter(a => perDay.some(m => m[a.id]));
  const metas = areas.filter(a => +a.metaFoco || focusMin(ws, T, a.id)).map(a => { const f = focusMin(ws, addDays(ws, 6), a.id), m = +a.metaFoco || 0; return `<div class="meta-row"><span class="mn"><span class="emo">${esc(a.icone)}</span>${esc(a.nome)}</span><span class="mv">${fmtH(f)}${m ? ' / ' + fmtH(m) : ''}</span>${m ? `<div class="prog" style="--pc:${esc(a.cor)}"><i style="width:${Math.min(100, Math.round(100 * f / m))}%"></i></div>` : ''}</div>`; }).join('');
  const tb = blocksOn(T).sort((a, b) => (b.at || 0) - (a.at || 0));
  const xp = computeXP(), L = levelOf(xp);
  const totMin = [...S.blocks.values()].reduce((s, b) => s + (+b.min || 0), 0), totQ = [...S.blocks.values()].reduce((s, b) => s + (+b.q || 0), 0), doneT = tasksList().filter(t => t.done).length;
  const B = [['⏱️', 10, totMin / 60, 'h de foco'], ['⏱️', 50, totMin / 60, 'h de foco'], ['⏱️', 100, totMin / 60, 'h de foco'], ['⏱️', 250, totMin / 60, 'h de foco'], ['✅', 50, doneT, 'tarefas'], ['✅', 250, doneT, 'tarefas'], ['✅', 1000, doneT, 'tarefas'], ['✍️', 500, totQ, 'questões'], ['✍️', 2500, totQ, 'questões']];
  const recent = [...S.blocks.values()].sort((a, b) => a.date !== b.date ? (a.date < b.date ? 1 : -1) : (b.at || 0) - (a.at || 0)).slice(0, 12);
  return {
    html: `<div class="page-head"><div><div class="h1">Foco</div><div class="sub">Blocos de trabalho profundo em qualquer departamento. XP só vem de trabalho real.</div></div></div>
      <div class="focus-hero"><div class="card timer-card">${timer}</div>
      <div class="stack"><div class="card"><div class="card-h"><div class="h3">${ic('chart', 'sm')}Semana por departamento</div><div class="acts"><span class="sub tnum">${fmtH(focusMin(ws, addDays(ws, 6)))}</span></div></div><div class="card-b">${bars}<div class="legend">${used.map(a => `<span><i style="background:${esc(a.cor)}"></i>${esc(a.nome)}</span>`).join('') || '<span class="muted">Nenhum bloco nesta semana ainda.</span>'}</div></div></div>
        <div class="card"><div class="card-h"><div class="h3">${ic('flag', 'sm')}Metas semanais</div><div class="acts"><a class="card-link" href="#/config">Definir ${ic('right', 'sm')}</a></div></div><div class="card-b">${metas || '<div class="empty sm">Defina metas de foco nos departamentos.</div>'}</div></div></div></div>
      <div class="dash" style="margin-top:16px"><div class="c6"><div class="card"><div class="card-h"><div class="h3">${ic('clock', 'sm')}Blocos recentes</div><div class="acts"><span class="sub">hoje: ${fmtH(focusMin(T, T))} em ${plural(tb.length, 'bloco', 'blocos')}</span></div></div><div class="card-b">${recent.length ? recent.map(b => `<div class="task"><div class="t-main"><div class="t-title">${esc(b.tema || 'Bloco de foco')}</div><div class="t-meta"><span class="chip">${relDate(b.date)}</span><span class="chip">${fmtH(b.min)}</span>${areaChip(blockArea(b))}${b.q ? `<span class="chip">${b.q} questões · ${Math.round(100 * (b.ac || 0) / b.q)}%</span>` : ''}</div></div><div class="t-acts"><button class="ibtn danger" data-a="f-del" data-id="${esc(b.id)}">${ic('trash', 'sm')}</button></div></div>`).join('') : emptyBox('clock', 'Nenhum bloco ainda', 'Comece com 25 minutos.')}</div></div></div>
      <div class="c6"><div class="card"><div class="card-h"><div class="h3">${ic('sparkle', 'sm')}Patente</div></div><div class="card-b"><div class="row-g"><div class="lvl-badge" style="width:52px;height:52px;font-size:1.3rem;border-radius:14px">${L}</div><div style="flex:1;min-width:160px"><div class="h2">${rankOf(L)}</div><div class="sub">${xp} XP · ${rankOf(L + 1)} em ${lvlXP(L + 1)} XP</div><div class="prog" style="margin-top:8px;--pc:var(--amber)"><i style="width:${Math.round(100 * (xp - lvlXP(L)) / (lvlXP(L + 1) - lvlXP(L)))}%"></i></div></div></div>
        <div class="sub" style="margin-top:14px;line-height:1.6">XP: 1 a cada 5 min de foco · 1 por questão, +1 por acerto · 2 por tarefa concluída (+3 se P1) · 1 por hábito · 2 pelo plano do dia · 3 pelo fechamento · 15 pela revisão semanal · 1 por item do placar. O XP só soma: nunca cai por um dia ruim.</div>
        <div class="eyebrow" style="margin:16px 0 8px">Marcos</div><div class="row-g">${B.map(b => `<span class="chip ${b[2] >= b[1] ? 'ok' : ''}" style="height:26px;${b[2] >= b[1] ? '' : 'opacity:.5'}">${b[0]} ${b[1]} ${b[3]}</span>`).join('')}</div></div></div></div></div>`,
    after: updFocusDial,
  };
};
function updFocusDial() {
  const tm = tGet(), v = $('#tVal'); if (!tm || tm.log || !v) return;
  const el = tElapsed(tm), rem = tm.dur * 60000 - el, fr = Math.min(1, el / (tm.dur * 60000));
  v.textContent = (rem < 0 ? '+' : '') + mmss(rem);
  $('#tArc').setAttribute('stroke-dashoffset', (628.3 * (1 - fr)).toFixed(1));
  $('#tDial').classList.toggle('over', rem <= 0);
  $('#tSub').textContent = !tm.run ? 'pausado' : rem > 0 ? 'foco · celular longe' : 'tempo cumprido';
}
let actx = null;
function beep() {
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!actx && C) actx = new C(); if (!actx) return; if (actx.state === 'suspended') actx.resume();
    [0, .35, .7].forEach(s => { const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + s; o.frequency.value = 880; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.3, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .25); o.start(t0); o.stop(t0 + .3); });
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  } catch (e) {}
}
function tick() {
  const tm = tGet();
  if (tm && tm.run && !tm.log) {
    const rem = tm.dur * 60000 - tElapsed(tm);
    document.title = (rem < 0 ? '✓ +' : '') + mmss(rem) + ' · MyLife';
    if (rem <= 0 && !tm.alerted) { tm.alerted = true; tSet(tm); beep(); toast('Bloco concluído! Encerre e registre.'); }
  }
  updFocusDial(); updMiniTimer();
}

// ── HÁBITOS ──
const habitsList = () => [...S.habits.values()].filter(h => !h.archived).sort((a, b) => (a.order || 0) - (b.order || 0));
const hbColor = h => /^#[0-9a-f]{6}$/i.test(h.color || '') ? h.color : HB_COLORS[0];
const hbTarget = h => Math.min(7, Math.max(1, Number(h.target) || 7));
const isDone = (d, id) => !!(((S.hlog.get(d) || {}).done || {})[id]);
const weekCount = (h, ws) => { let n = 0; for (let i = 0; i < 7; i++) if (isDone(addDays(ws, i), h.id)) n++; return n; };
function habitStats(h) {
  const T = today(), tg = hbTarget(h), unit = tg >= 7 ? 'd' : 'sem', done = d => isDone(d, h.id);
  let streak = 0, best = 0, run = 0, prev = null;
  const doneDays = [...S.hlog.keys()].filter(done).sort();
  if (unit === 'd') {
    let d = done(T) ? T : addDays(T, -1); while (done(d)) { streak++; d = addDays(d, -1); }
    for (const k of doneDays) { run = prev && addDays(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; }
  } else {
    const tw = weekStart(T); let w = weekCount(h, tw) >= tg ? tw : addDays(tw, -7); while (weekCount(h, w) >= tg) { streak++; w = addDays(w, -7); }
    for (const w2 of [...new Set(doneDays.map(weekStart))].sort()) { if (weekCount(h, w2) >= tg) { run = prev && addDays(prev, 7) === w2 ? run + 1 : 1; best = Math.max(best, run); prev = w2; } }
  }
  const created = h.createdAt ? ymd(new Date(h.createdAt)) : T, win = Math.max(1, Math.min(30, diffDays(created, T) + 1));
  let n = 0; for (let i = 0; i < win; i++) if (done(addDays(T, -i))) n++;
  // mês: dias feitos / dias esperados até hoje (conta o mês, não a sequência)
  const mo = monthCount(h, T), pm = addDays(T.slice(0, 8) + '01', -1), mp = monthCount(h, pm);
  return { streak, best: Math.max(best, streak), unit, pct: Math.min(100, Math.round(100 * n / Math.max(1, tg / 7 * win))), mN: mo.n, mExp: mo.exp, mPct: mo.pct, prevPct: mp.pct };
}
function monthCount(h, ref) {
  const tg = hbTarget(h), first = ref.slice(0, 8) + '01', created = h.createdAt ? ymd(new Date(h.createdAt)) : first;
  const from = created > first ? created : first; if (from > ref) return { n: 0, exp: 0, pct: 0 };
  const days = diffDays(from, ref) + 1; let n = 0; for (let i = 0; i < days; i++) if (isDone(addDays(from, i), h.id)) n++;
  const exp = Math.max(1, Math.round(tg / 7 * days));
  return { n, exp, pct: Math.min(100, Math.round(100 * n / exp)) };
}
const hstMonth = st => `<div class="hst"><div><b>${st.mN}/${st.mExp}</b>este mês</div><div><b>${st.mPct}%</b>do mês</div><div><b>${st.prevPct}%</b>mês passado</div></div>`;
const hbQueue = {};
function toggleHabit(d, id, btn) {
  const cur = { ...((S.hlog.get(d) || {}).done || {}) }, on = !cur[id];
  if (on) cur[id] = true; else delete cur[id];
  S.hlog.set(d, { id: d, done: cur, updatedAt: Date.now() }); queueRender();
  if (on) flyXP(1, btn);
  hbQueue[d] = (hbQueue[d] || Promise.resolve()).then(() => api.set('hlog', d, { done: cur, updatedAt: Date.now() })).catch(() => toast('Não deu pra salvar agora.'));
}
const streakTxt = st => st.mExp ? st.mN + '/' + st.mExp + ' no mês' : '';
VIEWS.habitos = () => {
  const v = UI.hView || 'hoje', T = today(), hs = habitsList();
  const d = UI.hDate && UI.hDate <= T ? UI.hDate : T;
  let body = '';
  if (v === 'hoje') {
    body = `<div class="row-g" style="margin-bottom:14px"><button class="btn icon sm" data-a="h-day" data-n="-1">${ic('left', 'sm')}</button><b style="text-transform:capitalize;min-width:220px;text-align:center">${d === T ? 'Hoje · ' : d === addDays(T, -1) ? 'Ontem · ' : ''}${longDate(d)}</b><button class="btn icon sm" data-a="h-day" data-n="1" ${d >= T ? 'disabled' : ''}>${ic('right', 'sm')}</button></div>
      <div class="stack" style="gap:10px;max-width:640px">${hs.map(h => { const on = isDone(d, h.id), st = habitStats(h), tg = hbTarget(h); return `<button class="big-check${on ? ' on' : ''}" style="--hc:${hbColor(h)}" data-a="h-tog" data-d="${d}" data-id="${esc(h.id)}"><span class="hc">${ic('check')}</span><span><div class="hn">${esc(h.name)}</div><div class="hs">${tg >= 7 ? 'Diário' : tg + '× por semana · ' + weekCount(h, weekStart(d)) + '/' + tg + ' nesta semana'}</div></span><span class="streak">${streakTxt(st)}</span></button>`; }).join('') || emptyBox('flame', 'Nenhum hábito', 'Crie em “Gerenciar”.')}</div>`;
  } else if (v === 'semana') {
    const ws = UI.hWeek && UI.hWeek <= weekStart(T) ? UI.hWeek : weekStart(T);
    body = `<div class="row-g" style="margin-bottom:14px"><button class="btn icon sm" data-a="h-week" data-n="-7">${ic('left', 'sm')}</button><b style="min-width:200px;text-align:center">${dm(ws)} – ${dm(addDays(ws, 6))}</b><button class="btn icon sm" data-a="h-week" data-n="7" ${ws >= weekStart(T) ? 'disabled' : ''}>${ic('right', 'sm')}</button></div>
      <div class="hgrid">${hs.map(h => { const st = habitStats(h), wc = weekCount(h, ws), tg = hbTarget(h); return `<div class="hcard" style="--hc:${hbColor(h)}"><div class="hh"><span class="hd"></span><span class="hn">${esc(h.name)}</span><span class="chip ${wc >= tg ? 'ok' : ''}">${wc}/${tg}</span></div><div class="wkdots">${[0, 1, 2, 3, 4, 5, 6].map(i => { const dd = addDays(ws, i), on = isDone(dd, h.id); return `<div class="wd${dd === T ? ' t' : ''}">${WD1[i]}<button class="${on ? 'on' : ''}" data-a="h-tog" data-d="${dd}" data-id="${esc(h.id)}" ${dd > T ? 'disabled' : ''}>${ic('check')}</button></div>`; }).join('')}</div>${hstMonth(st)}</div>`; }).join('') || emptyBox('flame', 'Nenhum hábito', '')}</div>`;
  } else if (v === 'mapa') {
    const W = 20, start = addDays(weekStart(T), -7 * (W - 1));
    body = `<div class="hgrid">${hs.map(h => { const st = habitStats(h); let cells = ''; for (let w = 0; w < W; w++) for (let i = 0; i < 7; i++) { const dd = addDays(start, w * 7 + i); cells += `<i class="${isDone(dd, h.id) ? 'on' : ''}${dd > T ? ' fut' : ''}" title="${dm(dd)}"></i>`; } return `<div class="hcard" style="--hc:${hbColor(h)}"><div class="hh"><span class="hd"></span><span class="hn">${esc(h.name)}</span><span class="streak" style="color:var(--amber);font-weight:700;font-size:.8rem">${streakTxt(st)}</span></div><div class="heat">${cells}</div>${hstMonth(st)}</div>`; }).join('') || emptyBox('flame', 'Nenhum hábito', '')}</div>`;
  } else if (v === 'gerenciar') {
    body = `<div class="card pad" style="max-width:760px">${hs.map((h, i) => `<div class="area-ed" style="grid-template-columns:44px 1fr 150px auto"><input type="color" value="${hbColor(h)}" data-hf="color" data-id="${esc(h.id)}" aria-label="Cor"><input class="inp" value="${esc(h.name)}" data-hf="name" data-id="${esc(h.id)}" maxlength="40"><select class="sel" data-hf="target" data-id="${esc(h.id)}">${[7, 6, 5, 4, 3, 2, 1].map(n => `<option value="${n}"${hbTarget(h) === n ? ' selected' : ''}>${n === 7 ? 'Diário' : n + '× por semana'}</option>`).join('')}</select><div class="row-g" style="gap:2px"><button class="ibtn" data-a="h-move" data-id="${esc(h.id)}" data-n="-1" ${i ? '' : 'disabled'}>${ic('up', 'sm')}</button><button class="ibtn" data-a="h-move" data-id="${esc(h.id)}" data-n="1" ${i < hs.length - 1 ? '' : 'disabled'}>${ic('down', 'sm')}</button><button class="ibtn danger" data-a="h-arch" data-id="${esc(h.id)}" title="Arquivar (o histórico fica)">${ic('archive', 'sm')}</button></div></div>`).join('')}
      <div class="row-g" style="margin-top:14px"><input class="inp" id="hbNew" placeholder="Novo hábito, ex.: Ler 20 páginas" maxlength="40" style="flex:1;min-width:200px"><select class="sel" id="hbNewT" style="width:150px">${[7, 6, 5, 4, 3, 2, 1].map(n => `<option value="${n}">${n === 7 ? 'Diário' : n + '× por semana'}</option>`).join('')}</select><button class="btn pri" data-a="h-add">${ic('plus', 'sm')}Adicionar</button></div></div>`;
  } else {
    body = `<div class="card pad" style="max-width:520px"><div class="sub" style="margin-bottom:12px">Imagem para a tela de bloqueio do iPhone com seus hábitos dos últimos 7 dias. Salve e defina como papel de parede.</div><div class="seg" style="margin-bottom:12px"><button class="${(UI.hbPos || 'widgets') === 'widgets' ? 'on' : ''}" data-a="ui" data-k="hbPos" data-v="widgets">Com widgets</button><button class="${UI.hbPos === 'livre' ? 'on' : ''}" data-a="ui" data-k="hbPos" data-v="livre">Tela limpa</button></div><img id="lockImg" alt="Prévia da tela de bloqueio" style="width:100%;border-radius:18px;border:1px solid var(--border)"><div class="row-g" style="margin-top:12px"><button class="btn pri" data-a="lock-save">${ic('download', 'sm')}Salvar imagem</button><span class="sub">No iPhone: segure a imagem e escolha “Salvar nas Fotos”.</span></div></div>`;
  }
  const tabs = [['hoje', 'Hoje'], ['semana', 'Semana'], ['mapa', 'Mapa'], ['gerenciar', 'Gerenciar'], ['bloqueio', 'Tela de bloqueio']];
  const dd = (S.hlog.get(T) || {}).done || {};
  return {
    html: `<div class="page-head"><div><div class="h1">Hábitos</div><div class="sub">${hs.filter(h => dd[h.id]).length} de ${hs.length} hoje</div></div></div><div class="toolbar"><div class="seg">${tabs.map(([k, l]) => `<button class="${v === k ? 'on' : ''}" data-a="ui" data-k="hView" data-v="${k}">${l}</button>`).join('')}</div></div>${body}`,
    after: () => { if (v === 'bloqueio') paintLock(); },
  };
};
// Imagem da tela de bloqueio (1290×2796)
function rrect(x, px, py, w, h, r) { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); }
function fitText(x, s, maxW) { if (x.measureText(s).width <= maxW) return s; let t = s; while (t.length > 1 && x.measureText(t + '…').width > maxW) t = t.slice(0, -1); return t.trimEnd() + '…'; }
let lockLast = null;
function lockCanvas() {
  const W = 1290, H = 2796, FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif';
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), T = today();
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0B0F17'); bg.addColorStop(1, '#111722'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const list = habitsList().slice(0, 8), days = Array.from({ length: 7 }, (_, i) => addDays(T, i - 6));
  const panelW = 1170, panelX = (W - panelW) / 2, padX = 56, padTop = 56, headH = 170, rowH = 132;
  const panelH = padTop + headH + Math.max(1, list.length) * rowH + 100, y0 = Math.round(H * (UI.hbPos === 'livre' ? 0.30 : 0.385));
  const innerL = panelX + padX, innerR = panelX + panelW - padX, dotD = 42, dotGap = 16, dotsW = 7 * dotD + 6 * dotGap, dotsX = innerR - 170 - 14 - dotsW;
  rrect(x, panelX, y0, panelW, panelH, 56); x.fillStyle = 'rgba(22,27,34,0.88)'; x.fill(); x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,0.08)'; x.stroke();
  let got = 0, want = 0; list.forEach(h => { let n = 0; days.forEach(d => { if (isDone(d, h.id)) n++; }); got += Math.min(n, hbTarget(h)); want += hbTarget(h); });
  const pct7 = want ? Math.round(100 * got / want) : 0, ty = y0 + padTop;
  x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = '700 56px ' + FONT; x.fillStyle = '#E6EDF3'; x.fillText('Hábitos', innerL, ty + 56);
  x.textAlign = 'right'; x.fillStyle = pct7 >= 80 ? '#10B981' : pct7 >= 50 ? '#F59E0B' : '#EF4444'; x.fillText(pct7 + '%', innerR, ty + 56);
  x.font = '500 28px ' + FONT; x.fillStyle = '#7D8590'; x.fillText('últimos 7 dias', innerR, ty + 100);
  x.textAlign = 'center'; x.font = '600 28px ' + FONT;
  days.forEach((d, k) => { x.fillStyle = k === 6 ? '#E6EDF3' : '#7D8590'; x.fillText(WD1[wdIdx(d)], dotsX + k * (dotD + dotGap) + dotD / 2, ty + 152); });
  if (!list.length) { x.textAlign = 'left'; x.font = '500 38px ' + FONT; x.fillStyle = '#7D8590'; x.fillText('Nenhum hábito ativo', innerL, ty + headH + 80); }
  list.forEach((h, i) => {
    const cy = ty + headH + i * rowH + rowH / 2, colr = hbColor(h), st = habitStats(h);
    x.textBaseline = 'middle'; x.fillStyle = colr; x.beginPath(); x.arc(innerL + 14, cy, 14, 0, Math.PI * 2); x.fill();
    x.textAlign = 'left'; x.font = '600 40px ' + FONT; x.fillStyle = '#E6EDF3'; x.fillText(fitText(x, h.name || '', dotsX - 24 - (innerL + 46)), innerL + 46, cy);
    days.forEach((d, k) => { const dx = dotsX + k * (dotD + dotGap) + dotD / 2;
      if (isDone(d, h.id)) { x.fillStyle = colr; x.beginPath(); x.arc(dx, cy, dotD / 2, 0, Math.PI * 2); x.fill(); } else { x.lineWidth = 4; x.strokeStyle = 'rgba(230,237,243,0.22)'; x.beginPath(); x.arc(dx, cy, dotD / 2 - 2, 0, Math.PI * 2); x.stroke(); }
      if (k === 6) { x.lineWidth = 3; x.strokeStyle = 'rgba(230,237,243,0.6)'; x.beginPath(); x.arc(dx, cy, dotD / 2 + 8, 0, Math.PI * 2); x.stroke(); } });
    x.textAlign = 'right'; x.font = '600 36px ' + FONT; x.fillStyle = st.mPct >= 80 ? '#10B981' : st.mPct >= 50 ? '#F59E0B' : '#7D8590'; x.fillText(st.mExp ? st.mPct + '% mês' : '–', innerR, cy);
  });
  const now = new Date(); x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = '500 28px ' + FONT; x.fillStyle = '#7D8590';
  x.fillText('Atualizado ' + WD3[wdIdx(T)] + ', ' + dm(T) + ' às ' + pad(now.getHours()) + ':' + pad(now.getMinutes()), innerL, y0 + panelH - 40);
  return c;
}
function paintLock() { const img = $('#lockImg'); if (!img) return; try { lockLast = lockCanvas(); img.src = lockLast.toDataURL('image/png'); } catch (e) { toast('Não deu pra gerar a imagem.'); } }
async function saveLock() {
  if (!lockLast) paintLock(); if (!lockLast) return;
  try { const dl = await window.claude.use('downloads'); const blob = await new Promise((res, rej) => lockLast.toBlob(b => b ? res(b) : rej(new Error('blob')), 'image/png')); await dl.save({ filename: 'habitos-' + today() + '.png', data: blob }); toast('Imagem salva.'); }
  catch (e) { toast('Segure a imagem e escolha Salvar.'); }
}

// ── NOTAS ──
function md(src) {
  const inline = s => s.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/(^|\s)(https?:\/\/[^\s<]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  const lines = esc(src || '').split('\n'); let h = '', list = null;
  const close = () => { if (list) { h += `</${list}>`; list = null; } };
  lines.forEach(l => {
    let m;
    if ((m = l.match(/^(#{1,3})\s+(.*)/))) { close(); h += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`; }
    else if ((m = l.match(/^\s*[-*]\s+\[( |x)\]\s+(.*)/i))) { if (list !== 'ul') { close(); h += '<ul>'; list = 'ul'; } h += `<li class="tk"><input type="checkbox" disabled ${m[1].toLowerCase() === 'x' ? 'checked' : ''}>${inline(m[2])}</li>`; }
    else if ((m = l.match(/^\s*[-*]\s+(.*)/))) { if (list !== 'ul') { close(); h += '<ul>'; list = 'ul'; } h += `<li>${inline(m[1])}</li>`; }
    else if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); h += '<ol>'; list = 'ol'; } h += `<li>${inline(m[1])}</li>`; }
    else if ((m = l.match(/^&gt;\s?(.*)/))) { close(); h += `<blockquote>${inline(m[1])}</blockquote>`; }
    else if (/^---+$/.test(l.trim())) { close(); h += '<hr>'; }
    else if (!l.trim()) { close(); }
    else { close(); h += `<p>${inline(l)}</p>`; }
  });
  close(); return h;
}
VIEWS.notas = id => {
  const q = norm(UI.nQ || ''), fa = UI.nArea || '';
  const list = [...S.notes.values()].filter(n => (!fa || n.area === fa) && (!q || norm(n.titulo).includes(q) || norm(n.corpo).includes(q) || norm(n.tags).includes(q))).sort((a, b) => (b.fixada ? 1 : 0) - (a.fixada ? 1 : 0) || (b.updatedAt || 0) - (a.updatedAt || 0));
  const sel = id && S.notes.has(id) ? S.notes.get(id) : null;
  const items = list.map(n => { const a = areaOf(n.area); return `<button class="nitem${sel && sel.id === n.id ? ' on' : ''}" data-a="note-go" data-id="${esc(n.id)}"><div class="nt">${n.fixada ? ic('pin', 'sm') : ''}${esc(n.titulo || 'Sem título')}</div><div class="np">${esc((n.corpo || '').replace(/[#*>`-]/g, '').slice(0, 140)) || '<span class="muted">vazia</span>'}</div><div class="nm">${a ? `<span class="area-tag"><span class="d" style="background:${esc(a.cor)}"></span>${esc(a.nome)}</span>` : ''}<span>${n.updatedAt ? relDate(ymd(new Date(n.updatedAt))) : ''}</span></div></button>`; }).join('');
  const prev = UI.nPrev && sel;
  const editor = sel ? `<div class="card neditor"><div class="row-g show-m" style="margin-bottom:10px"><button class="btn sm ghost" data-a="go" data-r="notas">${ic('left', 'sm')}Notas</button></div>
      <input class="ntitle" data-nf="titulo" value="${esc(sel.titulo || '')}" placeholder="Título">
      <div class="nprops"><select class="sel" data-nf="area">${areaOptions(sel.area)}</select><select class="sel" data-nf="projeto">${projOptions(sel.projeto, '')}</select><input class="inp" data-nf="tags" value="${esc(sel.tags || '')}" placeholder="tags" style="width:140px"><span class="sp"></span>
        <button class="ibtn${sel.fixada ? ' on' : ''}" data-a="note-pin" title="Fixar">${ic('pin', 'sm')}</button><button class="ibtn${prev ? ' on' : ''}" data-a="note-prev" title="${prev ? 'Editar' : 'Visualizar'}">${ic(prev ? 'edit' : 'eye', 'sm')}</button><button class="ibtn danger" data-a="note-del" title="Excluir">${ic('trash', 'sm')}</button></div>
      ${prev ? `<div class="md">${md(sel.corpo) || '<p class="muted">Nota vazia.</p>'}</div>` : `<textarea class="nbody" data-nf="corpo" placeholder="Escreva aqui. Aceita # títulos, - listas, - [ ] checklists, **negrito**, links…">${esc(sel.corpo || '')}</textarea>`}
      <div class="sub" style="margin-top:10px;font-size:.72rem" id="noteSaved">${sel.updatedAt ? 'Editada ' + relDate(ymd(new Date(sel.updatedAt))) : ''}</div></div>`
    : `<div class="card" style="display:grid;place-items:center;min-height:300px">${emptyBox('note', 'Selecione ou crie uma nota', 'Atas de reunião, ideias, roteiros de aula, anotações de clientes…')}</div>`;
  return {
    html: `<div class="notes${sel ? ' has-sel' : ''}"><div class="nlist-wrap"><div class="row-g" style="margin-bottom:10px"><div class="h2" style="flex:1">Notas <span class="badge">${S.notes.size}</span></div><button class="btn sm pri" data-a="note-new">${ic('plus', 'sm')}Nova</button></div>
      <div class="row-g" style="margin-bottom:10px"><input class="inp" style="flex:1;height:32px" placeholder="Buscar notas…" data-ui="nQ" value="${esc(UI.nQ || '')}"><select class="sel" style="width:auto;height:32px" data-ui="nArea">${areaOptions(fa, 'Todos')}</select></div>
      <div class="nlist">${items || '<div class="empty sm">Nenhuma nota.</div>'}</div></div><div class="neditor-wrap">${editor}</div></div>`,
  };
};
const notePending = {};
const noteFlush = debounce(() => { Object.keys(notePending).forEach(id => { const patch = notePending[id]; delete notePending[id]; api.upd('notes', id, { ...patch, updatedAt: Date.now() }).then(() => { const s = $('#noteSaved'); if (s) s.textContent = 'Salvo'; }); }); }, 600);
function noteSave(id, patch) { notePending[id] = { ...(notePending[id] || {}), ...patch }; noteFlush(); }

// ── DIÁRIO ──
VIEWS.diario = () => {
  const T = today(), d = UI.dDate && UI.dDate <= T ? UI.dDate : T;
  const o = S.ops.get(d) || {}, a = o.aar || {}, e = S.diary.get(d) || {};
  const hist = [...new Set([...S.diary.keys(), ...[...S.ops.values()].filter(x => x.aar).map(x => x.id)])].filter(k => k !== d).sort().reverse().slice(0, 30);
  const f = (lab, key, val, ph, big) => `<div class="field"><label>${lab}</label>${big ? `<textarea class="ta" data-df="${key}" placeholder="${esc(ph || '')}">${esc(val || '')}</textarea>` : `<input class="inp" data-df="${key}" value="${esc(val || '')}" placeholder="${esc(ph || '')}">`}</div>`;
  return {
    html: `<div class="page-head"><div><div class="h1">Diário</div><div class="sub">Fechamento do dia em 3 linhas e um espaço livre. Dica: use o microfone do teclado.</div></div>
      <div class="dnav"><button class="btn icon sm" data-a="d-day" data-n="-1">${ic('left', 'sm')}</button><b>${d === T ? 'Hoje · ' : ''}${longDate(d)}</b><button class="btn icon sm" data-a="d-day" data-n="1" ${d >= T ? 'disabled' : ''}>${ic('right', 'sm')}</button></div></div>
      <div class="dash"><div class="c7 stack"><div class="card"><div class="card-h"><div class="h3">${ic('book', 'sm')}Fechamento do dia</div><div class="acts">${o.debriefAt ? '<span class="chip ok">feito</span>' : ''}</div></div><div class="card-b">
        ${f('Planejado × realizado', 'plan', a.plan, 'ex.: planejei 4 blocos e 2 reuniões, fiz 3 blocos')}
        ${f('Por quê? (inclua vazamentos: app e hora)', 'why', a.why, 'ex.: 40 min no Instagram às 15h')}
        ${f('Amanhã: primeira ação física', 'next', a.next || e.act, 'ex.: abrir a planilha do cliente X e revisar a aba 2')}
        ${f('O que entreguei de concreto?', 'm2', e.m2, '')}</div></div>
        <div class="card"><div class="card-h"><div class="h3">${ic('edit', 'sm')}Livre</div></div><div class="card-b">
        ${f('Como foi o dia?', 'q1', e.q1, '', true)}${f('Como estou me sentindo?', 'q2', e.q2, '')}${f('Livre (o que quiser despejar)', 'free', e.free, '', true)}
        <div class="row-g"><button class="btn pri" data-a="d-save">${ic('check', 'sm')}Salvar o dia</button><span class="sub" id="dMsg">${e.updatedAt || o.debriefAt ? 'Salvo' : ''}</span></div></div></div></div>
      <div class="c5"><div class="card"><div class="card-h"><div class="h3">${ic('clock', 'sm')}Dias anteriores</div></div><div class="card-b">${hist.length ? hist.map(k => { const x = S.diary.get(k) || {}, y = (S.ops.get(k) || {}).aar || {}; const p = (l, v) => v ? `<div style="margin-top:8px"><div class="lab">${l}</div><div style="font-size:.84rem;white-space:pre-wrap">${esc(v)}</div></div>` : ''; return `<details style="border-bottom:1px solid var(--border);padding:8px 0"><summary style="cursor:pointer;font-weight:600;font-size:.86rem;text-transform:capitalize">${longDate(k)}</summary>${p('Planejado × realizado', y.plan)}${p('Por quê', y.why)}${p('Primeira ação', y.next || x.act)}${p('Entreguei', x.m2)}${p('Como foi o dia', x.q1)}${p('Como me sentia', x.q2)}${p('Foi produtivo', x.q3)}${p('Obstáculo', x.m3)}${p('Livre', x.free)}</details>`; }).join('') : '<div class="empty sm">Ainda não há registros.</div>'}</div></div></div></div>`,
  };
};

// ── REVISÃO SEMANAL ──
VIEWS.revisao = () => {
  const T = today(), ws = weekStart(T), r = S.reviews.get(ws) || {}, st = r.steps || {};
  const noNext = [...S.projects.values()].filter(p => ['ativo', 'continuo'].includes(p.status) && !nextAction(p.id));
  const stale = openTasks().filter(t => !t.date && t.createdAt && Date.now() - t.createdAt > 14 * 864e5);
  const od = overdue(), pd = pendDue();
  const habs = habitsList(); let hg = 0, hw = 0; habs.forEach(h => { hg += Math.min(weekCount(h, ws), hbTarget(h)); hw += hbTarget(h); });
  const lw = addDays(ws, -7), at = S.atenc.get(lw) || {};
  const doneW = tasksList().filter(t => t.done && t.doneAt && ymd(new Date(t.doneAt)) >= ws);
  const step = (n, title, desc, extra, auto) => { const ok = st[n] || auto; return `<div class="step${ok ? ' done' : ''}"><button class="sn" data-a="rv-step" data-n="${n}" title="Marcar">${ok ? ic('check', 'sm') : n}</button><div><div class="st">${title}</div><div class="sd">${desc}</div>${extra ? `<div class="sx">${extra}</div>` : ''}</div></div>`; };
  const linkList = (arr, f) => arr.slice(0, 6).map(f).join('') + (arr.length > 6 ? `<div class="sub">+${arr.length - 6}</div>` : '');
  const weeks = Array.from({ length: 8 }, (_, i) => addDays(ws, (i - 7) * 7));
  const fm = weeks.map(w => focusMin(w, addDays(w, 6))), sc = weeks.map(w => (S.atenc.get(w) || {}).mediaMin), mxF = Math.max(60, ...fm), mxS = Math.max(60, ...sc.filter(x => x != null));
  const chart = (vals, mx, color, unit) => `<div class="bars" style="height:110px">${vals.map((v, i) => `<div class="bc"><small>${v != null && v ? fmtH1(v) + unit : ''}</small><div class="stk" style="height:${v ? Math.max(3, Math.round(100 * v / mx)) : 3}%;background:${v ? color : 'var(--panel2)'}"></div><span class="bl">${dm(weeks[i]).split(' ')[0]}/${pad(parseD(weeks[i]).getMonth() + 1)}</span></div>`).join('')}</div>`;
  const byArea = areasList().map(a => ({ a, n: doneW.filter(t => t.area === a.id).length, f: focusMin(ws, addDays(ws, 6), a.id) })).filter(x => x.n || x.f);
  return {
    html: `<div class="page-head"><div><div class="h1">Revisão semanal</div><div class="sub">Semana de ${dm(ws)} a ${dm(addDays(ws, 6))} · 20 minutos para fechar a semana e planejar a próxima.</div></div>${r.doneAt ? '<span class="chip ok" style="height:28px">Revisão concluída</span>' : ''}</div>
      <div class="dash"><div class="c7"><div class="steps">
        ${step(1, 'Zerar a Entrada', S.inbox.size ? `${plural(S.inbox.size, 'item', 'itens')} para processar.` : 'Entrada vazia.', S.inbox.size ? '<a class="btn sm" href="#/entrada">Processar</a>' : '', !S.inbox.size)}
        ${step(2, 'Cobrar pendências', pd.length ? `${plural(pd.length, 'pendência vencida', 'pendências vencidas')} para cobrar.` : 'Nenhuma cobrança vencida.', pd.length ? linkList(pd, x => `<div class="dept" data-a="p-open" data-id="${esc(x.id)}" style="padding:6px"><div class="dn">${esc(x.titulo)} <span class="muted">· ${esc(x.quem || '')}</span></div></div>`) : '', !pd.length)}
        ${step(3, 'Todo projeto com próxima ação', noNext.length ? `${plural(noNext.length, 'projeto', 'projetos')} sem próxima ação:` : 'Todos os projetos ativos têm próxima ação.', noNext.length ? linkList(noNext, p => `<div class="dept" data-a="go" data-r="projeto" data-id="${esc(p.id)}" style="padding:6px;--ac:${esc((areaOf(p.area) || {}).cor || '#888')}"><div class="di" style="width:26px;height:26px;font-size:.8rem">${esc((areaOf(p.area) || {}).icone || '📁')}</div><div class="dn">${esc(p.titulo)}</div></div>`) : '', !noNext.length)}
        ${step(4, 'Limpar atrasadas e esquecidas', `${plural(od.length, 'atrasada', 'atrasadas')} · ${plural(stale.length, 'sem data há mais de 14 dias', 'sem data há mais de 14 dias')}. Reagende, delegue, mande para a Incubadora ou exclua.`, (od.length || stale.length) ? '<a class="btn sm" href="#/tarefas">Abrir tarefas</a>' : '', !od.length && !stale.length)}
        ${step(5, 'Olhar a agenda das próximas 2 semanas', 'Prazos, aulas, reuniões e provas. O que precisa de preparo vira tarefa.', '<a class="btn sm" href="https://calendar.google.com" target="_blank" rel="noopener">' + ic('ext', 'sm') + 'Abrir Google Agenda</a>')}
        ${step(6, 'Registrar o Tempo de Uso da semana passada', 'iPhone: Ajustes › Tempo de Uso › Ver Toda a Atividade › Semana. Média diária e 3 apps do topo.', `<div class="row-g"><input class="inp" id="atMed" placeholder="h:mm" value="${at.mediaMin != null ? Math.floor(at.mediaMin / 60) + ':' + pad(at.mediaMin % 60) : ''}" style="width:90px"><input class="inp" id="atTop" placeholder="YouTube, Instagram, WhatsApp" value="${esc(at.top || '')}" style="flex:1;min-width:160px"><button class="btn sm" data-a="rv-att">Salvar</button></div>`, at.mediaMin != null)}
        ${step(7, 'Prioridades da próxima semana', 'Os 3 resultados que fariam a próxima semana valer. Depois, quebre em tarefas.', `<textarea class="ta" id="rvNotes" placeholder="1. \n2. \n3. ">${esc(r.notas || '')}</textarea>`)}
        <div class="row-g" style="margin-top:6px"><button class="btn pri lg" data-a="rv-done">${ic('check', 'sm')}${r.doneAt ? 'Atualizar revisão' : 'Concluir revisão (+15 XP)'}</button></div>
      </div></div>
      <div class="c5 stack">
        <div class="card"><div class="card-h"><div class="h3">${ic('chart', 'sm')}Esta semana</div></div><div class="card-b"><div class="grid3" style="margin-bottom:12px"><div><div class="lab">Concluídas</div><div class="h2 tnum">${doneW.length}</div></div><div><div class="lab">Foco</div><div class="h2 tnum">${fmtH(focusMin(ws, addDays(ws, 6)))}</div></div><div><div class="lab">Hábitos</div><div class="h2 tnum">${hw ? Math.round(100 * hg / hw) : 0}%</div></div></div>
          ${byArea.map(x => `<div class="meta-row"><span class="mn"><span class="emo">${esc(x.a.icone)}</span>${esc(x.a.nome)}</span><span class="mv">${plural(x.n, 'tarefa', 'tarefas')} · ${fmtH(x.f)}</span></div>`).join('') || '<div class="empty sm">Sem movimento registrado ainda.</div>'}</div></div>
        <div class="card"><div class="card-h"><div class="h3">Foco por semana (h)</div></div><div class="card-b">${chart(fm, mxF, 'var(--accent)', '')}</div></div>
        <div class="card"><div class="card-h"><div class="h3">Tempo de tela (média diária, h)</div></div><div class="card-b">${chart(sc, mxS, 'var(--pink)', '')}${sc.every(x => x == null) ? '<div class="sub">Ainda sem registros. O primeiro vira a linha de base.</div>' : ''}</div></div>
      </div></div>`,
  };
};

// ── MANUAL ──
VIEWS.manual = () => ({
  html: `<div class="page-head"><div><div class="h1">Manual do escritório</div><div class="sub">As regras que fazem o sistema funcionar e o protocolo de atenção.</div></div></div>
    <div class="dash"><div class="c7 stack"><div class="card"><div class="card-h"><div class="h3">${ic('compass', 'sm')}Regras do escritório</div></div><div class="card-b"><ul class="rules">${RULES.map((r, i) => `<li data-n="${i + 1}">${esc(r)}</li>`).join('')}</ul></div></div>
      <div class="card"><div class="card-h"><div class="h3">${ic('eye', 'sm')}Protocolo de atenção</div></div><div class="card-b"><div class="sub" style="margin-bottom:10px;color:var(--text2)">A pergunta que decide: <b>isso é mais útil do que o que eu tinha planejado para agora?</b> “É útil?” quase tudo passa.</div>
        <table class="ptable"><tr><td>YouTube</td><td>Fora do celular. Histórico apagado e pausado (a tela inicial fica vazia). Só por busca ou link.</td></tr><tr><td>Instagram</td><td>Fora do celular. Se precisar, no computador, em horário fixo.</td></tr><tr><td>Safari/Google</td><td>Sugestões desligadas. Abro sabendo o que vou buscar e fecho quando acho.</td></tr><tr><td>WhatsApp</td><td>Grupos arquivados e silenciados. Uma leitura por dia, depois do almoço.</td></tr><tr><td>Notícias</td><td>Um resumo semanal. O que for decisivo chega até mim.</td></tr><tr><td>Mercado</td><td>Uma fonte fechada, uma janela nos dias de escritório.</td></tr><tr><td>Recaída</td><td>Anoto app e hora no fechamento do dia. É dado, não culpa.</td></tr></table></div></div>
    <div class="card"><div class="card-h"><div class="h3">${ic('flag', 'sm')}Plano de defesa</div><div class="acts"><span class="sub">aparece no Painel e no Modo dia ruim</span></div></div><div class="card-b">
      <div class="field"><label>Meu porquê</label><textarea class="ta" id="dfPorque" style="min-height:70px">${esc(porque())}</textarea></div>
      <div class="field"><label>Cardápio de fuga (um por linha)</label><textarea class="ta" id="dfFuga" style="min-height:110px">${esc(fugaList().join('\n'))}</textarea></div>
      <div class="field"><label>Pensamentos de alerta (um por linha)</label><textarea class="ta" id="dfAlertas" style="min-height:90px">${esc(alertasList().join('\n'))}</textarea></div>
      <div class="sub" style="margin-bottom:10px">Os dados deste app sincronizam sem criptografia. Regras pessoais sensíveis ficam só na Orientação protegida por senha.</div>
      <div class="row-g"><button class="btn pri" data-a="def-save">${ic('check', 'sm')}Salvar plano</button></div></div></div></div>
    <div class="c5 stack"><div class="card"><div class="card-h"><div class="h3">${ic('lock', 'sm')}Orientação consolidada</div></div><div class="card-b" id="orBox">${orientHTML || `<div class="sub" style="margin-bottom:10px">Conteúdo protegido por senha.</div><div class="row-g"><input class="inp" type="password" id="orPass" placeholder="Senha" style="flex:1" autocomplete="current-password"><button class="btn pri" data-a="or-open">Abrir</button></div><div class="sub" id="orErr" style="color:var(--red);margin-top:8px"></div>`}</div></div>
      <div class="card"><div class="card-h"><div class="h3">${ic('bolt', 'sm')}Atalhos</div></div><div class="card-b"><div class="kbd-list"><span class="kbd">N</span><span>Capturar (tarefa, nota, pendência…)</span><span class="kbd">⌘K</span><span>Buscar e comandar</span><span class="kbd">/</span><span>Buscar</span><span class="kbd">Esc</span><span>Fechar painel</span><span class="kbd">hoje · sex · 12/03</span><span>Prazo ao digitar a tarefa</span><span class="kbd">!1 !2 !3</span><span>Prioridade</span><span class="kbd">#xp</span><span>Departamento</span><span class="kbd">@nome</span><span>Pessoa (em pendências)</span></div></div></div></div></div>`,
});
let orientHTML = '';
async function orientOpen(pw) {
  const O = window.MYLIFE_ORIENT; const b = atob(O.blob), d = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) d[i] = b.charCodeAt(i);
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: d.slice(0, 16), iterations: O.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(16, 28) }, key, d.slice(28)));
}

// ── CONFIGURAÇÕES ──
VIEWS.config = () => {
  const Y = window.mylifeSync, as = [...S.areas.values()].sort((a, b) => (a.ordem || 0) - (b.ordem || 0)), th = (() => { try { return localStorage.getItem('mylife.theme') || 'auto'; } catch (e) { return 'auto'; } })();
  const stl = Y ? ({ off: 'Sem sincronizar: os dados estão só neste navegador.', syncing: 'Sincronizando…', error: 'Erro: ' + (Y.error || ''), idle: 'Sincronizado' + (Y.last ? ' às ' + new Date(Y.last).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '') + '.' }[Y.state]) : 'Indisponível';
  return {
    html: `<div class="page-head"><div><div class="h1">Configurações</div><div class="sub">Departamentos, sincronização, aparência e backup.</div></div></div>
      <div class="dash"><div class="c7 stack"><div class="card"><div class="card-h"><div class="h3">${ic('layers', 'sm')}Departamentos</div></div><div class="card-b"><div class="sub" style="margin-bottom:6px">Ícone, nome, meta semanal de foco (horas) e cor. Arquivar esconde sem apagar nada.</div>
        ${as.map((a, i) => `<div class="area-ed" style="${a.arquivada ? 'opacity:.5' : ''}"><input class="inp" style="text-align:center;padding:0" value="${esc(a.icone || '')}" data-af="icone" data-id="${esc(a.id)}" maxlength="4" aria-label="Ícone"><input class="inp" value="${esc(a.nome)}" data-af="nome" data-id="${esc(a.id)}" maxlength="40"><input class="inp meta-in" inputmode="decimal" value="${a.metaFoco ? Math.round(a.metaFoco / 6) / 10 : ''}" data-af="metaFoco" data-id="${esc(a.id)}" placeholder="meta h/sem"><input type="color" value="${esc(a.cor || '#3B82F6')}" data-af="cor" data-id="${esc(a.id)}" aria-label="Cor"><div class="row-g" style="gap:2px;flex-wrap:nowrap"><button class="ibtn" data-a="a-move" data-id="${esc(a.id)}" data-n="-1" ${i ? '' : 'disabled'}>${ic('up', 'sm')}</button><button class="ibtn" data-a="a-move" data-id="${esc(a.id)}" data-n="1" ${i < as.length - 1 ? '' : 'disabled'}>${ic('down', 'sm')}</button><button class="ibtn" data-a="a-arch" data-id="${esc(a.id)}" title="${a.arquivada ? 'Restaurar' : 'Arquivar'}">${ic(a.arquivada ? 'upload' : 'archive', 'sm')}</button></div></div>`).join('')}
        <div class="row-g" style="margin-top:14px"><input class="inp" id="arNew" placeholder="Novo departamento" style="flex:1;min-width:180px" maxlength="40"><button class="btn pri" data-a="a-add">${ic('plus', 'sm')}Adicionar</button></div></div></div>
        <div class="card"><div class="card-h"><div class="h3">${ic('download', 'sm')}Backup</div></div><div class="card-b"><div class="sub" style="margin-bottom:12px">Exporte tudo em um arquivo JSON. A importação mescla o arquivo com os dados atuais (nada é apagado).</div><div class="row-g"><button class="btn" data-a="bk-export">${ic('download', 'sm')}Exportar</button><label class="btn">${ic('upload', 'sm')}Importar<input type="file" id="bkFile" accept="application/json,.json" hidden></label><a class="btn ghost" href="legado.html">Abrir versão anterior</a></div></div></div></div>
      <div class="c5 stack"><div class="card"><div class="card-h"><div class="h3">${ic('cloud', 'sm')}Sincronização</div><div class="acts"><span class="sync-dot" data-s="${Y ? Y.state : 'off'}"></span></div></div><div class="card-b"><div class="sub" style="margin-bottom:12px">${esc(stl)}</div><div class="sub" style="margin-bottom:12px">Os dados ficam no repositório privado <b>ElizeuManicoba/mylife-data</b>. Cole o token uma vez em cada aparelho. <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Criar token</a> (só esse repositório, Contents: Read and write).</div>
        <div class="row-g"><input class="inp" type="password" id="syTok" placeholder="github_pat_…" autocomplete="off" style="flex:1;min-width:160px"><button class="btn pri" data-a="sy-save">Salvar</button></div>${Y && Y.hasToken() ? `<div class="row-g" style="margin-top:10px"><button class="btn sm" data-a="sy-now">${ic('cloud', 'sm')}Sincronizar agora</button><button class="btn sm danger" data-a="sy-del">Remover token</button></div>` : ''}</div></div>
        <div class="card"><div class="card-h"><div class="h3">${ic('sun', 'sm')}Aparência</div></div><div class="card-b"><div class="seg">${[['auto', 'Automático'], ['dark', 'Escuro'], ['light', 'Claro']].map(([k, l]) => `<button class="${th === k ? 'on' : ''}" data-a="theme-set" data-k="${k}">${l}</button>`).join('')}</div></div></div>
        <div class="card"><div class="card-h"><div class="h3">Sobre</div></div><div class="card-b sub">MyLife 3.1 · escritório virtual com placar do dia e modo dia ruim. Compromissos ficam no Google Agenda; todo o resto, aqui.</div></div></div></div>`,
  };
};
