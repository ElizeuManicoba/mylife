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
