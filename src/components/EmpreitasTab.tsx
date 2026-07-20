/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Plus, Trash2, HardHat, Wallet, Percent } from "lucide-react";
import { Empreita, EmpreitaItem, fmtBRL, fmtPct, uid } from "../types";
import { Card, ProgressRuler } from "./Dashboard";

interface EmpreitaDetailProps {
  empreita: Empreita;
  updateEmpreita: (id: string, patch: Partial<Empreita>) => void;
}

export function EmpreitaDetail({ empreita, updateEmpreita }: EmpreitaDetailProps) {
  const updateItem = (id: string, patch: Partial<EmpreitaItem>) =>
    updateEmpreita(empreita.id, {
      items: empreita.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    });

  const removeItem = (id: string) =>
    updateEmpreita(empreita.id, {
      items: empreita.items.filter((i) => i.id !== id),
    });

  const addItem = () =>
    updateEmpreita(empreita.id, {
      items: [
        ...empreita.items,
        { id: uid(), name: "Novo serviço", unit: "un", qty: 1, price: 0, pct: 0 }
      ],
    });

  const total = empreita.items.reduce((a, i) => a + i.qty * i.price, 0);
  const medido = empreita.items.reduce((a, i) => a + i.qty * i.price * (i.pct / 100), 0);
  const advance = Number(empreita.advance) || 0;
  const saldo = medido - advance;

  return (
    <div>
      <div className="table-wrap">
        <table className="grid-table">
          <thead>
            <tr>
              <th style={{ minWidth: 200 }}>Serviço incluído</th>
              <th>Unid.</th>
              <th className="num">Qtd.</th>
              <th className="num">Preço unit.</th>
              <th className="num">Valor total</th>
              <th style={{ minWidth: 160 }}>% executado</th>
              <th className="num">Valor medido</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {empreita.items.map((i) => {
              const t = i.qty * i.price;
              const m = t * (i.pct / 100);
              return (
                <tr key={i.id}>
                  <td>
                    <input
                      className="cell-input"
                      value={i.name}
                      onChange={(e) => updateItem(i.id, { name: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      className="cell-input small"
                      value={i.unit}
                      onChange={(e) => updateItem(i.id, { unit: e.target.value })}
                    />
                  </td>
                  <td className="num">
                    <input
                      type="number"
                      className="cell-input small num"
                      value={i.qty}
                      onChange={(e) => updateItem(i.id, { qty: Number(e.target.value) })}
                    />
                  </td>
                  <td className="num">
                    <input
                      type="number"
                      className="cell-input small num"
                      value={i.price}
                      onChange={(e) => updateItem(i.id, { price: Number(e.target.value) })}
                    />
                  </td>
                  <td className="num mono">{fmtBRL(t)}</td>
                  <td>
                    <div className="pct-cell">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={i.pct}
                        onChange={(e) => updateItem(i.id, { pct: Number(e.target.value) })}
                      />
                      <span className="mono pct-num">{fmtPct(i.pct)}</span>
                    </div>
                    <ProgressRuler value={i.pct} color={i.pct >= 100 ? "var(--green)" : "var(--amber)"} />
                  </td>
                  <td className="num mono">{fmtBRL(m)}</td>
                  <td>
                    <button className="icon-btn" onClick={() => removeItem(i.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4} className="mono" style={{ textAlign: "right", fontWeight: 600 }}>Total da empreita</td>
              <td className="num mono" style={{ fontWeight: 700 }}>{fmtBRL(total)}</td>
              <td className="mono" style={{ fontWeight: 700 }}>{fmtPct(total ? (medido / total) * 100 : 0)}</td>
              <td className="num mono" style={{ fontWeight: 700 }}>{fmtBRL(medido)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div style={{ marginTop: 8 }}>
        <button className="btn-ghost" onClick={addItem}>
          <Plus size={14} /> Adicionar serviço à empreita
        </button>
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <h3 className="panel-title">Controle financeiro da empreita</h3>
        <div className="empreita-finance">
          <div className="fin-field">
            <label className="muted small">Valor adiantado ao empreiteiro</label>
            <input
              type="number"
              className="cell-input num"
              value={empreita.advance}
              onChange={(e) => updateEmpreita(empreita.id, { advance: Number(e.target.value) })}
            />
          </div>
          <div className="fin-summary">
            <div>
              <span className="muted small">Valor total contratado</span>
              <div className="mono strong">{fmtBRL(total)}</div>
            </div>
            <div>
              <span className="muted small">Valor medido até o momento</span>
              <div className="mono strong">{fmtBRL(medido)}</div>
            </div>
            <div>
              <span className="muted small">Já adiantado</span>
              <div className="mono strong">{fmtBRL(advance)}</div>
            </div>
            <div>
              <span className="muted small">Saldo a pagar</span>
              <div className="mono strong" style={{ color: saldo < 0 ? "var(--red)" : "var(--green)" }}>{fmtBRL(saldo)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface EmpreitasTabProps {
  empreitas: Empreita[];
  setEmpreitas: React.Dispatch<React.SetStateAction<Empreita[]>>;
}

export function EmpreitasTab({ empreitas, setEmpreitas }: EmpreitasTabProps) {
  const [activeId, setActiveId] = useState<string | null>(empreitas[0]?.id || null);

  useEffect(() => {
    if (!empreitas.find((e) => e.id === activeId)) {
      setActiveId(empreitas[0]?.id || null);
    }
  }, [empreitas, activeId]);

  const updateEmpreita = (id: string, patch: Partial<Empreita>) =>
    setEmpreitas((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const removeEmpreita = (id: string) =>
    setEmpreitas((prev) => prev.filter((e) => e.id !== id));

  const addEmpreita = () => {
    const novo = { id: uid(), name: "Nova empreita", advance: 0, items: [] };
    setEmpreitas((prev) => [...prev, novo]);
    setActiveId(novo.id);
  };

  const active = empreitas.find((e) => e.id === activeId);

  const grandTotal = empreitas.reduce((a, e) => a + e.items.reduce((b, i) => b + i.qty * i.price, 0), 0);
  const grandMedido = empreitas.reduce((a, e) => a + e.items.reduce((b, i) => b + i.qty * i.price * (i.pct / 100), 0), 0);
  const grandAdiantado = empreitas.reduce((a, e) => a + (Number(e.advance) || 0), 0);

  return (
    <div className="tab-content">
      <div className="section-title-row">
        <h2 className="section-title">Empreitas</h2>
        <button className="btn-primary" onClick={addEmpreita}><Plus size={15} /> Nova empreita</button>
      </div>

      <div className="kpi-grid" style={{ marginBottom: 18 }}>
        <Card label="Total contratado (todas empreitas)" value={fmtBRL(grandTotal)} icon={HardHat} />
        <Card label="Total medido" value={fmtBRL(grandMedido)} icon={Percent} accent="var(--navy)" />
        <Card label="Total adiantado" value={fmtBRL(grandAdiantado)} icon={Wallet} />
        <Card label="Saldo geral a pagar" value={fmtBRL(grandMedido - grandAdiantado)} icon={Wallet} accent={grandMedido - grandAdiantado < 0 ? "var(--red)" : "var(--green)"} />
      </div>

      <div className="empreita-layout">
        <div className="empreita-tabs">
          {empreitas.map((e) => {
            const t = e.items.reduce((a, i) => a + i.qty * i.price, 0);
            const m = e.items.reduce((a, i) => a + i.qty * i.price * (i.pct / 100), 0);
            const pct = t ? (m / t) * 100 : 0;
            return (
              <button
                key={e.id}
                className={"empreita-tab" + (e.id === activeId ? " active" : "")}
                onClick={() => setActiveId(e.id)}
              >
                <div className="empreita-tab-name">{e.name}</div>
                <ProgressRuler value={pct} color="var(--amber)" height={6} />
                <div className="muted small mono">{fmtBRL(t)}</div>
              </button>
            );
          })}
        </div>

        <div className="empreita-panel">
          {active ? (
            <>
              <div className="empreita-header">
                <input
                  className="empreita-name-input"
                  value={active.name}
                  onChange={(e) => updateEmpreita(active.id, { name: e.target.value })}
                />
                <button className="icon-btn danger" onClick={() => removeEmpreita(active.id)}>
                  <Trash2 size={14} /> Remover empreita
                </button>
              </div>
              <EmpreitaDetail empreita={active} updateEmpreita={updateEmpreita} />
            </>
          ) : (
            <div className="empty-ok">Nenhuma empreita cadastrada. Clique em "Nova empreita" para começar.</div>
          )}
        </div>
      </div>
    </div>
  );
}
