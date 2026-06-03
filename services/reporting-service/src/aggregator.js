const { request } = require('@twz/common');
const config = require('./config');

// Pulls live data from the extinguisher & inspection services (forwarding JWT).
async function gather(token) {
  const [extStats, inspStats, maintStats, expiringList] = await Promise.all([
    request(config.extinguisherUrl, '/extinguishers/stats', { token }).then((r) => r.data),
    request(config.inspectionUrl, '/inspections/stats', { token }).then((r) => r.data),
    request(config.inspectionUrl, '/maintenance/stats', { token }).then((r) => r.data),
    request(config.extinguisherUrl, '/extinguishers', { token, query: { limit: 100, sort: 'expiry_date', order: 'asc' } }).then((r) => r.data),
  ]);
  return { extStats, inspStats, maintStats, expiringList };
}

function buildSummary({ extStats, inspStats, maintStats, expiringList }) {
  const today = new Date();
  const in30 = new Date(today.getTime() + 30 * 86400000);
  const expired = expiringList.filter((e) => new Date(e.expiryDate) < today);
  const upcoming = expiringList.filter((e) => {
    const d = new Date(e.expiryDate);
    return d >= today && d <= in30;
  });
  const compliant = extStats.total - expired.length;
  const complianceRate = extStats.total ? Math.round((compliant / extStats.total) * 100) : 100;

  return {
    inventory: {
      total: extStats.total,
      active: extStats.active,
      maintenance: extStats.maintenance,
      expired: extStats.expired,
      byType: extStats.byType,
    },
    inspections: inspStats,
    maintenance: { total: maintStats.total, recent: maintStats.recent, frequency: maintStats.frequency },
    compliance: {
      expiredCount: expired.length,
      upcomingExpirationCount: upcoming.length,
      compliantCount: compliant,
      complianceRate,
      expired: expired.slice(0, 50),
      upcoming: upcoming.slice(0, 50),
    },
  };
}

module.exports = { gather, buildSummary };
