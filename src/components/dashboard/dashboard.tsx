'use client';

import { useEffect, useState } from 'react';
import { Thermometer, Volume2, Sun, Activity, Droplets } from 'lucide-react';
import SensorCard from './sensor-card';
import LedStatus from './led-status';
import { useUser } from '@/context/auth-context';
import TrendChart from './charts/trend-chart';
import DistributionChart from './charts/distribution-chart';
import type { DailyHistory, SensorData } from '@/lib/types';

export default function Dashboard() {
  const { user, isUserLoading } = useUser();
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [historicalData, setHistoricalData] = useState<DailyHistory[]>([]);
  const [isSensorDataLoading, setIsSensorDataLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const load = async () => {
      try {
        const [latestRes, historyRes] = await Promise.all([
          fetch('/api/sensor/latest', { credentials: 'include' }),
          fetch('/api/sensor/history', { credentials: 'include' }),
        ]);
        if (!latestRes.ok || !historyRes.ok) return;
        const latestBody = await latestRes.json();
        const historyBody = await historyRes.json();
        if (cancelled) return;
        setSensorData(latestBody.data ?? null);
        setHistoricalData(historyBody.data ?? []);
      } finally {
        if (!cancelled) setIsSensorDataLoading(false);
      }
    };

    void load();
    const interval = window.setInterval(() => void load(), 2000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [user]);

  const temperature = sensorData?.temperature ?? 0;
  const humidity = sensorData?.humidity ?? 0;
  const soundLevel = sensorData?.soundLevel ?? 0;
  const lightLevel = sensorData?.lightLevel ?? 0;
  const ledStatus = sensorData?.ledStatus ?? 1;
  const blockTimeRemaining = sensorData?.blockTimeRemaining ?? 0;

  const isLoading = isUserLoading || !user || isSensorDataLoading;

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-[50vh]">Cargando Datos...</div>
  }

  const todayStr = new Date().toLocaleDateString('es-ES', { weekday: 'short' });
  const todayHistory = historicalData.find(h => h.date === todayStr) || { totalOrangeSound: 0, totalRedSound: 0, totalOrangeLight: 0, totalRedLight: 0 };

  const totalEvents = (todayHistory.totalOrangeSound || 0) + (todayHistory.totalRedSound || 0) +
                      (todayHistory.totalOrangeLight || 0) + (todayHistory.totalRedLight || 0);

  const pieData = [
    { name: 'Alertas Naranja (Sonido)', value: todayHistory.totalOrangeSound || 0, color: 'hsl(var(--chart-3))' },
    { name: 'Alertas Rojas (Sonido)', value: todayHistory.totalRedSound || 0, color: 'hsl(var(--destructive))' },
    { name: 'Alertas Naranja (Luz)', value: todayHistory.totalOrangeLight || 0, color: '#f59e0b' },
    { name: 'Alertas Rojas (Luz)', value: todayHistory.totalRedLight || 0, color: '#dc2626' },
  ];

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8">
      
      {/* Header Section */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          Good Morning! <span className="text-2xl">☀️</span>
        </h1>
        <p className="text-muted-foreground">
          Aquí está el estado del entorno de hoy. {new Date().toLocaleDateString('es-ES', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-4">
        {/* Main Content Area */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          {/* Top KPI Cards */}
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            <SensorCard
              icon={<Thermometer className="h-5 w-5 text-chart-4" />}
              title="Temperatura"
              value={temperature}
              unit="°C"
              valueClassName="text-chart-4"
              trend={{ value: "Estable", positive: temperature < 28 }}
            />
            <SensorCard
              icon={<Droplets className="h-5 w-5 text-sky-400" />}
              title="Humedad Relativa"
              value={humidity}
              unit="% HR"
              valueClassName="text-sky-400"
              trend={{ value: "Confortable", positive: humidity >= 30 && humidity <= 60 }}
            />
            <SensorCard
              icon={<Sun className="h-5 w-5 text-amber-400" />}
              title="Nivel de Luz"
              value={lightLevel}
              unit="bruto"
              valueClassName="text-amber-400"
            />
            <SensorCard
              icon={<Volume2 className="h-5 w-5 text-primary" />}
              title="Sonido Máx."
              value={soundLevel}
              unit="bruto"
              valueClassName="text-primary"
            />
            <SensorCard
              icon={<Activity className="h-5 w-5 text-accent" />}
              title="Eventos del Día"
              value={`${totalEvents}`}
              unit="alertas"
              valueClassName="text-accent"
            />
          </div>

          {/* Charts Row */}
          <div className="grid gap-6 grid-cols-1 xl:grid-cols-3">
            <TrendChart data={historicalData} />
            <DistributionChart data={pieData} />
          </div>

        </div>

        {/* Right Sidebar Area */}
        <div className="lg:col-span-1 flex flex-col gap-6">
           <LedStatus level={ledStatus} timeRemaining={blockTimeRemaining} />
        </div>
      </div>
    </div>
  );
}
