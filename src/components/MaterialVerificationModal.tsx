import React, { useState } from "react";
import { Boxes, CheckCircle2, CircleAlert, Loader2 } from "lucide-react";
import { MaterialAvailability } from "../types";

interface MaterialVerificationModalProps {
  nextTaskName: string;
  onSave: (availability: MaterialAvailability) => Promise<void>;
}

const OPTIONS: Array<{ value: MaterialAvailability; label: string; hint: string }> = [
  { value: "sim", label: "Sim", hint: "Todos os insumos estão disponíveis" },
  { value: "parcialmente", label: "Parcialmente", hint: "Ainda existem itens pendentes" },
  { value: "nao", label: "Não", hint: "A compra ou entrega precisa ser acionada" },
];

export function MaterialVerificationModal({ nextTaskName, onSave }: MaterialVerificationModalProps) {
  const [availability, setAvailability] = useState<MaterialAvailability | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!availability) return;
    setSaving(true);
    setError("");
    try {
      await onSave(availability);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Não foi possível registrar a verificação.");
      setSaving(false);
    }
  };

  return (
    <div className="blocking-modal-backdrop" role="presentation">
      <section className="blocking-modal" role="dialog" aria-modal="true" aria-labelledby="material-check-title">
        <div className="blocking-modal-icon"><Boxes size={26} /></div>
        <span className="eyebrow">Liberação da próxima frente</span>
        <h2 id="material-check-title">Verificação de materiais</h2>
        <p>Os materiais para o serviço <strong>{nextTaskName}</strong> já estão na obra?</p>

        <div className="material-option-grid">
          {OPTIONS.map((option) => (
            <button
              type="button"
              key={option.value}
              className={`material-option ${availability === option.value ? "selected" : ""}`}
              onClick={() => setAvailability(option.value)}
              disabled={saving}
            >
              <CheckCircle2 size={17} />
              <span><strong>{option.label}</strong><small>{option.hint}</small></span>
            </button>
          ))}
        </div>

        {error && <div className="inline-error"><CircleAlert size={15} /> {error}</div>}
        <div className="blocking-modal-footer">
          <span>Esta janela permanece aberta até o registro ser salvo.</span>
          <button className="btn-primary" onClick={handleSave} disabled={!availability || saving}>
            {saving ? <Loader2 className="spin" size={16} /> : <CheckCircle2 size={16} />}
            Salvar verificação
          </button>
        </div>
      </section>
    </div>
  );
}
