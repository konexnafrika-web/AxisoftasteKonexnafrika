export default function VerificationFields({ value = null }) {
  const year = new Date().getUTCFullYear();
  return <>
    <h3>Business ownership and activity</h3>
    <p>This information is private to you and the review team. Your answers are self-reported; our team will check them before deciding on your storefront. Please do not enter SSNs, EINs, identity documents, banking details or other sensitive numbers.</p>
    <div className="field"><label htmlFor="applicantName">Your name *</label><input id="applicantName" className="input" name="applicantName" defaultValue={value?.applicant_name || ''} maxLength={160} required/></div>
    <div className="field"><label htmlFor="relationship">Your relationship to the business *</label><select id="relationship" className="select" name="relationship" defaultValue={value?.relationship || ''} required><option value="" disabled>Choose one</option><option value="owner">Owner</option><option value="authorized_representative">Authorized representative</option></select></div>
    <div className="field"><label htmlFor="startedYear">Year the business began operating *</label><input id="startedYear" className="input" name="startedYear" type="number" min="1900" max={year} step="1" defaultValue={value?.started_year || ''} required/><p className="muted">Tell us when it began operating, not when it was registered.</p></div>
    <div className="field"><label htmlFor="evidenceDescription">How can our team check the business is operating and your connection to it? *</label><textarea id="evidenceDescription" name="evidenceDescription" className="textarea" minLength={10} maxLength={1000} defaultValue={value?.evidence_description || ''} required/><p className="muted">For example, describe a public business website, state registry record, or how we can contact the business independently. An unregistered business can provide another way to check. Do not paste sensitive documents or numbers.</p></div>
    <div className="field"><label htmlFor="evidenceUrl">Public business or registry page (optional)</label><input id="evidenceUrl" name="evidenceUrl" className="input" type="url" maxLength={500} defaultValue={value?.evidence_url || ''} placeholder="https://"/></div>
    <div className="field"><label><input type="checkbox" name="attested" required/> I confirm this business is currently operating, and I own it or am authorized to represent it.</label></div>
    <p className="muted">We may request more information. Upload one redacted proof-of-location document separately in your store profile. Do not include identity documents or sensitive numbers in these fields.</p>
  </>;
}
