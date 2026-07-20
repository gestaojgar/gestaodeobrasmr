import React, { useState } from "react";
import { 
  FileText, Download, Printer, CheckSquare, Square, Eye, Calendar, HardHat, FileCheck2, User, MapPin
} from "lucide-react";
import { ObraData, calcCPM, calcBdiFactor, CPMTask } from "../types";

interface ReportTabProps {
  data: ObraData;
}

export function ReportTab({ data }: ReportTabProps) {
  const [sections, setSections] = useState({
    dashboard: true,
    services: true,
    empreitas: true,
    schedule: true,
    materials: true
  });

  const [previewMode, setPreviewMode] = useState(false);

  // Compute CPM schedule values
  const { tasks: cpmTasks, projectDuration, projectEnd } = calcCPM(data.schedule, data.meta.projectStart);

  // Compute total financial values
  const bdi = calcBdiFactor(data.bdi).bdiFactor;
  const servicesTotal = data.services.reduce((acc, cur) => acc + cur.qty * cur.price * (1 + bdi), 0);
  const servicesProgress = data.services.length > 0 
    ? data.services.reduce((acc, cur) => acc + (cur.pct / 100) * (cur.qty * cur.price * (1 + bdi)), 0) / servicesTotal * 100
    : 0;

  const materialsTotal = data.materials.reduce((acc, cur) => acc + cur.qty * cur.price, 0);

  const empreitasTotal = data.empreitas.reduce((acc, cur) => {
    const itemSum = cur.items.reduce((sum, item) => sum + item.qty * item.price, 0);
    return acc + itemSum;
  }, 0);

  const handleToggleSection = (key: keyof typeof sections) => {
    setSections(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="tab-content" id="report-view-container">
      {/* Hide controls during print */}
      <div className="no-print" style={{ marginBottom: 24 }}>
        <div className="section-title-row">
          <div>
            <h2 className="section-title">Central de Relatórios</h2>
            <span className="muted">Selecione quais módulos incluir no relatório executivo da obra e baixe em PDF de alta qualidade.</span>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button 
              className="btn-ghost" 
              onClick={() => setPreviewMode(!previewMode)}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <Eye size={16} /> {previewMode ? "Editar Seleção" : "Visualizar Relatório"}
            </button>
            <button 
              className="btn-primary" 
              onClick={triggerPrint}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <Printer size={16} /> Imprimir / Salvar PDF
            </button>
          </div>
        </div>

        {/* Section selection checkboxes */}
        {!previewMode && (
          <div className="panel" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, borderRadius: "1.5rem" }}>
            <h3 style={{ gridColumn: "1/-1", fontSize: "14px", fontWeight: 700, margin: "0 0 8px 0", textTransform: "uppercase", letterSpacing: "0.05em", color: "#FFF" }}>
              Seções Disponíveis no Documento
            </h3>

            <div 
              onClick={() => handleToggleSection("dashboard")}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", background: sections.dashboard ? "rgba(16, 185, 129, 0.08)" : "rgba(255,255,255,0.02)", border: sections.dashboard ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid var(--line)", borderRadius: "16px", cursor: "pointer", transition: "all 0.15s" }}
            >
              {sections.dashboard ? <CheckSquare className="text-emerald-400" size={18} /> : <Square className="text-slate-500" size={18} />}
              <div>
                <span style={{ fontSize: "13.5px", fontWeight: 600, color: "#FFF", display: "block" }}>1. Dashboard Executivo</span>
                <span className="muted small">Resumo geral e status da obra</span>
              </div>
            </div>

            <div 
              onClick={() => handleToggleSection("services")}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", background: sections.services ? "rgba(16, 185, 129, 0.08)" : "rgba(255,255,255,0.02)", border: sections.services ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid var(--line)", borderRadius: "16px", cursor: "pointer", transition: "all 0.15s" }}
            >
              {sections.services ? <CheckSquare className="text-emerald-400" size={18} /> : <Square className="text-slate-500" size={18} />}
              <div>
                <span style={{ fontSize: "13.5px", fontWeight: 600, color: "#FFF", display: "block" }}>2. Tabela de Serviços</span>
                <span className="muted small">Lista de serviços e avanços</span>
              </div>
            </div>

            <div 
              onClick={() => handleToggleSection("empreitas")}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", background: sections.empreitas ? "rgba(16, 185, 129, 0.08)" : "rgba(255,255,255,0.02)", border: sections.empreitas ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid var(--line)", borderRadius: "16px", cursor: "pointer", transition: "all 0.15s" }}
            >
              {sections.empreitas ? <CheckSquare className="text-emerald-400" size={18} /> : <Square className="text-slate-500" size={18} />}
              <div>
                <span style={{ fontSize: "13.5px", fontWeight: 600, color: "#FFF", display: "block" }}>3. Empreitas/Contratos</span>
                <span className="muted small">Mão de obra e pagamentos</span>
              </div>
            </div>

            <div 
              onClick={() => handleToggleSection("schedule")}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", background: sections.schedule ? "rgba(16, 185, 129, 0.08)" : "rgba(255,255,255,0.02)", border: sections.schedule ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid var(--line)", borderRadius: "16px", cursor: "pointer", transition: "all 0.15s" }}
            >
              {sections.schedule ? <CheckSquare className="text-emerald-400" size={18} /> : <Square className="text-slate-500" size={18} />}
              <div>
                <span style={{ fontSize: "13.5px", fontWeight: 600, color: "#FFF", display: "block" }}>4. Cronograma (Gantt)</span>
                <span className="muted small">Prazos e datas críticas</span>
              </div>
            </div>

            <div 
              onClick={() => handleToggleSection("materials")}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", background: sections.materials ? "rgba(16, 185, 129, 0.08)" : "rgba(255,255,255,0.02)", border: sections.materials ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid var(--line)", borderRadius: "16px", cursor: "pointer", transition: "all 0.15s" }}
            >
              {sections.materials ? <CheckSquare className="text-emerald-400" size={18} /> : <Square className="text-slate-500" size={18} />}
              <div>
                <span style={{ fontSize: "13.5px", fontWeight: 600, color: "#FFF", display: "block" }}>5. Materiais e Insumos</span>
                <span className="muted small">Quantitativos e custos</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Printable Report Wrapper */}
      <div 
        id="printable-report" 
        style={{
          background: "#FFFFFF",
          color: "#0F172A",
          padding: "40px",
          borderRadius: "8px",
          fontFamily: "'Inter', sans-serif",
          boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
          maxWidth: "900px",
          margin: "0 auto"
        }}
      >
        {/* COVER HEADER / MATOS RIBEIRO BRANDING */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "3px solid #0a4c5a", paddingBottom: "20px", marginBottom: "30px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#0a4c5a", display: "flex", alignItems: "center", justifySelf: "center", color: "#FFF", fontWeight: "bold", fontSize: "16px", justifyContent: "center" }}>
                MR
              </div>
              <div>
                <h1 style={{ fontSize: "18px", fontWeight: 800, margin: 0, color: "#0a4c5a", letterSpacing: "0.05em" }}>
                  MATOS RIBEIRO
                </h1>
                <p style={{ fontSize: "10px", margin: 0, textTransform: "uppercase", letterSpacing: "0.15em", color: "#64748B", fontWeight: 600 }}>
                  EMPREENDIMENTOS
                </p>
              </div>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <h2 style={{ fontSize: "14px", fontWeight: 700, margin: 0, color: "#1E293B" }}>RELATÓRIO EXECUTIVO DA OBRA</h2>
            <p style={{ fontSize: "11px", margin: "2px 0 0 0", color: "#64748B" }}>Gerado em {new Date().toLocaleDateString("pt-BR")}</p>
          </div>
        </div>

        {/* METADATA INFO BLOCK */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", background: "#F8FAFC", padding: "18px", borderRadius: "8px", border: "1px solid #E2E8F0", marginBottom: "30px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
              <HardHat size={14} style={{ color: "#0a4c5a" }} />
              <strong style={{ fontSize: "12px", textTransform: "uppercase", color: "#64748B" }}>Nome do Empreendimento</strong>
            </div>
            <p style={{ fontSize: "15px", fontWeight: 700, color: "#0F172A", margin: 0 }}>{data.meta.projectName}</p>
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
              <User size={14} style={{ color: "#0a4c5a" }} />
              <strong style={{ fontSize: "12px", textTransform: "uppercase", color: "#64748B" }}>Cliente</strong>
            </div>
            <p style={{ fontSize: "14px", fontWeight: 600, color: "#334155", margin: 0 }}>{data.meta.client || "Não informado"}</p>
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
              <MapPin size={14} style={{ color: "#0a4c5a" }} />
              <strong style={{ fontSize: "12px", textTransform: "uppercase", color: "#64748B" }}>Localização / Endereço</strong>
            </div>
            <p style={{ fontSize: "13px", color: "#334155", margin: 0 }}>{data.meta.address || "Não informado"}</p>
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
              <Calendar size={14} style={{ color: "#0a4c5a" }} />
              <strong style={{ fontSize: "12px", textTransform: "uppercase", color: "#64748B" }}>Data de Início</strong>
            </div>
            <p style={{ fontSize: "13px", color: "#334155", margin: 0 }}>{new Date(data.meta.projectStart + "T12:00:00").toLocaleDateString("pt-BR")}</p>
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
              <Calendar size={14} style={{ color: "#0a4c5a" }} />
              <strong style={{ fontSize: "12px", textTransform: "uppercase", color: "#64748B" }}>Término Previsto</strong>
            </div>
            <p style={{ fontSize: "13px", color: "#334155", margin: 0 }}>{new Date(projectEnd).toLocaleDateString("pt-BR")} ({projectDuration} dias)</p>
          </div>
        </div>

        {/* 1. DASHBOARD EXECUTIVE SUMMARY */}
        {sections.dashboard && (
          <div className="report-section" style={{ pageBreakAfter: "always", marginBottom: "30px" }}>
            <h3 style={{ fontSize: "15px", fontWeight: 700, background: "#E2E8F0", padding: "8px 12px", borderLeft: "4px solid #0a4c5a", color: "#0F172A", margin: "0 0 15px 0" }}>
              1. RESUMO EXECUTIVO E DASHBOARD
            </h3>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "15px", marginBottom: "20px" }}>
              <div style={{ border: "1px solid #E2E8F0", padding: "12px", borderRadius: "8px", textAlign: "center" }}>
                <span style={{ fontSize: "11px", color: "#64748B", textTransform: "uppercase", fontWeight: 600 }}>Progresso Físico</span>
                <h4 style={{ fontSize: "22px", margin: "5px 0", color: "#059669", fontWeight: 800 }}>{servicesProgress.toFixed(1)}%</h4>
                <div style={{ background: "#E2E8F0", height: "6px", borderRadius: "3px", overflow: "hidden" }}>
                  <div style={{ background: "#10B981", width: `${servicesProgress}%`, height: "100%" }}></div>
                </div>
              </div>
              <div style={{ border: "1px solid #E2E8F0", padding: "12px", borderRadius: "8px", textAlign: "center" }}>
                <span style={{ fontSize: "11px", color: "#64748B", textTransform: "uppercase", fontWeight: 600 }}>Orçamento Previsto (Com BDI)</span>
                <h4 style={{ fontSize: "20px", margin: "5px 0", color: "#0F172A", fontWeight: 800 }}>
                  {servicesTotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </h4>
              </div>
              <div style={{ border: "1px solid #E2E8F0", padding: "12px", borderRadius: "8px", textAlign: "center" }}>
                <span style={{ fontSize: "11px", color: "#64748B", textTransform: "uppercase", fontWeight: 600 }}>Insumos & Materiais</span>
                <h4 style={{ fontSize: "20px", margin: "5px 0", color: "#0F172A", fontWeight: 800 }}>
                  {materialsTotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </h4>
              </div>
            </div>

            <p style={{ fontSize: "12.5px", lineHeight: "1.5", color: "#334155", margin: 0 }}>
              Este documento apresenta o levantamento físico-financeiro atualizado para o projeto <strong>{data.meta.projectName}</strong>. O avanço acumulado dos serviços executados é de {servicesProgress.toFixed(1)}%, operando com custo total previsto de {servicesTotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} de acordo com as composições cadastradas.
            </p>
          </div>
        )}

        {/* 2. SERVICES LIST */}
        {sections.services && (
          <div className="report-section" style={{ pageBreakAfter: "always", marginBottom: "30px" }}>
            <h3 style={{ fontSize: "15px", fontWeight: 700, background: "#E2E8F0", padding: "8px 12px", borderLeft: "4px solid #0a4c5a", color: "#0F172A", margin: "0 0 15px 0" }}>
              2. CRONOGRAMA DE SERVIÇOS E COMPOSIÇÕES
            </h3>

            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "11px", textAlign: "left" }}>
              <thead>
                <tr style={{ background: "#F1F5F9", borderBottom: "2px solid #CBD5E1" }}>
                  <th style={{ padding: "8px" }}>Serviço / Descrição</th>
                  <th style={{ padding: "8px" }}>Categoria</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Quantitativo</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Preço Unitário</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Preço Total (BDI)</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Avanço</th>
                </tr>
              </thead>
              <tbody>
                {data.services.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: "12px", textTransform: "uppercase", textAlign: "center", color: "#64748B" }}>Nenhum serviço cadastrado nesta obra.</td>
                  </tr>
                ) : (
                  data.services.map((item, idx) => {
                    const priceTotalBdi = item.qty * item.price * (1 + bdi);
                    return (
                      <tr key={idx} style={{ borderBottom: "1px solid #E2E8F0" }}>
                        <td style={{ padding: "8px", fontWeight: 600 }}>{item.name}</td>
                        <td style={{ padding: "8px", color: "#475569" }}>{item.category}</td>
                        <td style={{ padding: "8px", textAlign: "right" }}>{item.qty} {item.unit}</td>
                        <td style={{ padding: "8px", textAlign: "right" }}>{item.price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                        <td style={{ padding: "8px", textAlign: "right" }}>{priceTotalBdi.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                        <td style={{ padding: "8px", textAlign: "right", fontWeight: 700, color: item.pct === 100 ? "#059669" : "#475569" }}>{item.pct}%</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 3. EMPREITAS */}
        {sections.empreitas && (
          <div className="report-section" style={{ pageBreakAfter: "always", marginBottom: "30px" }}>
            <h3 style={{ fontSize: "15px", fontWeight: 700, background: "#E2E8F0", padding: "8px 12px", borderLeft: "4px solid #0a4c5a", color: "#0F172A", margin: "0 0 15px 0" }}>
              3. EMPREITEIROS E CONTRATOS DE TERCEIROS
            </h3>

            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "11px", textAlign: "left" }}>
              <thead>
                <tr style={{ background: "#F1F5F9", borderBottom: "2px solid #CBD5E1" }}>
                  <th style={{ padding: "8px" }}>Empreiteiro / Nome</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Adiantamento</th>
                  <th style={{ padding: "8px" }}>Itens Contratados</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Preço Contratado</th>
                </tr>
              </thead>
              <tbody>
                {data.empreitas.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ padding: "12px", textTransform: "uppercase", textAlign: "center", color: "#64748B" }}>Nenhum contrato de terceiros cadastrado nesta obra.</td>
                  </tr>
                ) : (
                  data.empreitas.map((emp, idx) => {
                    const priceContracted = emp.items.reduce((sum, i) => sum + i.qty * i.price, 0);
                    return (
                      <tr key={idx} style={{ borderBottom: "1px solid #E2E8F0" }}>
                        <td style={{ padding: "8px", fontWeight: 600 }}>{emp.name}</td>
                        <td style={{ padding: "8px", textAlign: "right" }}>{emp.advance}%</td>
                        <td style={{ padding: "8px", color: "#475569" }}>
                          {emp.items.map(item => `${item.name} (${item.qty} ${item.unit})`).join(", ")}
                        </td>
                        <td style={{ padding: "8px", textAlign: "right", fontWeight: 700 }}>
                          {priceContracted.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. SCHEDULE */}
        {sections.schedule && (
          <div className="report-section" style={{ pageBreakAfter: "always", marginBottom: "30px" }}>
            <h3 style={{ fontSize: "15px", fontWeight: 700, background: "#E2E8F0", padding: "8px 12px", borderLeft: "4px solid #0a4c5a", color: "#0F172A", margin: "0 0 15px 0" }}>
              4. CRONOGRAMA E DATAS LIMITE (MÉTODO DO CAMINHO CRÍTICO)
            </h3>

            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "11px", textAlign: "left" }}>
              <thead>
                <tr style={{ background: "#F1F5F9", borderBottom: "2px solid #CBD5E1" }}>
                  <th style={{ padding: "8px" }}>Etapa / Tarefa</th>
                  <th style={{ padding: "8px" }}>Início</th>
                  <th style={{ padding: "8px" }}>Fim</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Duração</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Progresso</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Caminho Crítico</th>
                </tr>
              </thead>
              <tbody>
                {cpmTasks.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: "12px", textTransform: "uppercase", textAlign: "center", color: "#64748B" }}>Nenhum cronograma de tarefas configurado.</td>
                  </tr>
                ) : (
                  cpmTasks.map((t, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #E2E8F0" }}>
                      <td style={{ padding: "8px", fontWeight: 600 }}>{t.name}</td>
                      <td style={{ padding: "8px" }}>{new Date(t.startDate).toLocaleDateString("pt-BR")}</td>
                      <td style={{ padding: "8px" }}>{new Date(t.endDate).toLocaleDateString("pt-BR")}</td>
                      <td style={{ padding: "8px", textAlign: "right" }}>{t.duration} d</td>
                      <td style={{ padding: "8px", textAlign: "right" }}>{t.pct}%</td>
                      <td style={{ padding: "8px", textAlign: "right", fontWeight: 700, color: t.critical ? "#DC2626" : "#64748B" }}>
                        {t.critical ? "CRÍTICO" : "Normal"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. MATERIALS */}
        {sections.materials && (
          <div className="report-section" style={{ marginBottom: "20px" }}>
            <h3 style={{ fontSize: "15px", fontWeight: 700, background: "#E2E8F0", padding: "8px 12px", borderLeft: "4px solid #0a4c5a", color: "#0F172A", margin: "0 0 15px 0" }}>
              5. MAPA DE MATERIAIS E INSUMOS DA OBRA
            </h3>

            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "11px", textAlign: "left" }}>
              <thead>
                <tr style={{ background: "#F1F5F9", borderBottom: "2px solid #CBD5E1" }}>
                  <th style={{ padding: "8px" }}>Material / Insumo</th>
                  <th style={{ padding: "8px" }}>Categoria</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Quantidade</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Preço Estimado</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Custo Total</th>
                </tr>
              </thead>
              <tbody>
                {data.materials.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: "12px", textTransform: "uppercase", textAlign: "center", color: "#64748B" }}>Nenhum material adicionado a esta obra. Use a aba "Levantamento de materiais" para gerar.</td>
                  </tr>
                ) : (
                  data.materials.map((m, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #E2E8F0" }}>
                      <td style={{ padding: "8px", fontWeight: 600 }}>{m.name}</td>
                      <td style={{ padding: "8px", color: "#475569" }}>{m.category}</td>
                      <td style={{ padding: "8px", textAlign: "right" }}>{m.qty} {m.unit}</td>
                      <td style={{ padding: "8px", textAlign: "right" }}>{m.price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                      <td style={{ padding: "8px", textAlign: "right", fontWeight: 700 }}>
                        {(m.qty * m.price).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* PRINT FOOTER */}
        <div style={{ marginTop: "40px", borderTop: "1px solid #CBD5E1", paddingTop: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "10px", color: "#64748B" }}>
          <div>MATOS RIBEIRO EMPREENDIMENTOS • GESTÃO E PLANEJAMENTO DE OBRAS</div>
          <div>Página 1 de 1</div>
        </div>
      </div>
    </div>
  );
}
