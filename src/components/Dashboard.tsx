/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import {
  Building2, Percent, Wallet, Calculator, Package, CheckCircle2, AlertTriangle, Clock,
  TriangleAlert, Route, ArrowRight, TrendingUp
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import {
  Service, Empreita, CPMTask, Bdi, Material, ObraMeta,
  fmtBRL, fmtBRLcents, fmtPct, calcBdiFactor, clamp, STATUS
} from "../types";

interface ProgressRulerProps {
  value: number;
  color: string;
  height?: number;
}

export function ProgressRuler({ value, color, height = 10 }: ProgressRulerProps) {
  const v = clamp(value, 0, 100);
  return (
    <div className="ruler" style={{ height }}>
      <div className="ruler-fill" style={{ width: `${v}%`, background: color }} />
    </div>
  );
}

interface StatusBadgeProps {
  status: 'concluido' | 'no_prazo' | 'risco' | 'atrasado' | 'nao_iniciado';
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const s = STATUS[status] || STATUS.nao_iniciado;
  return (
    <span className="badge" style={{ "--badge-color": s.color } as React.CSSProperties}>
      {status === "atrasado" && <AlertTriangle size={12} />}
      {status === "concluido" && <CheckCircle2 size={12} />}
      {status === "risco" && <TriangleAlert size={12} />}
      {status === "no_prazo" && <Clock size={12} />}
      {s.label}
    </span>
  );
}

interface CardProps {
  label: string;
  value: string;
  sub?: string | null;
  icon?: React.ComponentType<{ size: number; style?: React.CSSProperties }>;
  accent?: string;
}

export function Card({ label, value, sub, icon: Icon, accent }: CardProps) {
  return (
    <div className="kpi-card">
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        {Icon && <Icon size={16} style={{ color: accent || "var(--navy)" }} />}
      </div>
      <div className="kpi-value" style={{ color: accent || "var(--ink)" }}>{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}

interface DashboardProps {
  services: Service[];
  empreitas: Empreita[];
  cpmResult: { tasks: CPMTask[]; projectDuration: number; projectEnd: Date };
  meta: ObraMeta;
  bdi: Bdi;
  materials: Material[];
}

export function Dashboard({ services, empreitas, cpmResult, meta, bdi, materials }: DashboardProps) {
  const totals = useMemo(() => {
    const valorTotalObra = services.reduce((a, s) => a + s.qty * s.price, 0);
    const valorExecutado = services.reduce((a, s) => a + s.qty * s.price * (s.pct / 100), 0);
    const pctFisico = valorTotalObra > 0 ? (valorExecutado / valorTotalObra) * 100 : 0;

    const valorTotalEmpreitas = empreitas.reduce(
      (a, e) => a + e.items.reduce((b, i) => b + i.qty * i.price, 0), 0
    );
    const valorMedido = empreitas.reduce(
      (a, e) => a + e.items.reduce((b, i) => b + i.qty * i.price * (i.pct / 100), 0), 0
    );
    const valorAdiantado = empreitas.reduce((a, e) => a + (Number(e.advance) || 0), 0);
    const saldoAPagar = valorMedido - valorAdiantado;
    const pctFinanceiro = valorTotalEmpreitas > 0 ? (valorMedido / valorTotalEmpreitas) * 100 : 0;

    const { bdiFactor, bdiPct } = calcBdiFactor(bdi);
    const valorVenda = valorTotalObra * (1 + bdiFactor);
    const totalMateriais = materials.reduce((a, m) => a + m.qty * m.price, 0);

    return {
      valorTotalObra, valorExecutado, pctFisico,
      valorTotalEmpreitas, valorMedido, valorAdiantado,
      saldoAPagar, pctFinanceiro, bdiPct, valorVenda, totalMateriais
    };
  }, [services, empreitas, bdi, materials]);

  const byCategory = useMemo(() => {
    const map: { [cat: string]: { category: string; executado: number; restante: number } } = {};
    services.forEach((s) => {
      const cat = s.category || "Outros";
      if (!map[cat]) map[cat] = { category: cat, executado: 0, restante: 0 };
      const total = s.qty * s.price;
      const exec = total * (s.pct / 100);
      map[cat].executado += exec;
      map[cat].restante += total - exec;
    });
    return Object.values(map);
  }, [services]);

  const alerts = useMemo(() => {
    const critAtrasadas = cpmResult.tasks.filter((t) => t.critical && t.status === "atrasado");
    const gargalos = cpmResult.tasks.filter((t) => t.bottleneck);
    return { critAtrasadas, gargalos };
  }, [cpmResult]);

  const criticalInsights = useMemo(() => {
    const taskById = Object.fromEntries(cpmResult.tasks.map((task) => [task.id, task]));
    return cpmResult.tasks
      .filter((task) => task.pct < 100)
      .sort((a, b) => a.slack - b.slack || a.es - b.es)
      .slice(0, 4)
      .map((task) => {
        const impacted = cpmResult.tasks.filter((candidate) => candidate.predecessors.includes(task.id));
        const name = task.name.toLowerCase();
        let suggestion = "Confirme equipe, insumos e liberação da frente antes da data planejada.";
        if (name.includes("concret")) suggestion = "Antecipe cimento, agregados, armação e janela da concreteira.";
        else if (name.includes("alven")) suggestion = "Garanta blocos, argamassa e conferência das instalações embutidas.";
        else if (name.includes("fund")) suggestion = "Valide escavação, aço, formas e condições climáticas da execução.";
        else if (name.includes("pint")) suggestion = "Libere amostras, tintas e correções de base antes de mobilizar a equipe.";
        return { task, impacted: impacted.map((item) => taskById[item.id]?.name).filter(Boolean), suggestion };
      });
  }, [cpmResult.tasks]);

  const activeContracts = useMemo(() => empreitas.map((empreita) => {
    const total = empreita.items.reduce((sum, item) => sum + item.qty * item.price, 0);
    const measured = empreita.items.reduce((sum, item) => sum + item.qty * item.price * item.pct / 100, 0);
    const physical = total > 0 ? measured / total * 100 : 0;
    return { ...empreita, total, measured, physical, balance: measured - (Number(empreita.advance) || 0) };
  }).filter((empreita) => empreita.physical < 100 || empreita.balance !== 0), [empreitas]);

  return (
    <div className="tab-content">
      <div className="section-title-row">
        <h2 className="section-title">{meta.projectName}</h2>
        <span className="muted">Painel físico-financeiro em tempo real</span>
      </div>

      <div className="kpi-grid">
        <Card label="Valor total da obra" value={fmtBRL(totals.valorTotalObra)} icon={Building2} />
        <Card label="Valor executado" value={fmtBRL(totals.valorExecutado)} sub={fmtPct(totals.pctFisico) + " físico"} icon={Percent} accent="var(--navy)" />
        <Card label="Valor medido (empreitas)" value={fmtBRL(totals.valorMedido)} sub={fmtPct(totals.pctFinanceiro) + " financeiro"} icon={Wallet} accent="var(--navy)" />
        <Card label="Saldo a pagar" value={fmtBRL(totals.saldoAPagar)} icon={Wallet} accent={totals.saldoAPagar < 0 ? "var(--red)" : "var(--green)"} sub={totals.saldoAPagar < 0 ? "adiantamento acima do medido" : null} />
        <Card label="Valor de venda (c/ BDI)" value={fmtBRL(totals.valorVenda)} sub={"BDI " + fmtPct(totals.bdiPct)} icon={Calculator} />
        <Card label="Total de materiais" value={fmtBRL(totals.totalMateriais)} icon={Package} />
      </div>

      <div className="grid-2">
        <div className="panel">
          <h3 className="panel-title">Curva físico x financeiro</h3>
          <div className="gauge-row">
            <div className="gauge-block">
              <div className="gauge-num">{fmtPct(totals.pctFisico)}</div>
              <div className="muted small">Avanço físico</div>
              <ProgressRuler value={totals.pctFisico} color="var(--navy)" height={14} />
            </div>
            <div className="gauge-block">
              <div className="gauge-num">{fmtPct(totals.pctFinanceiro)}</div>
              <div className="muted small">Avanço financeiro (medido)</div>
              <ProgressRuler value={totals.pctFinanceiro} color="var(--amber)" height={14} />
            </div>
          </div>
          <p className="muted small" style={{ marginTop: 10 }}>
            Diferença entre as curvas indica se a obra está sendo paga na mesma velocidade em que avança fisicamente.
          </p>
        </div>

        <div className="panel">
          <h3 className="panel-title">Valor executado x restante por categoria</h3>
          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={byCategory} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => fmtBRL(v)} tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }} />
                <YAxis type="category" dataKey="category" width={110} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => fmtBRLcents(v)} contentStyle={{ fontFamily: "var(--font-mono)", fontSize: 12 }} />
                <Bar dataKey="executado" stackId="a" name="Executado" fill="var(--navy)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="restante" stackId="a" name="Restante" fill="var(--line)" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="management-grid">
        <section className="panel critical-path-panel">
          <div className="panel-heading-row">
            <div><span className="eyebrow">Previsão orientada por dependências</span><h3 className="panel-title">Análise do Caminho Crítico</h3></div>
            <Route size={22} />
          </div>
          {criticalInsights.length === 0 ? <div className="empty-ok"><CheckCircle2 size={16} /> Inclua atividades no cronograma para ativar a análise.</div> : <div className="critical-insight-list">{criticalInsights.map(({ task, impacted, suggestion }, index) => <article className="critical-insight" key={task.id}><div className="critical-rank">0{index + 1}</div><div><div className="critical-insight-title"><strong>{task.name}</strong><span>{task.slack} dia(s) de folga</span></div><p>{impacted.length ? <>Se esta atividade atrasar, <strong>{impacted.join(", ")}</strong> será impactada.</> : <>Esta atividade influencia diretamente a data final planejada.</>}</p><div className="critical-tip"><TrendingUp size={14} /><span><strong>Sugestão:</strong> {suggestion}</span></div></div></article>)}</div>}
        </section>

        <section className="panel contracts-panel">
          <div className="panel-heading-row"><div><span className="eyebrow">Produção contratada</span><h3 className="panel-title">Empreitas ativas</h3></div><span className="contract-count">{activeContracts.length}</span></div>
          {activeContracts.length === 0 ? <div className="muted small">Nenhuma empreita ativa cadastrada.</div> : <div className="contract-status-list">{activeContracts.slice(0, 5).map((contract) => <article key={contract.id} className="contract-status"><div><strong>{contract.name}</strong><span>{fmtBRL(contract.measured)} medidos de {fmtBRL(contract.total)}</span></div><div className="contract-progress"><ProgressRuler value={contract.physical} color={contract.balance < 0 ? "var(--red)" : "var(--green)"} height={8} /><span>{fmtPct(contract.physical)}</span></div><div className="contract-balance"><span>Saldo medido</span><strong className={contract.balance < 0 ? "negative" : ""}>{fmtBRL(contract.balance)}</strong><ArrowRight size={14} /></div></article>)}</div>}
        </section>
      </div>

      <div className="panel">
        <h3 className="panel-title">Alertas do cronograma</h3>
        {alerts.critAtrasadas.length === 0 && alerts.gargalos.length === 0 ? (
          <div className="empty-ok"><CheckCircle2 size={16} /> Nenhum atraso no caminho crítico no momento.</div>
        ) : (
          <div className="alert-list">
            {alerts.critAtrasadas.map((t) => (
              <div key={"c" + t.id} className="alert-item alert-danger">
                <AlertTriangle size={15} />
                <span><strong>{t.name}</strong> está atrasada e faz parte do caminho crítico — risco direto ao prazo final da obra.</span>
              </div>
            ))}
            {alerts.gargalos.map((t) => (
              <div key={"g" + t.id} className="alert-item alert-warning">
                <TriangleAlert size={15} />
                <span><strong>{t.name}</strong> depende de {t.blockedByNames?.join(", ")}, que está(ão) atrasada(s) — possível gargalo na sequência.</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
