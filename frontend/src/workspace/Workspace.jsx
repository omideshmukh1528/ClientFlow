import { useEffect, useState } from "react";
import { Layers, LayoutDashboard, Users, FolderOpen, Wallet, LogOut, RefreshCw, Plus } from "lucide-react";
import api from "../services/api";
import Overview from "./Overview";
import Records from "./Records";
import Editor from "./Editor";
import { getAll } from "./data";
import "./workspace.css";

const navigation = [
  ["Overview", LayoutDashboard], ["Clients", Users],
  ["Projects", FolderOpen], ["Payments", Wallet]
];

export default function Workspace({ user, logout }) {
  const [view, setView] = useState("Overview");
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const [editor, setEditor] = useState(null);
  const key = view + revision;
  const current = result?.key === key ? result : null;

  function refresh() {
    setRevision(n => n + 1);
  }

  function navigate(page) {
    setView(page);
    refresh();
  }

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        let data;
        if (view === "Overview") {
          const response = await api.get("/dashboard", { signal });
          data = response.data;
          if (!data?.finance || !data.clients || !data.projects ||
              !Array.isArray(data.recentProjects)) throw new Error("Unexpected dashboard");
        } else {
          data = await getAll(api, view === "Clients" ? "/clients" : "/projects", signal);
        }
        if (!signal.aborted) setResult({ key, data });
      } catch (error) {
        if (signal.aborted) return;
        if (error.response?.status === 401) return;
        setResult({ key, error: "Could not load this page. Check the API connection and try again." });
      }
    }
    load();
    return () => controller.abort();
  }, [key, view]);

  const type = view === "Clients" ? "client" : "project";
  const initials = user.name.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();

  return (
    <div className="cf">
      <aside>
        <div className="cf-brand"><Layers size={34} /> ClientFlow</div>
        <nav aria-label="Workspace">
          {navigation.map(([page, Icon]) => (
            <button key={page} aria-current={view === page ? "page" : undefined}
              onClick={() => navigate(page)}><Icon size={18}/>{page}</button>
          ))}
        </nav>
        <div className="cf-account">
          <span>{initials}</span><strong>{user.name}</strong>
          <button onClick={logout} title="Sign out" aria-label="Sign out"><LogOut size={18}/></button>
        </div>
      </aside>
      <main>
        <header>
          <div>
            <h1>{view}</h1>
            <p>{view === "Overview" ? "Welcome back, " + user.name :
              view === "Payments" ? "Amounts recorded on your projects" : "Your workspace"}</p>
          </div>
          <div className="cf-actions">
            <button className="cf-btn" title="Refresh data" aria-label="Refresh data" onClick={refresh}>
              <RefreshCw size={17}/>
            </button>
            {view !== "Payments" &&
              <button className="cf-btn primary" onClick={() => setEditor({ type })}>
                <Plus size={18}/> New {type}
              </button>}
          </div>
        </header>
        {!current ? <p role="status">Loading {view.toLowerCase()}…</p> :
          current.error ? <div className="cf-card" role="alert">{current.error}
            <button className="cf-link" onClick={refresh}>Retry</button></div> :
          view === "Overview" ? <Overview data={current.data} navigate={navigate}/> :
          <Records key={view} view={view} rows={current.data} edit={setEditor} />}
      </main>
      {editor && <Editor {...editor} close={() => setEditor(null)}
        addClient={() => { setView("Clients"); setEditor({ type: "client" }); }}
        saved={() => { setEditor(null); refresh(); }} key={editor.type} />}
    </div>
  );
}
