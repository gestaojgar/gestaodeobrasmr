/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Service {
  id: string;
  name: string;
  unit: string;
  category: string;
  qty: number;
  price: number;
  pct: number;
}

export interface EmpreitaItem {
  id: string;
  name: string;
  unit: string;
  qty: number;
  price: number;
  pct: number;
}

export interface Empreita {
  id: string;
  name: string;
  advance: number;
  items: EmpreitaItem[];
}

export interface Task {
  id: string;
  name: string;
  duration: number;
  predecessors: string[];
  pct: number;
}

export type MaterialAvailability = 'sim' | 'nao' | 'parcialmente';

export interface MaterialCheck {
  id: string;
  completedTaskId: string;
  nextTaskId: string;
  nextTaskName: string;
  availability: MaterialAvailability;
  answeredAt: string;
}

export interface TechnicalPhoto {
  id: string;
  url: string;
  caption: string;
  fileName: string;
}

export interface TechnicalDocuments {
  report: {
    title: string;
    objective: string;
    observations: string;
    photos: TechnicalPhoto[];
  };
  memorial: {
    finishType: string;
    customText: string;
  };
}

export type EngineerCalculationType = 'concreto' | 'alvenaria' | 'reboco' | 'contrapiso';

export interface EngineerCalculation {
  id: string;
  type: EngineerCalculationType;
  measurement: number;
  wastePct: number;
  results: Array<{ label: string; value: number; unit: string }>;
  createdAt: string;
}

export interface Material {
  id: string;
  category: string;
  name: string;
  unit: string;
  qty: number;
  price: number;
}

export interface BdiItem {
  id: string;
  label: string;
  pct: number;
  role: 'additive' | 'lucro' | 'tributos';
}

export interface Bdi {
  items: BdiItem[];
}

export interface ObraMeta {
  projectName: string;
  client: string;
  address: string;
  projectStart: string;
}

export interface ObraData {
  services: Service[];
  empreitas: Empreita[];
  schedule: Task[];
  materials: Material[];
  bdi: Bdi;
  meta: ObraMeta;
  takeoffs?: any[];
  materialChecks?: MaterialCheck[];
  technicalDocuments?: TechnicalDocuments;
  engineerCalculations?: EngineerCalculation[];
}

export const DEFAULT_TECHNICAL_DOCUMENTS: TechnicalDocuments = {
  report: {
    title: "Laudo Técnico de Engenharia",
    objective: "Registrar as condições técnicas observadas, os serviços avaliados e as recomendações aplicáveis à obra.",
    observations: "",
    photos: [],
  },
  memorial: {
    finishType: "Padrão médio",
    customText: "",
  },
};

export interface ObraEntry {
  id: string;
  projectName: string;
  client: string;
  address: string;
  projectStart: string;
  createdAt: string;
}

export interface CPMTask extends Task {
  es: number;
  ef: number;
  ls: number;
  lf: number;
  slack: number;
  critical: boolean;
  startDate: Date;
  endDate: Date;
  status: 'concluido' | 'no_prazo' | 'risco' | 'atrasado' | 'nao_iniciado';
  bottleneck?: boolean;
  blockedByNames?: string[];
}

/* ============================== helper utilities ============================== */

export const uid = (): string => Math.random().toString(36).slice(2, 10);
export const todayISO = (): string => new Date().toISOString().slice(0, 10);

export const fmtBRL = (v: number): string =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(
    Number.isFinite(v) ? v : 0
  );

export const fmtBRLcents = (v: number): string =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    Number.isFinite(v) ? v : 0
  );

export const fmtPct = (v: number): string => `${(Number.isFinite(v) ? v : 0).toFixed(1)}%`;

export const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

export const addDays = (date: Date, days: number): Date => {
  const d = new Date(date.getTime());
  d.setDate(d.getDate() + days);
  return d;
};

export const fmtDate = (d: Date): string =>
  d instanceof Date && !isNaN(d.getTime())
    ? d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" })
    : "-";

export const fmtDateLong = (iso: string): string => {
  if (!iso) return "-";
  const d = new Date(iso + "T00:00:00");
  return isNaN(d.getTime()) ? "-" : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
};

export const STATUS = {
  concluido: { label: "Concluído", color: "var(--green)" },
  no_prazo: { label: "No prazo", color: "var(--navy)" },
  risco: { label: "Em risco", color: "var(--amber)" },
  atrasado: { label: "Atrasado", color: "var(--red)" },
  nao_iniciado: { label: "Não iniciado", color: "var(--gray)" },
};

/* ============================== CPM engine ============================== */

