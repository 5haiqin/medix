import React from 'react';

const Logo = ({ className = "w-10 h-10" }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        className={className}
    >
        <defs>
            <linearGradient id="medixGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#3B82F6', stopOpacity: 1 }} />
                <stop offset="100%" style={{ stopColor: '#06B6D4', stopOpacity: 1 }} />
            </linearGradient>
            <filter id="glow">
                <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
                <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        </defs>

        {/* Main M Shape - Abstract Medical Cross */}
        <path
            d="M 20 20 L 20 80 L 40 80 L 40 60 L 60 60 L 60 80 L 80 80 L 80 20 L 60 20 L 60 40 L 40 40 L 40 20 Z"
            fill="url(#medixGradient)"
            filter="url(#glow)"
        >
            <animate
                attributeName="opacity"
                values="0.9;1;0.9"
                dur="3s"
                repeatCount="indefinite"
            />
        </path>

        {/* Pulsing Dot */}
        <circle cx="50" cy="50" r="5" fill="#fff">
            <animate
                attributeName="r"
                values="5;7;5"
                dur="2s"
                repeatCount="indefinite"
            />
            <animate
                attributeName="opacity"
                values="1;0.6;1"
                dur="2s"
                repeatCount="indefinite"
            />
        </circle>
    </svg>
);

export default Logo;
