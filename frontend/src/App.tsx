import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Activity,
  Shield,
  ShieldOff,
  Smartphone,
  Laptop,
  Wifi,
  Search,
  Settings,
  Bell,
  Cpu,
  Globe,
  Plus,
  ArrowUpRight,
  Menu,
  ChevronRight,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import type { Device, TrafficQuery } from './types';

const API_BASE = 'http://localhost:8000';

const App: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [queries, setQueries] = useState<TrafficQuery[]>([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    fetchDevices();
    fetchQueries();
    const interval = setInterval(() => {
      fetchDevices();
      fetchQueries();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchDevices = async () => {
    try {
      const res = await axios.get(`${API_BASE}/devices`);
      setDevices(res.data);
    } catch (err) {
      console.error("Failed to fetch devices", err);
    }
  };

  const fetchQueries = async () => {
    try {
      const res = await axios.get(`${API_BASE}/traffic?limit=15`);
      setQueries(res.data);
    } catch (err) {
      console.error("Failed to fetch queries", err);
    }
  };

  const toggleBlock = async (mac: string, currentStatus: boolean) => {
    try {
      await axios.post(`${API_BASE}/devices/${mac}/block?block=${!currentStatus}`);
      fetchDevices();
    } catch (err) {
      console.error("Failed to toggle block", err);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="app-shell">
      {/* SIDEBAR */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="glass-panel p-6 flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between mb-10 overflow-hidden">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.3)]">
                <Zap color="white" size={20} />
              </div>
              <AnimatePresence>
                {isSidebarOpen && (
                  <motion.h1
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="text-xl font-bold tracking-tight whitespace-nowrap"
                  >
                    PiMonitor <span className="text-[10px] text-cyan-400 font-mono align-top ml-1">v2.0</span>
                  </motion.h1>
                )}
              </AnimatePresence>
            </div>
          </div>

          <nav className="flex flex-col gap-2">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Activity },
              { id: 'devices', label: 'Devices', icon: Wifi },
              { id: 'traffic', label: 'Logs', icon: Search },
              { id: 'settings', label: 'Settings', icon: Settings }
            ].map((item) => (
              <button
                key={item.id}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative group overflow-hidden ${activeTab === item.id ? 'text-white' : 'text-zinc-500 hover:text-white'
                  }`}
                onClick={() => setActiveTab(item.id)}
              >
                {activeTab === item.id && (
                  <motion.div
                    layoutId="active-tab"
                    className="absolute inset-0 bg-white/5 border border-white/10 rounded-xl"
                  />
                )}
                <item.icon size={20} className={activeTab === item.id ? 'text-cyan-400' : 'group-hover:text-cyan-400 transition-colors'} />
                {isSidebarOpen && <span className="font-medium text-sm relative z-10">{item.label}</span>}
              </button>
            ))}
          </nav>
        </div>

        <button
          onClick={() => setSidebarOpen(!isSidebarOpen)}
          className="w-full py-3 flex items-center justify-center text-zinc-500 hover:text-white transition-colors"
        >
          <Menu size={20} />
        </button>
      </motion.aside>

      {/* MAIN CONTENT */}
      <main className="main-content scroll-container">
        <header className="flex items-center justify-between mb-8 pt-4">
          <div>
            <span className="badge mb-2 inline-block">System Operational</span>
            <h2 className="hero-title">Network Intelligence</h2>
          </div>
          <div className="flex gap-3">
            <button className="p-3 glass-panel rounded-xl text-zinc-400 hover:text-cyan-400 !bg-white/5">
              <Bell size={20} />
            </button>
            <button className="flex items-center gap-2 p-1.5 glass-panel !rounded-2xl !bg-white/5 pr-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-zinc-700 to-zinc-900 border border-white/10"></div>
              <div className="text-left">
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Admin</p>
                <p className="text-xs font-semibold">User-L01</p>
              </div>
            </button>
          </div>
        </header>

        {/* TOP METRICS */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-3 gap-6 mb-8"
        >
          {[
            { label: 'Network Load', value: '42%', icon: Cpu, color: 'cyan' },
            { label: 'Blocked Today', value: '1,284', icon: Shield, color: 'magenta' },
            { label: 'Active Clients', value: devices.length, icon: Globe, color: 'blue' }
          ].map((stat) => (
            <motion.div
              variants={itemVariants}
              key={stat.label}
              className="glass-panel p-6 group cursor-default"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2.5 rounded-lg bg-${stat.color}-500/10 border border-${stat.color}-500/20 text-${stat.color}-400 group-hover:scale-110 transition-transform`}>
                  <stat.icon size={18} />
                </div>
                <ArrowUpRight size={14} className="text-zinc-600 group-hover:text-white transition-colors" />
              </div>
              <p className="text-zinc-500 text-xs font-medium uppercase tracking-widest mb-1">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight">{stat.value}</span>
                <span className="text-[10px] font-bold text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded">+4.2%</span>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* LIVE CHART */}
        <div className="glass-panel p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg flex items-center gap-2">
              Traffic Velocity
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_#22d3ee]"></span>
            </h3>
            <div className="flex gap-2">
              <button className="badge !px-3 !py-1 text-cyan-400 !border-cyan-500/30">Live</button>
              <button className="badge !px-3 !py-1">24H</button>
            </div>
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { v: 20, t: '12:00' }, { v: 45, t: '12:05' }, { v: 30, t: '12:10' },
                { v: 65, t: '12:15' }, { v: 50, t: '12:20' }, { v: 85, t: '12:25' },
                { v: 70, t: '12:30' }, { v: 95, t: '12:35' }, { v: 80, t: '12:40' }
              ]}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(10, 10, 15, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#22d3ee' }}
                />
                <Area type="monotone" dataKey="v" stroke="#22d3ee" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* DEVICES GRID */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold tracking-tight">Active Nodes</h3>
            <button className="flex items-center gap-2 text-sm text-zinc-500 hover:text-white transition-colors">
              Manage All <ChevronRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <AnimatePresence>
              {devices.map((device) => (
                <motion.div
                  layout
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  key={device.mac}
                  className={`glass-panel p-5 group flex flex-col justify-between ${device.blocked ? 'border-red-500/20' : 'hover:border-cyan-500/30'}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all duration-500 ${device.blocked
                        ? 'bg-red-500/5 border-red-500/20 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.1)]'
                        : 'bg-white/5 border-white/5 text-zinc-400 group-hover:bg-cyan-500/10 group-hover:border-cyan-500/20 group-hover:text-cyan-400 group-hover:shadow-[0_0_20px_rgba(34,211,238,0.15)]'
                        }`}>
                        {device.vendor.toLowerCase().includes('apple') ? <Smartphone size={24} /> : <Laptop size={24} />}
                      </div>
                      <div>
                        <h4 className="font-bold text-lg group-hover:text-cyan-400 transition-colors">{device.name}</h4>
                        <p className="text-xs text-zinc-500 mono flex items-center gap-2">
                          {device.ip} <span className="opacity-30">|</span> <span className="text-[10px] uppercase tracking-wider">{device.vendor}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleBlock(device.mac, device.blocked)}
                      className={`p-3 rounded-xl transition-all shadow-inner ${device.blocked
                        ? 'bg-red-500 text-white shadow-red-900/50'
                        : 'bg-white/5 text-zinc-500 hover:text-white hover:bg-white/10'
                        }`}
                    >
                      {device.blocked ? <ShieldOff size={18} /> : <Shield size={18} />}
                    </button>
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-white/5 pt-4">
                    <div className="flex gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_#22c55e]"></div>
                      <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Connected</span>
                    </div>
                    <div className="flex -space-x-1.5 items-center">
                      <div className="text-[9px] text-zinc-600 font-mono mr-2">Signal: 82%</div>
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-6 h-6 rounded-full border-2 border-zinc-900 bg-zinc-800 flex items-center justify-center text-[8px] font-bold">A</div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
              <motion.button
                variants={itemVariants}
                className="glass-panel p-5 border-dashed border-white/10 flex items-center justify-center gap-3 text-zinc-500 hover:text-cyan-400 hover:border-cyan-500/30 transition-all group"
              >
                <div className="w-10 h-10 rounded-full border border-zinc-800 flex items-center justify-center group-hover:border-cyan-500/30">
                  <Plus size={20} />
                </div>
                <span className="font-bold text-sm tracking-wide">Manual Node Entry</span>
              </motion.button>
            </AnimatePresence>
          </div>
        </section>
      </main>

      {/* FEED SIDEBAR */}
      <aside className="feed-sidebar h-full flex flex-col gap-6">
        <div className="glass-panel p-6 h-1/2 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg">Real-time Flux</h3>
            <Activity size={16} className="text-cyan-400" />
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-4">
            {queries.length > 0 ? queries.map((q, idx) => (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                key={q.id || idx}
                className="flex gap-4 items-start relative group"
              >
                <div className={`mt-1.5 w-1.5 h-1.5 rounded-full relative z-10 ${q.status === 'Blocked'
                  ? 'bg-red-500 shadow-[0_0_8px_#ef4444]'
                  : 'bg-cyan-500 shadow-[0_0_8px_#22d3ee]'
                  }`}></div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-0.5">
                    <span className={`text-[11px] font-bold truncate group-hover:text-cyan-400 transition-colors ${q.status === 'Blocked' ? 'text-red-400' : 'text-zinc-200'
                      }`}>
                      {q.domain}
                    </span>
                    <span className="text-[9px] text-zinc-600 font-mono flex-shrink-0">
                      {new Date(q.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-500 truncate">{q.client_ip}</p>
                </div>
              </motion.div>
            )) : (
              <div className="flex flex-col items-center justify-center h-full text-zinc-600 opacity-20">
                <Search size={40} className="mb-2" />
                <p className="text-xs font-bold uppercase tracking-widest">Listen Mode</p>
              </div>
            )}
          </div>
        </div>

        <div className="glass-panel p-6 flex-1 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Shield size={120} />
          </div>
          <h3 className="font-bold text-lg mb-6">Security Layer</h3>
          <div className="space-y-6 relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-1">Protection</p>
                <p className="text-lg font-bold">98.2% Accurate</p>
              </div>
              <div className="w-12 h-12 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin"></div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                <span>Database Health</span>
                <span className="text-cyan-400">Optimal</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '85%' }}
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
                />
              </div>
            </div>

            <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Threat Vector</p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500">
                  <Zap size={16} />
                </div>
                <span className="text-xs font-semibold">0 Attack Attempts Blocked</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <style>{`
        .main-content { padding-bottom: 40px; }
        .app-shell {
          background-size: cover;
          background-attachment: fixed;
        }
        
        button:active {
          transform: scale(0.98);
        }

        .glass-panel {
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }
      `}</style>
    </div>
  );
};

export default App;
