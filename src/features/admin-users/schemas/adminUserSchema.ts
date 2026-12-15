import { z } from 'zod';
import { passwordProblem } from '@/domain/passwordPolicy';

export const adminUserSchema = z.object({
  name: z.string().trim().min(1, 'Nome e email obrigatórios'),
  email: z.string().trim().pipe(z.email('E-mail inválido')),
  profileId: z.string().min(1, 'Escolha um perfil'),
  /** '' in the form = all sectors. */
  sectorId: z.string(),
  active: z.boolean(),
  /** Needed to create only without Microsoft sign-in (the API checks). Empty on edit keeps the current one. */
  password: z.string().superRefine((v, ctx) => {
    const problem = v && passwordProblem(v);
    if (problem) ctx.addIssue({ code: 'custom', message: problem });
  }),
});

export type AdminUserFormValues = z.infer<typeof adminUserSchema>;
export const emptyAdminUser: AdminUserFormValues = {
  name: '',
  email: '',
  profileId: '',
  sectorId: '',
  active: true,
  password: '',
};
