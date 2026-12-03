/* MyLife 3 — gerado por build.sh a partir de src/. Não edite à mão. */
(() => {
'use strict';
// ═══════════ 01 · NÚCLEO: utilitários, ícones, dados, migração ═══════════
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseD = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const today = () => ymd(new Date());
const dayNum = s => { const [y, m, d] = String(s).split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); };
const diffDays = (a, b) => dayNum(b) - dayNum(a);
const wdIdx = s => (parseD(s).getDay() + 6) % 7;
const weekStart = s => addDays(s, -wdIdx(s));
const WD3 = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const WD1 = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const WDF = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MES3 = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const dm = s => { const d = parseD(s); return d.getDate() + ' ' + MES3[d.getMonth()]; };
const longDate = s => { const d = parseD(s); return WDF[wdIdx(s)] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()]; };
function relDate(s) {
  if (!s) return '';
  const n = diffDays(today(), s);
  if (n === 0) return 'hoje'; if (n === 1) return 'amanhã'; if (n === -1) return 'ontem';
  if (n > 1 && n < 7) return WD3[wdIdx(s)];
  if (n < 0 && n > -7) return 'há ' + (-n) + ' dias';
  return dm(s) + (parseD(s).getFullYear() !== new Date().getFullYear() ? ' ' + parseD(s).getFullYear() : '');
}
const fmtH = m => { m = Math.max(0, Math.round(m || 0)); const h = Math.floor(m / 60), r = m % 60; return h ? h + 'h' + (r ? pad(r) : '') : r + 'min'; };
const fmtH1 = m => String(Math.round((m || 0) / 6) / 10).replace('.', ',');
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);
const debounce = (f, ms) => { let t, last; const d = (...a) => { last = a; clearTimeout(t); t = setTimeout(() => { t = null; f(...a); }, ms); }; d.now = () => { if (t) { clearTimeout(t); t = null; f(...(last || [])); } }; return d; };
const initials = s => String(s || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('') || '?';
const isTyping = () => { const a = document.activeElement; return a && (a.matches('input, textarea, select') || a.isContentEditable); };

// ── Ícones (traço único, estilo Lucide) ──
const ICONS = {
  home: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  tasks: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="m7.5 12 2.5 2.5 6-6"/>',
  wait: '<path d="M5 22h14M5 2h14M17 22v-4.17a2 2 0 0 0-.59-1.42L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22M7 2v4.17a2 2 0 0 0 .59 1.42L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2"/>',
  folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2z"/>',
  board: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M9 3v18M15 3v18"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  note: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  review: '<rect x="3" y="4" width="18" height="18" rx="2.5"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.3-4.3"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  right: '<path d="m9 18 6-6-6-6"/>', left: '<path d="m15 18-6-6 6-6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>', pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2.5"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  archive: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>',
  up: '<path d="m18 15-6-6-6 6"/>',
  tag: '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  pin: '<path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  dots: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7l10-5z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  sparkle: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
};
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

// ── Constantes de domínio ──
const PROJ_STATUS = [
  { id: 'ativo', label: 'Em execução', color: 'var(--accent)' },
  { id: 'continuo', label: 'Contínuo', color: 'var(--cyan)' },
  { id: 'espera', label: 'Em espera', color: 'var(--amber)' },
  { id: 'incubadora', label: 'Incubadora', color: 'var(--muted)' },
  { id: 'concluido', label: 'Concluído', color: 'var(--green)' },
];
const TASK_STATUS = [
  { id: 'todo', label: 'A fazer', color: 'var(--muted)' },
  { id: 'doing', label: 'Fazendo', color: 'var(--accent)' },
  { id: 'waiting', label: 'Aguardando', color: 'var(--amber)' },
  { id: 'done', label: 'Feito', color: 'var(--green)' },
];
const PRIOS = [{ id: 0, label: 'Sem prioridade' }, { id: 1, label: 'P1 · Crítica' }, { id: 2, label: 'P2 · Alta' }, { id: 3, label: 'P3 · Normal' }];
const SEED_AREAS = [
  { id: 'xp', nome: 'XP Assessoria', icone: '💼', cor: '#3B82F6', ordem: 1, desc: 'Assessoria de investimentos, clientes e escritório RD.' },
  { id: 'docencia', nome: 'Docência UNI-RN', icone: '🎓', cor: '#8B5CF6', ordem: 2, desc: 'Aulas, provas, materiais e projeto de extensão.' },
  { id: 'concurso', nome: 'Concurso · Controle', icone: '🎯', cor: '#F59E0B', ordem: 3, desc: 'Base de controle pelas metas da Guruja.', metaFoco: 900 },
  { id: 'corecon', nome: 'CORECON-RN', icone: '🏛️', cor: '#06B6D4', ordem: 4, desc: 'Conselho Regional de Economia.' },
  { id: 'economista', nome: 'Economista & Consultoria', icone: '📈', cor: '#10B981', ordem: 5, desc: 'Viabilidade, valuation, perícia e assessoria econômica.' },
  { id: 'academico', nome: 'Acadêmico & PhD', icone: '🔬', cor: '#EC4899', ordem: 6, desc: 'Pesquisa, artigos e plano de doutorado.' },
  { id: 'pessoal', nome: 'Pessoal & Família', icone: '🏠', cor: '#F97316', ordem: 7, desc: 'Casa, família, finanças pessoais e administrativo.' },
  { id: 'saude', nome: 'Saúde & Treino', icone: '💪', cor: '#EF4444', ordem: 8, desc: 'CrossFit, Hyrox, sono e saúde.' },
];
const AREA_COLORS = ['#3B82F6', '#8B5CF6', '#F59E0B', '#06B6D4', '#10B981', '#EC4899', '#F97316', '#EF4444', '#64748B', '#14B8A6', '#A855F7', '#EAB308'];
const HB_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#06B6D4', '#F472B6', '#EF4444', '#14B8A6'];
const RANKS = ['Recruta', 'Soldado', 'Cabo', '3º Sargento', '2º Sargento', '1º Sargento', 'Subtenente', 'Aspirante', '2º Tenente', '1º Tenente', 'Capitão', 'Major', 'Tenente-Coronel', 'Coronel', 'General de Brigada', 'General de Divisão', 'General de Exército', 'Marechal'];
const MODOS = {
  1: { t: 'Modo mínimo', d: 'Só o essencial: o compromisso fixo e um bloco curto.', min: 25 },
  2: { t: 'Modo leve', d: 'Tarefas administrativas, revisão e blocos de 25–30 min.', min: 30 },
  3: { t: 'Modo padrão', d: 'Blocos de 50 min no que mais importa, depois o operacional.', min: 50 },
  4: { t: 'Modo pesado', d: 'O mais difícil primeiro, em blocos de 50 min.', min: 50 },
  5: { t: 'Modo ataque', d: 'Bloco longo (90 min) no projeto mais importante logo cedo.', min: 90 },
};
const RULES = [
  'Tudo que chega vai para a Entrada. A cabeça é para pensar, não para guardar.',
  'No máximo 3 destaques por dia. O resto é bônus.',
  'Primeiro o bloco de foco, depois o celular.',
  'Antes de abrir qualquer coisa: isso é mais útil do que o plano para agora?',
  'Filtro de entrada: tem nome próprio e data? Se não tem, vai para a Incubadora.',
  'Todo projeto em execução precisa de uma próxima ação.',
  'Delegou ou pediu algo? Vira Pendência com data para cobrar.',
  'Dia ruim não zera o mês. Falhou um turno? Recomece no próximo e nunca deixe passar dois dias seguidos.',
  'Celular dorme na sala. Planejar no computador ou no papel; no celular, só capturar.',
  'Sexta, sábado ou domingo: Revisão semanal.',
];

// ── Placar e plano de defesa (3.1) ──
const PORQUE_PADRAO = 'Ser alguém transformado pela educação: que estuda, ensina e ajuda pessoas, por escolha e repetição. Alguém que minha família admira e que eu tenho orgulho de ver no espelho.';
const PLACAR = [
  { id: 'quarto', l: 'Celular fora do quarto', d: 'Dormiu carregando na sala', c: '#3B82F6' },
  { id: 'barreiras', l: 'Barreiras de pé', d: 'Bloqueios e regras intactos', c: '#8B5CF6' },
  { id: 'limpo', l: 'Dia limpo', d: 'Nenhuma recaída hoje', c: '#10B981' },
  { id: 'concurso', l: 'Mínimo do concurso', d: '30 min e 10 questões', c: '#F59E0B' },
];
const FUGA_PADRAO = ['10 flexões', 'Banho frio', 'Volta de 10 min com o Garmin', 'Ligar para alguém', 'Uma música alta'];
const ALERTAS_PADRAO = ['“Já que…”', '“Só mais 5 minutos”', '“Eu mereço”', '“Amanhã eu compenso”'];
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
const perfil = () => (S.cfg && S.cfg.get('perfil')) || {};
const porque = () => (perfil().porque || '').trim() || PORQUE_PADRAO;
const fugaList = () => perfil().fuga != null ? lines(perfil().fuga) : FUGA_PADRAO;
const alertasList = () => perfil().alertas != null ? lines(perfil().alertas) : ALERTAS_PADRAO;
const placarOf = d => (S.ops.get(d) || {}).placar || {};
const ruimOn = () => UI.ruim === today();
// placar do mês: conta dias, não sequência
function placarMes(ref) {
  const T = ref || today(), first = T.slice(0, 8) + '01', days = diffDays(first, T) + 1;
  const per = {}; PLACAR.forEach(p => { per[p.id] = 0; });
  let full = 0;
  for (let i = 0; i < days; i++) { const pl = placarOf(addDays(first, i)); let all = true; PLACAR.forEach(p => { if (pl[p.id]) per[p.id]++; else all = false; }); if (all) full++; }
  return { days, full, per };
}

// ── Preferências locais de interface ──
const UI = (() => { try { return JSON.parse(localStorage.getItem('mylife.ui.v3') || '{}'); } catch (e) { return {}; } })();
const saveUI = debounce(() => { try { localStorage.setItem('mylife.ui.v3', JSON.stringify(UI)); } catch (e) {} }, 300);
const setUI = (k, v) => { UI[k] = v; saveUI(); };

// ── Dados ──
const COLS = { tasks: 'tarefas', projects: 'projetos', areas: 'areas', pend: 'pendencias', notes: 'notas', inbox: 'entrada', habits: 'habitos', hlog: 'habito_dias', blocks: 'blocos', ops: 'operacao', diary: 'diario', reviews: 'revisoes', atenc: 'atencao', cfg: 'config' };
const S = { ready: false, cards: new Map() };
Object.keys(COLS).forEach(k => { S[k] = new Map(); });
let DB = null, BASE = 'data/users/local/app';
const col = k => DB.collection(BASE + '/' + COLS[k]);
const api = {
  add: (k, d) => col(k).add(d),
  set: (k, id, d) => col(k).doc(id).set(d),
  upd: (k, id, p) => col(k).doc(id).update(p),
  del: (k, id) => col(k).doc(id).delete(),
};
async function safe(p, msg) { try { return await p; } catch (e) { toast(msg || 'Não deu pra salvar agora.'); throw e; } }

// Listas derivadas
const areasList = () => [...S.areas.values()].filter(a => !a.arquivada).sort((a, b) => (a.ordem || 0) - (b.ordem || 0));
const areaOf = id => S.areas.get(id) || null;
const projOf = id => S.projects.get(id) || null;
const tasksList = () => [...S.tasks.values()];
const openTasks = () => tasksList().filter(t => !t.done);
const tStatus = t => t.done ? 'done' : (t.status && t.status !== 'done' ? t.status : 'todo');
const projTasks = pid => tasksList().filter(t => t.projeto === pid);
function projProgress(pid) { const ts = projTasks(pid), d = ts.filter(t => t.done).length; return { total: ts.length, done: d, pct: ts.length ? Math.round(100 * d / ts.length) : 0 }; }
function nextAction(pid) {
  return projTasks(pid).filter(t => !t.done).sort((a, b) => (tStatus(a) === 'doing' ? -1 : 0) - (tStatus(b) === 'doing' ? -1 : 0) || (a.prio || 9) - (b.prio || 9) || (a.date || '9') .localeCompare(b.date || '9') || (a.order || a.createdAt || 0) - (b.order || b.createdAt || 0))[0] || null;
}
const activeProjects = () => [...S.projects.values()].filter(p => p.status === 'ativo');
const pendOpen = () => [...S.pend.values()].filter(p => p.status !== 'resolvida');
const pendDue = () => pendOpen().filter(p => p.cobrarEm && p.cobrarEm <= today());
const dueToday = () => openTasks().filter(t => t.date && t.date <= today());
const overdue = () => openTasks().filter(t => t.date && t.date < today());
const highlights = () => openTasks().filter(t => t.amanha).sort((a, b) => (a.hlAt || 0) - (b.hlAt || 0));
function sortTasks(a, b) {
  const pa = a.prio || 9, pb = b.prio || 9;
  if ((a.date || '') !== (b.date || '')) { if (!a.date) return 1; if (!b.date) return -1; return a.date < b.date ? -1 : 1; }
  if (pa !== pb) return pa - pb;
  return (a.order || a.createdAt || 0) - (b.order || b.createdAt || 0);
}

// Foco
const blocksOn = d => [...S.blocks.values()].filter(b => b.date === d);
function focusMin(from, to, area) { let m = 0; S.blocks.forEach(b => { if (b.date >= from && b.date <= to && (!area || b.area === area)) m += +b.min || 0; }); return m; }
function blockArea(b) { return b.area || 'concurso'; }

// XP: só trabalho real
function computeXP() {
  let xp = 0;
  S.blocks.forEach(b => { xp += Math.floor((+b.min || 0) / 5) + (+b.q || 0) + (+b.ac || 0); });
  S.tasks.forEach(t => { if (t.done) xp += 2 + (t.prio === 1 ? 3 : 0); });
  S.hlog.forEach(d => { xp += Object.values(d.done || {}).filter(Boolean).length; });
  S.ops.forEach(o => { if (o.briefAt) xp += 2; if (o.debriefAt) xp += 3; xp += Object.values(o.placar || {}).filter(Boolean).length; });
  S.reviews.forEach(r => { if (r.doneAt) xp += 15; });
  return xp;
}
const lvlXP = L => 40 * (L - 1) * L;
function levelOf(xp) { let L = 1; while (xp >= lvlXP(L + 1)) L++; return L; }
const rankOf = L => RANKS[Math.min(L, RANKS.length) - 1];

// ── Migração e sementes (ids determinísticos; espera a 1ª sincronização) ──
function guessArea(title) {
  const t = norm(title);
  if (/concurso|controle|tcu|cgu|cge|resumo|guruja|banca|edital/.test(t)) return 'concurso';
  if (/aula|uni-?rn|extens|disciplina|prova|alun|ensino/.test(t)) return 'docencia';
  if (/\bxp\b|client|assessor|carteira|investiment/.test(t)) return 'xp';
  if (/phd|doutorado|mestrado|artigo|pesquisa|academ/.test(t)) return 'academico';
  if (/corecon/.test(t)) return 'corecon';
  if (/econom|consult|valuation|pericia/.test(t)) return 'economista';
  if (/treino|hyrox|crossfit|saude|academia|corrida/.test(t)) return 'saude';
  return 'pessoal';
}
const stripEmoji = s => String(s || '').replace(/^[^\p{L}\p{N}]+/u, '').trim() || String(s || '');
function canSeed() {
  const Y = window.mylifeSync;
  return !(Y && Y.hasToken() && !(Y.state === 'idle' && Y.last));
}
function runSeeds() {
  if (!S.ready || !S.cardsLoaded || !canSeed()) return;
  let flags = {}; try { flags = JSON.parse(localStorage.getItem('mylife.seeds.v3') || '{}'); } catch (e) {}
  const mark = k => { flags[k] = 1; try { localStorage.setItem('mylife.seeds.v3', JSON.stringify(flags)); } catch (e) {} };
  if (!flags.areas) {
    if (!S.areas.size) SEED_AREAS.forEach(a => { const { id, ...d } = a; api.set('areas', id, { ...d, createdAt: Date.now() }); });
    mark('areas');
  }
  if (!flags.cards) {
    const map = { ativo: 'ativo', obrigacoes: 'continuo', incubadora: 'incubadora' };
    S.cards.forEach((c, id) => {
      const pid = 'card-' + id;
      if (!S.projects.has(pid)) api.set('projects', pid, { titulo: stripEmoji(c.title), objetivo: c.note || '', status: map[c.col] || 'incubadora', area: guessArea(c.title), order: c.order || Date.now(), createdAt: Date.now() });
    });
    mark('cards');
  }
  if (!flags.tasks) {
    // tarefas antigas: ganham status e área padrão (sem sobrescrever nada que já exista)
    S.tasks.forEach((t, id) => { if (!t.status) api.upd('tasks', id, { status: t.done ? 'done' : 'todo' }); });
    mark('tasks');
  }
  if (!flags.blocks) {
    S.blocks.forEach((b, id) => { if (!b.area) api.upd('blocks', id, { area: 'concurso' }); });
    mark('blocks');
  }
}

// ── Assinaturas ──
let renderQueued = false;
function queueRender() { if (renderQueued) return; renderQueued = true; requestAnimationFrame(() => { renderQueued = false; renderAll(); }); }
async function initData() {
  try { DB = await window.claude.use('db'); const u = await window.claude.use('user'); BASE = 'data/users/' + (await u.id()) + '/app'; }
  catch (e) { DB = null; }
  if (!DB) { $('#content').innerHTML = '<div class="empty"><b>Sem acesso aos dados neste navegador.</b></div>'; return; }
  DB.collection('cards').onSnapshot(snap => { const m = new Map(); snap.docs.forEach(d => m.set(d.id, d.data())); S.cards = m; S.cardsLoaded = true; runSeeds(); }, () => { S.cardsLoaded = true; });
  const keys = Object.keys(COLS), loaded = new Set();
  keys.forEach(k => {
    col(k).onSnapshot(snap => {
      const m = new Map(); snap.docs.forEach(d => m.set(d.id, { id: d.id, ...d.data() }));
      S[k] = m; loaded.add(k);
      if (!S.ready && loaded.size === keys.length) { S.ready = true; runSeeds(); }
      queueRender();
    }, () => {});
  });
  if (window.mylifeSync) window.mylifeSync.onChange(() => { runSeeds(); renderSideFoot(); });
}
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
})();
