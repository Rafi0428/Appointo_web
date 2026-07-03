const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  // --- Step 1: Initial Registration Fields (Required) ---
  fullName: { 
    type: String, 
    required: true 
  },
  phoneNumber: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  password: {
    type: String,
    required: true
  },
  isEmailVerified: { 
    type: Boolean, 
    default: false 
  },

  // --- Step 2: Profile Details (Optional at registration, added later) ---
  currentAddress: { 
    type: String, 
    default: '' 
  },
  aadharId: { 
    type: String, 
    default: '' 
  }
}, { timestamps: true });

module.exports = mongoose.models.Patient || mongoose.model('Patient', patientSchema);