import React, { useMemo, useState } from "react";
import {
  Calculator, Camera, FileCheck2, FileText, ImagePlus, Printer, Save, Trash2,
} from "lucide-react";
import {
  DEFAULT_TECHNICAL_DOCUMENTS,
  EngineerCalculation,
  EngineerCalculationType,
  ObraMeta,
  TechnicalDocuments,
  uid,
} from "../types";
import { uploadTechnicalPhoto } from "../lib/netlifyClient";

interface TechnicalDocumentationTabProps {
  obraId: string;
  meta: ObraMeta;
  documents: TechnicalDocuments;
  setDocuments: React.Dispatch<React.SetStateAction<TechnicalDocuments | undefined>>;
  calculations: EngineerCalculation[];
  setCalculations: React.Dispatch<React.SetStateAction<EngineerCalculation[] | undefined>>;
}

const CALC_LABELS: Record<EngineerCalculationType, { label: string; unit: string; help: string }> = {
  concreto: { label: "Concreto estrutural", unit: "m³", help: "Referência aproximada para traço 1:2:3" },
  alvenaria: { label: "Alvenaria de vedação", unit: "m²", help: "Bloco cerâmico 9 × 19 × 29 cm" },
  reboco: { label: "Reboco", unit: "m²", help: "Camada média de 2 cm" },
  contrapiso: { label: "Contrapiso", unit: "m²", help: "Espessura média de 5 cm" },
};

function calculate(type: EngineerCalculationType, measurement: number, wastePct: number) {
  const factor = 1 + wastePct / 100;
  const formulas: Record<EngineerCalculationType, Array<{ label: string; value: number; unit: string }>> = {
    concreto: [
      { label: "Cimento", value: measurement * 7.2 * factor, unit: "sacos de 50 kg" },
      { label: "Areia média", value: measurement * 0.52 * factor, unit: "m³" },
      { label: "Brita", value: measurement * 0.75 * factor, unit: "m³" },
      { label: "Água", value: measurement * 180 * factor, unit: "L" },
    ],
    alvenaria: [
      { label: "Blocos cerâmicos", value: measurement * 14 * factor, unit: "un" },
      { label: "Argamassa de assentamento", value: measurement * 0.018 * factor, unit: "m³" },
    ],
    reboco: [
      { label: "Argamassa", value: measurement * 0.02 * factor, unit: "m³" },
      { label: "Cimento", value: measurement * 0.12 * factor, unit: "sacos de 50 kg" },
      { label: "Areia", value: measurement * 0.024 * factor, unit: "m³" },
    ],
    contrapiso: [
      { label: "Argamassa", value: measurement * 0.05 * factor, unit: "m³" },
      { label: "Cimento", value: measurement * 0.35 * factor, unit: "sacos de 50 kg" },
      { label: "Areia", value: measurement * 0.055 * factor, unit: "m³" },
    ],
  };
  return formulas[type];
}

