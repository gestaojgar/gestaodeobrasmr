/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Plus, Trash2, Building2, Calculator, Wallet } from "lucide-react";
import { Service, Bdi, BdiItem, fmtBRL, fmtPct, calcBdiFactor, uid } from "../types";
import { Card } from "./Dashboard";

interface RowProps {
  key?: string;
  item: BdiItem;
  removable: boolean;
  updateLabel: (id: string, label: string) => void;
  updatePct: (id: string, pct: number) => void;
  removeItem: (id: string) => void;
}

const Row = ({ item, removable, updateLabel, updatePct, removeItem }: RowProps) => (
  <tr>
    <td>
      <input
        className="cell-input"
        value={item.label}
        onChange={(e) => updateLabel(item.id, e.target.value)}
      />
    </td>
    <td className="num">
      <input
        type="number"
        step="0.01"
        className="cell-input small num"
        value={item.pct}
        onChange={(e) => updatePct(item.id, Number(e.target.value))}
      />
    </td>
    <td>
      {removable ? (
        <button className="icon-btn" onClick={() => removeItem(item.id)}>
          <Trash2 size={14} />
        </button>
      ) : (
        <span className="muted small">fixo</span>
      )}
    </td>
  </tr>
);

interface BdiTabProps {
  bdi: Bdi;
  setBdi: React.Dispatch<React.SetStateAction<Bdi>>;
  services: Service[];
}

export function BdiTab({ bdi, setBdi, services }: BdiTabProps) {
  const directCost = services.reduce((a, s) => a + s.qty * s.price, 0);
  const { bdiFactor, bdiPct, additive, lucro, tributos } = calcBdiFactor(bdi);
  const valorBdi = directCost * bdiFactor;
  const valorVenda = directCost + valorBdi;

  const updatePct = (id: string, pct: number) =>
    setBdi((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === id ? { ...i, pct } : i))
    }));

  const updateLabel = (id: string, label: string) =>
    setBdi((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === id ? { ...i, label } : i))
    }));

  const removeItem = (id: string) =>
    setBdi((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== id)
    }));

  const addItem = () =>
    setBdi((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id: uid(), label: "Nova despesa indireta", pct: 0, role: "additive" }
      ]
    }));

  const additiveItems = bdi.items.filter((i) => i.role === "additive");
  const lucroItem = bdi.items.find((i) => i.role === "lucro");
  const tributosItem = bdi.items.find((i) => i.role === "tributos");

  return (
    <div className="tab-content">
      <div className="section-title-row">
        <h2 className="section-title">BDI — Bonificação e Despesas Indiretas</h2>
        <span className="muted">Aplicado sobre o custo direto total dos serviços</span>
      </div>

      <div className="kpi-grid">
        <Card label="Custo direto (serviços)" value={fmtBRL(directCost)} icon={Building2} />
        <Card label="BDI calculado" value={fmtPct(bdiPct)} icon={Calculator} accent="var(--navy)" />
        <Card label="Valor do BDI" value={fmtBRL(valorBdi)} icon={Calculator} />
        <Card label="Valor de venda (custo + BDI)" value={fmtBRL(valorVenda)} icon={Wallet} accent="var(--green)" />
      </div>

      <div className="panel">
        <h3 className="panel-title">Despesas indiretas</h3>
        <div className="table-wrap">
          <table className="grid-table">
            <thead>
              <tr>
                <th>Componente</th>
                <th className="num">% sobre o custo</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {additiveItems.map((i) => (
                <Row
                  key={i.id}
                  item={i}
                  removable={true}
                  updateLabel={updateLabel}
                  updatePct={updatePct}
                  removeItem={removeItem}
                />
              ))}
            </tbody>
          </table>
        </div>
        <button className="btn-ghost" style={{ marginTop: 8 }} onClick={addItem}>
          <Plus size={14} /> Adicionar despesa
        </button>
      </div>

      <div className="grid-2">
        <div className="panel">
          <h3 className="panel-title">Lucro</h3>
          <table className="grid-table">
            <tbody>
              {lucroItem && (
                <Row
                  item={lucroItem}
                  removable={false}
                  updateLabel={updateLabel}
                  updatePct={updatePct}
                  removeItem={removeItem}
                />
              )}
            </tbody>
          </table>
        </div>
        <div className="panel">
          <h3 className="panel-title">Tributos</h3>
          <table className="grid-table">
            <tbody>
              {tributosItem && (
                <Row
                  item={tributosItem}
                  removable={false}
                  updateLabel={updateLabel}
                  updatePct={updatePct}
                  removeItem={removeItem}
                />
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h3 className="panel-title">Como o BDI é calculado</h3>
        <p className="muted small" style={{ lineHeight: 1.6 }}>
          BDI = [ (1 + despesas indiretas) × (1 + lucro) / (1 − tributos) ] − 1, seguindo a fórmula usual de composição
          de custos da construção civil. Hoje: despesas indiretas somam {fmtPct(additive * 100)}, lucro {fmtPct(lucro * 100)}
          {" "}e tributos {fmtPct(tributos * 100)}, resultando em BDI de {fmtPct(bdiPct)} sobre o custo direto.
        </p>
      </div>
    </div>
  );
}
