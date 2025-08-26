
import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Plus, 
  Filter, 
  Search, 
  Calendar,
  Eye,
  Edit3,
  Trash2,
  BarChart3,
  PieChart,
  TrendingUp,
  Users,
  Shield,
  Activity,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Printer,
  Mail,
  Share2,
  RefreshCw,
  Car,
  Camera,
  FileCheck,
  Database,
  Link,
  UserCheck,
  Badge,
  Home,
  Building2,
  MapPin,
  Phone
} from 'lucide-react';
import './Reports.css';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDateRange, setFilterDateRange] = useState('all');
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [generateLoading, setGenerateLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  // Connected data sources
  const [obEntries, setObEntries] = useState([]);
  const [inmates, setInmates] = useState([]);
  const [licensePlates, setLicensePlates] = useState([]);
  const [evidence, setEvidence] = useState([]);
  const [officers, setOfficers] = useState([]);

  const reportTypes = [
    { 
      id: 'comprehensive', 
      name: 'Comprehensive Report', 
      icon: Database, 
      description: 'All-inclusive report with OB entries, inmates, vehicles, and evidence',
      modules: ['ob', 'custodial', 'plates', 'evidence']
    },
    { 
      id: 'incident_summary', 
      name: 'Incident Summary', 
      icon: AlertTriangle, 
      description: 'OB entries with linked evidence and officer details',
      modules: ['ob', 'evidence', 'officers']
    },
    { 
      id: 'custodial_report', 
      name: 'Custodial Report', 
      icon: Users, 
      description: 'Detailed inmate records with medical and security info',
      modules: ['custodial', 'officers']
    },
    { 
      id: 'vehicle_report', 
      name: 'Vehicle Report', 
      icon: Car, 
      description: 'License plate records with owner information',
      modules: ['plates', 'ob']
    },
    { 
      id: 'evidence_report', 
      name: 'Evidence Report', 
      icon: Camera, 
      description: 'Evidence chain of custody with linked cases',
      modules: ['evidence', 'ob', 'officers']
    },
    { 
      id: 'officer_activity', 
      name: 'Officer Activity', 
      icon: Badge, 
      description: 'Officer performance and case assignments',
      modules: ['officers', 'ob', 'custodial']
    },
    { 
      id: 'statistical', 
      name: 'Statistical Analysis', 
      icon: BarChart3, 
      description: 'Data analytics and trends across all modules',
      modules: ['ob', 'custodial', 'plates', 'evidence']
    }
  ];

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      console.log('🔍 Fetching comprehensive report data...');
      
      // Fetch all connected data sources
      const [
        reportsRes,
        obRes,
        inmatesRes,
        platesRes,
        evidenceRes,
        officersRes
      ] = await Promise.all([
        fetch('/api/reports'),
        fetch('/api/ob-entries'),
        fetch('/api/custodial-records'),
        fetch('/api/license-plates'),
        fetch('/api/evidence'),
        fetch('/api/officers')
      ]);

      const [
        reportsData,
        obData,
        inmatesData,
        platesData,
        evidenceData,
        officersData
      ] = await Promise.all([
        reportsRes.ok ? reportsRes.json() : { reports: [] },
        obRes.ok ? obRes.json() : { obEntries: [] },
        inmatesRes.ok ? inmatesRes.json() : { inmates: [] },
        platesRes.ok ? platesRes.json() : { licensePlates: [] },
        evidenceRes.ok ? evidenceRes.json() : { evidence: [] },
        officersRes.ok ? officersRes.json() : { officers: [] }
      ]);

      setReports(reportsData.reports || []);
      setObEntries(obData.obEntries || []);
      setInmates(inmatesData.inmates || []);
      setLicensePlates(platesData.licensePlates || []);
      setEvidence(evidenceData.evidence || []);
      setOfficers(officersData.officers || []);

      console.log('✅ All report data loaded successfully');
    } catch (error) {
      console.error('❌ Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateIntegratedReport = async (reportConfig) => {
    setGenerateLoading(true);
    try {
      console.log('📊 Generating integrated report:', reportConfig);

      // Filter data based on date range and criteria
      const filteredData = filterDataByDateRange(reportConfig.dateRange, reportConfig.criteria);
      
      // Generate comprehensive statistics
      const statistics = generateComprehensiveStats(filteredData, reportConfig.type);
      
      // Create cross-referenced data
      const crossReferences = generateCrossReferences(filteredData);
      
      // Build report content
      const reportContent = buildReportContent(filteredData, statistics, crossReferences, reportConfig);

      const reportPayload = {
        reportNumber: `RPT-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`,
        metadata: {
          title: reportConfig.title,
          type: reportConfig.type,
          description: reportConfig.description,
          modules: reportConfig.modules,
          dateRange: reportConfig.dateRange,
          criteria: reportConfig.criteria,
          generatedBy: 'System User', // Would use actual user from context
          generatedAt: new Date().toISOString()
        },
        content: reportContent,
        statistics: statistics,
        crossReferences: crossReferences,
        data: {
          obEntries: filteredData.obEntries,
          inmates: filteredData.inmates,
          licensePlates: filteredData.licensePlates,
          evidence: filteredData.evidence,
          officers: filteredData.officers
        },
        workflow: {
          status: 'Generated',
          priority: reportConfig.priority || 'Medium',
          requestedBy: 1 // Would use actual user ID
        }
      };

      // Save report to backend
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reportPayload)
      });

      if (response.ok) {
        const savedReport = await response.json();
        console.log('✅ Integrated report generated successfully');
        
        setReports(prev => [savedReport.report, ...prev]);
        setShowGenerateModal(false);
        
        // Show preview
        setPreviewData(savedReport.report);
        setShowPreview(true);
        
        return savedReport.report;
      } else {
        throw new Error('Failed to save report');
      }
    } catch (error) {
      console.error('❌ Error generating report:', error);
      alert('Failed to generate report. Please try again.');
    } finally {
      setGenerateLoading(false);
    }
  };

  const filterDataByDateRange = (dateRange, criteria = {}) => {
    const now = new Date();
    let startDate, endDate = now;
    
    switch (dateRange) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3);
        startDate = new Date(now.getFullYear(), quarter * 3, 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      case 'custom':
        startDate = criteria.startDate ? new Date(criteria.startDate) : new Date(0);
        endDate = criteria.endDate ? new Date(criteria.endDate) : now;
        break;
      default:
        startDate = new Date(0);
    }

    return {
      obEntries: obEntries.filter(entry => {
        const entryDate = new Date(entry.createdAt || entry.dateTime);
        const matchesDate = entryDate >= startDate && entryDate <= endDate;
        const matchesStatus = !criteria.status || entry.status === criteria.status;
        const matchesType = !criteria.incidentType || entry.incidentType === criteria.incidentType;
        return matchesDate && matchesStatus && matchesType;
      }),
      inmates: inmates.filter(inmate => {
        const admissionDate = new Date(inmate.admissionDate || inmate.createdAt);
        const matchesDate = admissionDate >= startDate && admissionDate <= endDate;
        const matchesStatus = !criteria.inmateStatus || inmate.status === criteria.inmateStatus;
        const matchesRisk = !criteria.riskLevel || inmate.riskLevel === criteria.riskLevel;
        return matchesDate && matchesStatus && matchesRisk;
      }),
      licensePlates: licensePlates.filter(plate => {
        const createdDate = new Date(plate.createdAt);
        return createdDate >= startDate && createdDate <= endDate;
      }),
      evidence: evidence.filter(item => {
        const collectedDate = new Date(item.collectedAt || item.createdAt);
        const matchesDate = collectedDate >= startDate && collectedDate <= endDate;
        const matchesType = !criteria.evidenceType || item.type === criteria.evidenceType;
        const matchesStatus = !criteria.evidenceStatus || item.status === criteria.evidenceStatus;
        return matchesDate && matchesType && matchesStatus;
      }),
      officers: officers.filter(officer => {
        const matchesStatus = !criteria.officerStatus || officer.status === criteria.officerStatus;
        const matchesDepartment = !criteria.department || officer.department === criteria.department;
        return matchesStatus && matchesDepartment;
      })
    };
  };

  const generateComprehensiveStats = (filteredData, reportType) => {
    const stats = {
      summary: {
        totalOBEntries: filteredData.obEntries.length,
        totalInmates: filteredData.inmates.length,
        totalVehicles: filteredData.licensePlates.length,
        totalEvidence: filteredData.evidence.length,
        totalOfficers: filteredData.officers.length
      },
      obStats: {
        byType: filteredData.obEntries.reduce((acc, entry) => {
          const type = entry.incidentType || entry.type || 'Unknown';
          acc[type] = (acc[type] || 0) + 1;
          return acc;
        }, {}),
        byStatus: filteredData.obEntries.reduce((acc, entry) => {
          const status = entry.status || 'Unknown';
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        }, {}),
        bySeverity: filteredData.obEntries.reduce((acc, entry) => {
          const severity = entry.incidentSeverity || 'Unknown';
          acc[severity] = (acc[severity] || 0) + 1;
          return acc;
        }, {})
      },
      custodialStats: {
        byStatus: filteredData.inmates.reduce((acc, inmate) => {
          const status = inmate.status || 'Unknown';
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        }, {}),
        byRiskLevel: filteredData.inmates.reduce((acc, inmate) => {
          const risk = inmate.riskLevel || 'Unknown';
          acc[risk] = (acc[risk] || 0) + 1;
          return acc;
        }, {}),
        byGender: filteredData.inmates.reduce((acc, inmate) => {
          const gender = inmate.gender || 'Unknown';
          acc[gender] = (acc[gender] || 0) + 1;
          return acc;
        }, {}),
        averageAge: filteredData.inmates.reduce((sum, inmate) => {
          return sum + (parseInt(inmate.age) || 0);
        }, 0) / (filteredData.inmates.length || 1)
      },
      evidenceStats: {
        byType: filteredData.evidence.reduce((acc, item) => {
          const type = item.type || 'Unknown';
          acc[type] = (acc[type] || 0) + 1;
          return acc;
        }, {}),
        byStatus: filteredData.evidence.reduce((acc, item) => {
          const status = item.status || 'Unknown';
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        }, {})
      },
      officerStats: {
        byDepartment: filteredData.officers.reduce((acc, officer) => {
          const dept = officer.department || 'Unknown';
          acc[dept] = (acc[dept] || 0) + 1;
          return acc;
        }, {}),
        byStatus: filteredData.officers.reduce((acc, officer) => {
          const status = officer.status || 'Unknown';
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        }, {}),
        byPosition: filteredData.officers.reduce((acc, officer) => {
          const position = officer.position || 'Unknown';
          acc[position] = (acc[position] || 0) + 1;
          return acc;
        }, {})
      }
    };

    return stats;
  };

  const generateCrossReferences = (filteredData) => {
    const crossRefs = {
      obWithEvidence: [],
      obWithInmates: [],
      inmatesWithCharges: [],
      evidenceWithOfficers: [],
      vehicleOwners: []
    };

    // Link OB entries with evidence
    filteredData.obEntries.forEach(ob => {
      const linkedEvidence = filteredData.evidence.filter(ev => 
        ev.obId === ob.id || ev.caseId === ob.caseId
      );
      if (linkedEvidence.length > 0) {
        crossRefs.obWithEvidence.push({
          obEntry: ob,
          evidence: linkedEvidence
        });
      }
    });

    // Link OB entries with inmates (by charges or case reference)
    filteredData.obEntries.forEach(ob => {
      const relatedInmates = filteredData.inmates.filter(inmate => 
        inmate.charges?.some(charge => 
          ob.incidentType?.toLowerCase().includes(charge.toLowerCase())
        ) || inmate.courtReference === ob.courtReference
      );
      if (relatedInmates.length > 0) {
        crossRefs.obWithInmates.push({
          obEntry: ob,
          inmates: relatedInmates
        });
      }
    });

    // Group inmates by charges
    const chargeGroups = {};
    filteredData.inmates.forEach(inmate => {
      inmate.charges?.forEach(charge => {
        if (!chargeGroups[charge]) chargeGroups[charge] = [];
        chargeGroups[charge].push(inmate);
      });
    });
    crossRefs.inmatesWithCharges = Object.entries(chargeGroups).map(([charge, inmates]) => ({
      charge,
      inmates,
      count: inmates.length
    }));

    // Link evidence with collecting officers
    filteredData.evidence.forEach(ev => {
      const officer = filteredData.officers.find(off => 
        off.id === ev.collectedBy || off.badgeNumber === ev.collectedBy
      );
      if (officer) {
        crossRefs.evidenceWithOfficers.push({
          evidence: ev,
          officer: officer
        });
      }
    });

    return crossRefs;
  };

  const buildReportContent = (filteredData, statistics, crossReferences, config) => {
    const sections = [];

    // Executive Summary
    sections.push({
      title: 'Executive Summary',
      content: `
        This ${config.type.replace('_', ' ')} report covers the period from ${config.dateRange} and includes comprehensive data from multiple police management modules.
        
        Key Highlights:
        • Total Incidents Recorded: ${statistics.summary.totalOBEntries}
        • Active Inmates: ${statistics.summary.totalInmates}
        • Vehicles Registered: ${statistics.summary.totalVehicles}
        • Evidence Items: ${statistics.summary.totalEvidence}
        • Officers Involved: ${statistics.summary.totalOfficers}
        
        This report provides integrated analysis across occurrence book entries, custodial records, vehicle registrations, and evidence management to support operational decisions and compliance requirements.
      `
    });

    // Incident Analysis (if OB entries included)
    if (config.modules.includes('ob') && filteredData.obEntries.length > 0) {
      sections.push({
        title: 'Incident Analysis',
        content: `
          During the reporting period, ${filteredData.obEntries.length} incidents were recorded.
          
          Breakdown by Type:
          ${Object.entries(statistics.obStats.byType).map(([type, count]) => 
            `• ${type}: ${count} incidents`
          ).join('\n')}
          
          Status Distribution:
          ${Object.entries(statistics.obStats.byStatus).map(([status, count]) => 
            `• ${status}: ${count} cases`
          ).join('\n')}
        `,
        data: filteredData.obEntries
      });
    }

    // Custodial Management (if inmates included)
    if (config.modules.includes('custodial') && filteredData.inmates.length > 0) {
      sections.push({
        title: 'Custodial Management',
        content: `
          Current custodial population: ${filteredData.inmates.length} inmates
          Average age: ${statistics.custodialStats.averageAge.toFixed(1)} years
          
          Status Breakdown:
          ${Object.entries(statistics.custodialStats.byStatus).map(([status, count]) => 
            `• ${status}: ${count} inmates`
          ).join('\n')}
          
          Risk Level Distribution:
          ${Object.entries(statistics.custodialStats.byRiskLevel).map(([risk, count]) => 
            `• ${risk}: ${count} inmates`
          ).join('\n')}
        `,
        data: filteredData.inmates
      });
    }

    // Vehicle Registration Analysis
    if (config.modules.includes('plates') && filteredData.licensePlates.length > 0) {
      sections.push({
        title: 'Vehicle Registration Analysis',
        content: `
          Total registered vehicles: ${filteredData.licensePlates.length}
          
          This section includes comprehensive vehicle ownership data with cross-references to incident reports where applicable.
        `,
        data: filteredData.licensePlates
      });
    }

    // Evidence Management
    if (config.modules.includes('evidence') && filteredData.evidence.length > 0) {
      sections.push({
        title: 'Evidence Management',
        content: `
          Evidence items processed: ${filteredData.evidence.length}
          
          Evidence by Type:
          ${Object.entries(statistics.evidenceStats.byType).map(([type, count]) => 
            `• ${type}: ${count} items`
          ).join('\n')}
          
          Chain of Custody Status:
          ${Object.entries(statistics.evidenceStats.byStatus).map(([status, count]) => 
            `• ${status}: ${count} items`
          ).join('\n')}
        `,
        data: filteredData.evidence
      });
    }

    // Cross-Reference Analysis
    if (crossReferences.obWithEvidence.length > 0 || crossReferences.obWithInmates.length > 0) {
      sections.push({
        title: 'Cross-Reference Analysis',
        content: `
          This section highlights connections between different data modules:
          
          • ${crossReferences.obWithEvidence.length} incidents have associated evidence
          • ${crossReferences.obWithInmates.length} incidents are linked to custodial records
          • ${crossReferences.inmatesWithCharges.length} different charge categories identified
        `,
        data: crossReferences
      });
    }

    return sections;
  };

  const exportReport = async (report, format = 'pdf') => {
    try {
      console.log(`📄 Exporting report as ${format}:`, report.reportNumber);
      
      if (format === 'json') {
        // Export as JSON
        const dataStr = JSON.stringify(report, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${report.reportNumber}_export.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else if (format === 'csv') {
        // Export summary as CSV
        const csvData = generateCSVData(report);
        const dataBlob = new Blob([csvData], { type: 'text/csv' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${report.reportNumber}_summary.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else {
        // Default PDF export (would integrate with PDF library in production)
        const printContent = generatePrintableHTML(report);
        const printWindow = window.open('', '_blank');
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();
      }
      
      console.log('✅ Report exported successfully');
    } catch (error) {
      console.error('❌ Error exporting report:', error);
      alert('Failed to export report');
    }
  };

  const generateCSVData = (report) => {
    let csvContent = `Report Number,${report.reportNumber}\n`;
    csvContent += `Title,${report.metadata?.title || 'N/A'}\n`;
    csvContent += `Generated At,${new Date(report.metadata?.generatedAt).toLocaleString()}\n`;
    csvContent += `Type,${report.metadata?.type || 'N/A'}\n\n`;

    // Add statistics
    if (report.statistics) {
      csvContent += 'SUMMARY STATISTICS\n';
      Object.entries(report.statistics.summary || {}).forEach(([key, value]) => {
        csvContent += `${key},${value}\n`;
      });
      csvContent += '\n';
    }

    return csvContent;
  };

  const generatePrintableHTML = (report) => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${report.reportNumber} - Police Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
          .section { margin-bottom: 30px; }
          .section h2 { color: #2563eb; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; }
          .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; }
          .stat-item { padding: 10px; border: 1px solid #d1d5db; border-radius: 5px; }
          .data-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          .data-table th, .data-table td { border: 1px solid #d1d5db; padding: 8px; text-align: left; }
          .data-table th { background-color: #f3f4f6; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${report.metadata?.title || 'Police Report'}</h1>
          <p><strong>Report Number:</strong> ${report.reportNumber}</p>
          <p><strong>Generated:</strong> ${new Date(report.metadata?.generatedAt).toLocaleString()}</p>
          <p><strong>Type:</strong> ${report.metadata?.type?.replace('_', ' ') || 'N/A'}</p>
        </div>
        
        ${report.content?.map(section => `
          <div class="section">
            <h2>${section.title}</h2>
            <div>${section.content?.replace(/\n/g, '<br>')}</div>
          </div>
        `).join('') || ''}
        
        <div class="section">
          <h2>Statistical Summary</h2>
          <div class="stats-grid">
            ${Object.entries(report.statistics?.summary || {}).map(([key, value]) => `
              <div class="stat-item">
                <strong>${key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</strong><br>
                ${value}
              </div>
            `).join('')}
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const deleteReport = async (reportId) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return;
    
    try {
      const response = await fetch(`/api/reports/${reportId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setReports(prev => prev.filter(r => r._id !== reportId));
        console.log('✅ Report deleted successfully');
      } else {
        alert('Failed to delete report');
      }
    } catch (error) {
      console.error('❌ Error deleting report:', error);
      alert('Failed to delete report');
    }
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.metadata?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.reportNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || report.metadata?.type === filterType;
    const matchesStatus = filterStatus === 'all' || report.workflow?.status === filterStatus;
    
    let matchesDate = true;
    if (filterDateRange !== 'all') {
      const reportDate = new Date(report.createdAt);
      const now = new Date();
      
      switch (filterDateRange) {
        case 'today':
          matchesDate = reportDate.toDateString() === now.toDateString();
          break;
        case 'week':
          matchesDate = reportDate >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          matchesDate = reportDate >= new Date(now.getFullYear(), now.getMonth(), 1);
          break;
      }
    }
    
    return matchesSearch && matchesType && matchesStatus && matchesDate;
  });

  const GenerateReportModal = () => {
    const [reportForm, setReportForm] = useState({
      type: 'comprehensive',
      title: '',
      description: '',
      dateRange: 'month',
      modules: ['ob', 'custodial', 'plates', 'evidence'],
      criteria: {
        status: '',
        incidentType: '',
        inmateStatus: '',
        riskLevel: '',
        evidenceType: '',
        department: '',
        startDate: '',
        endDate: ''
      },
      includeStats: true,
      includeCharts: true,
      priority: 'medium'
    });

    const handleModuleChange = (moduleId, checked) => {
      setReportForm(prev => ({
        ...prev,
        modules: checked 
          ? [...prev.modules, moduleId]
          : prev.modules.filter(m => m !== moduleId)
      }));
    };

    const handleCriteriaChange = (field, value) => {
      setReportForm(prev => ({
        ...prev,
        criteria: { ...prev.criteria, [field]: value }
      }));
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      if (!reportForm.title.trim()) {
        alert('Please enter a report title');
        return;
      }
      if (reportForm.modules.length === 0) {
        alert('Please select at least one data module');
        return;
      }
      generateIntegratedReport(reportForm);
    };

    const selectedReportType = reportTypes.find(t => t.id === reportForm.type);

    return (
      <div className="modal-overlay" onClick={() => setShowGenerateModal(false)}>
        <div className="modal-content generate-modal" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>Generate Integrated Report</h2>
            <button className="modal-close" onClick={() => setShowGenerateModal(false)}>×</button>
          </div>
          
          <form onSubmit={handleSubmit} className="report-form">
            <div className="form-section">
              <h3>Report Configuration</h3>
              
              <div className="form-group">
                <label>Report Type</label>
                <select 
                  value={reportForm.type} 
                  onChange={(e) => {
                    const selectedType = reportTypes.find(t => t.id === e.target.value);
                    setReportForm({
                      ...reportForm, 
                      type: e.target.value,
                      modules: selectedType?.modules || []
                    });
                  }}
                  className="form-select"
                >
                  {reportTypes.map(type => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
                {selectedReportType && (
                  <p className="form-help">{selectedReportType.description}</p>
                )}
              </div>

              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={reportForm.title}
                  onChange={(e) => setReportForm({...reportForm, title: e.target.value})}
                  placeholder="Enter report title"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={reportForm.description}
                  onChange={(e) => setReportForm({...reportForm, description: e.target.value})}
                  placeholder="Enter report description"
                  className="form-textarea"
                  rows={3}
                />
              </div>
            </div>

            <div className="form-section">
              <h3>Data Sources</h3>
              <div className="modules-grid">
                <label className="module-checkbox">
                  <input
                    type="checkbox"
                    checked={reportForm.modules.includes('ob')}
                    onChange={(e) => handleModuleChange('ob', e.target.checked)}
                  />
                  <div className="module-card">
                    <FileText className="module-icon" />
                    <span>Occurrence Book</span>
                    <small>{obEntries.length} entries</small>
                  </div>
                </label>

                <label className="module-checkbox">
                  <input
                    type="checkbox"
                    checked={reportForm.modules.includes('custodial')}
                    onChange={(e) => handleModuleChange('custodial', e.target.checked)}
                  />
                  <div className="module-card">
                    <Users className="module-icon" />
                    <span>Custodial Records</span>
                    <small>{inmates.length} inmates</small>
                  </div>
                </label>

                <label className="module-checkbox">
                  <input
                    type="checkbox"
                    checked={reportForm.modules.includes('plates')}
                    onChange={(e) => handleModuleChange('plates', e.target.checked)}
                  />
                  <div className="module-card">
                    <Car className="module-icon" />
                    <span>License Plates</span>
                    <small>{licensePlates.length} vehicles</small>
                  </div>
                </label>

                <label className="module-checkbox">
                  <input
                    type="checkbox"
                    checked={reportForm.modules.includes('evidence')}
                    onChange={(e) => handleModuleChange('evidence', e.target.checked)}
                  />
                  <div className="module-card">
                    <Camera className="module-icon" />
                    <span>Evidence Log</span>
                    <small>{evidence.length} items</small>
                  </div>
                </label>
              </div>
            </div>

            <div className="form-section">
              <h3>Filters & Criteria</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Date Range</label>
                  <select 
                    value={reportForm.dateRange} 
                    onChange={(e) => setReportForm({...reportForm, dateRange: e.target.value})}
                    className="form-select"
                  >
                    <option value="today">Today</option>
                    <option value="week">This Week</option>
                    <option value="month">This Month</option>
                    <option value="quarter">This Quarter</option>
                    <option value="year">This Year</option>
                    <option value="all">All Time</option>
                    <option value="custom">Custom Range</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Priority</label>
                  <select 
                    value={reportForm.priority} 
                    onChange={(e) => setReportForm({...reportForm, priority: e.target.value})}
                    className="form-select"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              {reportForm.dateRange === 'custom' && (
                <div className="form-row">
                  <div className="form-group">
                    <label>Start Date</label>
                    <input
                      type="date"
                      value={reportForm.criteria.startDate}
                      onChange={(e) => handleCriteriaChange('startDate', e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label>End Date</label>
                    <input
                      type="date"
                      value={reportForm.criteria.endDate}
                      onChange={(e) => handleCriteriaChange('endDate', e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
              )}

              <div className="form-row">
                <div className="form-group">
                  <label>Incident Type Filter</label>
                  <select 
                    value={reportForm.criteria.incidentType} 
                    onChange={(e) => handleCriteriaChange('incidentType', e.target.value)}
                    className="form-select"
                  >
                    <option value="">All Types</option>
                    <option value="Theft">Theft</option>
                    <option value="Assault">Assault</option>
                    <option value="Burglary">Burglary</option>
                    <option value="Traffic Violation">Traffic Violation</option>
                    <option value="Drug Offense">Drug Offense</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Status Filter</label>
                  <select 
                    value={reportForm.criteria.status} 
                    onChange={(e) => handleCriteriaChange('status', e.target.value)}
                    className="form-select"
                  >
                    <option value="">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Completed">Completed</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Report Options</h3>
              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={reportForm.includeStats}
                    onChange={(e) => setReportForm({...reportForm, includeStats: e.target.checked})}
                  />
                  Include Statistical Analysis
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={reportForm.includeCharts}
                    onChange={(e) => setReportForm({...reportForm, includeCharts: e.target.checked})}
                  />
                  Include Charts and Graphs
                </label>
              </div>
            </div>

            <div className="modal-actions">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => setShowGenerateModal(false)}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={generateLoading}
              >
                {generateLoading ? (
                  <>
                    <RefreshCw className="btn-icon spinning" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Plus className="btn-icon" />
                    Generate Report
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const ReportPreview = ({ report, onClose }) => (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content report-preview-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{report.metadata?.title}</h2>
          <div className="preview-actions">
            <button 
              className="btn btn-secondary"
              onClick={() => exportReport(report, 'pdf')}
            >
              <Printer size={16} />
              Print/PDF
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => exportReport(report, 'json')}
            >
              <Download size={16} />
              Export JSON
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => exportReport(report, 'csv')}
            >
              <FileText size={16} />
              Export CSV
            </button>
            <button className="modal-close" onClick={onClose}>×</button>
          </div>
        </div>
        
        <div className="report-preview-content">
          <div className="report-header">
            <div className="report-meta">
              <p><strong>Report Number:</strong> {report.reportNumber}</p>
              <p><strong>Type:</strong> {report.metadata?.type?.replace('_', ' ')}</p>
              <p><strong>Generated:</strong> {new Date(report.metadata?.generatedAt).toLocaleString()}</p>
              <p><strong>Modules:</strong> {report.metadata?.modules?.join(', ')}</p>
            </div>
          </div>

          {report.statistics && (
            <div className="stats-section">
              <h3>Summary Statistics</h3>
              <div className="stats-grid">
                {Object.entries(report.statistics.summary).map(([key, value]) => (
                  <div key={key} className="stat-card">
                    <div className="stat-value">{value}</div>
                    <div className="stat-label">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {report.content?.map((section, index) => (
            <div key={index} className="content-section">
              <h3>{section.title}</h3>
              <div className="section-content">
                {section.content.split('\n').map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              
              {section.data && Array.isArray(section.data) && section.data.length > 0 && (
                <div className="section-data">
                  <h4>Data ({section.data.length} items)</h4>
                  <div className="data-preview">
                    {section.data.slice(0, 5).map((item, i) => (
                      <div key={i} className="data-item">
                        {typeof item === 'object' ? (
                          <span>
                            {item.fullName || item.plateNumber || item.obNumber || item.evidenceNumber || 'Item'} 
                            {item.id ? ` (ID: ${item.id})` : ''}
                          </span>
                        ) : (
                          <span>{item}</span>
                        )}
                      </div>
                    ))}
                    {section.data.length > 5 && (
                      <div className="data-more">... and {section.data.length - 5} more items</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="reports-loading">
        <div className="loading-spinner"></div>
        <h2>Loading Integrated Reports...</h2>
        <p>Fetching data from all connected modules</p>
      </div>
    );
  }

  return (
    <div className="reports-container">
      <div className="reports-header">
        <div className="header-content">
          <h1>Integrated Reports Management</h1>
          <p>Generate comprehensive reports connecting OB entries, custodial records, license plates, and evidence</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => setShowGenerateModal(true)}>
            <Plus size={18} />
            Generate Report
          </button>
          <button className="btn btn-secondary" onClick={fetchAllData}>
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>
      </div>

      {/* Data Overview */}
      <div className="data-overview">
        <div className="overview-card">
          <FileText className="overview-icon" />
          <div className="overview-content">
            <div className="overview-value">{obEntries.length}</div>
            <div className="overview-label">OB Entries</div>
          </div>
        </div>
        <div className="overview-card">
          <Users className="overview-icon" />
          <div className="overview-content">
            <div className="overview-value">{inmates.length}</div>
            <div className="overview-label">Inmates</div>
          </div>
        </div>
        <div className="overview-card">
          <Car className="overview-icon" />
          <div className="overview-content">
            <div className="overview-value">{licensePlates.length}</div>
            <div className="overview-label">Vehicles</div>
          </div>
        </div>
        <div className="overview-card">
          <Camera className="overview-icon" />
          <div className="overview-content">
            <div className="overview-value">{evidence.length}</div>
            <div className="overview-label">Evidence</div>
          </div>
        </div>
        <div className="overview-card">
          <Badge className="overview-icon" />
          <div className="overview-content">
            <div className="overview-value">{officers.length}</div>
            <div className="overview-label">Officers</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="reports-filters">
        <div className="search-container">
          <Search className="search-icon" />
          <input
            type="text"
            placeholder="Search reports by title or number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-controls">
          <div className="filter-group">
            <Filter size={16} />
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
              <option value="all">All Types</option>
              {reportTypes.map(type => (
                <option key={type.id} value={type.id}>{type.name}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="all">All Status</option>
              <option value="Generated">Generated</option>
              <option value="Draft">Draft</option>
              <option value="Published">Published</option>
            </select>
          </div>

          <div className="filter-group">
            <Calendar size={16} />
            <select value={filterDateRange} onChange={(e) => setFilterDateRange(e.target.value)}>
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>
        </div>
      </div>

      {/* Report Types Grid */}
      <div className="report-types-section">
        <h3>Report Templates</h3>
        <div className="report-types-grid">
          {reportTypes.map(type => {
            const IconComponent = type.icon;
            return (
              <div 
                key={type.id} 
                className="report-type-card"
                onClick={() => {
                  setShowGenerateModal(true);
                  // Could pre-fill form with selected type
                }}
              >
                <IconComponent className="report-type-icon" />
                <h4>{type.name}</h4>
                <p>{type.description}</p>
                <div className="modules-list">
                  {type.modules.map(module => (
                    <span key={module} className={`module-tag module-${module}`}>
                      {module}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Generated Reports List */}
      <div className="reports-list">
        <div className="list-header">
          <h3>Generated Reports ({filteredReports.length})</h3>
        </div>

        {filteredReports.length === 0 ? (
          <div className="empty-state">
            <FileText size={64} />
            <h3>No Reports Found</h3>
            <p>
              {searchTerm || filterType !== 'all' || filterStatus !== 'all' || filterDateRange !== 'all'
                ? 'No reports match your current filters'
                : 'No reports have been generated yet'
              }
            </p>
            <button className="btn btn-primary" onClick={() => setShowGenerateModal(true)}>
              <Plus size={18} />
              Generate Your First Report
            </button>
          </div>
        ) : (
          <div className="reports-grid">
            {filteredReports.map(report => {
              const reportType = reportTypes.find(t => t.id === report.metadata?.type) || reportTypes[0];
              const IconComponent = reportType.icon;

              return (
                <div key={report._id} className="report-card">
                  <div className="report-card-header">
                    <div className="report-icon">
                      <IconComponent size={24} />
                    </div>
                    <div className="report-modules">
                      {report.metadata?.modules?.map(module => (
                        <span key={module} className={`module-indicator module-${module}`}>
                          {module}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="report-card-content">
                    <h4 className="report-title">{report.metadata?.title || 'Untitled Report'}</h4>
                    <p className="report-number">#{report.reportNumber}</p>
                    <p className="report-type">{reportType.name}</p>
                    
                    {report.metadata?.description && (
                      <p className="report-description">{report.metadata.description}</p>
                    )}

                    <div className="report-meta">
                      <span className="report-date">
                        <Calendar size={14} />
                        {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                      <span className="report-status">
                        <CheckCircle size={14} />
                        {report.workflow?.status || 'Generated'}
                      </span>
                    </div>

                    {report.statistics?.summary && (
                      <div className="report-stats-preview">
                        <div className="stat-mini">
                          <span className="stat-label">OB:</span>
                          <span className="stat-value">{report.statistics.summary.totalOBEntries || 0}</span>
                        </div>
                        <div className="stat-mini">
                          <span className="stat-label">Inmates:</span>
                          <span className="stat-value">{report.statistics.summary.totalInmates || 0}</span>
                        </div>
                        <div className="stat-mini">
                          <span className="stat-label">Evidence:</span>
                          <span className="stat-value">{report.statistics.summary.totalEvidence || 0}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="report-card-actions">
                    <button 
                      className="action-btn view-btn"
                      onClick={() => {
                        setPreviewData(report);
                        setShowPreview(true);
                      }}
                      title="View Report"
                    >
                      <Eye size={16} />
                    </button>
                    <button 
                      className="action-btn download-btn"
                      onClick={() => exportReport(report, 'pdf')}
                      title="Export Report"
                    >
                      <Download size={16} />
                    </button>
                    <button 
                      className="action-btn print-btn"
                      onClick={() => exportReport(report, 'pdf')}
                      title="Print Report"
                    >
                      <Printer size={16} />
                    </button>
                    <button 
                      className="action-btn delete-btn"
                      onClick={() => deleteReport(report._id)}
                      title="Delete Report"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Generate Report Modal */}
      {showGenerateModal && <GenerateReportModal />}

      {/* Report Preview Modal */}
      {showPreview && previewData && (
        <ReportPreview 
          report={previewData} 
          onClose={() => {
            setShowPreview(false);
            setPreviewData(null);
          }} 
        />
      )}
    </div>
  );
};

export default Reports;
