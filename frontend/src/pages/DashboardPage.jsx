import React, { useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { useWorkspace } from '../features/workspaces/WorkspaceContext';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { 
  LayoutDashboard, 
  Settings, 
  LogOut, 
  ChevronDown, 
  Plus,
  TrendingUp,
  Users,
  Eye,
  BarChart3
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const { workspaces, activeWorkspace, setActiveWorkspace, fetchWorkspaces } = useWorkspace();
  const [isWorkspaceDropdownOpen, setIsWorkspaceDropdownOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');

  // Fetch Dashboard Summary
  const { data: summary, isLoading: isSummaryLoading } = useQuery({
    queryKey: ['summary', activeWorkspace?.slug],
    queryFn: async () => {
      if (!activeWorkspace) return null;
      const res = await apiClient.get(`/api/w/${activeWorkspace.slug}/dashboard/summary/`);
      return res.data;
    },
    enabled: !!activeWorkspace,
  });

  // Fetch Time Series
  const { data: timeseries } = useQuery({
    queryKey: ['timeseries', activeWorkspace?.slug],
    queryFn: async () => {
      if (!activeWorkspace) return null;
      const res = await apiClient.get(`/api/w/${activeWorkspace.slug}/dashboard/timeseries/`);
      return res.data;
    },
    enabled: !!activeWorkspace,
  });

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    try {
      const res = await apiClient.post('/api/workspaces/', { name: newWorkspaceName });
      await fetchWorkspaces();
      setActiveWorkspace(res.data);
      setShowCreateModal(false);
      setNewWorkspaceName('');
    } catch (err) {
      console.error("Creation failed", err);
    }
  };

  if (!activeWorkspace && workspaces.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center glass p-10 rounded-2xl max-w-md w-full">
          <div className="bg-primary/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <LayoutDashboard className="text-primary w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Welcome to InsightFlow</h2>
          <p className="text-gray-400 mb-8">Create your first workspace to start tracking analytics.</p>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3 px-4 rounded-xl transition-all"
          >
            Create Workspace
          </button>
        </div>
        {/* Modal handled below */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="glass p-8 rounded-2xl max-w-sm w-full">
              <h3 className="text-xl font-bold text-white mb-4">New Workspace</h3>
              <form onSubmit={handleCreateWorkspace}>
                <input 
                  autoFocus
                  type="text" 
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  placeholder="e.g. Acme Corp"
                  className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-white mb-6 focus:outline-none focus:border-primary"
                />
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 text-gray-400 font-medium">Cancel</button>
                  <button type="submit" className="flex-1 bg-primary py-3 rounded-xl font-semibold text-white">Create</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 flex flex-col">
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-primary w-8 h-8 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">InsightFlow</span>
          </div>

          {/* Workspace Switcher */}
          <div className="relative">
            <button 
              onClick={() => setIsWorkspaceDropdownOpen(!isWorkspaceDropdownOpen)}
              className="w-full flex items-center justify-between bg-surface/50 border border-white/10 rounded-xl px-4 py-2 text-sm font-medium text-white hover:bg-surface transition-colors"
            >
              <span className="truncate">{activeWorkspace?.name}</span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>
            
            {isWorkspaceDropdownOpen && (
              <div className="absolute top-full mt-2 w-full glass rounded-xl overflow-hidden z-20">
                {workspaces.map(w => (
                  <button 
                    key={w.id}
                    onClick={() => {
                      setActiveWorkspace(w);
                      setIsWorkspaceDropdownOpen(false);
                    }}
                    className={`w-full px-4 py-2 text-left text-sm hover:bg-white/5 ${activeWorkspace?.id === w.id ? 'text-primary' : 'text-gray-300'}`}
                  >
                    {w.name}
                  </button>
                ))}
                <button 
                  onClick={() => {
                    setShowCreateModal(true);
                    setIsWorkspaceDropdownOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm border-t border-white/5 text-gray-400 hover:text-white flex items-center gap-2"
                >
                  <Plus className="w-3 h-3" /> New Workspace
                </button>
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-2 rounded-xl bg-primary/10 text-primary font-medium">
            <LayoutDashboard className="w-5 h-5" /> Dashboard
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
            <BarChart3 className="w-5 h-5" /> Reports
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
            <Users className="w-5 h-5" /> Team
          </button>
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-2 mb-4">
            <img src={user?.avatar_url || `https://ui-avatars.com/api/?name=${user?.email}`} alt="" className="w-8 h-8 rounded-full border border-white/10" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.first_name || user?.email.split('@')[0]}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-400/5 transition-colors">
            <LogOut className="w-5 h-5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-8">
        <header className="mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Overview</h1>
            <p className="text-gray-400">Real-time performance for {activeWorkspace?.name}</p>
          </div>
          <div className="flex gap-3">
            <button className="bg-surface border border-white/10 text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm">
              <Settings className="w-4 h-4" /> Settings
            </button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="glass p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-gray-400">Total Events</p>
              <div className="bg-primary/10 p-2 rounded-lg"><TrendingUp className="w-4 h-4 text-primary" /></div>
            </div>
            <p className="text-3xl font-bold text-white">{isSummaryLoading ? '...' : summary?.total_events?.toLocaleString()}</p>
          </div>
          <div className="glass p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-gray-400">Page Views</p>
              <div className="bg-secondary/10 p-2 rounded-lg"><Eye className="w-4 h-4 text-secondary" /></div>
            </div>
            <p className="text-3xl font-bold text-white">{isSummaryLoading ? '...' : summary?.page_views?.toLocaleString()}</p>
          </div>
          <div className="glass p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-gray-400">Active Now</p>
              <div className="bg-orange-500/10 p-2 rounded-lg"><Users className="w-4 h-4 text-orange-500" /></div>
            </div>
            <p className="text-3xl font-bold text-white">12</p>
          </div>
        </div>

        {/* Chart Area */}
        <div className="glass p-8 rounded-3xl mb-10 h-96">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-white text-lg">Activity Trend</h3>
            <select className="bg-surface border border-white/10 text-xs text-gray-400 rounded-lg px-2 py-1 outline-none">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
            </select>
          </div>
          <div className="h-full pb-8">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeseries || []}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="date" stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#161616', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Pages Table */}
        <div className="glass p-8 rounded-3xl">
          <h3 className="font-bold text-white text-lg mb-6">Top Pages</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-xs text-gray-500 font-medium uppercase tracking-wider">
                  <th className="pb-4">Page Path</th>
                  <th className="pb-4 text-right">Views</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {summary?.top_pages?.map((page, idx) => (
                  <tr key={idx} className="group">
                    <td className="py-4 text-sm text-gray-300 group-hover:text-white transition-colors">{page.payload__page}</td>
                    <td className="py-4 text-sm text-white text-right font-medium">{page.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Re-use modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass p-8 rounded-2xl max-w-sm w-full">
            <h3 className="text-xl font-bold text-white mb-4">New Workspace</h3>
            <form onSubmit={handleCreateWorkspace}>
              <input 
                autoFocus
                type="text" 
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                placeholder="e.g. Acme Corp"
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-white mb-6 focus:outline-none focus:border-primary"
              />
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 text-gray-400 font-medium">Cancel</button>
                <button type="submit" className="flex-1 bg-primary py-3 rounded-xl font-semibold text-white">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
