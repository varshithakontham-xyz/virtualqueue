export const SERVICES = [
  { id: 'consultation', name: 'General consultation', desk: 'Desk 1', minutes: 15 },
  { id: 'specialist', name: 'Specialist checkup', desk: 'Desk 2', minutes: 20 },
  { id: 'pharmacy', name: 'Pharmacy', desk: 'Counter A', minutes: 5 },
];
export const findService = (id) => SERVICES.find((s) => s.id === id);
export const today = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(date);
export const estimateTime = (ahead, minutes, now = new Date()) => new Date(now.getTime() + ahead * minutes * 60000);
export const fail = (status, message) => Object.assign(new Error(message), { status });

export function validateRegister({ name, email, phone, password } = {}) {
  if (typeof name !== 'string' || name.trim().length < 2) return 'Enter your name.';
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) return 'Enter a valid email.';
  if (!/^[6-9]\d{9}$/.test(String(phone))) return 'Enter a 10-digit mobile number.';
  if (typeof password !== 'string' || password.length < 8) return 'Use a password of at least 8 characters.';
  return null;
}
export function validateJoin({ serviceId, priority, utr } = {}) {
  if (!findService(serviceId)) return 'Choose a service.';
  if (priority && !/^\d{12}$/.test(String(utr))) return 'Priority tokens need a 12-digit UTR.';
  return null;
}
