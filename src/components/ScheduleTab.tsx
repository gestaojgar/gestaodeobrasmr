/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { Plus, Trash2, ChevronDown, Ban } from "lucide-react";
import { Task, ObraMeta, calcCPM, fmtDate, fmtPct, uid, STATUS, CPMTask } from "../types";
import { ProgressRuler, StatusBadge } from "./Dashboard";

interface GanttChartProps {
  tasks: CPMTask[];
  meta: ObraMeta;
}

export function GanttChart({ tasks, meta }: GanttChartProps) {
  const pxPerDay = 7;
  const rowH = 34;
  const leftLabelW = 230;
  const maxEf = Math.max(1, ...tasks.map((t) => t.ef));
  const chartW = maxEf * pxPerDay + 40;
  const start = new Date(meta.projectStart + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayOffsetDays = (today.getTime() - start.getTime()) / 86400000;

  const weekLines = [];
  for (let d = 0; d <= maxEf; d += 7) {
    weekLines.push(d);
  }

  return (
    <div className="gantt-wrap">
      <div className="gantt-scroll">
        <svg width={leftLabelW + chartW} height={rowH * tasks.length + 30}>
          {weekLines.map((d) => (
            <line
              key={d}
              x1={leftLabelW + d * pxPerDay}
              x2={leftLabelW + d * pxPerDay}
              y1={0}
              y2={rowH * tasks.length + 20}
              stroke="var(--line)"
              strokeWidth="1"
            />
          ))}
          {todayOffsetDays >= 0 && todayOffsetDays <= maxEf + 5 && (
            <line
              x1={leftLabelW + todayOffsetDays * pxPerDay}
              x2={leftLabelW + todayOffsetDays * pxPerDay}
              y1={0}
              y2={rowH * tasks.length + 20}
              stroke="var(--red)"
              strokeDasharray="4 3"
              strokeWidth="1.5"
            />
          )}
          {todayOffsetDays >= 0 && todayOffsetDays <= maxEf + 5 && (
            <text
              x={leftLabelW + todayOffsetDays * pxPerDay + 4}
              y={12}
              fontSize="10"
              fill="var(--red)"
              fontFamily="var(--font-mono)"
            >
              hoje
            </text>
          )}

          {tasks.map((t, idx) => {
            const y = idx * rowH + 22;
            const x = leftLabelW + t.es * pxPerDay;
            const w = Math.max(4, (t.ef - t.es) * pxPerDay);
            const color = STATUS[t.status]?.color || "var(--gray)";
            return (
              <g key={t.id}>
                <text
                  x={4}
                  y={y + 15}
                  fontSize="12"
                  fill="var(--ink)"
                  fontFamily="var(--font-body)"
                >
                  {t.name}{t.critical ? " •" : ""}
                </text>
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={16}
                  rx={3}
                  fill={color}
                  opacity={t.critical ? 1 : 0.75}
                  stroke={t.critical ? "var(--red)" : "none"}
                  strokeWidth={t.critical ? 1.5 : 0}
                />
                <rect
                  x={x}
                  y={y}
                  width={Math.max(2, w * (t.pct / 100))}
                  height={16}
                  rx={3}
                  fill="rgba(0,0,0,0.28)"
                />
              </g>
            );
          })}
        </svg>
      </div>
      <div className="gantt-legend">
        <span><i className="dot" style={{ background: "var(--red)" }} /> Caminho crítico (•)</span>
        <span><i className="dot" style={{ borderLeft: "2px dashed var(--red)", background: "transparent" }} /> Hoje</span>
        <span>Sombra escura = % executado</span>
      </div>
    </div>
  );
}

interface ScheduleTabProps {
  schedule: Task[];
  setSchedule: React.Dispatch<React.SetStateAction<Task[]>>;
  meta: ObraMeta;
  setMeta: React.Dispatch<React.SetStateAction<ObraMeta>>;
}

export function ScheduleTab({ schedule, setSchedule, meta, setMeta }: ScheduleTabProps) {
  const cpm = useMemo(() => calcCPM(schedule, meta.projectStart), [schedule, meta.projectStart]);

  const update = (id: string, patch: Partial<Task>) =>
    setSchedule((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const remove = (id: string) =>
    setSchedule((prev) =>
      prev
        .filter((t) => t.id !== id)
        .map((t) => ({ ...t, predecessors: (t.predecessors || []).filter((p) => p !== id) }))
    );

  const add = () =>
    setSchedule((prev) => [
      ...prev,
      { id: uid(), name: "Nova atividade", duration: 5, predecessors: [], pct: 0 }
    ]);

  const togglePred = (taskId: string, predId: string) =>
    setSchedule((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const has = (t.predecessors || []).includes(predId);
        return {
          ...t,
          predecessors: has
            ? t.predecessors.filter((p) => p !== predId)
            : [...(t.predecessors || []), predId]
        };
      })
    );

  return (
    <div className="tab-content">
      <div className="section-title-row">
        <h2 className="section-title">Cronograma da obra</h2>
        <div className="row-gap">
          <label className="muted small">Início da obra:{" "}
            <input
              type="date"
              className="cell-input"
              value={meta.projectStart}
              onChange={(e) => setMeta((m) => ({ ...m, projectStart: e.target.value }))}
            />
          </label>
          <button className="btn-primary" onClick={add}><Plus size={15} /> Nova atividade</button>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 18 }}>
        <div className="cpm-summary">
          <div>
            <span className="muted small">Duração total prevista</span>
            <div className="mono strong">{cpm.projectDuration} dias</div>
          </div>
          <div>
            <span className="muted small">Término previsto</span>
            <div className="mono strong">{fmtDate(cpm.projectEnd)}</div>
          </div>
          <div>
            <span className="muted small">Atividades no caminho crítico</span>
            <div className="mono strong">{cpm.tasks.filter((t) => t.critical).length}</div>
          </div>
          <div>
            <span className="muted small">Atividades atrasadas</span>
            <div className="mono strong" style={{ color: "var(--red)" }}>
              {cpm.tasks.filter((t) => t.status === "atrasado").length}
            </div>
          </div>
        </div>
        <GanttChart tasks={cpm.tasks} meta={meta} />
      </div>

      <div className="table-wrap">
        <table className="grid-table">
          <thead>
            <tr>
              <th style={{ minWidth: 200 }}>Atividade</th>
              <th className="num">Duração (dias)</th>
              <th style={{ minWidth: 180 }}>Predecessoras</th>
              <th className="num">Início</th>
              <th className="num">Fim</th>
              <th className="num">Folga</th>
              <th>Caminho crítico</th>
              <th style={{ minWidth: 150 }}>% executado</th>
              <th>Situação</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {cpm.tasks.map((t) => (
              <tr key={t.id} className={t.critical ? "row-critical" : ""}>
                <td>
                  <input
                    className="cell-input"
                    value={t.name}
                    onChange={(e) => update(t.id, { name: e.target.value })}
                  />
                </td>
                <td className="num">
                  <input
                    type="number"
                    className="cell-input small num"
                    value={t.duration}
                    onChange={(e) => update(t.id, { duration: Number(e.target.value) })}
                  />
                </td>
                <td>
                  <details className="pred-select">
                    <summary>
                      {(t.predecessors || []).length === 0
                        ? "nenhuma"
                        : `${t.predecessors.length} selecionada(s)`}{" "}
                      <ChevronDown size={12} />
                    </summary>
                    <div className="pred-list">
                      {schedule
                        .filter((o) => o.id !== t.id)
                        .map((o) => (
                          <label key={o.id} className="pred-option">
                            <input
                              type="checkbox"
                              checked={(t.predecessors || []).includes(o.id)}
                              onChange={() => togglePred(t.id, o.id)}
                            />
                            {o.name}
                          </label>
                        ))}
                    </div>
                  </details>
                </td>
                <td className="num mono">{fmtDate(t.startDate)}</td>
                <td className="num mono">{fmtDate(t.endDate)}</td>
                <td className="num mono">{t.slack}d</td>
                <td>
                  {t.critical ? (
                    <span className="badge" style={{ "--badge-color": "var(--red)" } as React.CSSProperties}>Crítico</span>
                  ) : (
                    <span className="muted small">—</span>
                  )}
                </td>
                <td>
                  <div className="pct-cell">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={t.pct}
                      onChange={(e) => update(t.id, { pct: Number(e.target.value) })}
                    />
                    <span className="mono pct-num">{fmtPct(t.pct)}</span>
                  </div>
                  <ProgressRuler value={t.pct} color={STATUS[t.status]?.color} />
                </td>
                <td>
                  <StatusBadge status={t.status} />
                  {t.bottleneck && (
                    <div className="bottleneck-tag">
                      <Ban size={11} /> gargalo: aguarda {t.blockedByNames?.join(", ")}
                    </div>
                  )}
                </td>
                <td>
                  <button className="icon-btn" onClick={() => remove(t.id)}>
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
