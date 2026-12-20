import { useState } from "react";
import { money, formatDate, paymentLabel, statuses } from "./data";

export default function Records({ view, rows, edit }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const clients = view === "Clients";
  const payments = view === "Payments";
  const type = clients ? "client" : "project";
  const options = clients ? ["Active", "Inactive"] :
    payments ? ["Paid", "Partial", "Unpaid", "No charge"] : statuses;
  const columns = clients ? ["Name", "Company", "Phone", "Status"] :
    payments ? ["Project", "Budget", "Received", "Outstanding", "Status"] :
    ["Project", "Deadline", "Progress", "Status"];
  const matches = rows.filter(row => {
    const text = clients ? [row.name, row.company, row.email, row.phone] :
      [row.title, row.client?.name, row.client?.company];
    const status = payments ? paymentLabel(row) : row.status;
    return (!filter || status === filter) &&
      text.join(" ").toLowerCase().includes(search.trim().toLowerCase());
  });

  return (
    <section className="cf-card">
      <div className="cf-tools">
        <input type="search" aria-label="Search" value={search}
          placeholder={clients ? "Search clients" : "Search projects or clients"}
          onChange={e => setSearch(e.target.value)}/>
        <select value={filter} aria-label="Status" onChange={e => setFilter(e.target.value)}>
          <option value="">All statuses</option>
          {options.map(value => <option key={value}>{value}</option>)}
        </select>
        <p>{matches.length} of {rows.length}</p>
      </div>
      {!matches.length ? <p>{rows.length ? "No matching records." :
        clients ? "Select New client to add your first client." :
        "Create a project to see it here."}</p> :
      <div className="cf-scroll"><table>
        <thead><tr>{columns.map(c => <th key={c}>{c}</th>)}<th>Actions</th></tr></thead>
        <tbody>{matches.map(row => (
          <tr key={row._id}>
            <td><strong>{clients ? row.name : row.title}</strong>
              <p>{clients ? row.email : row.client?.name || "Unavailable"}</p></td>
            {clients ? <><td>{row.company || "—"}</td><td>{row.phone}</td></> :
              payments ? <><td>{money(row.budget)}</td><td>{money(row.paidAmount)}</td>
                <td>{money(row.budget - row.paidAmount)}</td></> :
              <><td>{formatDate(row.deadline)}</td><td>{row.progress}%</td></>}
            <td>{payments ? paymentLabel(row) : row.status}</td>
            <td>
              <button className="cf-link" onClick={() => edit({ type, row })}>
                {payments ? "Edit project" : "Edit"}
              </button>
              {!payments && <button className="cf-link danger"
                onClick={() => edit({ type, row, removing: true })}>Delete</button>}
            </td>
          </tr>
        ))}</tbody>
      </table></div>}
    </section>
  );
}
