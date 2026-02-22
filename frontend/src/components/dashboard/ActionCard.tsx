import React from 'react';
import { Link } from 'react-router-dom';

interface ActionCardProps {
  title: string;
  description?: string;
  icon: React.ReactNode;
  to: string; 
  colorClass: string; 
}

export default function ActionCard({ title, description, icon, to, colorClass }: ActionCardProps) {
  return (
    <Link 
      to={to} 
      className={`bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200 block h-full`}
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-bold text-gray-800 group-hover:text-primary-600 transition-colors">
          {title}
        </h3>
        <div className={`p-2 rounded-lg bg-opacity-10 ${colorClass.replace('border-', 'bg-').replace('text-', '')}`}>
           <div className={`w-8 h-8 ${colorClass.replace('border-', 'text-')}`}>
             {icon}
           </div>
        </div>
      </div>
      {description && (
        <p className="text-gray-500 text-sm leading-relaxed">
          {description}
        </p>
      )}
    </Link>
  );
}