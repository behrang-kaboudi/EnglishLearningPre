// src/database/services/word.service.ts
import { prisma } from "../client.js";
import { applyMeta } from "../meta/applyMeta.js";

import type { Prisma } from "@prisma/client";
import type { RequestContext } from "../meta/applyMeta.js";

export async function createWord(
  data: Prisma.WordV2CreateInput,
  ctx?: RequestContext,
) {
  const withMeta = applyMeta(null, data, ctx);

  return prisma.wordV2.create({
    data: withMeta,
  });
}