export function calcCPM(tasks: Task[], projectStartISO: string): { tasks: CPMTask[]; projectDuration: number; projectEnd: Date } {
  const map: { [id: string]: Task } = {};
  tasks.forEach((t) => (map[t.id] = t));
  const memoES: { [id: string]: number } = {};
  const memoEF: { [id: string]: number } = {};

  function computeEF(id: string, visiting: Set<string>): number {
    if (memoEF[id] !== undefined) return memoEF[id];
    const t = map[id];
    if (!t) return 0;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    let es = 0;
    (t.predecessors || []).forEach((pid) => {
      if (map[pid]) es = Math.max(es, computeEF(pid, visiting));
    });
    memoES[id] = es;
    memoEF[id] = es + Math.max(0, Number(t.duration) || 0);
    return memoEF[id];
  }
  tasks.forEach((t) => computeEF(t.id, new Set<string>()));

  const projectDuration = Math.max(0, ...tasks.map((t) => memoEF[t.id] || 0), 0);

  const succMap: { [id: string]: string[] } = {};
  tasks.forEach((t) => (succMap[t.id] = []));
  tasks.forEach((t) => (t.predecessors || []).forEach((pid) => succMap[pid] && succMap[pid].push(t.id)));

  const memoLS: { [id: string]: number } = {};
  const memoLF: { [id: string]: number } = {};
  function computeLS(id: string, visiting: Set<string>): number {
    if (memoLS[id] !== undefined) return memoLS[id];
    if (visiting.has(id)) return projectDuration;
    visiting.add(id);
    const succ = succMap[id] || [];
    const lf = succ.length === 0 ? projectDuration : Math.min(...succ.map((sid) => computeLS(sid, visiting)));
    memoLF[id] = lf;
    memoLS[id] = lf - Math.max(0, Number(map[id].duration) || 0);
    return memoLS[id];
  }
  tasks.forEach((t) => computeLS(t.id, new Set<string>()));

  const start = new Date(projectStartISO + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const computed: CPMTask[] = tasks.map((t) => {
    const es = memoES[t.id] || 0;
    const ef = memoEF[t.id] || 0;
    const ls = memoLS[t.id] || 0;
    const lf = memoLF[t.id] || 0;
    const slack = Math.max(0, ls - es);
    const startDate = addDays(start, es);
    const endDate = addDays(start, ef);
    const pct = clamp(Number(t.pct) || 0, 0, 100);

    let status: 'concluido' | 'no_prazo' | 'risco' | 'atrasado' | 'nao_iniciado' = "nao_iniciado";
    if (pct >= 100) status = "concluido";
    else if (today < startDate) status = "nao_iniciado";
    else if (today > endDate) status = "atrasado";
    else {
      const totalMs = endDate.getTime() - startDate.getTime() || 1;
      const elapsedMs = clamp(today.getTime() - startDate.getTime(), 0, totalMs);
      const expectedPct = (elapsedMs / totalMs) * 100;
      status = pct < expectedPct - 10 ? "risco" : "no_prazo";
    }

    return { ...t, es, ef, ls, lf, slack, critical: slack <= 0 && ef > 0, startDate, endDate, status };
  });

  const byId: { [id: string]: CPMTask } = {};
  computed.forEach((t) => (byId[t.id] = t));
  const withBottleneck = computed.map((t) => {
    const blockedBy = (t.predecessors || [])
      .map((pid) => byId[pid])
      .filter((p) => p && p.status === "atrasado");
    return {
      ...t,
      bottleneck: blockedBy.length > 0 && t.status !== "concluido",
      blockedByNames: blockedBy.map((p) => p.name)
    };
  });

  return { tasks: withBottleneck, projectDuration, projectEnd: addDays(start, projectDuration) };
}

/* ============================== BDI engine ============================== */

export function calcBdiFactor(bdi: Bdi) {
  const items = (bdi && bdi.items) || [];
  const additive = items.filter((i) => i.role === "additive").reduce((a, i) => a + (Number(i.pct) || 0), 0) / 100;
  const lucro = (Number((items.find((i) => i.role === "lucro") || {}).pct) || 0) / 100;
  const tributos = clamp((Number((items.find((i) => i.role === "tributos") || {}).pct) || 0) / 100, 0, 0.9499);
  const bdiFactor = ((1 + additive) * (1 + lucro)) / (1 - tributos) - 1;
  return { bdiFactor, bdiPct: bdiFactor * 100, additive, lucro, tributos };
}

/* ============================== storage ============================== */

declare global {
  interface Window {
    storage?: {
      get(key: string, isGlobal: boolean): Promise<{ value: string } | null>;
      set(key: string, value: string, isGlobal: boolean): Promise<void>;
      delete(key: string, isGlobal: boolean): Promise<void>;
    };
  }
}

export async function loadKey(key: string, fallback: any): Promise<any> {
  try {
    if (typeof window !== 'undefined' && window.storage && typeof window.storage.get === 'function') {
      const r = await window.storage.get(key, false);
      return r ? JSON.parse(r.value) : fallback;
    }
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch (e) {
    return fallback;
  }
}

export async function saveKey(key: string, value: any): Promise<void> {
  try {
    if (typeof window !== 'undefined' && window.storage && typeof window.storage.set === 'function') {
      await window.storage.set(key, JSON.stringify(value), false);
      return;
    }
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    /* ignore transient storage errors */
  }
}

export async function deleteKeySafe(key: string): Promise<void> {
  try {
    if (typeof window !== 'undefined' && window.storage && typeof window.storage.delete === 'function') {
      await window.storage.delete(key, false);
      return;
    }
    localStorage.removeItem(key);
  } catch (e) {
    /* ignore */
  }
}
