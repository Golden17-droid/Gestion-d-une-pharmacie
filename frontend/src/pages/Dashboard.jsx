import React, { useState, useEffect } from 'react';
import StatsGrid from '../components/dashboard/StatsGrid';
import WeeklySalesChart from '../components/dashboard/WeeklySalesChart';
import TopCategoriesChart from '../components/dashboard/TopCategoriesChart';
import RestockRequestsList from '../components/dashboard/RestockRequestsList';
import RecentSalesList from '../components/dashboard/RecentSalesList';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalMedicines: 0,
    totalPharmacists: 0,
    todaySales: 0,
    activeAlerts: 0
  });
  const [weeklySalesData, setWeeklySalesData] = useState([]);
  const [topCategoriesData, setTopCategoriesData] = useState([]);

  // ✅ Données locales (temporaires pour le test en local)
  const [medicines] = useState([
    { id: 1, name: 'Paracétamol', category: 'analgésique' },
    { id: 2, name: 'Ibuprofène', category: 'anti_inflammatoire' }
  ]);
  const [users] = useState([
    { id: 1, full_name: 'Alice', role: 'user' },
    { id: 2, full_name: 'Bob', role: 'user' }
  ]);
  const [sales] = useState([
    {
      id: 1,
      created_date: new Date().toISOString(),
      total_amount: 5000,
      items: [
        { medicine_id: 1, quantity: 2 },
        { medicine_id: 2, quantity: 1 }
      ]
    }
  ]);
  const [alerts] = useState([
    { id: 1, resolved: false }
  ]);
  const [restockRequests] = useState([
    { id: 1, status: 'en_attente' }
  ]);

  // Recalcule les stats quand les données changent
  useEffect(() => {
    const calculateStats = () => {
      const today = new Date().toISOString().split('T')[0];
      const todaySalesData = sales.filter(s =>
        s.created_date?.split('T')[0] === today
      );
      const pharmacists = users.filter(u => u.role === 'user');

      setStats({
        totalMedicines: medicines.length,
        totalPharmacists: pharmacists.length,
        todaySales: todaySalesData.length,
        activeAlerts: alerts.length
      });
    };

    const prepareChartData = () => {
      const dayNames = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
      const salesByDay = [0, 0, 0, 0, 0, 0, 0];

      sales.forEach(sale => {
        const dayIndex = new Date(sale.created_date).getDay();
        const adjustedIndex = dayIndex === 0 ? 6 : dayIndex - 1;
        salesByDay[adjustedIndex] += sale.total_amount || 0;
      });

      const chartData = dayNames.map((name, idx) => ({
        day: name,
        ventes: salesByDay[idx] || 0
      }));

      setWeeklySalesData(chartData);

      // Top catégories
      const categoryCount = {};
      sales.forEach(sale => {
        sale.items?.forEach(item => {
          const medicine = medicines.find(m => m.id === item.medicine_id);
          if (medicine?.category) {
            categoryCount[medicine.category] =
              (categoryCount[medicine.category] || 0) + item.quantity;
          }
        });
      });

      const topCategories = Object.entries(categoryCount)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([category, count]) => ({
          name: category.replace(/_/g, ' '),
          value: count
        }));

      setTopCategoriesData(topCategories);
    };

    if (medicines.length || users.length || sales.length || alerts.length) {
      calculateStats();
      prepareChartData();
    }
  }, [medicines, users, sales, alerts]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Tableau de Bord Admin
          </h1>
          <p className="text-slate-500 mt-1">
            Vue d'ensemble de votre pharmacie
          </p>
        </div>
      </div>

      <StatsGrid stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WeeklySalesChart data={weeklySalesData} />
        <TopCategoriesChart data={topCategoriesData} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <RestockRequestsList requests={restockRequests} />
        <RecentSalesList sales={sales} />
      </div>
    </div>
  );
}
