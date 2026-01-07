import React from 'react';
import logo from '../assets/logo.png';

const Header = () => {
    return (
        <header className="bg-white/80 backdrop-blur-md shadow-lg border-b border-slate-200/50 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <img src={logo} alt="MEDIX Logo" className="h-14 w-auto drop-shadow-lg" />
                </div>
                <div className="flex items-center space-x-6">
                    <div className="hidden md:block text-right">
                        <p className="text-sm font-medium text-slate-600">Admin Dashboard</p>
                        <p className="text-xs text-slate-500">Novartis NEST 2.0</p>
                    </div>
                    <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                        A
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
