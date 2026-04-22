export const RoleCode = {
  ADMIN: "ADMIN",
  COORDINADOR: "COORDINADOR",
  REFERENTE: "REFERENTE",
} as const;

export type RoleCode = (typeof RoleCode)[keyof typeof RoleCode];
