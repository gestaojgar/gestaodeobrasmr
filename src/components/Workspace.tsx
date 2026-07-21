/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard, ListChecks, HardHat, CalendarClock, Calculator, Package, ArrowLeft, Cloud,
  FileText, AlertTriangle, ClipboardCheck
} from "lucide-react";
import {
  Bdi, Empreita, EngineerCalculation, Material, MaterialAvailability, ObraData, ObraMeta, Service,
  Task, TechnicalDocuments, calcCPM, uid,
} from "../types";
import { Dashboard } from "./Dashboard";
import { ServicesTab } from "./ServicesTab";
import { EmpreitasTab } from "./EmpreitasTab";
import { ScheduleTab } from "./ScheduleTab";
import { BdiTab } from "./BdiTab";
import { MaterialsTab } from "./MaterialsTab";
import { TakeoffTab } from "./TakeoffTab";
import { ReportTab } from "./ReportTab";
import { MaterialVerificationModal } from "./MaterialVerificationModal";
import { TechnicalDocumentationTab } from "./TechnicalDocumentationTab";

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "servicos", label: "Serviços", icon: ListChecks },
  { id: "empreitas", label: "Empreitas", icon: HardHat },
  { id: "cronograma", label: "Cronograma", icon: CalendarClock },
  { id: "bdi", label: "BDI", icon: Calculator },
  { id: "materiais", label: "Materiais", icon: Package },
  { id: "takeoff", label: "Levantamento de Materiais", icon: Calculator },
  { id: "technical", label: "Documentação Técnica", icon: ClipboardCheck },
  { id: "reports", label: "Relatórios", icon: FileText },
];

interface WorkspaceProps {
  obraId: string;
  data: ObraData;
  setServices: React.Dispatch<React.SetStateAction<Service[]>>;
  setEmpreitas: React.Dispatch<React.SetStateAction<Empreita[]>>;
  setSchedule: React.Dispatch<React.SetStateAction<Task[]>>;
  setMeta: React.Dispatch<React.SetStateAction<ObraMeta>>;
  setBdi: React.Dispatch<React.SetStateAction<Bdi>>;
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  setTechnicalDocuments: React.Dispatch<React.SetStateAction<TechnicalDocuments | undefined>>;
  setEngineerCalculations: React.Dispatch<React.SetStateAction<EngineerCalculation[] | undefined>>;
  onImmediateSave: (data: ObraData) => Promise<void>;
  onBack: () => void;
  isSynced?: boolean;
}

