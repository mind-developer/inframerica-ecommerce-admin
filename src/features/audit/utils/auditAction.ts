import type { AuditEntry } from '@/types/audit';

const VERB: Record<string, string> = { POST: 'Criou', PATCH: 'Editou', PUT: 'Editou', DELETE: 'Removeu' };

/** What a route of each screen works on, in the singular. */
const NOUN: Record<string, string> = {
  customers: 'cliente',
  orders: 'pedido',
  courses: 'curso',
  cohorts: 'turma',
  coupons: 'cupom',
  users: 'usuário',
  permissions: 'perfil de acesso',
  sectors: 'setor',
  credentials: 'credencial',
  content: 'conteúdo do site',
  banners: 'banners',
  settings: 'configurações',
};

const ORDER_STATUS: Record<string, string> = {
  paid: 'Confirmou pagamento',
  refunded: 'Cancelou pedido',
  failed: 'Marcou pagamento como não concluído',
};

const field = (payload: unknown, key: string) =>
  payload && typeof payload === 'object' ? (payload as Record<string, unknown>)[key] : undefined;

/** Specific routes first, by the end of the pattern; the rest is "verb + noun". */
const SPECIFIC: [RegExp, (e: AuditEntry) => string][] = [
  [/\/enrollments\/:id\/cohort$/, () => 'Trocou turma do aluno'],
  [/\/enrollments\/:id\/status$/, () => 'Alterou status da matrícula'],
  [/\/orders\/:id\/status$/, (e) => ORDER_STATUS[String(field(e.payload, 'status'))] ?? 'Alterou status do pedido'],
  [
    /\/courses\/:id\/published$/,
    (e) => (field(e.payload, 'published') === false ? 'Despublicou curso' : 'Publicou curso'),
  ],
  [/\/customers\/:id\/password-email$/, () => 'Enviou e-mail de senha ao cliente'],
  [/\/customers\/:id\/password-link$/, () => 'Gerou link de senha do cliente'],
  [/\/site-content\/reset$/, () => 'Restaurou o conteúdo padrão do site'],
  [/\/site-content\/banners$/, () => 'Atualizou os banners'],
  [/\/site-content$/, () => 'Editou o conteúdo do site'],
  [/\/store-settings$/, () => 'Alterou o modo manutenção'],
  [/\/order-settings$/, () => 'Alterou as configurações de pedidos'],
  [/\/profiles(\/:id)?$/, (e) => `${VERB[e.method] ?? e.method} perfil de acesso`],
];

/** One line in plain Portuguese for an audit entry. */
export function describeAction(e: AuditEntry): string {
  for (const [pattern, label] of SPECIFIC) if (pattern.test(e.route)) return label(e);
  const verb = VERB[e.method] ?? e.method;
  const noun = NOUN[e.resource];
  return noun ? `${verb} ${noun}` : `${verb} · ${e.route.replace(/^\/api\/v1/, '')}`;
}
