import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, ArrowRight, Sparkles, Heart, Activity, AlertTriangle } from 'lucide-react';
import Logo from './Logo';

const PatientForm = () => {
    const { id } = useParams();
    const [report, setReport] = useState(null);
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState({});
    const [missingFields, setMissingFields] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const API_URL = import.meta.env.VITE_API_URL || '/api';
                const res = await axios.get(`${API_URL}/reports/${id}/`);
                setReport(res.data);
                setMissingFields(res.data.missing_fields || []);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchReport();
    }, [id]);

    const handleNext = () => {
        if (step <= missingFields.length) {
            setStep(step + 1);
        }
    };

    const handleSubmit = async () => {
        try {
            const API_URL = import.meta.env.VITE_API_URL || '/api';
            await axios.patch(`${API_URL}/reports/${id}/`, answers);
            setStep(step + 1);
        } catch (err) {
            console.error("Submission failed", err);
        }
    };

    const handleInputChange = (field, value) => {
        setAnswers({ ...answers, [field]: value });
    };

    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
                <Logo className="w-16 h-16 animate-spin mb-4" />
                <p className="text-lg font-medium text-slate-600">Securely loading your case...</p>
            </div>
        );
    }

    if (!report) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center p-10 bg-white rounded-3xl shadow-xl">
                    <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-slate-800">Report Not Found</h2>
                    <p className="text-slate-500 mt-2">This link may have expired or is invalid.</p>
                </div>
            </div>
        );
    }

    const renderStep = () => {
        // Welcome Screen
        if (step === 0) {
            return (
                <div className="space-y-8 text-center">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="mx-auto w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-blue-500/30"
                    >
                        <Heart className="w-12 h-12 text-white fill-white/20" />
                    </motion.div>

                    <div>
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full text-blue-700 text-sm font-bold mb-6 border border-blue-100">
                            <Activity className="w-4 h-4" /> MEDIX Safety Check
                        </div>
                        <h2 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">Recovering Details</h2>
                        <p className="text-lg text-slate-600 max-w-md mx-auto leading-relaxed">
                            Our AI Safety Monitor detected <span className="font-bold text-blue-600">{missingFields.length} missing detail{missingFields.length > 1 ? 's' : ''}</span> regarding your recent report for <span className="bg-slate-100 px-2 py-0.5 rounded font-semibold text-slate-800">{report.drug_name}</span>.
                        </p>
                    </div>

                    <div className="pt-4">
                        <button
                            onClick={handleNext}
                            className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl hover:bg-slate-800 hover:scale-[1.02] transition-all duration-300 inline-flex items-center gap-3 w-full justify-center"
                        >
                            Provide Details <ArrowRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            );
        } else if (step > 0 && step <= missingFields.length) {
            // Question Screens
            const field = missingFields[step - 1];
            const isLast = step === missingFields.length;

            let label = "";
            let type = "text";
            let placeholder = "";
            let icon = null;

            if (field === 'dose_amount') {
                label = "What was the exact dosage taken?";
                type = "text";
                placeholder = "e.g., 500mg, 2 tabs, 10ml";
                icon = "💊";
            } else if (field === 'reaction_start_date') {
                label = "When did the reaction first start?";
                type = "date";
                placeholder = "";
                icon = "📅";
            } else {
                label = `Please provide details for: ${field.replace('_', ' ')}`;
                type = "text";
                placeholder = "Type your answer here...";
                icon = "✏️";
            }

            return (
                <div className="space-y-8">
                    {/* Progress Bar */}
                    <div className="flex items-center justify-between mb-8">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Question {step} of {missingFields.length}</span>
                        <div className="flex gap-1.5">
                            {missingFields.map((_, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={false}
                                    animate={{
                                        backgroundColor: idx < step ? '#3B82F6' : '#E2E8F0',
                                        width: idx === step - 1 ? 24 : 8
                                    }}
                                    className="h-2 rounded-full transition-colors"
                                />
                            ))}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <span className="text-4xl block shadow-sm">{icon}</span>
                        <h3 className="text-3xl font-bold text-slate-900 leading-tight">{label}</h3>
                    </div>

                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        <input
                            type={type}
                            className="w-full text-2xl p-6 border-2 border-slate-200 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all bg-slate-50 hover:bg-white shadow-inner font-medium text-slate-700 placeholder:text-slate-300"
                            placeholder={placeholder}
                            autoFocus
                            value={answers[field] || ''}
                            onChange={(e) => handleInputChange(field, e.target.value)}
                        />
                    </motion.div>

                    <div className="pt-8 flex justify-end">
                        <button
                            onClick={isLast ? handleSubmit : handleNext}
                            disabled={!answers[field]}
                            className={`px-10 py-5 rounded-2xl font-bold text-lg shadow-xl transition-all duration-300 inline-flex items-center gap-3 ${!answers[field]
                                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-2xl hover:scale-[1.02]'
                                }`}
                        >
                            {isLast ? "Complete Report" : "Next Question"} <ArrowRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            );
        } else {
            // Success Screen
            return (
                <div className="text-center space-y-8">
                    <motion.div
                        initial={{ scale: 0.8, rotate: -10 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                        className="mx-auto w-32 h-32 bg-gradient-to-br from-emerald-400 to-green-600 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/40 relative"
                    >
                        <ShieldCheck className="w-16 h-16 text-white" />
                        <motion.div
                            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="absolute w-full h-full rounded-full border-4 border-emerald-400 opacity-50"
                        />
                    </motion.div>

                    <div>
                        <h2 className="text-3xl font-bold text-slate-900 mb-4">All Set! 🎉</h2>
                        <p className="text-lg text-slate-600 max-w-md mx-auto">
                            Thank you for providing the missing details. Your report has been updated and is now fully compliant with safety standards.
                        </p>
                    </div>

                    <div className="pt-6">
                        <div className="inline-flex flex-col items-center gap-2 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Transaction ID</span>
                            <span className="font-mono text-slate-600">{id.split('-')[0].toUpperCase()}</span>
                        </div>
                    </div>

                    <p className="text-sm text-slate-400 mt-8">You can safely close this window.</p>
                </div>
            );
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-gradient-to-br from-slate-50 to-blue-50/50">
            <div className="absolute top-8 left-8 hidden md:block opacity-50 hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-2">
                    <Logo className="w-8 h-8" />
                    <span className="font-bold text-slate-700">MEDIX</span>
                </div>
            </div>

            <div className="max-w-2xl w-full perspective-1000">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ rotateX: -10, y: 40, opacity: 0 }}
                        animate={{ rotateX: 0, y: 0, opacity: 1 }}
                        exit={{ rotateX: 10, y: -40, opacity: 0 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                        className="bg-white p-10 md:p-14 rounded-[2.5rem] shadow-2xl shadow-blue-900/10 border border-white"
                    >
                        {renderStep()}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default PatientForm;
