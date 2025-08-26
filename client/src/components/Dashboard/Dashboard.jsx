
import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Users, 
  FileText, 
  AlertTriangle, 
  Shield, 
  TrendingUp, 
  Calendar, 
  MapPin, 
  Clock, 
  Filter,
  RefreshCw,
  Download,
  Eye,
  Search,
  Plus,
  ArrowUp,
  ArrowDown,
  AlertCircle,
  CheckCircle,
  XCircle,
  Zap
} from 'lucide-react';
import './Dashboard.css';

const Dashboard = ({ setActiveSection }) => {
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalCases: 0,
      activeCases: 0,
      totalOBEntries: 0,
      totalEvidence: 0,
      totalInmates: 0,
      totalVehicles: 0,
      totalReports: 0,
      totalOfficers: 0
    },
    recentActivity: [],
    alerts: [],
    charts: {},
    trends: {}
  });
  
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('today');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [timeFilter]);

  const fetchDashboardData = async () => {
    setRefreshing(true);
    try {
      console.log('🔍 Fetching comprehensive dashboard data...');
      
      // Fetch all data in parallel for better performance
      const [
        casesResponse,
        obEntriesResponse,
        evidenceResponse,
        inmatesResponse,
        vehiclesResponse,
        reportsResponse,
        officersResponse
      ] = await Promise.all([
        fetch('/api/cases').catch(() => ({ ok: false })),
        fetch('/api/ob-entries').catch(() => ({ ok: false })),
        fetch('/api/evidence').catch(() => ({ ok: false })),
        fetch('/api/inmates').catch(() => ({ ok: false })),
        fetch('/api/license-plates').catch(() => ({ ok: false })),
        fetch('/api/reports').catch(() => ({ ok: false })),
        fetch('/api/officers').catch(() => ({ ok: false }))
      ]);

      // Process responses
      const cases = casesResponse.ok ? (await casesResponse.json()).cases || [] : [];
      const obEntries = obEntriesResponse.ok ? (await obEntriesResponse.json()).obEntries || [] : [];
      const evidence = evidenceResponse.ok ? (await evidenceResponse.json()).evidenceItems || [] : [];
      const inmates = inmatesResponse.ok ? (await inmatesResponse.json()).inmates || [] : [];
      const vehicles = vehiclesResponse.ok ? (await vehiclesResponse.json()).vehicles || [] : [];
      const reports = reportsResponse.ok ? (await reportsResponse.json()).reports || [] : [];
      const officers = officersResponse.ok ? (await officersResponse.json()).officers || [] : [];

      // Calculate statistics
      const stats = {
        totalCases: cases.length,
        activeCases: cases.filter(c => c.status?.current !== 'Closed').length,
        totalOBEntries: obEntries.length,
        totalEvidence: evidence.length,
        totalInmates: inmates.filter(i => i.status?.current === 'Active').length,
        totalVehicles: vehicles.length,
        totalReports: reports.length,
        totalOfficers: officers.filter(o => o.status?.isActive).length
      };

      // Generate recent activity
      const recentActivity = generateRecentActivity(obEntries, cases, evidence);

      // Generate alerts
      const alerts = generateAlerts(cases, evidence, inmates, vehicles);

      // Calculate trends
      const trends = calculateTrends(obEntries, cases, evidence);

      setDashboardData({
        stats,
        recentActivity: recentActivity.slice(0, 10),
        alerts: alerts.slice(0, 5),
        charts: generateChartData(obEntries, cases, evidence),
        trends
      });

      console.log('✅ Dashboard data loaded successfully');
    } catch (error) {
      console.error('❌ Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const generateRecentActivity = (obEntries, cases, evidence) => {
    const activities = [];
    
    // Recent OB entries
    obEntries.slice(0, 5).forEach(entry => {
      activities.push({
        id: entry._id,
        type: 'ob_entry',
        title: `New OB Entry: ${entry.obNumber}`,
        description: entry.incident?.description || entry.incidentDescription,
        timestamp: entry.createdAt || entry.dateTime,
        priority: entry.incident?.severity || entry.incidentSeverity || 'Medium',
        icon: FileText,
        color: 'blue'
      });
    });

    // Recent cases
    cases.slice(0, 3).forEach(caseItem => {
      activities.push({
        id: caseItem._id,
        type: 'case',
        title: `Case ${caseItem.caseNumber}`,
        description: caseItem.title || caseItem.description,
        timestamp: caseItem.createdAt || caseItem.updatedAt,
        priority: caseItem.classification?.priority || 'Medium',
        icon: Shield,
        color: 'green'
      });
    });

    // Recent evidence
    evidence.slice(0, 3).forEach(item => {
      activities.push({
        id: item._id,
        type: 'evidence',
        title: `Evidence ${item.evidenceNumber}`,
        description: item.description,
        timestamp: item.createdAt || item.collectedAt,
        priority: 'Medium',
        icon: Activity,
        color: 'orange'
      });
    });

    return activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  };

  const generateAlerts = (cases, evidence, inmates, vehicles) => {
    const alerts = [];

    // High priority cases
    const highPriorityCases = cases.filter(c => 
      c.classification?.priority === 'High' || c.classification?.priority === 'Critical'
    );
    if (highPriorityCases.length > 0) {
      alerts.push({
        id: 'high-priority-cases',
        type: 'warning',
        title: 'High Priority Cases',
        message: `${highPriorityCases.length} cases require immediate attention`,
        count: highPriorityCases.length,
        action: () => setActiveSection('cases')
      });
    }

    // Overdue follow-ups
    const overdueFollowUps = cases.filter(c => {
      const followUpDate = c.actions?.followUp?.date;
      return followUpDate && new Date(followUpDate) < new Date() && !c.actions?.followUp?.completed;
    });
    if (overdueFollowUps.length > 0) {
      alerts.push({
        id: 'overdue-followups',
        type: 'error',
        title: 'Overdue Follow-ups',
        message: `${overdueFollowUps.length} follow-ups are overdue`,
        count: overdueFollowUps.length,
        action: () => setActiveSection('occurrence-book')
      });
    }

    // Evidence without proper chain of custody
    const problematicEvidence = evidence.filter(e => 
      !e.custody?.chain || e.custody.chain.length < 2
    );
    if (problematicEvidence.length > 0) {
      alerts.push({
        id: 'evidence-custody',
        type: 'warning',
        title: 'Evidence Chain Issues',
        message: `${problematicEvidence.length} evidence items need custody review`,
        count: problematicEvidence.length,
        action: () => setActiveSection('evidence')
      });
    }

    // Inmates with medical alerts
    const medicalAlerts = inmates.filter(i => 
      i.medical?.suicideRisk || i.medical?.specialNeeds?.length > 0
    );
    if (medicalAlerts.length > 0) {
      alerts.push({
        id: 'medical-alerts',
        type: 'error',
        title: 'Medical Alerts',
        message: `${medicalAlerts.length} inmates require medical attention`,
        count: medicalAlerts.length,
        action: () => setActiveSection('custodial-records')
      });
    }

    // Stolen vehicles
    const stolenVehicles = vehicles.filter(v => 
      v.flags?.some(f => f.type === 'Stolen' && f.active)
    );
    if (stolenVehicles.length > 0) {
      alerts.push({
        id: 'stolen-vehicles',
        type: 'error',
        title: 'Stolen Vehicles Alert',
        message: `${stolenVehicles.length} vehicles reported stolen`,
        count: stolenVehicles.length,
        action: () => setActiveSection('license-plates')
      });
    }

    return alerts;
  };

  const calculateTrends = (obEntries, cases, evidence) => {
    const now = new Date();
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const lastMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const weeklyOB = obEntries.filter(e => new Date(e.createdAt || e.dateTime) > lastWeek).length;
    const monthlyOB = obEntries.filter(e => new Date(e.createdAt || e.dateTime) > lastMonth).length;
    
    const weeklyCases = cases.filter(c => new Date(c.createdAt) > lastWeek).length;
    const monthlyCases = cases.filter(c => new Date(c.createdAt) > lastMonth).length;

    return {
      obEntries: {
        weekly: weeklyOB,
        monthly: monthlyOB,
        trend: weeklyOB > (monthlyOB / 4) ? 'up' : 'down'
      },
      cases: {
        weekly: weeklyCases,
        monthly: monthlyCases,
        trend: weeklyCases > (monthlyCases / 4) ? 'up' : 'down'
      }
    };
  };

  const generateChartData = (obEntries, cases, evidence) => {
    // This would generate data for charts - simplified for now
    return {
      casesByType: cases.reduce((acc, c) => {
        const type = c.classification?.primary || 'Unknown';
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {}),
      obByMonth: {}, // Would calculate monthly OB entries
      evidenceByType: evidence.reduce((acc, e) => {
        const type = e.classification?.type || e.type || 'Unknown';
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {})
    };
  };

  const StatCard = ({ title, value, icon: Icon, trend, color = 'blue', onClick }) => (
    <div 
      className={`stat-card stat-card-${color} ${onClick ? 'clickable' : ''}`}
      onClick={onClick}
    >
      <div className="stat-card-content">
        <div className="stat-card-header">
          <h3 className="stat-card-title">{title}</h3>
          <Icon className="stat-card-icon" />
        </div>
        <div className="stat-card-value">{value.toLocaleString()}</div>
        {trend && (
          <div className={`stat-card-trend trend-${trend.direction}`}>
            {trend.direction === 'up' ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
            <span>{trend.percentage}% from last period</span>
          </div>
        )}
      </div>
    </div>
  );

  const AlertCard = ({ alert }) => {
    const alertIcons = {
      error: XCircle,
      warning: AlertTriangle,
      info: AlertCircle,
      success: CheckCircle
    };
    
    const AlertIcon = alertIcons[alert.type] || AlertCircle;

    return (
      <div className={`alert-card alert-${alert.type}`} onClick={alert.action}>
        <div className="alert-icon">
          <AlertIcon size={20} />
        </div>
        <div className="alert-content">
          <h4 className="alert-title">{alert.title}</h4>
          <p className="alert-message">{alert.message}</p>
        </div>
        {alert.count && (
          <div className="alert-count">
            {alert.count}
          </div>
        )}
      </div>
    );
  };

  const ActivityItem = ({ activity }) => {
    const ActivityIcon = activity.icon;
    const timeAgo = getTimeAgo(activity.timestamp);

    return (
      <div className={`activity-item activity-${activity.color}`}>
        <div className="activity-icon">
          <ActivityIcon size={16} />
        </div>
        <div className="activity-content">
          <h4 className="activity-title">{activity.title}</h4>
          <p className="activity-description">{activity.description}</p>
          <span className="activity-time">{timeAgo}</span>
        </div>
        <div className={`activity-priority priority-${activity.priority.toLowerCase()}`}>
          {activity.priority}
        </div>
      </div>
    );
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now.getTime() - time.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <h2>Loading Dashboard...</h2>
        <p>Gathering real-time data from all systems</p>
      </div>
    );
  }

  return (
    <div className="modern-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Police Command Center</h1>
          <p>Real-time overview of all police operations and records</p>
        </div>
        <div className="header-actions">
          <button 
            className={`refresh-btn ${refreshing ? 'refreshing' : ''}`} 
            onClick={fetchDashboardData}
            disabled={refreshing}
          >
            <RefreshCw size={18} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <div className="filter-group">
            <Filter size={16} />
            <select 
              value={timeFilter} 
              onChange={(e) => setTimeFilter(e.target.value)}
              className="filter-select"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="all">All Time</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      {dashboardData.alerts.length > 0 && (
        <div className="alerts-banner">
          <div className="alerts-header">
            <Zap size={20} />
            <span>Active Alerts</span>
          </div>
          <div className="alerts-list">
            {dashboardData.alerts.map(alert => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </div>
        </div>
      )}

      {/* Statistics Grid */}
      <div className="stats-grid">
        <StatCard
          title="Active Cases"
          value={dashboardData.stats.activeCases}
          icon={Shield}
          color="red"
          onClick={() => setActiveSection('cases')}
          trend={{ direction: 'up', percentage: 12 }}
        />
        <StatCard
          title="OB Entries"
          value={dashboardData.stats.totalOBEntries}
          icon={FileText}
          color="blue"
          onClick={() => setActiveSection('occurrence-book')}
          trend={{ direction: dashboardData.trends.obEntries?.trend, percentage: 8 }}
        />
        <StatCard
          title="Evidence Items"
          value={dashboardData.stats.totalEvidence}
          icon={Activity}
          color="orange"
          onClick={() => setActiveSection('evidence')}
        />
        <StatCard
          title="Active Inmates"
          value={dashboardData.stats.totalInmates}
          icon={Users}
          color="purple"
          onClick={() => setActiveSection('custodial-records')}
        />
        <StatCard
          title="Vehicles"
          value={dashboardData.stats.totalVehicles}
          icon={MapPin}
          color="green"
          onClick={() => setActiveSection('license-plates')}
        />
        <StatCard
          title="Reports"
          value={dashboardData.stats.totalReports}
          icon={TrendingUp}
          color="indigo"
          onClick={() => setActiveSection('reports')}
        />
        <StatCard
          title="Active Officers"
          value={dashboardData.stats.totalOfficers}
          icon={Users}
          color="teal"
          onClick={() => setActiveSection('officers')}
        />
        <StatCard
          title="Total Cases"
          value={dashboardData.stats.totalCases}
          icon={Calendar}
          color="gray"
        />
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-content-grid">
        {/* Recent Activity */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3>Recent Activity</h3>
            <button className="card-action">
              <Eye size={16} />
              View All
            </button>
          </div>
          <div className="activity-list">
            {dashboardData.recentActivity.length > 0 ? (
              dashboardData.recentActivity.map((activity, index) => (
                <ActivityItem key={`${activity.id}-${index}`} activity={activity} />
              ))
            ) : (
              <div className="empty-state">
                <Activity size={48} />
                <p>No recent activity found</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3>Quick Actions</h3>
          </div>
          <div className="quick-actions-grid">
            <button 
              className="quick-action-btn"
              onClick={() => setActiveSection('occurrence-book')}
            >
              <Plus size={20} />
              <span>New OB Entry</span>
            </button>
            <button 
              className="quick-action-btn"
              onClick={() => setActiveSection('evidence')}
            >
              <Activity size={20} />
              <span>Log Evidence</span>
            </button>
            <button 
              className="quick-action-btn"
              onClick={() => setActiveSection('custodial-records')}
            >
              <Users size={20} />
              <span>Book Inmate</span>
            </button>
            <button 
              className="quick-action-btn"
              onClick={() => setActiveSection('reports')}
            >
              <FileText size={20} />
              <span>Generate Report</span>
            </button>
            <button 
              className="quick-action-btn"
              onClick={() => setActiveSection('license-plates')}
            >
              <Search size={20} />
              <span>Search Vehicle</span>
            </button>
            <button 
              className="quick-action-btn"
              onClick={() => setActiveSection('geofiles')}
            >
              <MapPin size={20} />
              <span>View Maps</span>
            </button>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="metrics-row">
        <div className="dashboard-card metric-card">
          <h3>Case Resolution Rate</h3>
          <div className="metric-value">87%</div>
          <div className="metric-trend positive">
            <ArrowUp size={16} />
            +5% from last month
          </div>
        </div>
        
        <div className="dashboard-card metric-card">
          <h3>Average Response Time</h3>
          <div className="metric-value">12m</div>
          <div className="metric-trend negative">
            <ArrowDown size={16} />
            +2m from last month
          </div>
        </div>
        
        <div className="dashboard-card metric-card">
          <h3>Evidence Processing</h3>
          <div className="metric-value">94%</div>
          <div className="metric-trend positive">
            <ArrowUp size={16} />
            +3% from last month
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
