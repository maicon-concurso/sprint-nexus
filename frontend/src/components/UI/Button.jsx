import React from 'react';

const Button = ({ children, onClick, variant = "primary", className = "", icon: Icon, disabled, title }) => {
  const baseStyle = "flex items-center justify-center gap-2 px-4 py-2 rounded-full font-medium transition-all duration-200 disabled:opacity-50 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a1b1e]";
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20 focus:ring-blue-500",
    secondary: "bg-gray-700/50 hover:bg-gray-600/80 text-white backdrop-blur-md border border-white/10 focus:ring-gray-500",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-900/20 focus:ring-red-500",
    success: "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/20 focus:ring-emerald-500",
    gitlab: "bg-[#FC6D26] hover:bg-[#E24329] text-white shadow-lg",
    control: "p-3.5 rounded-full bg-gray-800/80 hover:bg-gray-700 text-white border border-white/10 w-12 h-12",
    controlDanger: "p-3.5 rounded-full bg-red-500/90 hover:bg-red-600 text-white w-12 h-12",
    controlActive: "p-3.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white w-12 h-12"
  };
  return <button onClick={onClick} disabled={disabled} title={title} className={`${baseStyle} ${variants[variant]} ${className}`}>{Icon && <Icon size={20} strokeWidth={2} />}{children}</button>;
};

export default Button;