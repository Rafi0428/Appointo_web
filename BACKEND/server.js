/**
 * Doctor Appointment Portal — Express Backend
 * Node.js + Express + MongoDB + JWT + Twilio
 *
 * Install: npm install express mongoose bcryptjs jsonwebtoken twilio dotenv cors
 */
const dns = require('dns');

dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();
const express   = require('express');
const mongoose  = require('mongoose');
const bcrypt    = require('bcryptjs');
const jwt       = require('jsonwebtoken');
const twilio    = require('twilio');
const cors      = require('cors');

const { User, Doctor, Appointment } = require('./models');

const app = express();

// 1. Put the Security Guard at the front door FIRST
app.use(cors());

// 2. Allow JSON reading SECOND
app.use(express.json()); 

// 3. Plug in the routes LAST
app.use('/api/auth', require('./routes/authRoutes'));


// ─── DB ──────────────────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

// ─── TWILIO ──────────────────────────────────────────────────────────────────
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

async function sendSMS(to, body) {
  try {
    await twilioClient.messages.create({
      body,
      from: process.env.TWILIO_FROM_NUMBER,
      to,
    });
    console.log(`SMS sent to ${to}`);
  } catch (err) {
    console.error('SMS error:', err.message);
    // Non-fatal: booking still succeeds even if SMS fails
  }
}

// ─── AUTH MIDDLEWARE ──────────────────────────────────────────────────────────
function authMiddleware(role) {
  return (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token' });
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (role && decoded.role !== role) return res.status(403).json({ error: 'Forbidden' });
      req.user = decoded;
      next();
    } catch {
      res.status(401).json({ error: 'Invalid token' });
    }
  };
}

// ─── HELPER: generate OTP ────────────────────────────────────────────────────
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}


// ═══════════════════════════════════════════════════════════════════════════════
//  DOCTOR ROUTES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * GET /api/doctors
 * Query: ?specialty=Cardiologist&city=Dhaka&page=1&limit=20
 * Public — patient doctor discovery
 */
