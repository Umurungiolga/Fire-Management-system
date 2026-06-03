export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—');

export const statusTone = {
  active: 'green', maintenance: 'amber', expired: 'red', decommissioned: 'gray',
  scheduled: 'blue', completed: 'green', overdue: 'red', cancelled: 'gray',
};

export const typeLabel = { water: 'Water', co2: 'CO2', foam: 'Foam', dry_chemical: 'Dry Chemical' };

export const daysUntil = (d) => Math.ceil((new Date(d) - new Date()) / 86400000);
