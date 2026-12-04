export const VENDOR_SECTION_IDS = ['overview','profile','listings','domain','orders','requests','availability','messages','reviews'];

export function selectVendorSection(value) {
  return typeof value === 'string' && VENDOR_SECTION_IDS.includes(value) ? value : 'overview';
}
// Only accept a selection from the caller's already-authorized store list.
export function selectOwnedStore(stores, requestedId) {
  return stores.find(store => store.id === requestedId) || stores[0] || null;
}
export function vendorUrl(store, section = 'overview') {
  const query = new URLSearchParams();
  if (store) query.set('store', store);
  if (section !== 'overview') query.set('section', section);
  const result = query.toString();
  return `/vendor${result ? `?${result}` : ''}`;
}
