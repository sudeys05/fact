
import mongoose from 'mongoose';

// Enhanced User Schema with complete officer information
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  profile: {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    middleName: { type: String, trim: true },
    photo: { type: String }, // Profile photo path
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    nationality: { type: String },
    phoneNumber: { type: String },
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String
    }
  },
  professional: {
    badgeNumber: { type: String, unique: true, sparse: true },
    rank: { type: String, enum: ['Officer', 'Senior Officer', 'Sergeant', 'Lieutenant', 'Captain', 'Major', 'Colonel'] },
    department: { type: String, required: true },
    division: { type: String },
    position: { type: String },
    dateJoined: { type: Date, default: Date.now },
    supervisorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    specializations: [String],
    certifications: [{
      name: String,
      issuedBy: String,
      issuedDate: Date,
      expiryDate: Date
    }]
  },
  security: {
    role: { type: String, enum: ['admin', 'supervisor', 'officer', 'analyst'], default: 'officer' },
    permissions: [String],
    accessLevel: { type: Number, default: 1 },
    lastLoginAt: { type: Date },
    lastLoginIP: { type: String },
    loginAttempts: { type: Number, default: 0 },
    accountLocked: { type: Boolean, default: false },
    lockUntil: { type: Date },
    passwordChangedAt: { type: Date, default: Date.now },
    twoFactorEnabled: { type: Boolean, default: false }
  },
  status: {
    isActive: { type: Boolean, default: true },
    isOnDuty: { type: Boolean, default: false },
    currentShift: {
      startTime: Date,
      endTime: Date,
      location: String
    }
  },
  resetToken: String,
  resetTokenExpiry: Date
}, {
  timestamps: true,
  collection: 'users'
});

