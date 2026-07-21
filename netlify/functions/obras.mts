import type { Config, Context } from "@netlify/functions";
import { getUser } from "@netlify/identity";
import { and, desc, eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { obras } from "../../db/schema.js";

type ObraPayload = {
  projectName?: string;
  client?: string;
  address?: string;
  projectStart?: string;
  meta?: {
    projectName?: string;
    client?: string;
    address?: string;
    projectStart?: string;
  };
  services?: unknown[];
  empreitas?: unknown[];
  schedule?: unknown[];
  materials?: unknown[];
  bdi?: unknown;
  takeoffs?: unknown[];
  materialChecks?: unknown[];
  technicalDocuments?: unknown;
  engineerCalculations?: unknown[];
};

const unauthorized = () => Response.json({ error: "Sessão expirada. Entre novamente." }, { status: 401 });
const notFound = () => Response.json({ error: "Obra não encontrada." }, { status: 404 });

export default async (request: Request, context: Context) => {
  const user = await getUser();
  if (!user) return unauthorized();

  const obraId = context.params.id;

  if (request.method === "GET" && !obraId) {
    const rows = await db
      .select({
        id: obras.id,
        project_name: obras.projectName,
        client: obras.client,
        address: obras.address,
        project_start: obras.projectStart,
        created_at: obras.createdAt,
      })
      .from(obras)
      .where(eq(obras.userId, user.id))
      .orderBy(desc(obras.createdAt));

    return Response.json(rows);
  }

  if (request.method === "GET" && obraId) {
    const [row] = await db
      .select({ data: obras.data })
      .from(obras)
      .where(and(eq(obras.id, obraId), eq(obras.userId, user.id)))
      .limit(1);

    return row ? Response.json(row.data) : notFound();
  }

  if (request.method === "POST" && !obraId) {
    const payload = (await request.json()) as ObraPayload;
    const projectName = payload.projectName?.trim();
    const projectStart = payload.projectStart?.trim();
    if (!projectName || !projectStart) {
      return Response.json({ error: "Nome e data de início são obrigatórios." }, { status: 400 });
    }

    const id = crypto.randomUUID();
    const meta = {
      projectName,
      client: payload.client?.trim() ?? "",
      address: payload.address?.trim() ?? "",
      projectStart,
    };
    const initialData = {
      meta,
      services: [],
      empreitas: [],
      schedule: [],
      materials: [],
      bdi: {
        items: [
          { id: "ac", label: "Administração Central (AC)", pct: 4, role: "additive" },
          { id: "sg", label: "Seguros e Garantias (SG)", pct: 0.8, role: "additive" },
          { id: "r", label: "Riscos (R)", pct: 1.27, role: "additive" },
          { id: "df", label: "Despesas Financeiras (DF)", pct: 1.23, role: "additive" },
          { id: "l", label: "Lucro (L)", pct: 7, role: "lucro" },
          { id: "t", label: "Tributos (ISS, PIS, COFINS, CPRB)", pct: 6.65, role: "tributos" },
        ],
      },
      takeoffs: [],
      materialChecks: [],
      technicalDocuments: {
        report: {
          title: "Laudo Técnico de Engenharia",
          objective: "Registrar as condições técnicas observadas, os serviços avaliados e as recomendações aplicáveis à obra.",
          observations: "",
          photos: [],
        },
        memorial: { finishType: "Padrão médio", customText: "" },
      },
      engineerCalculations: [],
    };

    const [created] = await db
      .insert(obras)
      .values({
        id,
        userId: user.id,
        projectName,
        client: meta.client,
        address: meta.address,
        projectStart,
        data: initialData,
      })
      .returning({
        id: obras.id,
        project_name: obras.projectName,
        client: obras.client,
        address: obras.address,
        project_start: obras.projectStart,
        created_at: obras.createdAt,
      });

    return Response.json(created, { status: 201 });
  }

  if (request.method === "PUT" && obraId) {
    const payload = (await request.json()) as ObraPayload;
    const meta = payload.meta;
    if (!meta?.projectName || !meta.projectStart) {
      return Response.json({ error: "Os dados principais da obra são inválidos." }, { status: 400 });
    }

    const [updated] = await db
      .update(obras)
      .set({
        projectName: meta.projectName.trim(),
        client: meta.client?.trim() ?? "",
        address: meta.address?.trim() ?? "",
        projectStart: meta.projectStart,
        data: payload,
        updatedAt: new Date(),
      })
      .where(and(eq(obras.id, obraId), eq(obras.userId, user.id)))
      .returning({ id: obras.id });

    return updated ? new Response(null, { status: 204 }) : notFound();
  }

  if (request.method === "DELETE" && obraId) {
    const [deleted] = await db
      .delete(obras)
      .where(and(eq(obras.id, obraId), eq(obras.userId, user.id)))
      .returning({ id: obras.id });

    return deleted ? new Response(null, { status: 204 }) : notFound();
  }

  return Response.json({ error: "Método não permitido." }, { status: 405 });
};

export const config: Config = {
  path: ["/api/obras", "/api/obras/:id"],
};
