/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { Plus, Trash2, Package } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Material, fmtBRL, fmtBRLcents, uid } from "../types";
import { Card } from "./Dashboard";

interface MaterialsTabProps {
  materials: Material[];
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  serviceCategories: string[];
}

export function MaterialsTab({ materials, setMaterials, serviceCategories }: MaterialsTabProps) {
  const update = (id: string, patch: Partial<Material>) =>
    setMaterials((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));

  const remove = (id: string) =>
    setMaterials((prev) => prev.filter((m) => m.id !== id));

  const add = () =>
    setMaterials((prev) => [
      ...prev,
      { id: uid(), category: "Outros", name: "Novo material", unit: "un", qty: 1, price: 0 }
    ]);

  const byCategory = useMemo(() => {
    const map: { [cat: string]: { category: string; total: number } } = {};
    materials.forEach((m) => {
      const cat = m.category || "Outros";
      if (!map[cat]) map[cat] = { category: cat, total: 0 };
      map[cat].total += m.qty * m.price;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [materials]);

  const grandTotal = materials.reduce((a, m) => a + m.qty * m.price, 0);
  const categoryOptions = Array.from(new Set([...serviceCategories, ...materials.map((m) => m.category)])).filter(Boolean);

  return (
    <div className="tab-content">
      <div className="section-title-row">
        <h2 className="section-title">Materiais por serviço</h2>
        <button className="btn-primary" onClick={add}><Plus size={15} /> Novo material</button>
      </div>

      <div className="grid-2">
        <div className="panel">
          <h3 className="panel-title">Valor de materiais por categoria</h3>
          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={byCategory} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => fmtBRL(v)} tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }} />
                <YAxis type="category" dataKey="category" width={100} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => fmtBRLcents(v)} contentStyle={{ fontFamily: "var(--font-mono)", fontSize: 12 }} />
                <Bar dataKey="total" name="Total" fill="var(--amber)" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="panel">
          <h3 className="panel-title">Resumo</h3>
          <div className="kpi-grid" style={{ gridTemplateColumns: "1fr" }}>
            <Card label="Total geral de materiais" value={fmtBRL(grandTotal)} icon={Package} accent="var(--navy)" />
          </div>
          <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
            {byCategory.map((c) => (
              <div key={c.category} style={{ display: "flex", justifyContent: "space-between", fontSize: "12.5px" }}>
                <span className="muted">{c.category}</span>
                <span className="mono">{fmtBRL(c.total)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <datalist id="mat-categories">
        {categoryOptions.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>

      <div className="table-wrap">
        <table className="grid-table">
          <thead>
            <tr>
              <th>Categoria (serviço)</th>
              <th style={{ minWidth: 200 }}>Material</th>
              <th>Unid.</th>
              <th className="num">Qtd.</th>
              <th className="num">Preço unit.</th>
              <th className="num">Valor total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {materials.map((m) => {
              const total = m.qty * m.price;
              return (
                <tr key={m.id}>
                  <td>
                    <input
                      className="cell-input"
                      list="mat-categories"
                      value={m.category}
                      onChange={(e) => update(m.id, { category: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      className="cell-input"
                      value={m.name}
                      onChange={(e) => update(m.id, { name: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      className="cell-input small"
                      value={m.unit}
                      onChange={(e) => update(m.id, { unit: e.target.value })}
                    />
                  </td>
                  <td className="num">
                    <input
                      type="number"
                      className="cell-input small num"
                      value={m.qty}
                      onChange={(e) => update(m.id, { qty: Number(e.target.value) })}
                    />
                  </td>
                  <td className="num">
                    <input
                      type="number"
                      className="cell-input small num"
                      value={m.price}
                      onChange={(e) => update(m.id, { price: Number(e.target.value) })}
                    />
                  </td>
                  <td className="num mono">{fmtBRL(total)}</td>
                  <td>
                    <button className="icon-btn" onClick={() => remove(m.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={5} className="mono" style={{ textAlign: "right", fontWeight: 600 }}>Total geral</td>
              <td className="num mono" style={{ fontWeight: 700 }}>{fmtBRL(grandTotal)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
