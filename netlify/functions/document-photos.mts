import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";
import { getUser } from "@netlify/identity";
import { and, eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { obras } from "../../db/schema.js";

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const store = getStore({ name: "technical-document-photos", consistency: "strong" });

const unauthorized = () => Response.json({ error: "Sessão expirada. Entre novamente." }, { status: 401 });
const notFound = () => Response.json({ error: "Obra ou foto não encontrada." }, { status: 404 });

export default async (request: Request, context: { params: Record<string, string> }) => {
  const user = await getUser();
  if (!user) return unauthorized();

  const obraId = context.params.id;
  const photoId = context.params.photoId;
  const [ownedObra] = await db
    .select({ id: obras.id })
    .from(obras)
    .where(and(eq(obras.id, obraId), eq(obras.userId, user.id)))
    .limit(1);

  if (!ownedObra) return notFound();

  if (request.method === "POST" && !photoId) {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return Response.json({ error: "Selecione uma imagem válida." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type) || file.size > MAX_FILE_SIZE) {
      return Response.json({ error: "Envie JPG, PNG ou WebP com até 8 MB." }, { status: 400 });
    }

    const id = crypto.randomUUID();
    const key = `${user.id}/${obraId}/${id}`;
    await store.set(key, await file.arrayBuffer(), {
      metadata: { contentType: file.type, fileName: file.name },
    });

    return Response.json({
      id,
      fileName: file.name,
      url: `/api/obras/${encodeURIComponent(obraId)}/documentos/fotos/${id}`,
    }, { status: 201 });
  }

  if (request.method === "GET" && photoId) {
    const key = `${user.id}/${obraId}/${photoId}`;
    const entry = await store.getWithMetadata(key, { type: "arrayBuffer" });
    if (!entry) return notFound();
    const metadata = entry.metadata as { contentType?: string } | undefined;
    return new Response(entry.data, {
      headers: {
        "Content-Type": metadata?.contentType || "application/octet-stream",
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  return Response.json({ error: "Método não permitido." }, { status: 405 });
};

export const config: Config = {
  path: [
    "/api/obras/:id/documentos/fotos",
    "/api/obras/:id/documentos/fotos/:photoId",
  ],
};
