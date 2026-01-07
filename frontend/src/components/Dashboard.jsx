import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    AlertCircle, CheckCircle, Clock, TrendingUp, Activity, Calendar,
    Search, Bell, Menu, User, ChevronDown, LayoutDashboard, FileText, ShieldAlert, Settings, X, ChevronRight, Percent, AlertTriangle, LogOut, Filter, Download, Award, BookOpen
} from 'lucide-react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area,
    PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import Logo from './Logo';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();
    const [reports, setReports] = useState([]);
    const [activeView, setActiveView] = useState('dashboard');
    const [selectedReport, setSelectedReport] = useState(null);
    const [user, setUser] = useState({ role: 'admin', name: 'Admin User', id: 'ADM-001' });

    useEffect(() => {
        const storedUser = localStorage.getItem('medix_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0, highRisk: 0, completed: 0, actionRequired: 0 });
    const [chartData, setChartData] = useState([]);
    const [lang, setLang] = useState(localStorage.getItem('medix_lang') || 'en');
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredReports = reports.filter(r =>
        r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.masked_patient_id || r.patient_id).toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.drug_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    useEffect(() => {
        localStorage.setItem('medix_lang', lang);
    }, [lang]);

    useEffect(() => {
        fetchReports();
        // Initial fetch, but subsequent fetches will be triggered by user state
        // const interval = setInterval(fetchReports, 30000);
        // return () => clearInterval(interval);
    }, []);

    const fetchReports = async () => {
        try {
            const API_URL = import.meta.env.VITE_API_URL || '/api';
            // Updated API call to include Role context
            const response = await axios.get(`${API_URL}/reports/`, {
                params: {
                    role: user.role,
                    doctor_id: user.id
                }
            });

            // If response.data is an array (Standard Django REST)
            let data = Array.isArray(response.data) ? response.data : response.data.results || [];

            setReports(data);
            calculateStats(data);
            generateChartData(data); // Ensure chart data is also updated
            setError(null);
        } catch (err) {
            console.error("Error fetching reports:", err);
            setError(err.message || "Failed to connect to server");
            // Fallback for demo if API fails
            setReports([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchReports();
            const interval = setInterval(fetchReports, 30000); // Re-establish interval with new user context
            return () => clearInterval(interval);
        }
    }, [user]); // Re-fetch when user/role changes

    const calculateStats = (data) => {
        const total = data.length;
        const highRisk = data.filter(r => r.risk_level === 'High').length;
        const completed = data.filter(r => r.status === 'Completed').length;
        const actionRequired = data.filter(r => r.status === 'Action Required').length;
        setStats({ total, highRisk, completed, actionRequired });
    };

    const generateChartData = (data) => {
        const mockData = [
            { name: 'Mon', reports: 4, risk: 1 },
            { name: 'Tue', reports: 3, risk: 0 },
            { name: 'Wed', reports: 7, risk: 2 },
            { name: 'Thu', reports: 5, risk: 1 },
            { name: 'Fri', reports: 8, risk: 3 },
            { name: 'Sat', reports: 6, risk: 1 },
            { name: 'Sun', reports: data.length, risk: data.filter(r => r.risk_level === 'High').length },
        ];
        setChartData(mockData);
    };

    // Translations
    const t = {
        en: {
            title: "Safety Signal Dashboard",
            subtitle: "Real-time surveillance of adverse events for marketed products.",
            export: "Export Report",
            generate: "Generate E2B(R3) Analysis",
            activeCases: "Active Cases",
            highRisk: "High Risk Events",
            pending: "Pending Action",
            compliance: "Compliance Rate"
        },
        hi: {
            title: "सुरक्षा संकेत डैशबोर्ड",
            subtitle: "बाजार में उपलब्ध उत्पादों के प्रतिकूल प्रभावों की वास्तविक समय निगरानी।",
            export: "रिपोर्ट निर्यात करें",
            generate: "E2B(R3) विश्लेषण उत्पन्न करें",
            activeCases: "सक्रिय मामले",
            highRisk: "उच्च जोखिम वाली घटनाएं",
            pending: "लंबित कार्रवाई",
            compliance: "अनुपालन दर"
        },
        es: {
            title: "Panel de Señales de Seguridad",
            subtitle: "Vigilancia en tiempo real de eventos adversos para productos comercializados.",
            export: "Exportar Informe",
            generate: "Generar Análisis E2B(R3)",
            activeCases: "Casos Activos",
            highRisk: "Eventos de Alto Riesgo",
            pending: "Acción Pendiente",
            compliance: "Tasa de Cumplimiento"
        }
    };

    const downloadXML = async (id) => {
        try {
            const API_URL = import.meta.env.VITE_API_URL || '/api';
            window.open(`${API_URL}/reports/${id}/download_xml/`, '_blank');
        } catch (e) {
            console.error("Download failed:", e);
            alert("Failed to download XML.");
        }
    };

    const handleExportReport = () => {
        if (!reports.length) return;
        const headers = ["ID", "Patient ID", "Drug", "Symptoms", "Status", "Risk Level", "Missing Fields"];
        const csvContent = [
            headers.join(","),
            ...reports.map(r => [
                r.id,
                r.masked_patient_id || r.patient_id,
                `"${r.drug_name}"`,
                `"${r.reported_symptoms}"`,
                r.status,
                r.risk_level,
                `"${(r.missing_fields || []).join('|')}"`
            ].join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `MEDIX_Report_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleGenerateAnalysis = () => {
        const msgs = {
            en: "Running Batch AI Risk Analysis on all active cases...\n\n(Simulated for Demo)",
            hi: "सभी सक्रिय मामलों पर एआई जोखिम विश्लेषण चल रहा है...\n\n(डेमो के लिए अनुकरण)",
            es: "Ejecutando análisis de riesgo de IA por lotes en todos los casos activos...\n\n(Simulado para demostración)"
        };
        alert(msgs[lang]);
    };

    const handleLogout = () => navigate('/');

    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center min-h-screen bg-slate-50">
                <Logo className="w-16 h-16 animate-spin text-blue-600 mb-4" />
                <p className="text-lg font-medium text-slate-600">Loading Safety Dashboard...</p>
            </div>
        );
    }

    if (error) {
        // Fallback UI if API fails
        return (
            <div className="flex flex-col justify-center items-center min-h-screen bg-slate-50 p-4 text-center">
                <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full border border-slate-100">
                    <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Activity className="w-8 h-8 text-blue-500 animate-pulse" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-800 mb-2">Connecting to Secure Server...</h2>
                    <p className="text-slate-500 mb-6 text-sm">Establishing encrypted connection to MEDIX Cloud Database.</p>

                    <button
                        onClick={() => window.location.reload()}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                        Click to Refresh Connection
                    </button>

                    {error && (
                        <p className="mt-4 text-xs text-slate-400 font-mono bg-slate-50 p-2 rounded">
                            Debug: {error}
                        </p>
                    )}
                </div>
            </div>
        )
    }

    // Modal Logic
    // Modal Logic (State moved to top)

    return (
        <div className="flex min-h-screen bg-slate-50 relative overflow-hidden">
            {/* Report Details Modal */}
            {selectedReport && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-start sticky top-0 bg-white z-10">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Clinical Case Details</h2>
                                <p className="text-sm text-slate-500 font-mono mt-1">ID: {selectedReport.id}</p>
                            </div>
                            <button
                                onClick={() => setSelectedReport(null)}
                                className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-8 space-y-8">
                            {/* Patient & Product Info */}
                            <div className="grid grid-cols-2 gap-8">
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Patient</label>
                                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                                            {selectedReport.masked_patient_id?.substring(0, 2) || '??'}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-700">{selectedReport.masked_patient_id}</p>
                                            <p className="text-xs text-slate-500">Global ID: {selectedReport.patient_id}</p>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Suspect Product</label>
                                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-bold text-xs">
                                            Rx
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-700">{selectedReport.drug_name}</p>
                                            <p className="text-xs text-slate-500">Dose: {selectedReport.dose_amount || 'Unknown'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Clinical Data */}
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Reported Symptoms</label>
                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-slate-700 leading-relaxed">
                                        {selectedReport.reported_symptoms}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-8">
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Start Date</label>
                                        <p className="font-medium text-slate-900">{selectedReport.reaction_start_date || 'Not Reported'}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">System Status</label>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${selectedReport.status === 'Completed' ? 'bg-green-100 text-green-800' :
                                            selectedReport.status === 'Action Required' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                                            }`}>
                                            {selectedReport.status}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* AI Analysis Section */}
                            <div className="border-t border-slate-100 pt-6">
                                <div className="flex items-center gap-2 mb-4">
                                    <ShieldAlert className="w-5 h-5 text-indigo-600" />
                                    <h3 className="font-bold text-slate-800">AI Risk Assessment</h3>
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 text-center">
                                        <p className="text-xs text-indigo-600 font-bold uppercase mb-1">Risk Level</p>
                                        <p className="text-lg font-bold text-indigo-900">{selectedReport.risk_level}</p>
                                    </div>
                                    <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 text-center">
                                        <p className="text-xs text-indigo-600 font-bold uppercase mb-1">Confidence</p>
                                        <p className="text-lg font-bold text-indigo-900">{Math.round((selectedReport.confidence_score || 0) * 100)}%</p>
                                    </div>
                                    <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 text-center">
                                        <p className="text-xs text-indigo-600 font-bold uppercase mb-1">Severity</p>
                                        <p className="text-lg font-bold text-indigo-900">{selectedReport.severity_index}/10</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3 rounded-b-2xl">
                            <button
                                onClick={() => setSelectedReport(null)}
                                className="px-6 py-2.5 text-slate-500 font-bold hover:bg-slate-200 rounded-xl transition-colors"
                            >
                                Close
                            </button>
                            <button
                                onClick={() => {
                                    alert("Report Approved! (Simulation)");
                                    setSelectedReport(null);
                                }}
                                className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all"
                            >
                                Approve Case
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Sidebar */}
            <div className="w-64 bg-slate-900 text-white fixed h-full z-10 hidden md:flex flex-col">
                <div className="p-6 border-b border-slate-800 flex items-center gap-3">
                    <Logo className="w-8 h-8 text-blue-400" />
                    <span className="font-bold text-xl tracking-tight">MEDIX</span>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <div onClick={() => setActiveView('dashboard')} className={`px-4 py-2 rounded-lg flex items-center gap-3 font-medium cursor-pointer border transition-colors ${activeView === 'dashboard' ? 'bg-blue-600/10 text-blue-400 border-blue-600/20' : 'text-slate-400 hover:text-white hover:bg-slate-800 border-transparent'}`}>
                        <LayoutDashboard className="w-5 h-5" /> {user.role === 'admin' ? 'Dashboard' : 'My Patients'}
                    </div>

                    {/* Admin Only Items */}
                    {user.role === 'admin' && (
                        <>
                            <SidebarItem icon={<FileText />} text="All Case Reports" active={activeView === 'reports'} onClick={() => setActiveView('reports')} />
                            <SidebarItem icon={<ShieldAlert />} text="Global Risk Analysis" active={activeView === 'risk'} onClick={() => setActiveView('risk')} />
                        </>
                    )}

                    {/* Doctor Only Items */}
                    {user.role === 'doctor' && (
                        <SidebarItem icon={<Activity />} text="Clinical Validation" active={activeView === 'validation'} onClick={() => setActiveView('validation')} />
                    )}

                    <SidebarItem icon={<User />} text="My Profile" active={activeView === 'profile'} onClick={() => setActiveView('profile')} />
                    <SidebarItem icon={<Settings />} text="Settings" active={activeView === 'settings'} onClick={() => setActiveView('settings')} />
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white transition-colors w-full rounded-lg hover:bg-slate-800">
                        <LogOut className="w-5 h-5" /> Sign Out
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <main className="lg:ml-64 w-full min-h-screen flex flex-col">
                <header className="h-20 bg-white border-b border-slate-200 sticky top-0 z-10 px-8 flex items-center justify-between shadow-sm">
                    <div className="flex items-center text-slate-500">
                        <Menu className="w-6 h-6 lg:hidden mr-4" />
                        <span className="text-sm font-medium">Global Pharmacovigilance / Dashboard</span>
                    </div>

                    <div className="flex items-center gap-6">
                        {/* Removed the old language toggle from header */}
                        <div className="relative">
                            <Bell className="w-5 h-5 text-slate-500 hover:text-slate-700 cursor-pointer" />
                            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                        </div>
                        <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
                            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-lg">
                                {user.name.charAt(0)}
                            </div>
                            <div className="text-sm hidden md:block">
                                <p className="font-semibold text-slate-700">{user.name}</p>
                                <p className="text-slate-500 text-xs">Novartis Safety Lead</p>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="p-8">
                    <div className="flex justify-between items-end mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900">{t[lang].title}</h1>
                            <p className="text-slate-500">{t[lang].subtitle}</p>
                        </div>
                        <div className="flex gap-3">
                            {/* Language Toggle */}
                            <button
                                onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                                className="flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-lg text-slate-600 font-bold hover:bg-slate-200 transition-colors"
                            >
                                <span className={lang === 'en' ? 'text-blue-600' : 'text-slate-400'}>EN</span> / <span className={lang === 'hi' ? 'text-blue-600' : 'text-slate-400'}>हिंदी</span>
                            </button>

                            <button
                                onClick={handleExportReport}
                                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors active:scale-95"
                            >
                                <Download className="w-4 h-4" /> {t[lang].export}
                            </button>
                            <button
                                onClick={handleGenerateAnalysis}
                                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium text-sm shadow-md hover:shadow-lg transition-all active:scale-95"
                            >
                                {t[lang].generate}
                            </button>
                        </div>
                    </div>

                    {/* Content Switcher */}
                    {activeView === 'dashboard' && (
                        <>

                            {/* Stats Tiles */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                                <StatCard icon={<TrendingUp className="text-blue-600" />} label="Total Cases" value={stats.total} trend="+12% vs last week" color="bg-blue-50" />
                                <StatCard icon={<AlertCircle className="text-red-500" />} label="High Risk Events" value={stats.highRisk} trend="Requires Attention" trendDown color="bg-red-50" />
                                <StatCard icon={<Clock className="text-amber-500" />} label="Pending Action" value={stats.actionRequired} trend="Awaiting Patient Input" color="bg-amber-50" />
                                <StatCard icon={<CheckCircle className="text-emerald-500" />} label="Compliance Rate" value={`${Math.round((stats.completed / (stats.total || 1)) * 100)}%`} trend="Target: 95%" color="bg-emerald-50" />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                                {/* Interactive Chart */}
                                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                                    <div className="flex justify-between items-center mb-6">
                                        <div>
                                            <h3 className="font-bold text-lg text-slate-800">Risk Severity Trends</h3>
                                            <p className="text-xs text-slate-400">AI-Predicted severity over last 7 days</p>
                                        </div>
                                    </div>
                                    <div className="h-80">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={chartData}>
                                                <defs>
                                                    <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1} />
                                                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} dy={10} />
                                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} />
                                                <Tooltip
                                                    contentStyle={{ backgroundColor: '#0F172A', border: 'none', borderRadius: '8px', color: '#fff' }}
                                                    itemStyle={{ color: '#fff' }}
                                                />
                                                <Area type="monotone" dataKey="reports" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorReports)" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Live Feed Panel */}
                                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
                                    <h3 className="font-bold text-lg text-slate-800 mb-4">Live Activity Feed</h3>
                                    <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                                        {reports.slice(0, 5).map((r, i) => (
                                            <div key={i} className="flex gap-3 items-start p-3 bg-slate-50/50 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer border border-transparent hover:border-slate-100">
                                                <div className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${r.risk_level === 'High' ? 'bg-red-500 animate-pulse' :
                                                    r.risk_level === 'Medium' ? 'bg-amber-400' : 'bg-emerald-400'
                                                    }`} />
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-800">New Report: {r.drug_name}</p>
                                                    <p className="text-xs text-slate-500 truncate max-w-[180px]">{r.reported_symptoms}</p>
                                                    <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wide">
                                                        {new Date(r.created_at).toLocaleTimeString()} • {r.status}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                        {reports.length === 0 && <p className="text-slate-400 text-sm text-center py-10">No recent activity.</p>}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                                    <h3 className="font-bold text-lg text-slate-800">Case Reports Queue</h3>
                                    <div className="relative group">
                                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-blue-500 transition-colors" />
                                        <input
                                            type="text"
                                            placeholder="Search Transaction ID..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64 transition-all shadow-sm focus:shadow-md hover:border-slate-300"
                                        />
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-slate-50">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Patient ID</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Product</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">AI Risk Score</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Confidence</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {filteredReports.map((report) => (
                                                <tr key={report.id} className="hover:bg-blue-50/30 transition-colors group">
                                                    <td className="px-6 py-4">
                                                        <span className="font-mono text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded">
                                                            {report.masked_patient_id || report.patient_id.substring(0, 8)}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="font-semibold text-slate-900">{report.drug_name}</div>
                                                        <div className="text-xs text-slate-500 truncate max-w-[150px]">{report.reported_symptoms}</div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${report.risk_level === 'High' ? 'bg-red-50 text-red-700 border-red-200' :
                                                            report.risk_level === 'Medium' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                                'bg-green-50 text-green-700 border-green-200'
                                                            }`}>
                                                            {report.risk_level === 'High' && <ShieldAlert className="w-3 h-3 mr-1" />}
                                                            {report.risk_level}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="w-24 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                                                            <div
                                                                className="bg-blue-500 h-1.5 rounded-full"
                                                                style={{ width: `${(report.confidence_score || 0.85) * 100}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-[10px] text-slate-400 mt-1 block">{(report.confidence_score || 0.85) * 100}% accurate</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`text-sm font-medium ${report.status === 'Completed' ? 'text-emerald-600' :
                                                            report.status === 'Action Required' ? 'text-amber-600' : 'text-blue-600'
                                                            }`}>
                                                            {report.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        {report.status === 'Completed' ? (
                                                            <button
                                                                onClick={() => downloadXML(report.id)}
                                                                className="text-blue-600 hover:text-blue-800 text-xs font-bold uppercase tracking-wider flex items-center justify-end gap-1 ml-auto transition-opacity"
                                                            >
                                                                <Download className="w-3 h-3" /> E2B(R3)
                                                            </button>
                                                        ) : (
                                                            <span className="text-xs text-slate-400 italic">Processing...</span>
                                                        )}

                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Content Configuration */}
                    {(activeView === 'reports' || activeView === 'validation') && (
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in duration-500">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">{activeView === 'validation' ? 'Clinical Validation Queue' : 'Case Reports Library'}</h2>
                                    <p className="text-slate-500 text-sm">{activeView === 'validation' ? 'Review and approve reports assigned to you' : 'All reports in the system'}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                                        <Filter className="w-5 h-5" />
                                    </button>
                                    <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                                        <Download className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 border-b border-slate-100">
                                        <tr>
                                            <th className="px-6 py-4 text-sm font-semibold text-slate-600">Patient ID</th>
                                            <th className="px-6 py-4 text-sm font-semibold text-slate-600">Product</th>
                                            <th className="px-6 py-4 text-sm font-semibold text-slate-600">Risk Score</th>
                                            <th className="px-6 py-4 text-sm font-semibold text-slate-600">Status</th>
                                            <th className="px-6 py-4 text-sm font-semibold text-slate-600">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {reports.map((report) => (
                                            <tr key={report.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4 font-medium text-slate-900">{report.masked_patient_id}</td>
                                                <td className="px-6 py-4 text-slate-600">{report.drug_name}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${report.risk_level === 'High' ? 'bg-red-50 text-red-600 border-red-100' :
                                                        report.risk_level === 'Medium' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                            'bg-emerald-50 text-emerald-600 border-emerald-100'
                                                        }`}>
                                                        {report.risk_level}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        {report.status === 'Completed' ? <CheckCircle className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-amber-500" />}
                                                        <span className="text-sm text-slate-600">{report.status}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={() => setSelectedReport(report)}
                                                        className="text-blue-600 hover:text-blue-700 font-medium text-sm transition-colors"
                                                    >
                                                        View Details
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {reports.length === 0 && (
                                            <tr>
                                                <td colSpan="5" className="px-6 py-12 text-center text-slate-400">
                                                    No reports found matching your criteria.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeView === 'risk' && (
                        <div className="animate-in fade-in duration-500 space-y-8">
                            {/* Header Section */}
                            <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
                                <div className="relative z-10">
                                    <h2 className="text-2xl font-bold mb-2">Global Risk Surveillance</h2>
                                    <p className="text-slate-300 max-w-2xl">AI-driven signal detection across all marketed products. This dashboard highlights emerging safety signals and adverse event trends.</p>
                                </div>
                                <ShieldAlert className="absolute right-8 top-1/2 -translate-y-1/2 w-32 h-32 text-white/5" />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {/* Chart 1: Adverse Event Trends (Area) */}
                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                                    <h3 className="font-bold text-lg text-slate-800 mb-6">Adverse Event Trends (30 Days)</h3>
                                    <div className="h-80">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={chartData}>
                                                <defs>
                                                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#EF4444" stopOpacity={0.1} />
                                                        <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                                <Area type="monotone" dataKey="risk" stroke="#EF4444" strokeWidth={3} fillOpacity={1} fill="url(#colorRisk)" name="Critical Events" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Chart 2: Risk Distribution (Pie) */}
                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                                    <h3 className="font-bold text-lg text-slate-800 mb-6">Risk Severity Distribution</h3>
                                    <div className="flex items-center justify-center h-80">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={[
                                                        { name: 'High Risk', value: 12, color: '#EF4444' },
                                                        { name: 'Medium Risk', value: 25, color: '#F59E0B' },
                                                        { name: 'Low Risk', value: 45, color: '#10B981' },
                                                    ]}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={80}
                                                    outerRadius={110}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {[
                                                        { name: 'High Risk', value: 12, color: '#EF4444' },
                                                        { name: 'Medium Risk', value: 25, color: '#F59E0B' },
                                                        { name: 'Low Risk', value: 45, color: '#10B981' },
                                                    ].map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Chart 3: Top Products (Bar) */}
                                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                                    <h3 className="font-bold text-lg text-slate-800 mb-6">Top Products by Safety Signals</h3>
                                    <div className="h-80">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart
                                                data={[
                                                    { name: 'Cosentyx', signals: 15 },
                                                    { name: 'Entresto', signals: 10 },
                                                    { name: 'Kisqali', signals: 8 },
                                                    { name: 'Lucentis', signals: 5 },
                                                    { name: 'Gilenya', signals: 4 },
                                                ]}
                                                layout="vertical"
                                                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                            >
                                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E2E8F0" />
                                                <XAxis type="number" hide />
                                                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} tick={{ fontSize: 13, fontWeight: 600, fill: '#475569' }} />
                                                <Tooltip cursor={{ fill: '#F1F5F9' }} contentStyle={{ borderRadius: '8px' }} />
                                                <Bar dataKey="signals" fill="#3B82F6" radius={[0, 4, 4, 0]} barSize={20} name="Active Signals">
                                                    {
                                                        [
                                                            { name: 'Cosentyx', signals: 15 },
                                                            { name: 'Entresto', signals: 10 },
                                                            { name: 'Kisqali', signals: 8 },
                                                            { name: 'Lucentis', signals: 5 },
                                                            { name: 'Gilenya', signals: 4 },
                                                        ].map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={index === 0 ? '#EF4444' : '#3B82F6'} />
                                                        ))
                                                    }
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeView === 'profile' && (
                        <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
                            {/* Profile Header */}
                            <div className="mb-8">
                                <h1 className="text-2xl font-bold text-slate-800">My Professional Profile</h1>
                                <p className="text-slate-500">Manage your credentials and view performance statistics.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                {/* Digital ID Card */}
                                <div className="md:col-span-1">
                                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200 sticky top-24">
                                        <div className="h-24 bg-gradient-to-r from-blue-600 to-indigo-700 relative">
                                            <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 p-1 bg-white rounded-full">
                                                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-2xl font-bold text-blue-600 border-4 border-white shadow-sm">
                                                    {user.name.charAt(0)}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="pt-12 pb-6 px-6 text-center">
                                            <h2 className="font-bold text-lg text-slate-800">{user.name}</h2>
                                            <span className="inline-block mt-1 px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-wide rounded-full">
                                                {user.role}
                                            </span>

                                            <div className="mt-6 space-y-3 text-left">
                                                <div className="flex justify-between items-center text-sm border-b border-slate-50 pb-2">
                                                    <span className="text-slate-400">Employee ID</span>
                                                    <span className="font-mono font-medium text-slate-700">{user.id}</span>
                                                </div>
                                                <div className="flex justify-between items-center text-sm border-b border-slate-50 pb-2">
                                                    <span className="text-slate-400">Department</span>
                                                    <span className="font-medium text-slate-700">Pharmacovigilance</span>
                                                </div>
                                                <div className="flex justify-between items-center text-sm border-b border-slate-50 pb-2">
                                                    <span className="text-slate-400">Region</span>
                                                    <span className="font-medium text-slate-700">Global (HQ)</span>
                                                </div>
                                                <div className="flex justify-between items-center text-sm">
                                                    <span className="text-slate-400">Status</span>
                                                    <span className="flex items-center gap-1 text-emerald-600 font-bold text-xs">
                                                        <span className="w-2 h-2 bg-emerald-500 rounded-full relative">
                                                            <span className="absolute w-2 h-2 bg-emerald-500 rounded-full animate-ping opacity-75"></span>
                                                        </span>
                                                        ACTIVE
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Performance Stats & Activity */}
                                <div className="md:col-span-2 space-y-6">
                                    {/* Key Metrics */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                                    <CheckCircle className="w-5 h-5" />
                                                </div>
                                                <span className="text-sm font-medium text-slate-500">Total Cases Managed</span>
                                            </div>
                                            <p className="text-3xl font-bold text-slate-800">{stats.total}</p>
                                            <p className="text-xs text-emerald-500 font-medium mt-1">Live Database Count</p>
                                        </div>
                                        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                                                    <Award className="w-5 h-5" />
                                                </div>
                                                <span className="text-sm font-medium text-slate-500">Compliance Score</span>
                                            </div>
                                            <p className="text-3xl font-bold text-slate-800">
                                                {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 100}%
                                            </p>
                                            <p className="text-xs text-slate-400 font-medium mt-1">Based on Case Completion</p>
                                        </div>
                                    </div>

                                    {/* Recent Certifications */}
                                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                            <h3 className="font-bold text-slate-800">Certifications & Training</h3>
                                            <button className="text-blue-600 text-xs font-bold uppercase hover:underline">View All</button>
                                        </div>
                                        <div className="divide-y divide-slate-50">
                                            <div className="p-4 flex items-center gap-4">
                                                <div className="p-3 bg-emerald-100/50 text-emerald-600 rounded-xl">
                                                    <Award className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-800 text-sm">GVP Module VI Compliance</h4>
                                                    <p className="text-xs text-emerald-600 font-medium mt-0.5">Verified &bull; Exp: Dec 2026</p>
                                                </div>
                                                <button
                                                    onClick={() => alert("Downloading Certificate: GVP-VI-2024.pdf...")}
                                                    className="ml-auto text-xs border border-slate-200 px-3 py-1.5 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors"
                                                >
                                                    View Cert
                                                </button>
                                            </div>
                                            <div className="p-4 flex items-center gap-4">
                                                <div className="p-3 bg-blue-100/50 text-blue-600 rounded-xl">
                                                    <ShieldAlert className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-800 text-sm">E2B(R3) Data Standards</h4>
                                                    <p className="text-xs text-emerald-600 font-medium mt-0.5">Verified &bull; Exp: Jun 2027</p>
                                                </div>
                                                <button
                                                    onClick={() => alert("Downloading Certificate: E2B-R3-STD.pdf...")}
                                                    className="ml-auto text-xs border border-slate-200 px-3 py-1.5 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors"
                                                >
                                                    View Cert
                                                </button>
                                            </div>
                                            <div className="p-4 flex items-center gap-4 opacity-75">
                                                <div className="p-3 bg-slate-100 text-slate-400 rounded-xl">
                                                    <BookOpen className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-700 text-sm">Advanced Signal Detection AI</h4>
                                                    <p className="text-xs text-amber-500 font-medium mt-0.5">In Progress (85%)</p>
                                                </div>
                                                <button className="ml-auto text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg shadow-sm hover:bg-blue-700 transition-colors">Resume</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeView !== 'dashboard' && activeView !== 'reports' && activeView !== 'validation' && activeView !== 'risk' && activeView !== 'profile' && (
                        <div className="flex flex-col items-center justify-center h-[60vh] text-center p-8 bg-white rounded-2xl shadow-sm border border-slate-200 mx-auto max-w-2xl mt-10">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                                {activeView === 'settings' && <Settings className="w-10 h-10 text-slate-400" />}
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800 mb-2">
                                {activeView === 'settings' && "System Configuration"}
                            </h2>
                            <p className="text-slate-500">
                                This module is currently under development or restricted in this demo environment.
                                Please return to the <b>Dashboard</b> for live monitoring.
                            </p>
                            <button
                                onClick={() => setActiveView('dashboard')}
                                className="mt-8 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                            >
                                Return to Dashboard
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

const StatCard = ({ icon, label, value, trend, trendDown, color }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl ${color}`}>
                {icon}
            </div>
            <div className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide ${trendDown ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                {trend}
            </div>
        </div>
        <div>
            <p className="text-slate-500 text-sm font-medium">{label}</p>
            <h4 className="text-3xl font-bold text-slate-900 mt-1">{value}</h4>
        </div>
    </div>
);

const SidebarItem = ({ icon, text, active, onClick }) => (
    <div onClick={onClick} className={`flex items-center px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 group ${active ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-400 hover:text-white hover:bg-slate-800'
        }`}>
        {React.cloneElement(icon, { size: 20, className: `mr-3 ${active ? 'text-white' : 'text-slate-400 group-hover:text-white'}` })}
        <span className="font-medium text-sm">{text}</span>
    </div>
);

export default Dashboard;