export function Workspace({
  obraId,
  data,
  setServices,
  setEmpreitas,
  setSchedule,
  setMeta,
  setBdi,
  setMaterials,
  setTechnicalDocuments,
  setEngineerCalculations,
  onImmediateSave,
  onBack,
  isSynced
}: WorkspaceProps) {
  const [tab, setTab] = useState("dashboard");
  const [pendingMaterialCheck, setPendingMaterialCheck] = useState<{ completedTaskId: string; nextTaskId: string; nextTaskName: string } | null>(null);
  const previousProgress = useRef<Record<string, number> | null>(null);

  const cpmResult = useMemo(() => calcCPM(data.schedule, data.meta.projectStart), [data.schedule, data.meta.projectStart]);

  const serviceCategories = useMemo(
    () => Array.from(new Set(data.services.map((s) => s.category).filter(Boolean))),
    [data.services]
  );

  useEffect(() => {
    const currentProgress = Object.fromEntries(data.schedule.map((task) => [task.id, task.pct]));
    if (previousProgress.current) {
      const completed = data.schedule.find((task) => (previousProgress.current?.[task.id] ?? task.pct) < 100 && task.pct >= 100);
      if (completed && !(data.materialChecks || []).some((check) => check.completedTaskId === completed.id)) {
        const directSuccessors = cpmResult.tasks.filter((task) => task.pct < 100 && task.predecessors.includes(completed.id));
        const nextTask = (directSuccessors.length ? directSuccessors : cpmResult.tasks.filter((task) => task.pct < 100 && task.es >= (cpmResult.tasks.find((item) => item.id === completed.id)?.ef || 0)))
          .sort((a, b) => a.es - b.es)[0];
        if (nextTask) setPendingMaterialCheck({ completedTaskId: completed.id, nextTaskId: nextTask.id, nextTaskName: nextTask.name });
      }
    }
    previousProgress.current = currentProgress;
  }, [data.schedule, data.materialChecks, cpmResult.tasks]);

  const saveMaterialCheck = async (availability: MaterialAvailability) => {
    if (!pendingMaterialCheck) return;
    const nextData: ObraData = {
      ...data,
      materialChecks: [...(data.materialChecks || []), {
        id: uid(),
        ...pendingMaterialCheck,
        availability,
        answeredAt: new Date().toISOString(),
      }],
    };
    await onImmediateSave(nextData);
    setPendingMaterialCheck(null);
  };

  // Generate dynamic 3-day alerts before tasks start to verify material availability
  const alerts = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return cpmResult.tasks.filter(t => {
      if (t.pct >= 100) return false;
      const startDate = new Date(t.startDate);
      startDate.setHours(0, 0, 0, 0);
      
      const diffTime = startDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      // Target tasks starting exactly in 3 days or less (including starting today or slightly delayed)
      return diffDays >= -1 && diffDays <= 3;
    }).map(t => {
      const startDate = new Date(t.startDate);
      const today = new Date();
      today.setHours(0,0,0,0);
      const diffDays = Math.ceil((startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      let message = "";
      if (diffDays === 0) {
        message = `Inicia HOJE!`;
      } else if (diffDays === 1) {
        message = `Inicia AMANHÃ!`;
      } else if (diffDays < 0) {
        message = `Atrasado para iniciar`;
      } else {
        message = `Inicia em ${diffDays} dias`;
      }

      return {
        id: t.id,
        name: t.name,
        dateStr: startDate.toLocaleDateString("pt-BR"),
        daysLeft: diffDays,
        message
      };
    });
  }, [cpmResult.tasks]);

  return (
    <>
      <header className="app-header">
        <div className="app-header-top">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={15} /> Obras
          </button>
          <div className="app-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <HardHat size={20} />
            <span>{data.meta.projectName}</span>
            {isSynced && (
              <span 
                style={{ 
                  display: "inline-flex", 
                  alignItems: "center", 
                  gap: 4, 
                  background: "rgba(16, 185, 129, 0.15)", 
                  border: "1px solid rgba(16, 185, 129, 0.3)", 
                  color: "#34D399", 
                  padding: "2px 8px", 
                  borderRadius: "20px", 
                  fontSize: "10.5px", 
                  fontWeight: 500,
                  marginLeft: 8
                }}
                title="Sincronizado com o banco de dados da Netlify"
              >
                <Cloud size={12} />
                Nuvem Ativa
              </span>
            )}
          </div>
          {(data.meta.client || data.meta.address) && (
            <span className="app-subtitle">
              {[data.meta.client, data.meta.address].filter(Boolean).join(" · ")}
            </span>
          )}
        </div>
        <nav className="tab-nav">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                className={"tab-btn" + (tab === t.id ? " active" : "")}
                onClick={() => setTab(t.id)}
              >
                <Icon size={15} /> {t.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Render 3-day Material Alerts Alert Center */}
      {alerts.length > 0 && (
        <div className="no-print" style={{ margin: "0 24px 16px 24px" }}>
          <div style={{ background: "rgba(239, 68, 68, 0.08)", border: "1px solid rgba(239, 68, 68, 0.25)", borderRadius: "16px", padding: "14px 18px", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <AlertTriangle className="text-red-400" size={18} />
              <strong style={{ fontSize: "14px", color: "#FCA5A5" }}>
                ALERTA DE INSUMOS E MATERIAIS ({alerts.length})
              </strong>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {alerts.map((alert) => (
                <div key={alert.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.02)", padding: "8px 12px", borderRadius: "10px", fontSize: "12.5px" }}>
                  <span style={{ color: "#F1F5F9", fontWeight: 600 }}>
                    O serviço <span className="text-amber-400">"{alert.name}"</span> está programado para começar em <span className="text-emerald-400">{alert.dateStr}</span>.
                  </span>
                  <span style={{ background: "rgba(239, 68, 68, 0.15)", color: "#EF4444", padding: "2px 8px", borderRadius: "8px", fontSize: "11px", fontWeight: 700 }}>
                    {alert.message} — Verificar se os materiais estão no pátio!
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <main className="app-main">
        {tab === "dashboard" && (
          <Dashboard
            services={data.services}
            empreitas={data.empreitas}
            cpmResult={cpmResult}
            meta={data.meta}
            bdi={data.bdi}
            materials={data.materials}
          />
        )}
        {tab === "servicos" && <ServicesTab services={data.services} setServices={setServices} />}
        {tab === "empreitas" && <EmpreitasTab empreitas={data.empreitas} setEmpreitas={setEmpreitas} />}
        {tab === "cronograma" && (
          <ScheduleTab
            schedule={data.schedule}
            setSchedule={setSchedule}
            meta={data.meta}
            setMeta={setMeta}
          />
        )}
        {tab === "bdi" && <BdiTab bdi={data.bdi} setBdi={setBdi} services={data.services} />}
        {tab === "materiais" && (
          <MaterialsTab
            materials={data.materials}
            setMaterials={setMaterials}
            serviceCategories={serviceCategories}
          />
        )}
        {tab === "takeoff" && (
          <TakeoffTab 
            materials={data.materials} 
            setMaterials={setMaterials} 
          />
        )}
        {tab === "technical" && (
          <TechnicalDocumentationTab
            obraId={obraId}
            meta={data.meta}
            documents={data.technicalDocuments!}
            setDocuments={setTechnicalDocuments}
            calculations={data.engineerCalculations || []}
            setCalculations={setEngineerCalculations}
          />
        )}
        {tab === "reports" && (
          <ReportTab 
            data={data} 
          />
        )}
      </main>
      {pendingMaterialCheck && (
        <MaterialVerificationModal nextTaskName={pendingMaterialCheck.nextTaskName} onSave={saveMaterialCheck} />
      )}
    </>
  );
}
