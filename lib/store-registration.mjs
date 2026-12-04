export const REGISTRATION_OPTIONS = [
  { value: 'registered', label: 'Registered with a state or local agency' },
  { value: 'unregistered', label: 'Not registered' },
  { value: 'unsure', label: 'Not sure' },
];
export function validRegistration(value) {
  return REGISTRATION_OPTIONS.some(option => option.value === value);
}
export function registrationLabel(value) {
  return REGISTRATION_OPTIONS.find(option => option.value === value)?.label || 'Not provided';
}
export function showOpenShop(user) {
  return !user?.hasStore;
}
