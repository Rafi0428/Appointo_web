const jwt = require('jsonwebtoken');
const Doctor = require('../models/doctorModel');
const Patient = require('../models/patientModel');
const bcrypt = require('bcryptjs');

const registerUser = async (req, res) => {
  try {
    const { fullName, phoneNumber, email, password, role } = req.body;

    const existingDoctor = await Doctor.findOne({ email });
    const existingPatient = await Patient.findOne({ email });
    
    if (existingDoctor || existingPatient) {
      return res.status(400).json({ message: "This email is already registered." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    if (role === 'Doctor') {
      const newDoctor = new Doctor({ fullName, phoneNumber, email, password: hashedPassword });
      await newDoctor.save();
      return res.status(201).json({ message: "Doctor registered successfully.", user: newDoctor });
    } 
    
    if (role === 'Patient') {
      const newPatient = new Patient({ fullName, phoneNumber, email, password: hashedPassword });
      await newPatient.save();
      return res.status(201).json({ message: "Patient registered successfully.", user: newPatient });
    }

    return res.status(400).json({ message: "Invalid role specified." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error during registration." });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Search for the user (Check Doctors first, then Patients)
    let user = await Doctor.findOne({ email });
    let role = 'Doctor';

    if (!user) {
      user = await Patient.findOne({ email });
      role = 'Patient';
    }

    // If the email isn't in either database
    if (!user) {
      return res.status(404).json({ message: "User not found. Please register." });
    }

    // 2. Compare the typed password with the scrambled password in the database
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect password." });
    }

    // 3. Create the Digital ID Badge (JWT Token)
    const token = jwt.sign(
      { id: user._id, role: role },
      process.env.JWT_SECRET || 'super_secret_key', 
      { expiresIn: '1d' } 
    );

    // 4. Send success message and the token back to the frontend
    res.status(200).json({
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: role
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error during login." });
  }
};

// Exports both functions
module.exports = { registerUser, loginUser };