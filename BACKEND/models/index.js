const mongoose = require('mongoose');

// ─── USER (PATIENT) SCHEMA ───────────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true, trim: true },
  name:  { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  otp:      { code: String, expiresAt: Date },
  isVerified: { type: Boolean, default: false },
  role: { type: String, default: 'patient' },
}, { timestamps: true });

// ─── SCHEDULE SUB-SCHEMA ─────────────────────────────────────────────────────
const scheduleSchema = new mongoose.Schema({
  day:       { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'] },
  startTime: { type: String }, // e.g. "09:00"
  endTime:   { type: String }, // e.g. "13:00"
  slotDurationMinutes: { type: Number, default: 15 },
  maxPatients: { type: Number, default: 20 },
}, { _id: false });

// ─── DOCTOR SCHEMA ───────────────────────────────────────────────────────────
const doctorSchema = new mongoose.Schema({
  // Auth
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone:    { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },           // bcrypt hashed

  // Profile
  name:      { type: String, required: true, trim: true },
  age:       { type: Number, min: 20, max: 90 },
  gender:    { type: String, enum: ['Male', 'Female', 'Other'] },
  specialty: { type: String, required: true, trim: true }, // e.g. "Cardiologist"
  bio:       { type: String, maxlength: 500 },
  avatar:    { type: String }, // URL

  // Schedule: array of working day slots
  schedule: [scheduleSchema],

  // Chamber / clinic location
  chamber: {
    name:    String,
    address: String,
    city:    String,
  },

  isProfileComplete: { type: Boolean, default: false },
  isActive:          { type: Boolean, default: true },
  rating:            { type: Number, default: 0, min: 0, max: 5 },
}, { timestamps: true });

// ─── APPOINTMENT SCHEMA ──────────────────────────────────────────────────────
const patientInfoSchema = new mongoose.Schema({
  name:         { type: String, required: true },
  age:          { type: Number, required: true },
  gender:       { type: String, enum: ['Male', 'Female', 'Other'] },
  phone:        { type: String },
  relation:     { type: String, enum: ['self', 'child', 'parent', 'guardian', 'other'], default: 'self' },
  symptoms:     { type: String, maxlength: 500 },
}, { _id: false });

const appointmentSchema = new mongoose.Schema({
  doctor:  { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },

  // The actual person being examined (may differ from the booking user)
  patientInfo: { type: patientInfoSchema, required: true },

  // Scheduling
  appointmentDate: { type: Date, required: true },
  dayOfWeek:       { type: String }, // pre-computed, e.g. "Monday"
  timeSlot:        { type: String, required: true }, // "09:30"

  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending',
  },

  serialNumber: { type: Number }, // queue position for that day

  smsSentToDoctor: { type: Boolean, default: false },
  notes:           { type: String },
}, { timestamps: true });

// Prevent double-booking the same slot with same doctor
appointmentSchema.index({ doctor: 1, appointmentDate: 1, timeSlot: 1 }, { unique: true });

module.exports = {
  User:        mongoose.model('User',        userSchema),
  Doctor:      mongoose.model('Doctor',      doctorSchema),
  Appointment: mongoose.model('Appointment', appointmentSchema),
};