// Central Case Management Schema
const caseSchema = new mongoose.Schema({
  caseNumber: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  classification: {
    primary: { type: String, required: true, enum: ['Criminal', 'Civil', 'Traffic', 'Administrative', 'Investigation', 'Emergency'] },
    secondary: { type: String },
    category: { type: String },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical', 'Emergency'], default: 'Medium' },
    urgency: { type: String, enum: ['Routine', 'Urgent', 'Emergency'], default: 'Routine' }
  },
  status: {
    current: { type: String, enum: ['Open', 'Under Investigation', 'Pending Review', 'Closed', 'Cold Case', 'Transferred'], default: 'Open' },
    history: [{
      status: String,
      changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      changedAt: { type: Date, default: Date.now },
      reason: String,
      notes: String
    }]
  },
  location: {
    address: { type: String, required: true },
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    jurisdiction: String,
    beat: String,
    district: String
  },
  datetime: {
    reported: { type: Date, required: true },
    occurred: { type: Date },
    assigned: { type: Date },
    closed: { type: Date }
  },
  personnel: {
    assignedOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    supervisingOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    investigationTeam: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  parties: {
    complainant: {
      name: String,
      idNumber: String,
      address: String,
      phone: String,
      email: String,
      relationship: String
    },
    suspects: [{
      name: String,
      idNumber: String,
      address: String,
      description: String,
      charges: [String],
      status: { type: String, enum: ['At Large', 'Arrested', 'Detained', 'Released'] }
    }],
    victims: [{
      name: String,
      idNumber: String,
      address: String,
      injuries: String,
      medicalAttention: Boolean
    }],
    witnesses: [{
      name: String,
      contactInfo: String,
      statementTaken: Boolean,
      statementDate: Date
    }]
  },
  linkedRecords: {
    obEntries: [{ type: mongoose.Schema.Types.ObjectId, ref: 'OBEntry' }],
    evidence: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Evidence' }],
    inmates: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Inmate' }],
    vehicles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LicensePlate' }],
    reports: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Report' }]
  },
  attachments: [{
    filename: String,
    originalName: String,
    path: String,
    type: String,
    size: Number,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    uploadedAt: { type: Date, default: Date.now }
  }],
  tags: [String],
  notes: String
}, {
  timestamps: true,
  collection: 'cases'
});

// Enhanced Occurrence Book Schema
const obEntrySchema = new mongoose.Schema({
  obNumber: { type: String, required: true, unique: true },
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  incident: {
    type: { type: String, required: true },
    description: { type: String, required: true },
    datetime: { type: Date, required: true },
    reportedDatetime: { type: Date, default: Date.now },
    severity: { type: String, enum: ['Minor', 'Moderate', 'Serious', 'Critical'], default: 'Moderate' }
  },
  location: {
    address: { type: String, required: true },
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    beat: String,
    district: String,
    landmark: String
  },
  classification: {
    primary: { type: String, required: true },
    secondary: String,
    code: String,
    category: String
  },
  parties: {
    complainant: {
      name: { type: String, required: true },
      idNumber: String,
      address: String,
      phone: String,
      email: String,
      age: Number,
      gender: String
    },
    suspects: [{
      name: String,
      description: String,
      idNumber: String,
      lastKnownAddress: String
    }],
    witnesses: [{
      name: String,
      contactInfo: String,
      brief: String
    }]
  },
  officers: {
    recording: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    supervising: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    responding: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    investigating: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  actions: {
    immediate: { type: String, required: true },
    takenBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
    referredTo: String,
    followUp: {
      required: { type: Boolean, default: false },
      date: Date,
      assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      notes: String,
      completed: { type: Boolean, default: false }
    }
  },
  status: {
    current: { type: String, enum: ['Open', 'Under Investigation', 'Resolved', 'Transferred', 'Closed'], default: 'Open' },
    lastUpdated: { type: Date, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  linkedRecords: {
    evidence: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Evidence' }],
    reports: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Report' }],
    vehicles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LicensePlate' }]
  },
  attachments: [{
    filename: String,
    originalName: String,
    path: String,
    type: String,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    uploadedAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true,
  collection: 'ob_entries'
});

// Enhanced Evidence Management Schema
const evidenceSchema = new mongoose.Schema({
  evidenceNumber: { type: String, required: true, unique: true },
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  obId: { type: mongoose.Schema.Types.ObjectId, ref: 'OBEntry' },
  classification: {
    type: { type: String, required: true, enum: ['Physical', 'Digital', 'Document', 'Photo', 'Video', 'Audio', 'Biological', 'Ballistic', 'Financial', 'Other'] },
    category: { type: String, enum: ['Weapon', 'Drug', 'Document', 'Electronic', 'Personal Item', 'Vehicle Part', 'DNA Sample', 'Other'] },
    subcategory: String
  },
  description: { type: String, required: true },
  properties: {
    weight: String,
    dimensions: String,
    color: String,
    material: String,
    condition: { type: String, enum: ['Excellent', 'Good', 'Fair', 'Poor', 'Damaged'], default: 'Good' },
    serialNumber: String,
    brand: String,
    model: String,
    estimatedValue: Number
  },
  location: {
    collected: { type: String, required: true },
    stored: { type: String, required: true },
    facility: String,
    room: String,
    shelf: String,
    container: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  custody: {
    collectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    collectedAt: { type: Date, required: true },
    currentCustodian: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    chain: [{
      officer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      action: { type: String, required: true, enum: ['Collected', 'Transferred', 'Analyzed', 'Returned', 'Released', 'Disposed'] },
      timestamp: { type: Date, required: true },
      location: String,
      purpose: String,
      notes: String,
      signature: String,
      witnessedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }]
  },
  status: {
    current: { type: String, enum: ['Collected', 'In Storage', 'Being Analyzed', 'In Court', 'Released', 'Disposed', 'Missing'], default: 'Collected' },
    lastUpdated: { type: Date, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  analysis: {
    requested: { type: Boolean, default: false },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    requestedAt: Date,
    assignedTo: String, // Lab or analyst name
    inProgress: { type: Boolean, default: false },
    completed: { type: Boolean, default: false },
    completedAt: Date,
    results: String,
    reportPath: String
  },
  legal: {
    admissible: { type: Boolean },
    courtExhibit: String,
    releaseAuthorization: String,
    disposalAuthorization: String,
    disposalDate: Date,
    disposalMethod: String
  },
  media: [{
    filename: String,
    originalName: String,
    path: String,
    type: String,
    size: Number,
    hash: String, // For integrity verification
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    uploadedAt: { type: Date, default: Date.now }
  }],
  tags: [String],
  notes: String
}, {
  timestamps: true,
  collection: 'evidence'
});

// Enhanced License Plate & Vehicle Schema
const licensePlateSchema = new mongoose.Schema({
  plateNumber: { type: String, required: true, unique: true },
  vehicle: {
    make: { type: String, required: true },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    color: { type: String, required: true },
    type: { type: String, enum: ['Sedan', 'SUV', 'Truck', 'Van', 'Motorcycle', 'Bus', 'Other'], required: true },
    vin: String,
    engineNumber: String,
    chassisNumber: String,
    fuelType: { type: String, enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid'] },
    transmission: { type: String, enum: ['Manual', 'Automatic'] }
  },
  ownership: {
    ownerName: { type: String, required: true },
    ownerType: { type: String, enum: ['Individual', 'Company', 'Government'], default: 'Individual' },
    fatherName: String,
    motherName: String,
    idNumber: String,
    passportNumber: String,
    businessLicense: String,
    address: String,
    phone: String,
    email: String,
    photo: String // Owner photo path
  },
  registration: {
    registrationNumber: String,
    issueDate: { type: Date, required: true },
    expiryDate: { type: Date, required: true },
    issuingAuthority: String,
    registrationFee: Number,
    renewalDue: Date
  },
  insurance: {
    provider: String,
    policyNumber: String,
    expiryDate: Date,
    coverage: String
  },
  status: {
    current: { type: String, enum: ['Active', 'Suspended', 'Expired', 'Stolen', 'Impounded', 'Scrapped'], default: 'Active' },
    lastUpdated: { type: Date, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  violations: [{
    type: String,
    description: String,
    date: Date,
    location: String,
    officerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    fine: Number,
    status: { type: String, enum: ['Pending', 'Paid', 'Overdue', 'Contested'], default: 'Pending' },
    dueDate: Date,
    paidDate: Date
  }],
  flags: [{
    type: { type: String, enum: ['Stolen', 'Wanted', 'BOLO', 'Impounded', 'Suspicious'], required: true },
    reason: { type: String, required: true },
    description: String,
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    addedAt: { type: Date, default: Date.now },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    active: { type: Boolean, default: true },
    resolvedAt: Date,
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    resolution: String
  }],
  linkedRecords: {
    cases: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Case' }],
    obEntries: [{ type: mongoose.Schema.Types.ObjectId, ref: 'OBEntry' }],
    evidence: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Evidence' }]
  },
  notes: String,
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, {
  timestamps: true,
  collection: 'license_plates'
});

// Enhanced Custodial Records Schema
const inmateSchema = new mongoose.Schema({
  inmateNumber: { type: String, required: true, unique: true },
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  personal: {
    fullName: { type: String, required: true },
    aliases: [String],
    dateOfBirth: { type: Date, required: true },
    age: { type: Number, required: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    nationality: { type: String, required: true },
    placeOfBirth: String,
    maritalStatus: { type: String, enum: ['Single', 'Married', 'Divorced', 'Widowed'] },
    occupation: String,
    education: String,
    languages: [String],
    religion: String
  },
  identification: {
    idNumber: String,
    passportNumber: String,
    drivingLicense: String,
    socialSecurityNumber: String,
    fingerprintId: String,
    dnaProfile: String,
    photos: [{
      type: { type: String, enum: ['Booking', 'ID', 'Incident'] },
      filename: String,
      path: String,
      takenAt: { type: Date, default: Date.now },
      takenBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }]
  },
  physical: {
    height: String,
    weight: String,
    eyeColor: String,
    hairColor: String,
    bloodType: String,
    distinguishingMarks: [String],
    tattoos: [{
      description: String,
      location: String,
      size: String
    }],
    scars: [{
      description: String,
      location: String,
      cause: String
    }],
    disabilities: [String]
  },
  address: {
    permanent: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },
    temporary: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    }
  },
  custody: {
    admissionDate: { type: Date, required: true },
    admissionTime: String,
    expectedReleaseDate: Date,
    actualReleaseDate: Date,
    releaseTime: String,
    facility: { type: String, required: true },
    cellNumber: String,
    block: String,
    wing: String,
    classification: { 
      type: String, 
      enum: ['Minimum Security', 'Medium Security', 'Maximum Security', 'Protective Custody', 'Medical Hold'], 
      default: 'Medium Security' 
    },
    bookingOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    releasingOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  legal: {
    arrestingOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    arrestDate: { type: Date, required: true },
    arrestLocation: String,
    charges: [{
      charge: { type: String, required: true },
      chargeCode: String,
      degree: { type: String, enum: ['Misdemeanor', 'Felony', 'Infraction'] },
      status: { type: String, enum: ['Pending', 'Convicted', 'Dismissed', 'Reduced'], default: 'Pending' },
      filedDate: Date,
      courtDate: Date,
      verdict: String,
      sentence: String,
      fines: Number,
      probation: Boolean,
      communityService: Number
    }],
    courtInfo: {
      caseNumber: String,
      court: String,
      judge: String,
      prosecutor: String,
      nextHearing: Date
    },
    legal_representation: {
      type: { type: String, enum: ['Public Defender', 'Private Attorney', 'Self-Represented'] },
      attorneyName: String,
      barNumber: String,
      contactInfo: String
    },
    bail: {
      amount: Number,
      posted: Boolean,
      postedBy: String,
      postedDate: Date,
      conditions: [String]
    }
  },
  contacts: {
    emergency: {
      name: { type: String, required: true },
      relationship: String,
      phone: String,
      address: String,
      notified: Boolean,
      notificationDate: Date
    },
    family: [{
      name: String,
      relationship: String,
      phone: String,
      address: String,
      visitationApproved: Boolean,
      approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      approvalDate: Date
    }]
  },
  medical: {
    conditions: [String],
    medications: [String],
    allergies: [String],
    mentalHealthStatus: String,
    suicideRisk: Boolean,
    specialNeeds: [String],
    lastCheckup: Date,
    nextCheckup: Date,
    medicalOfficer: String,
    medicalNotes: String,
    vaccinations: [{
      type: String,
      date: Date,
      nextDue: Date
    }]
  },
  behavior: {
    riskLevel: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    incidents: [{
      date: { type: Date, required: true },
      type: { type: String, enum: ['Fight', 'Disobedience', 'Contraband', 'Escape Attempt', 'Other'] },
      description: String,
      severity: { type: String, enum: ['Minor', 'Moderate', 'Serious'] },
      punishment: String,
      reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      witnessedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      resolved: Boolean
    }],
    privileges: [String],
    restrictions: [String],
    workAssignments: [{
      assignment: String,
      startDate: Date,
      endDate: Date,
      supervisor: String,
      performance: String
    }],
    programs: [{
      program: String,
      startDate: Date,
      completionDate: Date,
      status: { type: String, enum: ['Enrolled', 'Completed', 'Dropped', 'Suspended'] },
      notes: String
    }]
  },
  visits: [{
    visitorName: { type: String, required: true },
    relationship: String,
    idVerified: Boolean,
    visitDate: { type: Date, required: true },
    startTime: String,
    endTime: String,
    duration: Number, // in minutes
    type: { type: String, enum: ['Personal', 'Legal', 'Official'], default: 'Personal' },
    location: String,
    supervisingOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: String,
    authorized: Boolean,
    authorizedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  property: [{
    item: String,
    description: String,
    value: Number,
    status: { type: String, enum: ['Stored', 'Released', 'Destroyed'], default: 'Stored' },
    location: String,
    receivedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    receivedDate: Date
  }],
  status: {
    current: { type: String, enum: ['Active', 'Released', 'Transferred', 'Court Appearance', 'Medical Hold', 'Deceased'], default: 'Active' },
    lastUpdated: { type: Date, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  linkedRecords: {
    cases: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Case' }],
    obEntries: [{ type: mongoose.Schema.Types.ObjectId, ref: 'OBEntry' }],
    evidence: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Evidence' }],
    reports: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Report' }]
  },
  notes: String
}, {
  timestamps: true,
  collection: 'inmates'
});

// Enhanced Reports Schema
const reportSchema = new mongoose.Schema({
  reportNumber: { type: String, required: true, unique: true },
  metadata: {
    type: { type: String, required: true, enum: ['Incident Report', 'Investigation Report', 'Evidence Report', 'Arrest Report', 'Traffic Report', 'Case Summary', 'Monthly Summary', 'Annual Report', 'Custom'] },
    template: String,
    title: { type: String, required: true },
    description: String,
    classification: { type: String, enum: ['Public', 'Internal', 'Confidential', 'Restricted'], default: 'Internal' }
  },
  content: {
    summary: String,
    details: { type: String, required: true },
    findings: String,
    recommendations: String,
    conclusions: String,
    attachments: [{
      filename: String,
      originalName: String,
      path: String,
      type: String,
      size: Number,
      uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      uploadedAt: { type: Date, default: Date.now }
    }]
  },
  linkedData: {
    caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
    obEntries: [{ type: mongoose.Schema.Types.ObjectId, ref: 'OBEntry' }],
    evidence: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Evidence' }],
    inmates: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Inmate' }],
    vehicles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LicensePlate' }],
    officers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  statistics: {
    totalRecords: Number,
    dateRange: {
      from: Date,
      to: Date
    },
    metrics: mongoose.Schema.Types.Mixed,
    charts: mongoose.Schema.Types.Mixed
  },
  workflow: {
    status: { type: String, enum: ['Draft', 'Under Review', 'Approved', 'Published', 'Archived'], default: 'Draft' },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    lastModifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    approvalChain: [{
      officer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      action: { type: String, enum: ['Approved', 'Rejected', 'Requested Changes'] },
      comments: String,
      timestamp: { type: Date, default: Date.now }
    }],
    dueDate: Date,
    publishedAt: Date
  },
  distribution: [{
    recipient: String,
    method: { type: String, enum: ['Email', 'Print', 'Digital', 'Portal'] },
    sentAt: Date,
    sentBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    deliveryStatus: { type: String, enum: ['Sent', 'Delivered', 'Read', 'Failed'] }
  }],
  audit: {
    accessLog: [{
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      action: String,
      timestamp: { type: Date, default: Date.now },
      ipAddress: String
    }],
    versions: [{
      version: Number,
      content: String,
      modifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      modifiedAt: { type: Date, default: Date.now },
      changes: String
    }]
  },
  tags: [String]
}, {
  timestamps: true,
  collection: 'reports'
});

// Create indexes for better performance
userSchema.index({ username: 1, email: 1 });
userSchema.index({ 'professional.badgeNumber': 1 });
userSchema.index({ 'security.role': 1 });

caseSchema.index({ caseNumber: 1 });
caseSchema.index({ 'classification.primary': 1, 'status.current': 1 });
caseSchema.index({ 'personnel.assignedOfficer': 1 });

obEntrySchema.index({ obNumber: 1 });
obEntrySchema.index({ 'incident.datetime': -1 });
obEntrySchema.index({ 'officers.recording': 1 });

evidenceSchema.index({ evidenceNumber: 1 });
evidenceSchema.index({ caseId: 1, obId: 1 });
evidenceSchema.index({ 'custody.collectedBy': 1 });

licensePlateSchema.index({ plateNumber: 1 });
licensePlateSchema.index({ 'ownership.ownerName': 1 });
licensePlateSchema.index({ 'status.current': 1 });

inmateSchema.index({ inmateNumber: 1 });
inmateSchema.index({ 'personal.fullName': 1 });
inmateSchema.index({ 'status.current': 1 });

reportSchema.index({ reportNumber: 1 });
reportSchema.index({ 'metadata.type': 1, 'workflow.status': 1 });

// Export models
export const User = mongoose.model('User', userSchema);
export const Case = mongoose.model('Case', caseSchema);
export const OBEntry = mongoose.model('OBEntry', obEntrySchema);
export const Evidence = mongoose.model('Evidence', evidenceSchema);
export const LicensePlate = mongoose.model('LicensePlate', licensePlateSchema);
export const Inmate = mongoose.model('Inmate', inmateSchema);
export const Report = mongoose.model('Report', reportSchema);
