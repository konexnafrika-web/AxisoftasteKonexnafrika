export function verificationDetails(fields) {
  const name = String(fields.applicantName || '').trim();
  const relationship = fields.relationship;
  const year = String(fields.startedYear || '');
  const description = String(fields.evidenceDescription || '').trim();
  const url = String(fields.evidenceUrl || '').trim();
  if (!name || name.length > 160 || !['owner', 'authorized_representative'].includes(relationship)) return null;
  if (!/^\d{4}$/.test(year) || Number(year) < 1900 || Number(year) > new Date().getUTCFullYear()) return null;
  if (description.length < 10 || description.length > 1000 || url.length > 500 || fields.attested !== 'on') return null;
  if (url) {
    try { const parsed = new URL(url); if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) return null; }
    catch { return null; }
  }
  return { applicant_name: name, relationship, started_year: Number(year), evidence_description: description, evidence_url: url, attested: true };
}
export function reviewStatusLabel(status) {
  return ({pending:'Awaiting review',info_requested:'More information requested',reviewed:'Review completed'})[status] || 'Not submitted';
}
