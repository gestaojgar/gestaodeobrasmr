/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Building2, Trash2, Plus, HardHat, X } from "lucide-react";
import { ObraEntry, fmtDateLong, todayISO } from "../types";

interface ObraCardProps {
  key?: string;
  obra: ObraEntry;
  onOpen: () => void;
  confirming: boolean;
  onDeleteClick: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}

export function ObraCard({
  obra,
  onOpen,
  confirming,
  onDeleteClick,
  onCancelDelete,
  onConfirmDelete
}: ObraCardProps) {
  return (
    <div className="obra-card">
      <div className="obra-card-top">
        <Building2 size={18} style={{ color: "var(--navy)" }} />
        {!confirming ? (
          <button className="icon-btn" onClick={onDeleteClick}>
            <Trash2 size={13} />
          </button>
        ) : (
          <div className="confirm-row">
            <button className="icon-btn danger" onClick={onConfirmDelete}>Excluir</button>
            <button className="icon-btn" onClick={onCancelDelete}>
              <X size={13} />
            </button>
          </div>
        )}
      </div>
      <div className="obra-card-name">{obra.projectName || "Obra sem nome"}</div>
      {(obra.client || obra.address) && (
        <div className="muted small" style={{ marginBottom: 6 }}>
          {[obra.client, obra.address].filter(Boolean).join(" · ")}
        </div>
      )}
      <div className="muted small mono">Início: {fmtDateLong(obra.projectStart)}</div>
      <button
        className="btn-primary"
        style={{ marginTop: 12, width: "100%", justifyContent: "center" }}
        onClick={onOpen}
      >
        Abrir obra
      </button>
    </div>
  );
}

interface ObraSelectorProps {
  obraList: ObraEntry[];
  onOpen: (id: string) => void;
  onCreate: (form: { projectName: string; client: string; address: string; projectStart: string }) => void;
  onRemove: (id: string) => void;
}

export function ObraSelector({ obraList, onOpen, onCreate, onRemove }: ObraSelectorProps) {
  const [showForm, setShowForm] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [form, setForm] = useState({ projectName: "", client: "", address: "", projectStart: todayISO() });

  const submit = () => {
    if (!form.projectName.trim()) return;
    onCreate(form);
    setForm({ projectName: "", client: "", address: "", projectStart: todayISO() });
    setShowForm(false);
  };

  return (
    <div className="selector-shell">
      <div className="selector-header">
        <div className="app-title dark">
          <HardHat size={22} />
          <span>Gestão de Obras</span>
        </div>
        <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
          <Plus size={15} /> Nova obra
        </button>
      </div>
      <p className="muted" style={{ marginBottom: 18 }}>Selecione uma obra para gerenciar ou cadastre uma nova.</p>

      {showForm && (
        <div className="panel new-obra-form">
          <h3 className="panel-title">Nova obra</h3>
          <div className="form-grid">
            <div className="form-field">
              <label className="muted small">Nome da obra</label>
              <input
                className="cell-input"
                value={form.projectName}
                onChange={(e) => setForm((f) => ({ ...f, projectName: e.target.value }))}
                placeholder="Ex.: Residencial Vista Verde"
              />
            </div>
            <div className="form-field">
              <label className="muted small">Cliente</label>
              <input
                className="cell-input"
                value={form.client}
                onChange={(e) => setForm((f) => ({ ...f, client: e.target.value }))}
                placeholder="Nome do cliente"
              />
            </div>
            <div className="form-field">
              <label className="muted small">Endereço</label>
              <input
                className="cell-input"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                placeholder="Endereço da obra"
              />
            </div>
            <div className="form-field">
              <label className="muted small">Data de início</label>
              <input
                type="date"
                className="cell-input"
                value={form.projectStart}
                onChange={(e) => setForm((f) => ({ ...f, projectStart: e.target.value }))}
              />
            </div>
          </div>
          <div className="row-gap" style={{ marginTop: 12 }}>
            <button className="btn-primary" onClick={submit}>Criar obra</button>
            <button className="btn-ghost" onClick={() => setShowForm(false)}>Cancelar</button>
          </div>
        </div>
      )}

      <div className="obra-grid">
        {obraList.length === 0 && !showForm && (
          <div className="empty-ok">Nenhuma obra cadastrada ainda. Clique em "Nova obra" para começar.</div>
        )}
        {obraList.map((o) => (
          <ObraCard
            key={o.id}
            obra={o}
            onOpen={() => onOpen(o.id)}
            confirming={confirmId === o.id}
            onDeleteClick={() => setConfirmId(o.id)}
            onCancelDelete={() => setConfirmId(null)}
            onConfirmDelete={() => {
              onRemove(o.id);
              setConfirmId(null);
            }}
          />
        ))}
      </div>
    </div>
  );
}
