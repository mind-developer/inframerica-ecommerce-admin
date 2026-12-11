import type { AuditEntry } from '@/types/audit';
import { describeAction } from './auditAction';

const entry = (method: string, route: string, payload: unknown = null, resource = 'orders') =>
  ({ method, route: `/api/v1${route}`, payload, resource }) as AuditEntry;

describe('describeAction', () => {
  it('names creates, edits and removals by the screen', () => {
    expect(describeAction(entry('POST', '/admin/coupons', null, 'coupons'))).toBe('Criou cupom');
    expect(describeAction(entry('PATCH', '/admin/cohorts/:id', null, 'cohorts'))).toBe('Editou turma');
    expect(describeAction(entry('DELETE', '/admin/sectors/:id', null, 'sectors'))).toBe('Removeu setor');
    expect(describeAction(entry('POST', '/admin/users', null, 'users'))).toBe('Criou usuário');
  });

  it('reads the order status change from the body', () => {
    expect(describeAction(entry('PATCH', '/admin/orders/:id/status', { status: 'paid' }))).toBe('Confirmou pagamento');
    expect(describeAction(entry('PATCH', '/admin/orders/:id/status', { status: 'refunded' }))).toBe('Cancelou pedido');
    expect(describeAction(entry('PATCH', '/admin/orders/:id/status', { status: 'failed' }))).toBe(
      'Marcou pagamento como não concluído',
    );
  });

  it('names the specific routes', () => {
    expect(describeAction(entry('PATCH', '/admin/enrollments/:id/cohort', null, 'cohorts'))).toBe(
      'Trocou turma do aluno',
    );
    expect(describeAction(entry('PATCH', '/admin/orders/enrollments/:id/cohort'))).toBe('Trocou turma do aluno');
    expect(describeAction(entry('PATCH', '/admin/courses/:id/published', { published: false }, 'courses'))).toBe(
      'Despublicou curso',
    );
    expect(describeAction(entry('POST', '/admin/customers/:id/password-email', null, 'customers'))).toBe(
      'Enviou e-mail de senha ao cliente',
    );
    expect(describeAction(entry('POST', '/admin/site-content/reset', null, 'content'))).toBe(
      'Restaurou o conteúdo padrão do site',
    );
    expect(describeAction(entry('PATCH', '/admin/store-settings', { maintenance: true }, 'settings'))).toBe(
      'Alterou o modo manutenção',
    );
  });

  it('falls back to the verb and the route', () => {
    expect(describeAction(entry('POST', '/admin/novidade', null, 'other'))).toBe('Criou · /admin/novidade');
  });
});
