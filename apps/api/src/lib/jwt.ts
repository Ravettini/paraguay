import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { RoleCode } from "@prisma/client";

export type AccessPayload = {
  sub: string;
  role: RoleCode;
  typ: "access";
};

export type RefreshPayload = {
  sub: string;
  typ: "refresh";
};

const ACCESS_TTL = "15m";
const REFRESH_TTL = "7d";

export function signAccessToken(userId: string, role: RoleCode): string {
  const payload: AccessPayload = { sub: userId, role, typ: "access" };
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: ACCESS_TTL });
}

export function signRefreshToken(userId: string): string {
  const payload: RefreshPayload = { sub: userId, typ: "refresh" };
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TTL });
}

export function verifyAccessToken(token: string): AccessPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET) as AccessPayload;
  if (decoded.typ !== "access") throw new Error("Token inválido");
  return decoded;
}

export function verifyRefreshToken(token: string): RefreshPayload {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshPayload;
  if (decoded.typ !== "refresh") throw new Error("Refresh inválido");
  return decoded;
}