app.get('/api/doctors', async (req, res) => {
  try {
    const { specialty, city, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true, isProfileComplete: true };
    if (specialty) filter.specialty = { $regex: specialty, $options: 'i' };
    if (city) filter['chamber.city'] = { $regex: city, $options: 'i' };

    const skip    = (parseInt(page) - 1) * parseInt(limit);
    const doctors = await Doctor.find(filter)
      .select('-password -otp')
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Doctor.countDocuments(filter);

    res.json({ doctors, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/doctors/specialties
 * Returns list of unique specialties (for filter dropdown)
 */
app.get('/api/doctors/specialties', async (req, res) => {
  try {
    const specialties = await Doctor.distinct('specialty', { isActive: true });
    res.json(specialties.sort());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/doctors/:id
 * Full doctor profile for patient detail screen
 */
app.get('/api/doctors/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .select('-password')
      .lean();
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/doctors/profile  [Doctor auth required]
 * Body: { age, gender, specialty, bio, schedule, chamber }
 * Full profile setup / update
 */
app.put('/api/doctors/profile', authMiddleware('doctor'), async (req, res) => {
  try {
    const { age, gender, specialty, bio, schedule, chamber, name } = req.body;

    const updated = await Doctor.findByIdAndUpdate(
      req.user.id,
      {
        $set: {
          name, age, gender, specialty, bio, schedule, chamber,
          isProfileComplete: !!(specialty && schedule?.length),
        },
      },
      { new: true, select: '-password' }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/doctors/me/appointments  [Doctor auth]
 * Doctor sees all their upcoming bookings with patient details
 */
app.get('/api/doctors/me/appointments', authMiddleware('doctor'), async (req, res) => {
  try {
    const { status = 'confirmed', date } = req.query;
    const filter = { doctor: req.user.id };
    if (status) filter.status = status;
    if (date)   filter.appointmentDate = new Date(date);

    const appointments = await Appointment.find(filter)
      .populate('patient', 'phone name email')
      .sort({ appointmentDate: 1, timeSlot: 1 })
      .lean();

    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
//  APPOINTMENT ROUTES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * POST /api/appointments  [Patient auth]
 * Body: { doctorId, appointmentDate, timeSlot, patientInfo }
 * Core booking endpoint — triggers SMS to doctor after save
 */
app.post('/api/appointments', authMiddleware('patient'), async (req, res) => {
  try {
    const { doctorId, appointmentDate, timeSlot, patientInfo } = req.body;

    // Validate doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });

    // Check slot availability
    const existing = await Appointment.findOne({
      doctor: doctorId,
      appointmentDate: new Date(appointmentDate),
      timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (existing) return res.status(409).json({ error: 'Time slot already booked' });

    // Get serial number for that day
    const sameDayCount = await Appointment.countDocuments({
      doctor: doctorId,
      appointmentDate: new Date(appointmentDate),
      status: { $ne: 'cancelled' },
    });

    const apptDate = new Date(appointmentDate);
    const dayOfWeek = apptDate.toLocaleDateString('en-US', { weekday: 'long' });

    const appointment = await Appointment.create({
      doctor: doctorId,
      patient: req.user.id,
      patientInfo,
      appointmentDate: apptDate,
      dayOfWeek,
      timeSlot,
      status: 'confirmed',
      serialNumber: sameDayCount + 1,
    });

    // ── Trigger SMS to doctor (non-blocking) ─────────────────────────────────
    const smsBody = [
      `📋 New Appointment Booked`,
      `Patient: ${patientInfo.name} (${patientInfo.relation})`,
      `Age: ${patientInfo.age} | Gender: ${patientInfo.gender}`,
      `Date: ${apptDate.toDateString()} (${dayOfWeek})`,
      `Time: ${timeSlot}`,
      `Serial #${sameDayCount + 1}`,
      patientInfo.symptoms ? `Symptoms: ${patientInfo.symptoms}` : '',
      `Contact: ${patientInfo.phone || 'N/A'}`,
    ].filter(Boolean).join('\n');

    sendSMS(doctor.phone, smsBody).then(async () => {
      await Appointment.findByIdAndUpdate(appointment._id, { smsSentToDoctor: true });
    });
    // ─────────────────────────────────────────────────────────────────────────

    res.status(201).json({ appointment, message: 'Appointment confirmed' });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Slot already booked' });
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/appointments/my  [Patient auth]
 * Patient sees all their booked appointments
 */
app.get('/api/appointments/my', authMiddleware('patient'), async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user.id })
      .populate('doctor', 'name specialty avatar chamber phone')
      .sort({ appointmentDate: 1 })
      .lean();
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/doctors/:id/available-slots
 * Query: ?date=2024-01-15
 * Returns available time slots for a given date
 */
app.get('/api/doctors/:id/available-slots', async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ error: 'Date required' });

    const doctor  = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });

    const apptDate  = new Date(date);
    const dayOfWeek = apptDate.toLocaleDateString('en-US', { weekday: 'long' });
    const daySchedule = doctor.schedule.find(s => s.day === dayOfWeek);

    if (!daySchedule) return res.json({ slots: [], message: 'Doctor not available this day' });

    // Generate all slots for that day
    const slots     = [];
    const [startH, startM] = daySchedule.startTime.split(':').map(Number);
    const [endH, endM]     = daySchedule.endTime.split(':').map(Number);
    let cur = startH * 60 + startM;
    const end = endH * 60 + endM;

    while (cur + daySchedule.slotDurationMinutes <= end) {
      const h = Math.floor(cur / 60).toString().padStart(2, '0');
      const m = (cur % 60).toString().padStart(2, '0');
      slots.push(`${h}:${m}`);
      cur += daySchedule.slotDurationMinutes;
    }

    // Remove already booked slots
    const booked = await Appointment.find({
      doctor: req.params.id,
      appointmentDate: apptDate,
      status: { $ne: 'cancelled' },
    }).select('timeSlot');
    const bookedSlots = new Set(booked.map(a => a.timeSlot));

    res.json({ slots: slots.filter(s => !bookedSlots.has(s)), daySchedule });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PATCH /api/appointments/:id  [Doctor or Patient auth]
 * Body: { status }  — cancel, complete
 */
app.patch('/api/appointments/:id', authMiddleware(), async (req, res) => {
  try {
    const { status } = req.body;
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ error: 'Not found' });

    // Only the doctor or the patient can modify
    const isDr = req.user.role === 'doctor' && appt.doctor.toString() === req.user.id;
    const isPt = req.user.role === 'patient' && appt.patient.toString() === req.user.id;
    if (!isDr && !isPt) return res.status(403).json({ error: 'Unauthorized' });

    appt.status = status;
    await appt.save();
    res.json(appt);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── START ───────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
