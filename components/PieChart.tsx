import React from 'react';

interface PieChartProps {
  completed: number;
  total: number;
  description: string;
  color?: string;
}

const PieChart: React.FC<PieChartProps> = ({ completed, total, description, color = 'text-green-500' }) => {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  // Use a radius that makes the circumference 100 for easy percentage calculation
  const radius = 15.9155; 
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-36 h-36">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
        {/* Background circle */}
        <circle
          className="text-gray-200"
          strokeWidth="3.5"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="18"
          cy="18"
        />
        {/* Foreground circle (progress) */}
        <circle
          className={color}
          strokeWidth="3.5"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="18"
          cy="18"
          style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
        />
      </svg>
      {/* Text in the middle */}
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-gray-800">{`${percentage}%`}</span>
        <span className="text-xs text-gray-500 font-medium">{description}</span>
      </div>
    </div>
  );
};

export default PieChart;
