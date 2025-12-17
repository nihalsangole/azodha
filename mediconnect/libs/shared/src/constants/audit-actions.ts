export const AUDIT_ACTIONS = {
  // Authentication
  USER_LOGIN: 'user.login',
  USER_LOGOUT: 'user.logout',
  USER_REGISTER: 'user.register',
  PASSWORD_CHANGE: 'user.password_change',
  PASSWORD_RESET: 'user.password_reset',

  // Patient Operations
  PATIENT_CREATE: 'patient.create',
  PATIENT_UPDATE: 'patient.update',
  PATIENT_VIEW: 'patient.view',
  PATIENT_DELETE: 'patient.delete',

  // Doctor Operations
  DOCTOR_CREATE: 'doctor.create',
  DOCTOR_UPDATE: 'doctor.update',
  DOCTOR_VIEW: 'doctor.view',
  DOCTOR_DELETE: 'doctor.delete',

  // Appointment Operations
  APPOINTMENT_CREATE: 'appointment.create',
  APPOINTMENT_UPDATE: 'appointment.update',
  APPOINTMENT_VIEW: 'appointment.view',
  APPOINTMENT_CANCEL: 'appointment.cancel',
  APPOINTMENT_COMPLETE: 'appointment.complete',

  // Notes Operations (PHI Sensitive)
  NOTE_CREATE: 'note.create',
  NOTE_UPDATE: 'note.update',
  NOTE_VIEW: 'note.view',
  NOTE_DELETE: 'note.delete',

  // Insurance Operations
  INSURANCE_CHECK: 'insurance.eligibility_check',
} as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS];

