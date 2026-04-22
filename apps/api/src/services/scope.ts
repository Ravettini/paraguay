import type { RoleCode } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

/** Territorios visibles para un coordinador; admin = todos (null significa sin filtro). */
export async function territoryScopeForUser(
  userId: string,
  role: RoleCode
): Promise<string[] | null> {
  if (role === "ADMIN") return null;
  if (role === "COORDINADOR") {
    const rows = await prisma.coordinatorTerritory.findMany({
      where: { userId },
      select: { territoryId: true },
    });
    return rows.map((r) => r.territoryId);
  }
  if (role === "REFERENTE") {
    const assigns = await prisma.assignment.findMany({
      where: { referenteUserId: userId, validTo: null },
      select: {
        affiliate: {
          select: {
            circuit: { select: { zone: { select: { territoryId: true } } } },
          },
        },
      },
    });
    const ids = new Set<string>();
    for (const a of assigns) {
      ids.add(a.affiliate.circuit.zone.territoryId);
    }
    return [...ids];
  }
  return [];
}

export async function userCanAccessTerritory(
  userId: string,
  role: RoleCode,
  territoryId: string
): Promise<boolean> {
  const scope = await territoryScopeForUser(userId, role);
  if (scope === null) return true;
  return scope.includes(territoryId);
}
