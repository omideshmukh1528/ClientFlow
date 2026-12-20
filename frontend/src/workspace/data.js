export const money = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
}).format;

export const formatDate = (date) => date
  ? new Date(date).toLocaleDateString("en-GB", {
      day: "numeric", month: "short", year: "numeric", timeZone: "UTC"
    })
  : "—";

export const statuses = ["Pending", "In Progress", "Completed", "On Hold"];

export function paymentLabel(project) {
  if (!project.budget) return "No charge";
  if (project.budget === project.paidAmount) return "Paid";
  return project.paidAmount ? "Partial" : "Unpaid";
}

// The current controllers return arrays without a total count.
export async function getAll(api, endpoint, signal) {
  const records = [];
  for (let page = 1; page <= 1000; page++) {
    const { data } = await api.get(endpoint, { params: { page, limit: 100 }, signal });
    if (!Array.isArray(data)) throw new Error("Unexpected list response");
    records.push(...data);
    if (data.length < 100) return records;
  }
  throw new Error("Too many records for this view");
}

export function formPayload(form, project) {
  const values = Object.fromEntries(form);
  for (const key of Object.keys(values)) values[key] = values[key].trim();
  const requiredText = project ? values.title : values.name;
  if (!requiredText) {
    throw new Error(project ? "Project name cannot be blank." : "Client name cannot be blank.");
  }
  if (project) {
    for (const key of ["budget", "paidAmount", "progress"]) values[key] = Number(values[key]);
    if (values.paidAmount > values.budget) throw new Error("Payment exceeds the budget.");
    if (values.startDate > values.deadline) throw new Error("Check the deadline and start date.");
  } else {
    values.phone = values.phone.replace(/[ ()-]/g, "");
    if (!/^\+?[0-9]{10,15}$/.test(values.phone)) throw new Error("Use 10–15 digits for the phone number.");
  }
  return values;
}
