const PDFDocument = require('pdfkit');

/** Converts an array of flat objects into CSV text. */
function toCSV(rows) {
  if (!rows || !rows.length) return '';
  const headers = Object.keys(rows[0]);
  const escape = (v) => {
    if (v === null || v === undefined) return '';
    const s = String(v).replace(/"/g, '""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  return [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n');
}

/** Streams a formatted PDF report to the HTTP response. */
function writePDF(res, summary, title = 'Fire Extinguisher Management Report') {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(res);

  doc.fontSize(20).fillColor('#b91c1c').text('TZW LTD', { align: 'center' });
  doc.fontSize(14).fillColor('#111').text(title, { align: 'center' });
  doc.moveDown(0.5).fontSize(9).fillColor('#666').text(`Generated: ${new Date().toISOString()}`, { align: 'center' });
  doc.moveDown();

  const section = (heading) => doc.moveDown(0.6).fontSize(13).fillColor('#b91c1c').text(heading).fillColor('#111').fontSize(10);
  const line = (label, value) => doc.text(`${label}: ${value}`);

  section('Inventory Summary');
  line('Total Extinguishers', summary.inventory.total);
  line('Active', summary.inventory.active);
  line('In Maintenance', summary.inventory.maintenance);
  line('Expired', summary.inventory.expired);
  (summary.inventory.byType || []).forEach((t) => line(`  ${t.type}`, t.count));

  section('Inspection Summary');
  line('Total', summary.inspections.total);
  line('Pending', summary.inspections.pending);
  line('Completed', summary.inspections.completed);
  line('Overdue', summary.inspections.overdue);

  section('Compliance');
  line('Compliance Rate', `${summary.compliance.complianceRate}%`);
  line('Expired', summary.compliance.expiredCount);
  line('Upcoming Expirations (30 days)', summary.compliance.upcomingExpirationCount);

  section('Maintenance');
  line('Total Maintenance Records', summary.maintenance.total);
  (summary.maintenance.recent || []).slice(0, 8).forEach((m) =>
    doc.text(`  ${m.maintenanceDate?.toString().slice(0, 10) || ''} - ${m.extinguisherSerial || ''}: ${m.actionTaken}`)
  );

  doc.moveDown(2).fontSize(8).fillColor('#999').text('TZW LTD Fire Extinguisher Management System — Confidential', { align: 'center' });
  doc.end();
}

module.exports = { toCSV, writePDF };
