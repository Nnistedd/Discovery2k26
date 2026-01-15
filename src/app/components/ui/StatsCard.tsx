import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  gradient: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  onClick?: () => void;
}

export function StatsCard({ title, value, subtitle, icon: Icon, gradient, trend, onClick }: StatsCardProps) {
  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-xl bg-white shadow-lg hover:shadow-xl transition-all border border-[#DEE2E6] ${
        onClick ? 'cursor-pointer group' : ''
      }`}
    >
      {/* Gradient Decoration */}
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 rounded-bl-full`}></div>
      
      <div className="relative p-6">
        {/* Icon and Trend */}
        <div className="flex items-start justify-between mb-4">
          <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-md ${
            onClick ? 'group-hover:scale-110' : ''
          } transition-transform`}>
            <Icon className="w-7 h-7 text-white" />
          </div>
          
          {trend && (
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
              trend.isPositive 
                ? 'bg-green-100 text-green-700' 
                : 'bg-red-100 text-red-700'
            }`}>
              {trend.isPositive ? '↑' : '↓'} {trend.value}
            </div>
          )}
        </div>

        {/* Content */}
        <div>
          <p className="text-sm font-medium text-[#6C757D] mb-1">{title}</p>
          <p className="text-3xl font-bold text-[#212529] mb-1">{value}</p>
          {subtitle && (
            <p className="text-xs text-[#ADB5BD]">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Bottom Accent */}
      <div className={`h-1.5 bg-gradient-to-r ${gradient}`}></div>
    </div>
  );
}
