import React, { useState, useEffect } from "react";
import {
  Bdi, ObraMeta, ObraData, ObraEntry, todayISO, DEFAULT_TECHNICAL_DOCUMENTS
} from "./types";
import { ObraSelector } from "./components/ObraSelector";
import { Workspace } from "./components/Workspace";
import { 
  loginUser, registerUser, getSession, logoutUser, 
  getObras, createObra as createRemoteObra, deleteObra as deleteRemoteObra,
  getObraData, saveObraData, NetlifyProfile, ObraItem,
} from "./lib/netlifyClient";
import { LogOut, Key, User, ShieldAlert, Cloud, Eye, EyeOff } from "lucide-react";

const DEFAULT_BDI: Bdi = {
  items: [
    { id: "ac", label: "Administração Central (AC)", pct: 4, role: "additive" },
    { id: "sg", label: "Seguros e Garantias (SG)", pct: 0.8, role: "additive" },
    { id: "r", label: "Riscos (R)", pct: 1.27, role: "additive" },
    { id: "df", label: "Despesas Financeiras (DF)", pct: 1.23, role: "additive" },
    { id: "l", label: "Lucro (L)", pct: 7, role: "lucro" },
    { id: "t", label: "Tributos (ISS, PIS, COFINS, CPRB)", pct: 6.65, role: "tributos" },
  ],
};

function emptyObraData(meta: ObraMeta): ObraData {
  return {
    services: [],
    empreitas: [],
    schedule: [],
    materials: [],
    bdi: DEFAULT_BDI,
    meta,
    takeoffs: [],
    materialChecks: [],
    technicalDocuments: DEFAULT_TECHNICAL_DOCUMENTS,
    engineerCalculations: [],
  };
}

function normalizeObraData(data: ObraData): ObraData {
  return {
    ...data,
    takeoffs: data.takeoffs || [],
    materialChecks: data.materialChecks || [],
    technicalDocuments: data.technicalDocuments || DEFAULT_TECHNICAL_DOCUMENTS,
    engineerCalculations: data.engineerCalculations || [],
  };
}

