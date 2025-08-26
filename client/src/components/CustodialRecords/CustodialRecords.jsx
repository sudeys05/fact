
import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Edit2, 
  Trash2, 
  Upload, 
  Camera, 
  Save, 
  X,
  ChevronDown,
  ChevronUp,
  User,
  FileText,
  Heart,
  Shield,
  Calendar,
  Phone,
  MapPin,
  AlertTriangle,
  Eye,
  Image,
  Download,
  ZoomIn,
  RotateCcw,
  Copy,
  Check,
  Clock,
  Badge,
  Building,
  UserCheck,
  AlertCircle,
  Paperclip,
  Home,
  Info,
  Activity,
  CheckCircle,
  XCircle,
  Hash,
  Globe,
  Mail
} from 'lucide-react';
import './CustodialRecords.css';

const CustodialRecords = () => {
  const [inmates, setInmates] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedInmate, setSelectedInmate] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [viewMode, setViewMode] = useState('table');
  const [sortBy, setSortBy] = useState('admissionDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [formStep, setFormStep] = useState(1);
  const [formErrors, setFormErrors] = useState({});
  const [photoPreview, setPhotoPreview] = useState(null);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    // Personal Information
    fullName: '',
    prisonerNumber: '',
    dateOfBirth: '',
    age: '',
    gender: '',
    nationality: '',
    maritalStatus: '',
    occupation: '',
    education: '',
    religion: '',
    
    // Contact & Address
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    phoneNumber: '',
    email: '',
    
    // Physical Description
    height: '',
    weight: '',
    eyeColor: '',
    hairColor: '',
    bloodType: '',
    distinguishingMarks: '',
    tattoos: '',
    scars: '',
    
    // Identification
    idNumber: '',
    passportNumber: '',
    drivingLicense: '',
    fingerprints: '',
    dnaProfile: '',
    idPhoto: null,
    
    // Legal Information
    admissionDate: '',
    arrestDate: '',
    arrestLocation: '',
    arrestingOfficer: '',
    charges: [],
    sentence: '',
    courtReference: '',
    caseNumber: '',
    bailAmount: '',
    bailPosted: false,
    expectedReleaseDate: '',
    
    // Emergency Contact
    emergencyContactName: '',
    relationship: '',
    contactPhone: '',
    contactEmail: '',
    contactAddress: '',
    
    // Medical Information
    medicalConditions: '',
    allergies: '',
    medications: '',
    bloodPressure: '',
    mentalHealthStatus: '',
    suicideRisk: false,
    disabilities: '',
    lastMedicalCheckup: '',
    doctorNotes: '',
    
    // Behavioral & Security
    riskLevel: 'Medium',
    behaviorReports: '',
    disciplinaryActions: '',
    privileges: '',
    restrictions: '',
    cellNumber: '',
    block: '',
    wing: '',
    classification: 'Medium Security',
    
    // Status
    status: 'Active',
    notes: ''
  });

  const chargeOptions = [
    'Murder', 'Manslaughter', 'Assault', 'Battery', 'Domestic Violence',
    'Robbery', 'Burglary', 'Theft', 'Shoplifting', 'Auto Theft',
    'Drug Possession', 'Drug Trafficking', 'Drug Manufacturing',
    'Fraud', 'Identity Theft', 'Credit Card Fraud', 'Embezzlement',
    'Vandalism', 'Arson', 'Trespassing', 'Public Disorder',
    'DUI/DWI', 'Reckless Driving', 'Hit and Run', 'Traffic Violation',
    'Weapons Charge', 'Illegal Possession of Firearm',
    'Kidnapping', 'Human Trafficking', 'Child Abuse',
    'Sexual Assault', 'Rape', 'Prostitution',
    'Cybercrime', 'Hacking', 'Money Laundering',
    'Terrorism', 'Espionage', 'Treason',
    'Tax Evasion', 'Bribery', 'Corruption',
    'Immigration Violation', 'Contempt of Court',
    'Parole Violation', 'Probation Violation',
    'Other'
  ];

  const relationshipOptions = [
    'Spouse', 'Father', 'Mother', 'Son', 'Daughter', 
    'Brother', 'Sister', 'Grandfather', 'Grandmother',
    'Uncle', 'Aunt', 'Cousin', 'Nephew', 'Niece',
    'Friend', 'Neighbor', 'Colleague', 'Lawyer', 
    'Guardian', 'Foster Parent', 'Partner', 'Other'
  ];

  const statusOptions = ['Active', 'Released', 'Transferred', 'Court Appearance', 'Medical Hold', 'Deceased'];
  const genderOptions = ['Male', 'Female', 'Other', 'Prefer not to say'];
  const maritalStatusOptions = ['Single', 'Married', 'Divorced', 'Widowed', 'Separated'];
  const educationOptions = ['None', 'Elementary', 'High School', 'Some College', 'Bachelor\'s Degree', 'Master\'s Degree', 'Doctorate', 'Vocational Training'];
  const riskLevelOptions = ['Low', 'Medium', 'High', 'Maximum'];
  const classificationOptions = ['Minimum Security', 'Medium Security', 'Maximum Security', 'Protective Custody', 'Medical Hold'];
  const eyeColorOptions = ['Brown', 'Blue', 'Green', 'Hazel', 'Gray', 'Black', 'Other'];
  const hairColorOptions = ['Black', 'Brown', 'Blonde', 'Red', 'Gray', 'White', 'Bald', 'Other'];
  const bloodTypeOptions = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];

  const formSteps = [
    { id: 1, title: 'Personal Info', icon: User, fields: ['fullName', 'dateOfBirth', 'age', 'gender', 'nationality'] },
    { id: 2, title: 'Identification', icon: Badge, fields: ['idNumber', 'passportNumber', 'idPhoto'] },
    { id: 3, title: 'Physical Details', icon: Activity, fields: ['height', 'weight', 'eyeColor', 'hairColor'] },
    { id: 4, title: 'Contact Info', icon: Phone, fields: ['address', 'phoneNumber', 'email'] },
    { id: 5, title: 'Legal Details', icon: Shield, fields: ['charges', 'admissionDate', 'courtReference'] },
    { id: 6, title: 'Emergency Contact', icon: AlertTriangle, fields: ['emergencyContactName', 'contactPhone'] },
    { id: 7, title: 'Medical Info', icon: Heart, fields: ['medicalConditions', 'allergies'] },
    { id: 8, title: 'Security & Notes', icon: Shield, fields: ['riskLevel', 'classification', 'notes'] }
  ];

  useEffect(() => {
    fetchInmates();
  }, []);

  const fetchInmates = async () => {
    setLoading(true);
    try {
      console.log('🔍 Fetching custodial records...');
      const response = await fetch('/api/custodial-records');
      const data = await response.json();
      console.log('📊 Received custodial records:', data);
      setInmates(data.inmates || []);
    } catch (error) {
      console.error('❌ Error fetching custodial records:', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePrisonerNumber = () => {
    const year = new Date().getFullYear();
    const random = Math.random().toString(36).substr(2, 6).toUpperCase();
    return `INM-${year}-${random}`;
  };

  const validateStep = (step) => {
    const errors = {};
    const currentStepFields = formSteps.find(s => s.id === step)?.fields || [];
    
    currentStepFields.forEach(field => {
      if (field === 'fullName' && !formData.fullName.trim()) {
        errors.fullName = 'Full name is required';
      }
      if (field === 'admissionDate' && !formData.admissionDate) {
        errors.admissionDate = 'Admission date is required';
      }
      if (field === 'charges' && (!formData.charges || formData.charges.length === 0)) {
        errors.charges = 'At least one charge is required';
      }
      if (field === 'emergencyContactName' && !formData.emergencyContactName.trim()) {
        errors.emergencyContactName = 'Emergency contact name is required';
      }
      if (field === 'contactPhone' && !formData.contactPhone.trim()) {
        errors.contactPhone = 'Emergency contact phone is required';
      }
    });

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value, type, files, checked } = e.target;
    
    if (!name) return;
    
    if (type === 'file' && name === 'idPhoto') {
      const file = files[0];
      if (file) {
        if (file.size > 5 * 1024 * 1024) {
          alert('File size must be less than 5MB');
          return;
        }
        
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        if (!allowedTypes.includes(file.type)) {
          alert('Please upload a valid image file (JPG, PNG, JPEG)');
          return;
        }

        setFormData(prev => ({ ...prev, [name]: file }));
        
        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => setPhotoPreview(e.target.result);
        reader.readAsDataURL(file);
      }
    } else if (name === 'charges') {
      const selectedCharges = Array.from(e.target.selectedOptions, option => option.value);
      setFormData(prev => ({ ...prev, charges: selectedCharges }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
      
      // Auto-calculate age from date of birth
      if (name === 'dateOfBirth' && value) {
        const today = new Date();
        const birthDate = new Date(value);
        const age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        
        setFormData(prev => ({ ...prev, age: age.toString() }));
      }
    }

    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const resetForm = () => {
    setFormData({
      fullName: '',
      prisonerNumber: '',
      dateOfBirth: '',
      age: '',
      gender: '',
      nationality: '',
      maritalStatus: '',
      occupation: '',
      education: '',
      religion: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      phoneNumber: '',
      email: '',
      height: '',
      weight: '',
      eyeColor: '',
      hairColor: '',
      bloodType: '',
      distinguishingMarks: '',
      tattoos: '',
      scars: '',
      idNumber: '',
      passportNumber: '',
      drivingLicense: '',
      fingerprints: '',
      dnaProfile: '',
      idPhoto: null,
      admissionDate: '',
      arrestDate: '',
      arrestLocation: '',
      arrestingOfficer: '',
      charges: [],
      sentence: '',
      courtReference: '',
      caseNumber: '',
      bailAmount: '',
      bailPosted: false,
      expectedReleaseDate: '',
      emergencyContactName: '',
      relationship: '',
      contactPhone: '',
      contactEmail: '',
      contactAddress: '',
      medicalConditions: '',
      allergies: '',
      medications: '',
      bloodPressure: '',
      mentalHealthStatus: '',
      suicideRisk: false,
      disabilities: '',
      lastMedicalCheckup: '',
      doctorNotes: '',
      riskLevel: 'Medium',
      behaviorReports: '',
      disciplinaryActions: '',
      privileges: '',
      restrictions: '',
      cellNumber: '',
      block: '',
      wing: '',
      classification: 'Medium Security',
      status: 'Active',
      notes: ''
    });
    setSelectedInmate(null);
    setFormStep(1);
    setFormErrors({});
    setPhotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const nextStep = () => {
    if (validateStep(formStep)) {
      setFormStep(prev => Math.min(prev + 1, formSteps.length));
    }
  };

  const prevStep = () => {
    setFormStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all required fields
    let allValid = true;
    for (let i = 1; i <= formSteps.length; i++) {
      if (!validateStep(i)) {
        allValid = false;
        setFormStep(i);
        break;
      }
    }
    
    if (!allValid) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      const url = selectedInmate ? `/api/custodial-records/${selectedInmate.id}` : '/api/custodial-records';
      const method = selectedInmate ? 'PUT' : 'POST';

      const formDataToSubmit = new FormData();
      
      Object.keys(formData).forEach(key => {
        if (key === 'idPhoto' && formData[key]) {
          formDataToSubmit.append('idPhoto', formData[key]);
        } else if (key === 'charges') {
          formDataToSubmit.append(key, JSON.stringify(formData[key]));
        } else if (key === 'bailPosted' || key === 'suicideRisk') {
          formDataToSubmit.append(key, formData[key]);
        } else if (formData[key] !== null && formData[key] !== undefined && formData[key] !== '') {
          formDataToSubmit.append(key, formData[key]);
        }
      });

      if (!formData.prisonerNumber) {
        formDataToSubmit.append('prisonerNumber', generatePrisonerNumber());
      }

      console.log('🔍 Submitting custodial record');

      const response = await fetch(url, {
        method,
        body: formDataToSubmit,
      });

      const data = await response.json();

      if (response.ok) {
        console.log('✅ Custodial record saved successfully');
        await fetchInmates();
        setShowAddModal(false);
        resetForm();
        alert('Inmate record saved successfully!');
      } else {
        console.error('❌ Failed to save custodial record:', data.message);
        alert('Failed to save custodial record: ' + data.message);
      }
    } catch (error) {
      console.error('❌ Error saving custodial record:', error);
      alert('Error saving custodial record. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (inmate) => {
    setSelectedInmate(inmate);
    setFormData({
      fullName: inmate.fullName || '',
      prisonerNumber: inmate.prisonerNumber || '',
      dateOfBirth: inmate.dateOfBirth || '',
      age: inmate.age || '',
      gender: inmate.gender || '',
      nationality: inmate.nationality || '',
      maritalStatus: inmate.maritalStatus || '',
      occupation: inmate.occupation || '',
      education: inmate.education || '',
      religion: inmate.religion || '',
      address: inmate.address || '',
      city: inmate.city || '',
      state: inmate.state || '',
      zipCode: inmate.zipCode || '',
      country: inmate.country || '',
      phoneNumber: inmate.phoneNumber || '',
      email: inmate.email || '',
      height: inmate.height || '',
      weight: inmate.weight || '',
      eyeColor: inmate.eyeColor || '',
      hairColor: inmate.hairColor || '',
      bloodType: inmate.bloodType || '',
      distinguishingMarks: inmate.distinguishingMarks || '',
      tattoos: inmate.tattoos || '',
      scars: inmate.scars || '',
      idNumber: inmate.idNumber || '',
      passportNumber: inmate.passportNumber || '',
      drivingLicense: inmate.drivingLicense || '',
      fingerprints: inmate.fingerprints || '',
      dnaProfile: inmate.dnaProfile || '',
      idPhoto: null,
      admissionDate: inmate.admissionDate || '',
      arrestDate: inmate.arrestDate || '',
      arrestLocation: inmate.arrestLocation || '',
      arrestingOfficer: inmate.arrestingOfficer || '',
      charges: inmate.charges || [],
      sentence: inmate.sentence || '',
      courtReference: inmate.courtReference || '',
      caseNumber: inmate.caseNumber || '',
      bailAmount: inmate.bailAmount || '',
      bailPosted: inmate.bailPosted || false,
      expectedReleaseDate: inmate.expectedReleaseDate || '',
      emergencyContactName: inmate.emergencyContactName || '',
      relationship: inmate.relationship || '',
      contactPhone: inmate.contactPhone || '',
      contactEmail: inmate.contactEmail || '',
      contactAddress: inmate.contactAddress || '',
      medicalConditions: inmate.medicalConditions || '',
      allergies: inmate.allergies || '',
      medications: inmate.medications || '',
      bloodPressure: inmate.bloodPressure || '',
      mentalHealthStatus: inmate.mentalHealthStatus || '',
      suicideRisk: inmate.suicideRisk || false,
      disabilities: inmate.disabilities || '',
      lastMedicalCheckup: inmate.lastMedicalCheckup || '',
      doctorNotes: inmate.doctorNotes || '',
      riskLevel: inmate.riskLevel || 'Medium',
      behaviorReports: inmate.behaviorReports || '',
      disciplinaryActions: inmate.disciplinaryActions || '',
      privileges: inmate.privileges || '',
      restrictions: inmate.restrictions || '',
      cellNumber: inmate.cellNumber || '',
      block: inmate.block || '',
      wing: inmate.wing || '',
      classification: inmate.classification || 'Medium Security',
      status: inmate.status || 'Active',
      notes: inmate.notes || ''
    });
    setShowAddModal(true);
  };

  const handleDelete = async (inmateId) => {
    if (window.confirm('Are you sure you want to delete this custodial record? This action cannot be undone.')) {
      try {
        const response = await fetch(`/api/custodial-records/${inmateId}`, {
          method: 'DELETE'
        });

        if (response.ok) {
          console.log('✅ Custodial record deleted successfully');
          await fetchInmates();
          alert('Custodial record deleted successfully');
        } else {
          console.error('❌ Failed to delete custodial record');
          alert('Failed to delete custodial record');
        }
      } catch (error) {
        console.error('❌ Error deleting custodial record:', error);
        alert('Error deleting custodial record');
      }
    }
  };

  const handlePhotoClick = (photo, inmateName) => {
    setSelectedPhoto({ ...photo, inmateName });
    setShowPhotoModal(true);
  };

  const sortInmates = (inmates) => {
    return [...inmates].sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      if (sortBy === 'admissionDate') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  };

  const filteredInmates = sortInmates(inmates.filter(inmate => {
    const matchesSearch = inmate.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         inmate.prisonerNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || inmate.status === filterStatus;
    return matchesSearch && matchesFilter;
  }));

  const stats = [
    { title: 'Total Inmates', value: inmates.length.toString(), icon: Users, color: 'blue' },
    { title: 'Active', value: inmates.filter(i => i.status === 'Active').length.toString(), icon: Shield, color: 'green' },
    { title: 'Released Today', value: inmates.filter(i => i.status === 'Released' && new Date(i.releaseDate).toDateString() === new Date().toDateString()).length.toString(), icon: Calendar, color: 'orange' },
    { title: 'Court Appearances', value: inmates.filter(i => i.status === 'Court Appearance').length.toString(), icon: FileText, color: 'purple' }
  ];

  const InmateCard = ({ inmate }) => (
    <div className="inmate-card">
      <div className="card-header">
        <div className="inmate-photo-container">
          {inmate.idPhoto ? (
            <img 
              src={`/uploads/${inmate.idPhoto.filename}`} 
              alt={inmate.fullName}
              className="inmate-photo"
              onClick={() => handlePhotoClick(inmate.idPhoto, inmate.fullName)}
            />
          ) : (
            <div className="inmate-avatar-large">
              {inmate.fullName?.[0] || 'I'}
            </div>
          )}
          <span className={`status-indicator status-${inmate.status?.toLowerCase().replace(' ', '-')}`}></span>
        </div>
        <div className="card-info">
          <h3>{inmate.fullName}</h3>
          <p className="prisoner-number">{inmate.prisonerNumber}</p>
          <span className={`status-badge status-${inmate.status?.toLowerCase().replace(' ', '-')}`}>
            {inmate.status}
          </span>
        </div>
      </div>
      
      <div className="card-details">
        <div className="detail-item">
          <Calendar size={16} />
          <span>Admitted: {new Date(inmate.admissionDate).toLocaleDateString()}</span>
        </div>
        <div className="detail-item">
          <User size={16} />
          <span>Age: {inmate.age || 'N/A'}</span>
        </div>
        <div className="detail-item">
          <Badge size={16} />
          <span>Gender: {inmate.gender || 'N/A'}</span>
        </div>
        {inmate.charges && inmate.charges.length > 0 && (
          <div className="detail-item">
            <AlertTriangle size={16} />
            <span>Charges: {inmate.charges.slice(0, 2).join(', ')}{inmate.charges.length > 2 ? '...' : ''}</span>
          </div>
        )}
      </div>
      
      <div className="card-actions">
        <button 
          className="action-btn view-btn"
          onClick={() => handleEdit(inmate)}
          title="View Details"
        >
          <Eye size={16} />
        </button>
        <button 
          className="action-btn edit-btn"
          onClick={() => handleEdit(inmate)}
          title="Edit Record"
        >
          <Edit2 size={16} />
        </button>
        <button 
          className="action-btn delete-btn"
          onClick={() => handleDelete(inmate.id)}
          title="Delete Record"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );

  const renderFormStep = () => {
    switch (formStep) {
      case 1:
        return (
          <div className="form-step">
            <div className="step-header">
              <User className="step-icon" />
              <h3>Personal Information</h3>
              <p>Basic personal details of the inmate</p>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label className="required">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Enter full legal name"
                  className={formErrors.fullName ? 'error' : ''}
                />
                {formErrors.fullName && <span className="error-message">{formErrors.fullName}</span>}
              </div>
              <div className="form-group">
                <label>Prisoner Number</label>
                <input
                  type="text"
                  name="prisonerNumber"
                  value={formData.prisonerNumber}
                  onChange={handleInputChange}
                  placeholder="Auto-generated if empty"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Date of Birth</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  placeholder="Auto-calculated"
                  readOnly
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Gender</label>
                <select name="gender" value={formData.gender} onChange={handleInputChange}>
                  <option value="">Select Gender</option>
                  {genderOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Nationality</label>
                <input
                  type="text"
                  name="nationality"
                  value={formData.nationality}
                  onChange={handleInputChange}
                  placeholder="Enter nationality"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Marital Status</label>
                <select name="maritalStatus" value={formData.maritalStatus} onChange={handleInputChange}>
                  <option value="">Select Status</option>
                  {maritalStatusOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Occupation</label>
                <input
                  type="text"
                  name="occupation"
                  value={formData.occupation}
                  onChange={handleInputChange}
                  placeholder="Enter occupation"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Education Level</label>
                <select name="education" value={formData.education} onChange={handleInputChange}>
                  <option value="">Select Education</option>
                  {educationOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Religion</label>
                <input
                  type="text"
                  name="religion"
                  value={formData.religion}
                  onChange={handleInputChange}
                  placeholder="Enter religion"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="form-step">
            <div className="step-header">
              <Badge className="step-icon" />
              <h3>Identification Documents</h3>
              <p>Official identification and biometric data</p>
            </div>

            <div className="enhanced-photo-section">
              <div className="photo-upload-area">
                <div className="photo-preview-large">
                  {photoPreview ? (
                    <div className="photo-container">
                      <img 
                        src={photoPreview} 
                        alt="ID Photo Preview"
                        className="preview-image"
                      />
                      <div className="photo-overlay">
                        <button 
                          type="button"
                          className="photo-action-btn"
                          onClick={() => setPhotoPreview(null)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ) : selectedInmate?.idPhoto ? (
                    <div className="photo-container">
                      <img 
                        src={`/uploads/${selectedInmate.idPhoto.filename}`} 
                        alt="Current ID Photo"
                        className="preview-image"
                      />
                    </div>
                  ) : (
                    <div className="photo-placeholder-large">
                      <Camera size={48} />
                      <h4>Upload ID Photo</h4>
                      <p>Click to upload or drag and drop</p>
                      <small>Max 5MB • JPG, PNG, JPEG</small>
                    </div>
                  )}
                </div>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  name="idPhoto"
                  onChange={handleInputChange}
                  accept="image/jpeg,image/png,image/jpg"
                  className="file-input-hidden"
                />
                
                <button 
                  type="button"
                  className="upload-btn primary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={16} />
                  {photoPreview || selectedInmate?.idPhoto ? 'Change Photo' : 'Upload Photo'}
                </button>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>ID Number</label>
                <input
                  type="text"
                  name="idNumber"
                  value={formData.idNumber}
                  onChange={handleInputChange}
                  placeholder="National ID number"
                />
              </div>
              <div className="form-group">
                <label>Passport Number</label>
                <input
                  type="text"
                  name="passportNumber"
                  value={formData.passportNumber}
                  onChange={handleInputChange}
                  placeholder="Passport number"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Driving License</label>
                <input
                  type="text"
                  name="drivingLicense"
                  value={formData.drivingLicense}
                  onChange={handleInputChange}
                  placeholder="Driving license number"
                />
              </div>
              <div className="form-group">
                <label>Fingerprint ID</label>
                <input
                  type="text"
                  name="fingerprints"
                  value={formData.fingerprints}
                  onChange={handleInputChange}
                  placeholder="Fingerprint reference"
                />
              </div>
            </div>

            <div className="form-group">
              <label>DNA Profile</label>
              <input
                type="text"
                name="dnaProfile"
                value={formData.dnaProfile}
                onChange={handleInputChange}
                placeholder="DNA profile reference"
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="form-step">
            <div className="step-header">
              <Activity className="step-icon" />
              <h3>Physical Description</h3>
              <p>Physical characteristics and identifying marks</p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Height</label>
                <input
                  type="text"
                  name="height"
                  value={formData.height}
                  onChange={handleInputChange}
                  placeholder="e.g., 5'10&quot; or 178cm"
                />
              </div>
              <div className="form-group">
                <label>Weight</label>
                <input
                  type="text"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="e.g., 170 lbs or 77kg"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Eye Color</label>
                <select name="eyeColor" value={formData.eyeColor} onChange={handleInputChange}>
                  <option value="">Select Eye Color</option>
                  {eyeColorOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Hair Color</label>
                <select name="hairColor" value={formData.hairColor} onChange={handleInputChange}>
                  <option value="">Select Hair Color</option>
                  {hairColorOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Blood Type</label>
              <select name="bloodType" value={formData.bloodType} onChange={handleInputChange}>
                <option value="">Select Blood Type</option>
                {bloodTypeOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Distinguishing Marks</label>
              <textarea
                name="distinguishingMarks"
                value={formData.distinguishingMarks}
                onChange={handleInputChange}
                placeholder="Describe any distinctive features"
                rows="3"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Tattoos</label>
                <textarea
                  name="tattoos"
                  value={formData.tattoos}
                  onChange={handleInputChange}
                  placeholder="Describe tattoos and locations"
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Scars</label>
                <textarea
                  name="scars"
                  value={formData.scars}
                  onChange={handleInputChange}
                  placeholder="Describe scars and locations"
                  rows="3"
                />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="form-step">
            <div className="step-header">
              <Home className="step-icon" />
              <h3>Contact Information</h3>
              <p>Address and contact details</p>
            </div>

            <div className="form-group">
              <label>Street Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Enter complete street address"
                rows="3"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="Enter city"
                />
              </div>
              <div className="form-group">
                <label>State/Province</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  placeholder="Enter state or province"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>ZIP/Postal Code</label>
                <input
                  type="text"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleInputChange}
                  placeholder="Enter ZIP or postal code"
                />
              </div>
              <div className="form-group">
                <label>Country</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  placeholder="Enter country"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  placeholder="Enter phone number"
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter email address"
                />
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="form-step">
            <div className="step-header">
              <Shield className="step-icon" />
              <h3>Legal Information</h3>
              <p>Arrest details, charges, and court information</p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="required">Admission Date</label>
                <input
                  type="date"
                  name="admissionDate"
                  value={formData.admissionDate}
                  onChange={handleInputChange}
                  className={formErrors.admissionDate ? 'error' : ''}
                />
                {formErrors.admissionDate && <span className="error-message">{formErrors.admissionDate}</span>}
              </div>
              <div className="form-group">
                <label>Arrest Date</label>
                <input
                  type="date"
                  name="arrestDate"
                  value={formData.arrestDate}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Arrest Location</label>
                <input
                  type="text"
                  name="arrestLocation"
                  value={formData.arrestLocation}
                  onChange={handleInputChange}
                  placeholder="Enter arrest location"
                />
              </div>
              <div className="form-group">
                <label>Arresting Officer</label>
                <input
                  type="text"
                  name="arrestingOfficer"
                  value={formData.arrestingOfficer}
                  onChange={handleInputChange}
                  placeholder="Enter arresting officer name"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="required">Charges</label>
              <select
                name="charges"
                multiple
                value={formData.charges}
                onChange={handleInputChange}
                className={`multi-select ${formErrors.charges ? 'error' : ''}`}
                size="8"
              >
                {chargeOptions.map(charge => (
                  <option key={charge} value={charge}>{charge}</option>
                ))}
              </select>
              <small>Hold Ctrl/Cmd to select multiple charges</small>
              {formErrors.charges && <span className="error-message">{formErrors.charges}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Sentence</label>
                <input
                  type="text"
                  name="sentence"
                  value={formData.sentence}
                  onChange={handleInputChange}
                  placeholder="Enter sentence details"
                />
              </div>
              <div className="form-group">
                <label>Court Reference</label>
                <input
                  type="text"
                  name="courtReference"
                  value={formData.courtReference}
                  onChange={handleInputChange}
                  placeholder="Enter court reference"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Case Number</label>
                <input
                  type="text"
                  name="caseNumber"
                  value={formData.caseNumber}
                  onChange={handleInputChange}
                  placeholder="Enter case number"
                />
              </div>
              <div className="form-group">
                <label>Expected Release Date</label>
                <input
                  type="date"
                  name="expectedReleaseDate"
                  value={formData.expectedReleaseDate}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Bail Amount</label>
                <input
                  type="number"
                  name="bailAmount"
                  value={formData.bailAmount}
                  onChange={handleInputChange}
                  placeholder="Enter bail amount"
                />
              </div>
              <div className="form-group checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="bailPosted"
                    checked={formData.bailPosted}
                    onChange={handleInputChange}
                  />
                  <span>Bail Posted</span>
                </label>
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="form-step">
            <div className="step-header">
              <Phone className="step-icon" />
              <h3>Emergency Contact</h3>
              <p>Primary emergency contact information</p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="required">Contact Name</label>
                <input
                  type="text"
                  name="emergencyContactName"
                  value={formData.emergencyContactName}
                  onChange={handleInputChange}
                  placeholder="Enter emergency contact name"
                  className={formErrors.emergencyContactName ? 'error' : ''}
                />
                {formErrors.emergencyContactName && <span className="error-message">{formErrors.emergencyContactName}</span>}
              </div>
              <div className="form-group">
                <label>Relationship</label>
                <select
                  name="relationship"
                  value={formData.relationship}
                  onChange={handleInputChange}
                >
                  <option value="">Select Relationship</option>
                  {relationshipOptions.map(rel => (
                    <option key={rel} value={rel}>{rel}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="required">Phone Number</label>
                <input
                  type="tel"
                  name="contactPhone"
                  value={formData.contactPhone}
                  onChange={handleInputChange}
                  placeholder="Enter phone number"
                  className={formErrors.contactPhone ? 'error' : ''}
                />
                {formErrors.contactPhone && <span className="error-message">{formErrors.contactPhone}</span>}
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={handleInputChange}
                  placeholder="Enter email address"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Contact Address</label>
              <textarea
                name="contactAddress"
                value={formData.contactAddress}
                onChange={handleInputChange}
                placeholder="Enter contact address"
                rows="3"
              />
            </div>
          </div>
        );

      case 7:
        return (
          <div className="form-step">
            <div className="step-header">
              <Heart className="step-icon" />
              <h3>Medical Information</h3>
              <p>Health conditions and medical history</p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Medical Conditions</label>
                <textarea
                  name="medicalConditions"
                  value={formData.medicalConditions}
                  onChange={handleInputChange}
                  placeholder="Enter known medical conditions"
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Allergies</label>
                <textarea
                  name="allergies"
                  value={formData.allergies}
                  onChange={handleInputChange}
                  placeholder="Enter allergies and sensitivities"
                  rows="3"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Current Medications</label>
                <textarea
                  name="medications"
                  value={formData.medications}
                  onChange={handleInputChange}
                  placeholder="Enter current medications and dosages"
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Blood Pressure</label>
                <input
                  type="text"
                  name="bloodPressure"
                  value={formData.bloodPressure}
                  onChange={handleInputChange}
                  placeholder="e.g., 120/80"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Mental Health Status</label>
                <textarea
                  name="mentalHealthStatus"
                  value={formData.mentalHealthStatus}
                  onChange={handleInputChange}
                  placeholder="Enter mental health assessment"
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Disabilities</label>
                <textarea
                  name="disabilities"
                  value={formData.disabilities}
                  onChange={handleInputChange}
                  placeholder="Enter any physical or mental disabilities"
                  rows="3"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Last Medical Checkup</label>
                <input
                  type="date"
                  name="lastMedicalCheckup"
                  value={formData.lastMedicalCheckup}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="suicideRisk"
                    checked={formData.suicideRisk}
                    onChange={handleInputChange}
                  />
                  <span>Suicide Risk</span>
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Doctor/Medical Officer Notes</label>
              <textarea
                name="doctorNotes"
                value={formData.doctorNotes}
                onChange={handleInputChange}
                placeholder="Enter medical officer notes and observations"
                rows="4"
              />
            </div>
          </div>
        );

      case 8:
        return (
          <div className="form-step">
            <div className="step-header">
              <Shield className="step-icon" />
              <h3>Security & Additional Notes</h3>
              <p>Classification, behavior, and additional information</p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Risk Level</label>
                <select name="riskLevel" value={formData.riskLevel} onChange={handleInputChange}>
                  {riskLevelOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Security Classification</label>
                <select name="classification" value={formData.classification} onChange={handleInputChange}>
                  {classificationOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Cell Number</label>
                <input
                  type="text"
                  name="cellNumber"
                  value={formData.cellNumber}
                  onChange={handleInputChange}
                  placeholder="Enter cell number"
                />
              </div>
              <div className="form-group">
                <label>Block</label>
                <input
                  type="text"
                  name="block"
                  value={formData.block}
                  onChange={handleInputChange}
                  placeholder="Enter block"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Wing</label>
                <input
                  type="text"
                  name="wing"
                  value={formData.wing}
                  onChange={handleInputChange}
                  placeholder="Enter wing"
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select name="status" value={formData.status} onChange={handleInputChange}>
                  {statusOptions.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Behavior Reports</label>
                <textarea
                  name="behaviorReports"
                  value={formData.behaviorReports}
                  onChange={handleInputChange}
                  placeholder="Enter behavior observations and reports"
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Disciplinary Actions</label>
                <textarea
                  name="disciplinaryActions"
                  value={formData.disciplinaryActions}
                  onChange={handleInputChange}
                  placeholder="Enter disciplinary actions taken"
                  rows="3"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Privileges</label>
                <textarea
                  name="privileges"
                  value={formData.privileges}
                  onChange={handleInputChange}
                  placeholder="Enter privileges granted"
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Restrictions</label>
                <textarea
                  name="restrictions"
                  value={formData.restrictions}
                  onChange={handleInputChange}
                  placeholder="Enter restrictions imposed"
                  rows="3"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Additional Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="Enter any additional notes or observations"
                rows="4"
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="custodial-records">
      <div className="custodial-header">
        <div className="header-content">
          <div className="title-section">
            <Users className="page-icon" />
            <div>
              <h1>Custodial Records Management</h1>
              <p>Comprehensive inmate management system with photo documentation</p>
            </div>
          </div>

          <div className="header-actions">
            <div className="search-container">
              <Search className="search-icon" />
              <input
                type="text"
                placeholder="Search by name or prisoner number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="filter-controls">
              <select 
                value={filterStatus} 
                onChange={(e) => setFilterStatus(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Status</option>
                {statusOptions.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>

              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="filter-select"
              >
                <option value="admissionDate">Sort by Admission</option>
                <option value="fullName">Sort by Name</option>
                <option value="status">Sort by Status</option>
              </select>

              <button 
                className="sort-order-btn"
                onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>

            <div className="view-toggle">
              <button 
                className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
                title="Table View"
              >
                <FileText size={16} />
              </button>
              <button 
                className={`view-btn ${viewMode === 'cards' ? 'active' : ''}`}
                onClick={() => setViewMode('cards')}
                title="Card View"
              >
                <Users size={16} />
              </button>
            </div>

            <button 
              className="add-inmate-btn" 
              onClick={() => {
                resetForm();
                setShowAddModal(true);
              }}
            >
              <Plus className="btn-icon" />
              Add Inmate
            </button>
          </div>
        </div>
      </div>

      <div className="custodial-stats">
        {stats.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <div key={index} className={`stat-card ${stat.color}`}>
              <IconComponent className="stat-icon" />
              <div className="stat-info">
                <h3>{stat.title}</h3>
                <span className="stat-value">{stat.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="custodial-content">
        {viewMode === 'table' ? (
          <div className="inmates-table-container">
            <div className="table-wrapper">
              <table className="inmates-table">
                <thead>
                  <tr>
                    <th>Photo</th>
                    <th>Prisoner #</th>
                    <th>Full Name</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Admission Date</th>
                    <th>Charges</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInmates.map((inmate) => (
                    <tr key={inmate.id} className="table-row">
                      <td className="photo-cell">
                        {inmate.idPhoto ? (
                          <img 
                            src={`/uploads/${inmate.idPhoto.filename}`} 
                            alt={inmate.fullName}
                            className="table-photo"
                            onClick={() => handlePhotoClick(inmate.idPhoto, inmate.fullName)}
                          />
                        ) : (
                          <div className="table-avatar">
                            {inmate.fullName?.[0] || 'I'}
                          </div>
                        )}
                      </td>
                      <td className="prisoner-number">{inmate.prisonerNumber}</td>
                      <td className="inmate-name">
                        <div className="name-cell">
                          <span>{inmate.fullName}</span>
                        </div>
                      </td>
                      <td>{inmate.age || 'N/A'}</td>
                      <td>{inmate.gender || 'N/A'}</td>
                      <td>{new Date(inmate.admissionDate).toLocaleDateString()}</td>
                      <td>
                        <div className="charges-cell">
                          {inmate.charges?.slice(0, 2).map((charge, idx) => (
                            <span key={idx} className="charge-tag">{charge}</span>
                          ))}
                          {inmate.charges?.length > 2 && (
                            <span className="charge-more">+{inmate.charges.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge status-${inmate.status?.toLowerCase().replace(' ', '-')}`}>
                          {inmate.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="action-btn edit-btn"
                            onClick={() => handleEdit(inmate)}
                            title="Edit Record"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            className="action-btn delete-btn"
                            onClick={() => handleDelete(inmate.id)}
                            title="Delete Record"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="inmates-cards-container">
            {filteredInmates.map((inmate) => (
              <InmateCard key={inmate.id} inmate={inmate} />
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Inmate Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="add-inmate-modal">
            <div className="modal-header">
              <div className="modal-title">
                <Users className="modal-icon" />
                <div>
                  <h2>{selectedInmate ? 'Edit Inmate Record' : 'Add New Inmate'}</h2>
                  <p>Step {formStep} of {formSteps.length}: {formSteps.find(s => s.id === formStep)?.title}</p>
                </div>
              </div>
              <button 
                className="close-btn"
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="progress-container">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${(formStep / formSteps.length) * 100}%` }}
                ></div>
              </div>
              <div className="progress-steps">
                {formSteps.map((step) => {
                  const IconComponent = step.icon;
                  return (
                    <div 
                      key={step.id}
                      className={`progress-step ${formStep >= step.id ? 'completed' : ''} ${formStep === step.id ? 'active' : ''}`}
                    >
                      <div className="step-circle">
                        {formStep > step.id ? <CheckCircle size={16} /> : <IconComponent size={16} />}
                      </div>
                      <span className="step-label">{step.title}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="add-inmate-form">
              {renderFormStep()}

              <div className="form-actions">
                <div className="action-buttons">
                  <button 
                    type="button" 
                    className="cancel-btn"
                    onClick={() => {
                      setShowAddModal(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </button>
                  
                  {formStep > 1 && (
                    <button 
                      type="button" 
                      className="prev-btn"
                      onClick={prevStep}
                    >
                      Previous
                    </button>
                  )}
                  
                  {formStep < formSteps.length ? (
                    <button 
                      type="button" 
                      className="next-btn"
                      onClick={nextStep}
                    >
                      Next Step
                    </button>
                  ) : (
                    <button 
                      type="submit" 
                      className="submit-btn"
                      disabled={loading}
                    >
                      <Save size={16} />
                      {loading ? 'Saving...' : selectedInmate ? 'Update Record' : 'Add Inmate'}
                    </button>
                  )}
                </div>
                
                <div className="step-indicator">
                  Step {formStep} of {formSteps.length}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Photo Modal */}
      {showPhotoModal && selectedPhoto && (
        <div className="photo-modal-overlay" onClick={() => setShowPhotoModal(false)}>
          <div className="photo-modal" onClick={(e) => e.stopPropagation()}>
            <div className="photo-modal-header">
              <h3>ID Photo - {selectedPhoto.inmateName}</h3>
              <div className="photo-modal-actions">
                <button 
                  className="modal-action-btn"
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = `/uploads/${selectedPhoto.filename}`;
                    link.download = selectedPhoto.originalName || selectedPhoto.filename;
                    link.click();
                  }}
                  title="Download Photo"
                >
                  <Download size={20} />
                </button>
                <button 
                  className="modal-action-btn"
                  onClick={() => navigator.clipboard.writeText(`/uploads/${selectedPhoto.filename}`)}
                  title="Copy Photo URL"
                >
                  <Copy size={20} />
                </button>
                <button 
                  className="modal-close-btn"
                  onClick={() => setShowPhotoModal(false)}
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="photo-modal-content">
              <img 
                src={`/uploads/${selectedPhoto.filename}`} 
                alt={selectedPhoto.inmateName}
                className="modal-photo"
              />
              <div className="photo-details">
                <p><strong>File Name:</strong> {selectedPhoto.originalName || selectedPhoto.filename}</p>
                <p><strong>File Size:</strong> {(selectedPhoto.size / 1024 / 1024).toFixed(2)} MB</p>
                <p><strong>Upload Date:</strong> {new Date(selectedPhoto.uploadedAt).toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustodialRecords;
