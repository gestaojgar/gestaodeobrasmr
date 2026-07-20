/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { Service, fmtBRL, fmtPct, uid } from "../types";
import { ProgressRuler } from "./Dashboard";

interface ServicesTabProps {
  services: Service[];
  setServices: React.Dispatch<React.SetStateAction<Service[]>>;
}

export function ServicesTab({ services, setServices }: ServicesTabProps) {
  const update = (id: string, patch: Partial<Service>) =>
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const remove = (id: string) =>
    setServices((prev) => prev.filter((s) => s.id !== id));

  const add = () =>
    setServices((prev) => [
      ...prev,
      {
        id: uid(),
        name: "Novo serviço",
        unit: "un",
        category: "Outros",
        qty: 1,
        price: 0,
        pct: 0
      }
    ]);

  const totalGeral = services.reduce((a, s) => a + s.qty * s.price, 0);
  const totalExec = services.reduce((a, s) => a + s.qty * s.price * (s.pct / 100), 0);

  return (
    <div className="tab-content">
      <div className="section-title-row">
        <h2 className="section-title">Serviços da obra</h2>
        <button className="btn-primary" onClick={add}><Plus size={15} /> Novo serviço</button>
      </div>

      <div className="table-wrap">
        <table className="grid-table">
          <thead>
            <tr>
              <th style={{ minWidth: 200 }}>Serviço</th>
              <th>Categoria</th>
              <th>Unid.</th>
              <th className="num">Qtd.</th>
              <th className="num">Preço unit.</th>
              <th className="num">Valor total</th>
              <th style={{ minWidth: 160 }}>% executado</th>
              <th className="num">Valor executado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {services.map((s) => {
              const total = s.qty * s.price;
              const exec = total * (s.pct / 100);
              return (
                <tr key={s.id}>
                  <td>
                    <input
                      className="cell-input"
                      value={s.name}
                      onChange={(e) => update(s.id, { name: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      className="cell-input"
                      value={s.category}
                      onChange={(e) => update(s.id, { category: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      className="cell-input small"
                      value={s.unit}
                      onChange={(e) => update(s.id, { unit: e.target.value })}
                    />
                  </td>
                  <td className="num">
                    <input
                      type="number"
                      className="cell-input small num"
                      value={s.qty}
                      onChange={(e) => update(s.id, { qty: Number(e.target.value) })}
                    />
                  </td>
                  <td className="num">
                    <input
                      type="number"
                      className="cell-input small num"
                      value={s.price}
                      onChange={(e) => update(s.id, { price: Number(e.target.value) })}
                    />
                  </td>
                  <td className="num mono">{fmtBRL(total)}</td>
                  <td>
                    <div className="pct-cell">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={s.pct}
                        onChange={(e) => update(s.id, { pct: Number(e.target.value) })}
                      />
                      <span className="mono pct-num">{fmtPct(s.pct)}</span>
                    </div>
                    <ProgressRuler value={s.pct} color={s.pct >= 100 ? "var(--green)" : "var(--navy)"} />
                  </td>
                  <td className="num mono">{fmtBRL(exec)}</td>
                  <td>
                    <button className="icon-btn" onClick={() => remove(s.id)}>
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
              <td className="num mono" style={{ fontWeight: 700 }}>{fmtBRL(totalGeral)}</td>
              <td className="mono" style={{ fontWeight: 700 }}>{fmtPct(totalGeral ? (totalExec / totalGeral) * 100 : 0)}</td>
              <td className="num mono" style={{ fontWeight: 700 }}>{fmtBRL(totalExec)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
