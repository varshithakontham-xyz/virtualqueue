export const SERVICES = [
  { id: 'consultation', name: 'General consultation', desk: 'Desk 1', location: 'Main Government Service Office', minutes: 15, open: true, capacity: 50, opensAt: '09:00', closesAt: '17:00' },
  { id: 'specialist', name: 'Specialist checkup', desk: 'Desk 2', location: 'Main Government Service Office', minutes: 20, open: true, capacity: 50, opensAt: '09:00', closesAt: '17:00' },
  { id: 'pharmacy', name: 'Pharmacy', desk: 'Counter A', location: 'Main Government Service Office', minutes: 5, open: true, capacity: 50, opensAt: '09:00', closesAt: '17:00' },
];
export const findService = (id) => SERVICES.find((s) => s.id === id);
export const today = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(date);
export const estimateTime = (ahead, minutes, now = new Date()) => new Date(now.getTime() + ahead * minutes * 60000);
export const travelBufferMinutes = (() => {
  const value = Number(process.env.VQUEUE_TRAVEL_BUFFER_MINUTES ?? 15);
  return Number.isInteger(value) && value >= 0 && value <= 180 ? value : 15;
})();
export function arrivalRecommendation(ahead, averageMinutes, bufferMinutes = travelBufferMinutes, now = new Date()) {
  if (!Number.isFinite(ahead) || ahead < 0 || !Number.isFinite(averageMinutes) || averageMinutes <= 0) return null;
  return new Date(now.getTime() + Math.max(0, ahead * averageMinutes - bufferMinutes) * 60000);
}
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
  if (priority !== undefined && typeof priority !== 'boolean') return 'Priority must be true or false.';
  if (priority && !/^\d{12}$/.test(String(utr ?? ''))) return 'Priority tokens need a 12-digit UTR.';
  if (!priority && utr) return 'A UTR is only accepted with a priority request.';
  return null;
}
