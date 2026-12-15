/** Rules for a new password, the same the API enforces (`auth/password-policy.ts`). Signing in doesn't check them. */
const RULES: { test: (value: string) => boolean; error: string }[] = [
  { test: (v) => v.length >= 10, error: 'A senha precisa de pelo menos 10 caracteres' },
  { test: (v) => /[0-9]/.test(v), error: 'A senha precisa de pelo menos um número' },
  { test: (v) => /\p{Ll}/u.test(v), error: 'A senha precisa de pelo menos uma letra minúscula' },
  { test: (v) => /\p{Lu}/u.test(v), error: 'A senha precisa de pelo menos uma letra maiúscula' },
  { test: (v) => /[^\p{L}\p{N}\s]/u.test(v), error: 'A senha precisa de pelo menos um caractere especial' },
];

export const PASSWORD_HELP =
  'Mínimo de 10 caracteres, com letra maiúscula, letra minúscula, número e caractere especial.';

/** The first rule the password misses, or null when it meets all of them. */
export const passwordProblem = (value: string): string | null => RULES.find((r) => !r.test(value))?.error ?? null;
