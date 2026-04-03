import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatsCard({ title, value, icon: Icon, bgColor, trend, trendValue, trendText }) {
  return (
    <Card className="border-0 shadow-md hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-slate-500 text-sm font-medium mb-2">{title}</p>
            <p className="text-3xl font-bold text-slate-800">{value}</p>
            {trend && (
              <div className="flex items-center gap-1 mt-2">
                {trend === 'up' ? (
                  <TrendingUp className="w-4 h-4 text-green-500" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500" />
                )}
                <span className={`text-sm font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  {trendValue}
                </span>
                {trendText && <span className="text-xs text-slate-500 ml-1">{trendText}</span>}
              </div>
            )}
          </div>
          <div className="relative">
            <div className={`w-16 h-16 rounded-2xl ${bgColor} flex items-center justify-center`}>
              <Icon className="w-8 h-8 text-white" />
            </div>
            <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-lg ${bgColor} opacity-20`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}