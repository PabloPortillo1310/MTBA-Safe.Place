'use client';

import { useEffect, useState, useRef } from 'react';
import { Thermometer, Volume2, Sun, Activity, Droplets } from 'lucide-react';
import SensorCard from './sensor-card';
import LedStatus from './led-status';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import TrendChart from './charts/trend-chart';
import DistributionChart from './charts/distribution-chart';
import { useUI } from '@/context/ui-context';

type SensorData = {
    temperature: number;
    humidity: number;
    soundLevel: number;
    lightLevel: number;
    ledStatus: 1 | 2 | 3;
    orangeSoundEvents: number;
    redSoundEvents: number;
    orangeLightEvents: number;
    redLightEvents: number;
    blockTimeRemaining: number;
};

export default function Dashboard() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { t, language } = useUI();
  
  const userId = user?.uid;

  const sensorDataRef = useMemoFirebase(() => {
    if (!firestore || !userId) return null;
    return doc(firestore, `users/${userId}/sensorData/latest`);
  }, [firestore, userId]);

  const { data: sensorData, isLoading: isSensorDataLoading } = useDoc<SensorData>(sensorDataRef);

  const [historicalData, setHistoricalData] = useState<any[]>([]);

  // Load history from localStorage and ensure 7 days exist
  useEffect(() => {
    const stored = localStorage.getItem('sensorHistory');
    let history = stored ? JSON.parse(stored) : [];
    
    const today = new Date();
    const last7Days = Array.from({length: 7}, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() - (6 - i));
        // Format as Short day name
        return d.toLocaleDateString(language === 'es' ? 'es-ES' : 'en-US', { weekday: 'short' });
    });

    history = last7Days.map(dateStr => {
        const existing = history.find((h: any) => h.date === dateStr);
        return existing || { 
            date: dateStr, soundScore: 0, lightScore: 0, count: 0,
            totalOrangeSound: 0, totalRedSound: 0, totalOrangeLight: 0, totalRedLight: 0 
        };
    });

    setHistoricalData(history);
  }, [language]);

  const prevEventsRef = useRef({ orangeSound: 0, redSound: 0, orangeLight: 0, redLight: 0 });

  // Accumulate incoming real-time data into today's history
  useEffect(() => {
    if (sensorData) {
        const todayStr = new Date().toLocaleDateString(language === 'es' ? 'es-ES' : 'en-US', { weekday: 'short' });

        // Detect new events by comparing with previous counts from the rolling window
        const incOrangeSound = sensorData.orangeSoundEvents > prevEventsRef.current.orangeSound ? sensorData.orangeSoundEvents - prevEventsRef.current.orangeSound : 0;
        const incRedSound = sensorData.redSoundEvents > prevEventsRef.current.redSound ? sensorData.redSoundEvents - prevEventsRef.current.redSound : 0;
        const incOrangeLight = sensorData.orangeLightEvents > prevEventsRef.current.orangeLight ? sensorData.orangeLightEvents - prevEventsRef.current.orangeLight : 0;
        const incRedLight = sensorData.redLightEvents > prevEventsRef.current.redLight ? sensorData.redLightEvents - prevEventsRef.current.redLight : 0;

        prevEventsRef.current = {
            orangeSound: sensorData.orangeSoundEvents,
            redSound: sensorData.redSoundEvents,
            orangeLight: sensorData.orangeLightEvents,
            redLight: sensorData.redLightEvents,
        };

        setHistoricalData(prev => {
            const newHistory = [...prev];
            const todayIndex = newHistory.findIndex(h => h.date === todayStr);
            if (todayIndex !== -1) {
                const current = newHistory[todayIndex];
                // Smooth moving average
                const newSoundScore = Math.round(((current.soundScore * current.count) + sensorData.soundLevel) / (current.count + 1));
                const newLightScore = Math.round(((current.lightScore * current.count) + sensorData.lightLevel) / (current.count + 1));
                newHistory[todayIndex] = {
                  ...current,
                  soundScore: newSoundScore,
                  lightScore: newLightScore,
                  totalOrangeSound: (current.totalOrangeSound || 0) + incOrangeSound,
                  totalRedSound: (current.totalRedSound || 0) + incRedSound,
                  totalOrangeLight: (current.totalOrangeLight || 0) + incOrangeLight,
                  totalRedLight: (current.totalRedLight || 0) + incRedLight,
                  count: current.count + 1
                };
            }
            localStorage.setItem('sensorHistory', JSON.stringify(newHistory));
            return newHistory;
        });
    }
  }, [sensorData, language]);

  const temperature = sensorData?.temperature ?? 0;
  const humidity = sensorData?.humidity ?? 0;
  const soundLevel = sensorData?.soundLevel ?? 0;
  const lightLevel = sensorData?.lightLevel ?? 0;
  const ledStatus = sensorData?.ledStatus ?? 1;
  const blockTimeRemaining = sensorData?.blockTimeRemaining ?? 0;

  const isLoading = isUserLoading || !userId || isSensorDataLoading;

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-[50vh]">{t('loadingData')}</div>
  }

  // Derived Data for UI
  const todayStr = new Date().toLocaleDateString(language === 'es' ? 'es-ES' : 'en-US', { weekday: 'short' });
  const todayHistory = historicalData.find(h => h.date === todayStr) || { totalOrangeSound: 0, totalRedSound: 0, totalOrangeLight: 0, totalRedLight: 0 };

  const totalEvents = (todayHistory.totalOrangeSound || 0) + (todayHistory.totalRedSound || 0) + 
                      (todayHistory.totalOrangeLight || 0) + (todayHistory.totalRedLight || 0);

  const distributionData = [
    { name: t('calmState'), value: ledStatus === 1 ? 1 : 0, color: 'hsl(var(--accent))' }, // Green
    { name: t('warningState'), value: ledStatus === 2 ? 1 : 0, color: 'hsl(var(--chart-3))' }, // Yellow
    { name: t('stressfulState'), value: ledStatus === 3 ? 1 : 0, color: 'hsl(var(--destructive))' }, // Red
  ];

  // For pie chart, accumulate today's state
  const pieData = [
    { name: t('alertOrangeSound'), value: todayHistory.totalOrangeSound || 0, color: 'hsl(var(--chart-3))' },
    { name: t('alertRedSound'), value: todayHistory.totalRedSound || 0, color: 'hsl(var(--destructive))' },
    { name: t('alertOrangeLight'), value: todayHistory.totalOrangeLight || 0, color: '#f59e0b' },
    { name: t('alertRedLight'), value: todayHistory.totalRedLight || 0, color: '#dc2626' },
  ];

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8">
      
      {/* Header Section */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          {t('goodMorning')} <span className="text-2xl">☀️</span>
        </h1>
        <p className="text-muted-foreground">
          {t('environmentStatus')} {new Date().toLocaleDateString(language === 'es' ? 'es-ES' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-4">
        {/* Main Content Area */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          {/* Top KPI Cards */}
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            <SensorCard
              icon={<Thermometer className="h-5 w-5 text-chart-4" />}
              title={t('temperature')}
              value={temperature}
              unit="°C"
              valueClassName="text-chart-4"
              trend={{ value: t('stable'), positive: temperature < 28 }}
            />
            <SensorCard
              icon={<Droplets className="h-5 w-5 text-sky-400" />}
              title={t('humidity')}
              value={humidity}
              unit="% HR"
              valueClassName="text-sky-400"
              trend={{ value: t('comfortable'), positive: humidity >= 30 && humidity <= 60 }}
            />
            <SensorCard
              icon={<Sun className="h-5 w-5 text-amber-400" />}
              title={t('lightLevel')}
              value={lightLevel}
              unit={t('raw')}
              valueClassName="text-amber-400"
            />
            <SensorCard
              icon={<Volume2 className="h-5 w-5 text-primary" />}
              title={t('maxSound')}
              value={soundLevel}
              unit={t('raw')}
              valueClassName="text-primary"
            />
            <SensorCard
              icon={<Activity className="h-5 w-5 text-accent" />}
              title={t('dayEvents')}
              value={`${totalEvents}`}
              unit={t('alerts')}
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