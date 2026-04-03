import React from 'react';
import StatsCard from '../common/StatsCard';
import { Pill, Users, ShoppingCart, AlertCircle } from 'lucide-react';

export default function StatsGrid({ stats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatsCard
        title="Médicaments"
        value={stats.totalMedicines}
        icon={Pill}
        bgColor="bg-blue-500"
        trend="up"
        trendValue="+12%"
      />
      <StatsCard
        title="Pharmaciens"
        value={stats.totalPharmacists}
        icon={Users}
        bgColor="bg-green-500"
      />
      <StatsCard
        title="Ventes Aujourd'hui"
        value={stats.todaySales}
        icon={ShoppingCart}
        bgColor="bg-purple-500"
        trend="up"
        trendValue="+8%"
      />
      <StatsCard
        title="Alertes Actives"
        value={stats.activeAlerts}
        icon={AlertCircle}
        bgColor="bg-red-500"
      />
    </div>
  );
}