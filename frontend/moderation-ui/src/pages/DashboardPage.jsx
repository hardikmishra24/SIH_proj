import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  RefreshCw, 
  Search, 
  BarChart3,
  PieChart as PieChartIcon
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';
import { dashboardApi } from '../services/api';
import { useApp } from '../context/AppContext';

export const DashboardPage = () => {
  const { showToast, refreshKey, triggerRefresh } = useApp();
  const [summary, setSummary] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [usersAtRisk, setUsersAtRisk] = useState([]);
  const [toxicityTrends, setToxicityTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [sumRes, incRes, riskRes, trendRes] = await Promise.allSettled([
        dashboardApi.getSummary(),
        dashboardApi.getIncidents(50),
        dashboardApi.getUsersAtRisk(),
        dashboardApi.getToxicityTrends()
      ]);

      if (sumRes.status === 'fulfilled') setSummary(sumRes.value);
      if (incRes.status === 'fulfilled') setIncidents(incRes.value);
      if (riskRes.status === 'fulfilled') setUsersAtRisk(riskRes.value);
      if (trendRes.status === 'fulfilled') setToxicityTrends(trendRes.value);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
      showToast('Failed to fetch dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [refreshKey]);

  // Action distribution data for Pie Chart with muted warm colors
  const actionChartData = [
    { name: 'Allowed', value: summary?.approvedComments || 0, color: '#D8E3D7' },
    { name: 'Warnings', value: summary?.warningComments || 0, color: '#E9D6A8' },
    { name: 'Blocked', value: summary?.blockedComments || 0, color: '#D9AAA6' },
    { name: 'Flagged', value: summary?.flaggedComments || 0, color: '#E8C9C7' }
  ].filter(d => d.value > 0);

  // Filtered Incidents
  const filteredIncidents = incidents.filter(i => {
    const matchesSearch = 
      i.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (i.targetUsername && i.targetUsername.toLowerCase().includes(searchTerm.toLowerCase())) ||
      i.offendingContent.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = filterType === 'ALL' || i.incidentType.toUpperCase() === filterType.toUpperCase();

    return matchesSearch && matchesFilter;
  });

  const formatDate = (isoString) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · ' + d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return 'Recent';
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 border-b border-[#E6DED4] pb-4">
        <div>
          <h1 className="text-2xl font-normal text-[#252321] font-serif-title">
            Moderation overview
          </h1>
          <p className="text-xs text-[#716D67] mt-1">
            System health, compliance telemetry, and incident escalation logs.
          </p>
        </div>

        <button
          onClick={() => {
            triggerRefresh();
            showToast('Refreshed data.', 'info');
          }}
          disabled={loading}
          className="btn-secondary-warm px-3 py-1.5 text-xs font-medium flex items-center space-x-1 cursor-pointer"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        
        <div className="warm-surface p-4 space-y-1 shadow-xs">
          <span className="text-xs text-[#716D67] block">Comments analyzed</span>
          <p className="text-2xl font-semibold text-[#252321]">
            {summary?.totalComments || 0}
          </p>
        </div>

        <div className="warm-surface p-4 space-y-1 shadow-xs">
          <span className="text-xs text-[#716D67] block">Toxic detected</span>
          <p className="text-2xl font-semibold text-[#5C481A]">
            {summary?.toxicComments || 0}
          </p>
        </div>

        <div className="warm-surface p-4 space-y-1 shadow-xs">
          <span className="text-xs text-[#716D67] block">Warnings issued</span>
          <p className="text-2xl font-semibold text-[#5C481A]">
            {summary?.warningComments || 0}
          </p>
        </div>

        <div className="warm-surface p-4 space-y-1 shadow-xs">
          <span className="text-xs text-[#716D67] block">Blocked</span>
          <p className="text-2xl font-semibold text-[#5C2522]">
            {summary?.blockedComments || 0}
          </p>
        </div>

      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Toxicity Trends (8 cols) */}
        <div className="md:col-span-8 warm-surface p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E6DED4] pb-2">
            <span className="text-xs font-semibold text-[#252321]">
              Volume & toxicity trend
            </span>
            <span className="text-[11px] text-[#716D67]">7-day aggregate</span>
          </div>

          <div className="h-60 w-full">
            {toxicityTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={toxicityTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFE8DE" />
                  <XAxis dataKey="timestamp" stroke="#9E9992" fontSize={11} />
                  <YAxis stroke="#9E9992" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFDF9', borderColor: '#E6DED4', borderRadius: '8px', fontSize: '11px', color: '#252321' }}
                  />
                  <Area type="monotone" dataKey="averageToxicity" name="Avg Toxicity %" stroke="#A89F91" strokeWidth={1.5} fill="#F1EAE0" />
                  <Area type="monotone" dataKey="commentsCount" name="Total Comments" stroke="#252321" strokeWidth={1.5} fill="#E8C9C7" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#716D67]">
                No trend data available
              </div>
            )}
          </div>
        </div>

        {/* Action Ratio Donut (4 cols) */}
        <div className="md:col-span-4 warm-surface p-5 space-y-4 shadow-xs flex flex-col justify-between">
          <div className="border-b border-[#E6DED4] pb-2">
            <span className="text-xs font-semibold text-[#252321]">
              Action distribution
            </span>
          </div>

          <div className="h-52 w-full flex items-center justify-center">
            {actionChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={actionChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {actionChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#E6DED4" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFDF9', borderColor: '#E6DED4', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-[#716D67]">No data yet</div>
            )}
          </div>

          <div className="text-[11px] text-[#716D67] text-center pt-2 border-t border-[#E6DED4]">
            Automated safety evaluation
          </div>
        </div>

      </div>

      {/* Incidents Table */}
      <div className="warm-surface p-5 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6DED4] pb-3">
          <span className="text-xs font-semibold text-[#252321]">
            Recent safety incidents
          </span>

          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-[#9E9992] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter incident..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full warm-input pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] text-[#716D67] border-b border-[#E6DED4]">
              <tr>
                <th className="py-2 px-3">Actor</th>
                <th className="py-2 px-3">Offending comment</th>
                <th className="py-2 px-3">Type</th>
                <th className="py-2 px-3">Severity</th>
                <th className="py-2 px-3">Action</th>
                <th className="py-2 px-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DED4]">
              {filteredIncidents.length > 0 ? (
                filteredIncidents.map((inc) => (
                  <tr key={inc.id} className="hover:bg-[#F9F5EE]">
                    <td className="py-2.5 px-3 font-medium text-[#252321]">{inc.username}</td>
                    <td className="py-2.5 px-3 max-w-[200px] truncate text-[#716D67]" title={inc.offendingContent}>
                      "{inc.offendingContent}"
                    </td>
                    <td className="py-2.5 px-3 text-[#716D67]">{inc.incidentType}</td>
                    <td className="py-2.5 px-3">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        inc.severity === 'CRITICAL' ? 'badge-threat' : 'badge-warning'
                      }`}>
                        {inc.severity}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[#252321] font-medium">{inc.actionTaken}</td>
                    <td className="py-2.5 px-3 text-[#716D67] text-[10px]">{formatDate(inc.createdAt)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-xs text-[#716D67]">
                    No safety incidents logged.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
