import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import api from "../services/api";
import { getAll, formPayload, statuses } from "./data";

function Field({ label, name, value, options, ...props }) {
  return <label>{label}
    {options ? <select name={name} defaultValue={value} required>
      {options.map(item => <option key={item}>{item}</option>)}
    </select> : <input name={name} defaultValue={value ?? ""} required {...props}/>}
  </label>;
}

export default function Editor({ type, row, removing, close, saved, addClient }) {
  const project = type === "project";
  const [clients, setClients] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const dialog = useRef(null);
  const action = removing ? "Delete" : row ? "Edit" : "New";
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    if (!project || removing) return;
    const controller = new AbortController();
    getAll(api, "/clients", controller.signal).then(data => {
      if (!controller.signal.aborted) setClients(data);
    }).catch(err => {
      if (controller.signal.aborted) return;
      if (err.response?.status === 401) return;
      setError("Could not load clients. Close and try again.");
    });
    return () => controller.abort();
  }, [project, removing]);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const url = "/" + type + "s";
    try {
      if (removing) {
        await api.delete(url + "/" + row._id);
      } else {
        const data = formPayload(new FormData(event.currentTarget), project);
        if (row) await api.put(url + "/" + row._id, data);
        else await api.post(url, data);
      }
      toast.success(removing ? "Record deleted" : "Changes saved");
      saved();
    } catch (err) {
      if (err.response?.status === 401) return;
      setError(err.response?.data?.message || (err.isAxiosError ? "Unable to save. Check your connection." : err.message));
      setBusy(false);
    }
  }

  const ready = removing || !project || clients?.length > 0;
  return (
    <dialog ref={dialog} aria-labelledby="editor-heading" onCancel={e => {
      e.preventDefault();
      if (!busy) close();
    }}>
      <h2 id="editor-heading">{action} {type}</h2>
      <form onSubmit={submit}>
        {removing ? <p>Delete “{row.name || row.title}”? This cannot be undone.</p> :
        !project ? <div className="cf-fields">
          <Field label="Full name" name="name" value={row?.name} maxLength={100}/>
          <Field label="Email" name="email" type="email" value={row?.email} maxLength={254}/>
          <Field label="Phone" name="phone" type="tel" value={row?.phone}/>
          <Field label="Company (optional)" name="company" value={row?.company} required={false} maxLength={150}/>
          <Field label="Address (optional)" name="address" value={row?.address} required={false} maxLength={300}/>
          <Field label="Status" name="status" options={["Active", "Inactive"]} value={row?.status || "Active"}/>
        </div> : !clients ? (!error && <p>Loading clients…</p>) :
        !clients.length ? <p>Add a client before creating a project.
          <button type="button" className="cf-link" onClick={addClient}>New client</button></p> :
        <div className="cf-fields">
          <Field label="Project name" name="title" value={row?.title} maxLength={150}/>
          <label>Client<select name="client" required defaultValue={row?.client?._id || ""}>
            <option value="">Choose a client</option>
            {clients.map(c => <option key={c._id} value={c._id}>{c.name} · {c.email}</option>)}
          </select></label>
          <Field label="Start date" name="startDate" type="date" value={row?.startDate?.slice(0,10) || today}/>
          <Field label="Deadline" name="deadline" type="date" value={row?.deadline?.slice(0,10)}/>
          <Field label="Budget (₹)" name="budget" type="number" min="0" max="1000000000" value={row?.budget}/>
          <Field label="Total received (₹)" name="paidAmount" type="number" min="0" max="1000000000" value={row?.paidAmount ?? 0}/>
          <Field label="Status" name="status" options={statuses} value={row?.status || "Pending"}/>
          <Field label="Priority" name="priority" options={["Low","Medium","High"]} value={row?.priority || "Medium"}/>
          <Field label="Progress (%)" name="progress" type="number" min="0" max="100" value={row?.progress ?? 0}/>
          <Field label="Description (optional)" name="description" value={row?.description} maxLength={2000} required={false}/>
        </div>}
        {error && <p role="alert" className="danger">{error}</p>}
        <footer>
          <button className="cf-btn" type="button" disabled={busy} onClick={close}>Cancel</button>
          {ready && <button type="submit" disabled={busy} className={removing ? "cf-btn remove" : "cf-btn primary"}>
            {busy ? "Working…" : removing ? "Delete" : "Save"}
          </button>}
        </footer>
      </form>
    </dialog>
  );
}