export default function App() {
  const [view, setView] = useState<"loading" | "login" | "selector" | "workspace">("loading");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [user, setUser] = useState<NetlifyProfile | null>(null);
  
  // Auth Form Fields
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // App States
  const [obraList, setObraList] = useState<ObraEntry[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [data, setData] = useState<ObraData | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Load active session on mount
  useEffect(() => {
    (async () => {
      try {
        const session = await getSession();
        if (session) {
          setUser(session);
          const list = await getObras(session.id);
          setObraList(mapObraItems(list));
          setView("selector");
        } else {
          setView("login");
        }
      } catch (e) {
        console.error("Failed to load session", e);
        setView("login");
      }
    })();
  }, []);

  // Map database schema list items to project listings
  const mapObraItems = (items: ObraItem[]): ObraEntry[] => {
    return items.map(item => ({
      id: item.id,
      projectName: item.project_name,
      client: item.client,
      address: item.address,
      projectStart: item.project_start,
      createdAt: item.created_at || ""
    }));
  };

  // Auth Submit Handlers
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg("Por favor, preencha todos os campos de login.");
      return;
    }
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      if (authMode === "login") {
        const { user: profile, error } = await loginUser(username, password);
        if (error) {
          setErrorMsg(error);
        } else if (profile) {
          setUser(profile);
          const list = await getObras(profile.id);
          setObraList(mapObraItems(list));
          setView("selector");
          setUsername("");
          setPassword("");
        }
      } else {
        const { user: profile, error } = await registerUser(username, password);
        if (error) {
          setErrorMsg(error);
        } else if (profile) {
          setUser(profile);
          const list = await getObras(profile.id);
          setObraList(mapObraItems(list));
          setView("selector");
          setUsername("");
          setPassword("");
          alert("Cadastro efetuado com sucesso!");
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Erro de conexão com o banco de dados.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    setObraList([]);
    setCurrentId(null);
    setData(null);
    setView("login");
  };

  // Load a single project from Netlify Database
  const openObra = async (id: string) => {
    if (!user) return;
    setView("loading");
    try {
      const detail = await getObraData(user.id, id);
      if (detail) {
        setData(normalizeObraData(detail));
      } else {
        const fallback = emptyObraData({
          projectName: "Nova Obra",
          client: "",
          address: "",
          projectStart: todayISO()
        });
        setData(fallback);
      }
      setCurrentId(id);
      setView("workspace");
    } catch (err) {
      console.error(err);
      alert("Erro ao carregar detalhes da obra do banco de dados.");
      setView("selector");
    }
  };

  const backToSelector = () => {
    setView("selector");
    setCurrentId(null);
    setData(null);
  };

  // Create project in Netlify Database
  const createObra = async (form: { projectName: string; client: string; address: string; projectStart: string }) => {
    if (!user) return;
    setView("loading");
    try {
      const meta = {
        projectName: form.projectName,
        client: form.client,
        address: form.address,
        projectStart: form.projectStart || todayISO()
      };
      const newProject = await createRemoteObra(
        user.id,
        form.projectName,
        form.client,
        form.address,
        form.projectStart || todayISO()
      );

      // Save initial blank detailed data
      await saveObraData(
        user.id,
        newProject.id,
        meta,
        [],
        [],
        [],
        [],
        DEFAULT_BDI,
        [],
        [],
        DEFAULT_TECHNICAL_DOCUMENTS,
        [],
      );

      const list = await getObras(user.id);
      setObraList(mapObraItems(list));

      setData(emptyObraData(meta));
      setCurrentId(newProject.id);
      setView("workspace");
    } catch (err: any) {
      alert("Erro ao criar obra: " + err.message);
      setView("selector");
    }
  };

  // Remove project from database
  const removeObra = async (id: string) => {
    if (!user) return;
    const confirmed = window.confirm("Deseja realmente excluir este projeto e todos os seus dados permanentemente?");
    if (!confirmed) return;

    try {
      await deleteRemoteObra(user.id, id);
      const list = await getObras(user.id);
      setObraList(mapObraItems(list));
    } catch (err: any) {
      alert("Erro ao excluir obra: " + err.message);
    }
  };

  // Auto-save debounced watcher state to Netlify Database
  useEffect(() => {
    if (view !== "workspace" || !currentId || !data || !user) return;

    const timer = setTimeout(async () => {
      setIsSaving(true);
      try {
        await saveObraData(
          user.id,
          currentId,
          data.meta,
          data.services,
          data.empreitas,
          data.schedule,
          data.materials,
          data.bdi,
          data.takeoffs || [],
          data.materialChecks || [],
          data.technicalDocuments || DEFAULT_TECHNICAL_DOCUMENTS,
          data.engineerCalculations || [],
        );
      } catch (err) {
        console.error("Database sync failed:", err);
      } finally {
        setIsSaving(false);
      }
    }, 800); // 800ms debounce of inputs

    return () => clearTimeout(timer);
  }, [data, view, currentId, user]);

  const updateField = <K extends keyof ObraData>(field: K) => {
    return (updater: React.SetStateAction<ObraData[K]>) => {
      setData((d) => {
        if (!d) return null;
        const nextValue = typeof updater === "function"
          ? (updater as (prev: ObraData[K]) => ObraData[K])(d[field])
          : updater;
        return { ...d, [field]: nextValue };
      });
    };
  };

  const saveImmediately = async (nextData: ObraData) => {
    if (!currentId || !user) return;
    setData(nextData);
    setIsSaving(true);
    try {
      await saveObraData(
        user.id,
        currentId,
        nextData.meta,
        nextData.services,
        nextData.empreitas,
        nextData.schedule,
        nextData.materials,
        nextData.bdi,
        nextData.takeoffs || [],
        nextData.materialChecks || [],
        nextData.technicalDocuments || DEFAULT_TECHNICAL_DOCUMENTS,
        nextData.engineerCalculations || [],
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="app-root">
      {/* Real-time sync status line */}
      {view === "workspace" && isSaving && (
        <div 
          style={{ 
            position: "fixed", 
            bottom: "16px", 
            right: "16px", 
            background: "rgba(10, 10, 12, 0.9)", 
            color: "var(--amber)", 
            padding: "8px 16px", 
            borderRadius: "10px", 
            zIndex: 9999, 
            fontSize: "12px", 
            fontWeight: 600,
            display: "flex", 
            alignItems: "center", 
            gap: 8,
            boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
            border: "1px solid var(--amber)"
          }}
        >
          <div className="spin" style={{ width: 12, height: 12, border: "2px solid var(--amber)", borderTopColor: "transparent", borderRadius: "50%" }}></div>
          Salvando na nuvem...
        </div>
      )}

      {view === "loading" && (
        <div style={{ display: "flex", flexDirection: "column", height: "100vh", alignItems: "center", justifyContent: "center", background: "#060608", gap: 16 }}>
          <div className="spin" style={{ width: "30px", height: "30px", border: "3px solid var(--navy)", borderTopColor: "transparent", borderRadius: "50%" }}></div>
          <span className="muted" style={{ fontWeight: 600 }}>Sincronizando seus dados...</span>
        </div>
      )}

      {/* GORGEOUS BENTO BRANDED LOGIN SCREEN */}
      {view === "login" && (
        <div style={{ display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", background: "#060608", padding: "20px" }}>
          <div style={{ width: "100%", maxWidth: "460px", display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Header Brand */}
            <div style={{ textAlign: "center", marginBottom: 10 }}>
              <div style={{ display: "inline-flex", width: "48px", height: "48px", borderRadius: "50%", background: "var(--navy)", alignItems: "center", justifyContent: "center", color: "#FFF", fontWeight: 800, fontSize: "20px", marginBottom: 12, border: "1px solid rgba(255,255,255,0.15)" }}>
                MR
              </div>
              <h1 style={{ fontSize: "24px", fontWeight: 800, color: "#FFFFFF", margin: 0, letterSpacing: "0.08em" }}>
                MATOS RIBEIRO
              </h1>
              <p style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.2em", color: "#94A3B8", margin: "4px 0 0 0", fontWeight: 700 }}>
                EMPREENDIMENTOS • GESTÃO
              </p>
            </div>

            {/* Main Login Panel */}
            <div className="panel" style={{ borderRadius: "24px", padding: "28px" }}>
              <div style={{ display: "flex", borderBottom: "1px solid var(--line)", paddingBottom: 16, marginBottom: 20, gap: 16 }}>
                <button 
                  onClick={() => { setAuthMode("login"); setErrorMsg(""); }}
                  style={{ flex: 1, padding: "8px 0", background: "transparent", border: "none", color: authMode === "login" ? "#FFF" : "#64748B", fontWeight: 700, fontSize: "15px", cursor: "pointer", borderBottom: authMode === "login" ? "2px solid var(--amber)" : "none", transition: "all 0.15s" }}
                >
                  Entrar
                </button>
                <button 
                  onClick={() => { setAuthMode("register"); setErrorMsg(""); }}
                  style={{ flex: 1, padding: "8px 0", background: "transparent", border: "none", color: authMode === "register" ? "#FFF" : "#64748B", fontWeight: 700, fontSize: "15px", cursor: "pointer", borderBottom: authMode === "register" ? "2px solid var(--amber)" : "none", transition: "all 0.15s" }}
                >
                  Criar Conta
                </button>
              </div>

              {errorMsg && (
                <div style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", color: "#FCA5A5", padding: "10px 14px", borderRadius: "12px", fontSize: "12.5px", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                  <ShieldAlert size={16} style={{ flexShrink: 0 }} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div className="form-field">
                  <label style={{ color: "#94A3B8", fontSize: "12px", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                    <User size={13} /> E-mail
                  </label>
                  <input 
                    type="email"
                    autoComplete="email"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="nome@empresa.com.br"
                    className="cell-input"
                    required
                    style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }}
                  />
                </div>

                <div className="form-field">
                  <label style={{ color: "#94A3B8", fontSize: "12px", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                    <Key size={13} /> Senha do Sistema
                  </label>
                  <div style={{ position: "relative" }}>
                    <input 
                      type={showPassword ? "text" : "password"}
                      autoComplete={authMode === "login" ? "current-password" : "new-password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="cell-input"
                      required
                      style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)", paddingRight: "40px" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                      style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#64748B", cursor: "pointer" }}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="btn-primary" 
                  disabled={isSubmitting}
                  style={{ width: "100%", justifyContent: "center", padding: "12px", borderRadius: "14px", fontSize: "14px", fontWeight: 700, marginTop: 10 }}
                >
                  {isSubmitting ? "Autenticando..." : authMode === "login" ? "Entrar no Sistema" : "Registrar Nova Conta"}
                </button>
              </form>
            </div>

            <div className="panel" style={{ padding: "18px", borderRadius: "18px", background: "rgba(10, 10, 12, 0.4)", border: "1px solid var(--line)" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <Cloud size={18} style={{ color: "#34D399", flexShrink: 0 }} />
                <div style={{ fontSize: "12.5px" }}>
                  <span style={{ color: "#FFF", fontWeight: 700 }}>Dados protegidos na Netlify</span>
                  <span className="muted block" style={{ marginTop: 2, fontSize: "11px", lineHeight: 1.4 }}>
                    Suas obras ficam vinculadas à sua conta e são salvas automaticamente na nuvem.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE APP VIEWS */}
      {view === "selector" && user && (
        <div style={{ position: "relative" }}>
          {/* Top user profile bar */}
          <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: "960px", margin: "16px auto 0 auto", padding: "0 24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.02)", padding: "6px 12px", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <User size={14} className="text-indigo-400" />
              <span className="muted small" style={{ fontWeight: 600 }}>Logado como: <strong style={{ color: "#FFF" }}>{user.username}</strong></span>
            </div>
            <button className="btn-ghost" onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "12.5px", padding: "6px 12px" }}>
              <LogOut size={14} /> Sair
            </button>
          </div>

          <ObraSelector
            obraList={obraList}
            onOpen={openObra}
            onCreate={createObra}
            onRemove={removeObra}
          />
        </div>
      )}

      {view === "workspace" && data && (
          <Workspace
            obraId={currentId}
            data={data}
          setServices={updateField("services")}
          setEmpreitas={updateField("empreitas")}
          setSchedule={updateField("schedule")}
          setMeta={updateField("meta")}
          setBdi={updateField("bdi")}
            setMaterials={updateField("materials")}
            setTechnicalDocuments={updateField("technicalDocuments")}
            setEngineerCalculations={updateField("engineerCalculations")}
            onImmediateSave={saveImmediately}
            onBack={backToSelector}
          isSynced={true}
        />
      )}
    </div>
  );
}
