import { Users, FolderOpen, CircleCheck, Wallet } from "lucide-react";
import { money, formatDate, statuses } from "./data";

export default function Overview({ data, navigate }) {
  const { clients, projects, finance, recentProjects } = data;
  const cards = [
    ["Clients", clients.total, Users, "Clients"],
    ["In progress", projects.inProgress, FolderOpen, "Projects"],
    ["Completed", projects.completed, CircleCheck, "Projects"],
    ["Total budget", money(finance.totalBudget), Wallet, "Payments"]
  ];
  const counts = [projects.pending, projects.inProgress, projects.completed, projects.onHold];

  return (
    <>
      <div className="cf-metrics">
        {cards.map(([label, value, Icon, page]) => (
          <button key={label} className="cf-card" onClick={() => navigate(page)}>
            <Icon size={18}/>{label}<strong>{value}</strong>
          </button>
        ))}
      </div>
      <div className="cf-charts">
        <section className="cf-card">
          <h2>Payment overview</h2>
          <div className="cf-finance">
            <div className="cf-ring" style={{ "--paid": finance.paymentPercentage + "%" }}>
              <b>{finance.totalBudget ? finance.paymentPercentage + "%" : "—"}</b>
            </div>
            <div>
              <p>Received</p><strong>{money(finance.totalReceived)}</strong>
              <p>Outstanding</p><strong>{money(finance.pendingAmount)}</strong>
            </div>
          </div>
        </section>
        <section className="cf-card">
          <h2>Project status <small>{projects.total} total</small></h2>
          {statuses.map((status, i) => (
            <div className="cf-bar" key={status}>
              {status}<progress aria-label={status} value={counts[i]} max={projects.total || 1}/>
              <b>{counts[i]}</b>
            </div>
          ))}
          <p>{projects.overdue} overdue · {projects.averageProgress}% average progress</p>
        </section>
      </div>
      <section className="cf-card">
        <h2>Recent projects <button className="cf-link" onClick={() => navigate("Projects")}>View all →</button></h2>
        {recentProjects.length === 0 ? (
          <p>No projects yet. <button className="cf-link" onClick={() => navigate(clients.total ? "Projects" : "Clients")}>
            {clients.total ? "Go to projects" : "Start with a client"} →
          </button></p>
        ) : <div className="cf-scroll"><table>
          <thead><tr><th>Project</th><th>Client</th><th>Deadline</th><th>Progress</th><th>Outstanding</th></tr></thead>
          <tbody>{recentProjects.map(item => <tr key={item._id}>
            <td><strong>{item.title}</strong><p>{item.status}</p></td>
            <td>{item.client?.name || "Unavailable"}</td>
            <td>{formatDate(item.deadline)}</td>
            <td>{item.progress}%</td>
            <td>{money(item.budget - item.paidAmount)}</td>
          </tr>)}</tbody>
        </table></div>}
      </section>
    </>
  );
}
