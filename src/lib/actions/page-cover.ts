"use server";

import { requireUser } from "@/lib/require-user";
import { prisma } from "@/lib/db";
import { isPagesStorageConfigured, presignView } from "@/lib/pages/storage";

export async function getPageCover(fileId: string) {
  const owner = await requireUser();
  if (!isPagesStorageConfigured()) return null;
  const page = await prisma.page.findFirst({
    where: { owner_id: owner.id, deleted_at: null, blocked_at: null, current_file_id: fileId, current_file: { confirmed_at: { not: null } } },
    select: { current_file: { select: { key: true, mime: true, file_name: true } } },
  });
  const file = page?.current_file;
  return file ? presignView(file.key, file.mime, file.file_name, "inline") : null;
}