export function TechnicalDocumentationTab({
  obraId, meta, documents, setDocuments, calculations, setCalculations,
}: TechnicalDocumentationTabProps) {
  const [section, setSection] = useState<"laudo" | "memorial" | "calculadora">("laudo");
  const [calcType, setCalcType] = useState<EngineerCalculationType>("concreto");
  const [measurement, setMeasurement] = useState(1);
  const [wastePct, setWastePct] = useState(10);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const results = useMemo(() => calculate(calcType, Math.max(0, measurement), Math.max(0, wastePct)), [calcType, measurement, wastePct]);
  const updateDocuments = (updater: (current: TechnicalDocuments) => TechnicalDocuments) => {
    setDocuments((current) => updater(current || DEFAULT_TECHNICAL_DOCUMENTS));
  };

  const uploadPhoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const uploaded = await uploadTechnicalPhoto(obraId, file);
      updateDocuments((current) => ({
        ...current,
        report: {
          ...current.report,
          photos: [...current.report.photos, { ...uploaded, caption: "" }],
        },
      }));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Falha no envio da foto.");
    } finally {
      setUploading(false);
    }
  };

  const memorialText = documents.memorial.customText ||
    `O presente Memorial Descritivo refere-se à obra de ${meta.client || "[Nome do Cliente]"}, localizada em ${meta.address || "[Endereço]"}. Os serviços serão executados conforme as boas práticas de engenharia, projetos aprovados e normas técnicas aplicáveis. O padrão de acabamento definido para o empreendimento é ${documents.memorial.finishType || "[Tipo de Acabamento]"}.`;

  const saveCalculation = () => {
    if (measurement <= 0) return;
    setCalculations((current) => [{
      id: uid(), type: calcType, measurement, wastePct, results, createdAt: new Date().toISOString(),
    }, ...(current || [])]);
  };

  return (
    <div className="tab-content technical-module">
      <div className="section-title-row no-print">
        <div><span className="eyebrow">Engenharia e conformidade</span><h2 className="section-title">Documentação Técnica</h2></div>
        <div className="technical-tabs">
          <button className={section === "laudo" ? "active" : ""} onClick={() => setSection("laudo")}><FileCheck2 size={15} /> Laudo</button>
          <button className={section === "memorial" ? "active" : ""} onClick={() => setSection("memorial")}><FileText size={15} /> Memorial</button>
          <button className={section === "calculadora" ? "active" : ""} onClick={() => setSection("calculadora")}><Calculator size={15} /> Calculadora</button>
        </div>
      </div>

      {section === "laudo" && <>
        <div className="document-toolbar no-print">
          <label className="btn-ghost"><ImagePlus size={15} /> {uploading ? "Enviando..." : "Adicionar foto"}<input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadPhoto} disabled={uploading} /></label>
          <button className="btn-primary" onClick={() => window.print()}><Printer size={15} /> Exportar em PDF</button>
        </div>
        {uploadError && <div className="inline-error no-print">{uploadError}</div>}
        <article className="technical-paper print-document">
          <header className="document-header"><div><span>MATOS RIBEIRO</span><strong>Engenharia & Gestão de Obras</strong></div><div>Documento técnico<br />Emitido em {new Date().toLocaleDateString("pt-BR")}</div></header>
          <input className="document-title-input" value={documents.report.title} onChange={(event) => updateDocuments((current) => ({ ...current, report: { ...current.report, title: event.target.value } }))} />
          <div className="document-data-grid"><div><small>Cliente</small><strong>{meta.client || "Não informado"}</strong></div><div><small>Endereço da obra</small><strong>{meta.address || "Não informado"}</strong></div></div>
          <label className="document-field"><span>1. Objetivo</span><textarea value={documents.report.objective} onChange={(event) => updateDocuments((current) => ({ ...current, report: { ...current.report, objective: event.target.value } }))} /></label>
          <label className="document-field"><span>2. Constatações e recomendações</span><textarea rows={7} placeholder="Descreva as condições observadas, manifestações, causas prováveis e recomendações..." value={documents.report.observations} onChange={(event) => updateDocuments((current) => ({ ...current, report: { ...current.report, observations: event.target.value } }))} /></label>
          <section className="photo-report-section"><h3>3. Registro fotográfico</h3>{documents.report.photos.length === 0 ? <div className="document-empty"><Camera size={24} />Adicione fotos para compor o laudo.</div> : <div className="photo-report-grid">{documents.report.photos.map((photo) => <figure key={photo.id}><img src={photo.url} alt={photo.caption || "Registro técnico da obra"} /><figcaption><input placeholder="Legenda da foto" value={photo.caption} onChange={(event) => updateDocuments((current) => ({ ...current, report: { ...current.report, photos: current.report.photos.map((item) => item.id === photo.id ? { ...item, caption: event.target.value } : item) } }))} /><button className="no-print" onClick={() => updateDocuments((current) => ({ ...current, report: { ...current.report, photos: current.report.photos.filter((item) => item.id !== photo.id) } }))}><Trash2 size={14} /></button></figcaption></figure>)}</div>}</section>
          <footer className="signature-block"><div>Responsável técnico</div><small>Assinatura e identificação profissional</small></footer>
        </article>
      </>}

      {section === "memorial" && <article className="technical-paper print-document">
        <div className="document-toolbar no-print"><button className="btn-primary" onClick={() => window.print()}><Printer size={15} /> Exportar em PDF</button></div>
        <header className="document-header"><div><span>MATOS RIBEIRO</span><strong>Memorial Descritivo</strong></div><div>{meta.projectName}</div></header>
        <div className="document-data-grid"><div><small>Contratante</small><strong>{meta.client || "Não informado"}</strong></div><div><small>Local</small><strong>{meta.address || "Não informado"}</strong></div></div>
        <label className="document-field no-print"><span>Tipo de acabamento</span><input value={documents.memorial.finishType} onChange={(event) => updateDocuments((current) => ({ ...current, memorial: { ...current.memorial, finishType: event.target.value } }))} /></label>
        <label className="document-field"><span>Descrição dos serviços</span><textarea rows={15} value={memorialText} onChange={(event) => updateDocuments((current) => ({ ...current, memorial: { ...current.memorial, customText: event.target.value } }))} /></label>
      </article>}

      {section === "calculadora" && <div className="calculator-layout">
        <section className="panel calculator-inputs"><span className="eyebrow">Estimativa preliminar</span><h3>Calculadora do Engenheiro</h3>
          <label>Serviço<select value={calcType} onChange={(event) => setCalcType(event.target.value as EngineerCalculationType)}>{Object.entries(CALC_LABELS).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></label>
          <div className="form-grid"><label>Metragem ({CALC_LABELS[calcType].unit})<input type="number" min="0" step="0.01" value={measurement} onChange={(event) => setMeasurement(Number(event.target.value))} /></label><label>Perdas (%)<input type="number" min="0" max="50" value={wastePct} onChange={(event) => setWastePct(Number(event.target.value))} /></label></div>
          <p className="muted small">{CALC_LABELS[calcType].help}. Os coeficientes são referenciais e devem ser validados pelo responsável técnico.</p>
          <button className="btn-primary" onClick={saveCalculation} disabled={measurement <= 0}><Save size={15} /> Salvar cálculo na obra</button>
        </section>
        <section className="panel calculation-results"><h3>Quantitativos estimados</h3>{results.map((result) => <div className="calculation-line" key={result.label}><span>{result.label}</span><strong>{result.value.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} <small>{result.unit}</small></strong></div>)}</section>
        <section className="panel saved-calculations"><h3>Histórico salvo</h3>{calculations.length === 0 ? <div className="muted small">Nenhum cálculo salvo nesta obra.</div> : calculations.map((item) => <div className="saved-calculation" key={item.id}><div><strong>{CALC_LABELS[item.type].label}</strong><small>{new Date(item.createdAt).toLocaleString("pt-BR")}</small></div><span>{item.measurement.toLocaleString("pt-BR")} {CALC_LABELS[item.type].unit}</span><button onClick={() => setCalculations((current) => (current || []).filter((calculation) => calculation.id !== item.id))}><Trash2 size={14} /></button></div>)}</section>
      </div>}
    </div>
  );
}
