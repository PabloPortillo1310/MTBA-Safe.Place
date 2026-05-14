'use client';

import { useEffect, useState, useRef } from 'react';
import { Thermometer, Volume2, Sun, User, Copy, Activity } from 'lucide-react';
import SensorCard from './sensor-card';
import LedStatus from './led-status';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import SensorSimulator from './sensor-simulator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { doc } from 'firebase/firestore';
import TrendChart from './charts/trend-chart';
import DistributionChart from './charts/distribution-chart';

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

function UserInfoCard({ uid }: { uid: string }) {
  const { toast } = useToast();
  const copyToClipboard = () => {
    navigator.clipboard.writeText(uid);
    toast({
      title: "¡UID de Dispositivo Copiado!",
      description: "Ahora puedes pegarlo en el código de tu dispositivo.",
    });
  };

  return (
    <Card className="h-full bg-card border-border/50">
      <CardHeader>
        <CardTitle className="text-lg">Sincronización de Dispositivo</CardTitle>
        <CardDescription>
          Tu ID de Usuario único para sincronizar con tu dispositivo.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col justify-center gap-4">
        <div className="flex gap-2">
            <Input id="user-uid" readOnly value={uid} className="flex-1 bg-background" />
            <Button variant="outline" size="icon" onClick={copyToClipboard}>
                <Copy className="h-4 w-4" />
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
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
        return d.toLocaleDateString('es-ES', { weekday: 'short' });
    });

    history = last7Days.map(dateStr => {
        const existing = history.find((h: any) => h.date === dateStr);
        return existing || { 
            date: dateStr, soundScore: 0, lightScore: 0, count: 0,
            totalOrangeSound: 0, totalRedSound: 0, totalOrangeLight: 0, totalRedLight: 0 
        };
    });

    setHistoricalData(history);
  }, []);

  const prevEventsRef = useRef({ orangeSound: 0, redSound: 0, orangeLight: 0, redLight: 0 });

  // Accumulate incoming real-time data into today's history
  useEffect(() => {
    if (sensorData) {
        const todayStr = new Date().toLocaleDateString('es-ES', { weekday: 'short' });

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
  }, [sensorData]);

  const temperature = sensorData?.temperature ?? 0;
  const soundLevel = sensorData?.soundLevel ?? 0;
  const lightLevel = sensorData?.lightLevel ?? 0;
  const ledStatus = sensorData?.ledStatus ?? 1;
  const blockTimeRemaining = sensorData?.blockTimeRemaining ?? 0;

  const handleSendSampleData = (data: { temperature: number; humidity: number; soundLevel: number; lightLevel: number }) => {
    if (sensorDataRef) {
      setDocumentNonBlocking(sensorDataRef, { ...data, ledStatus: 1 }, { merge: true });
       toast({
        title: "Datos de Muestra Enviados a Firebase",
        description: `Temp: ${data.temperature}°C, Sonido: ${data.soundLevel}, Luz: ${data.lightLevel}`,
      });
    }
  };

  const isLoading = isUserLoading || !userId || isSensorDataLoading;

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-[50vh]">Cargando Datos...</div>
  }

  // Derived Data for UI
  const todayStr = new Date().toLocaleDateString('es-ES', { weekday: 'short' });
  const todayHistory = historicalData.find(h => h.date === todayStr) || { totalOrangeSound: 0, totalRedSound: 0, totalOrangeLight: 0, totalRedLight: 0 };

  const totalEvents = (todayHistory.totalOrangeSound || 0) + (todayHistory.totalRedSound || 0) + 
                      (todayHistory.totalOrangeLight || 0) + (todayHistory.totalRedLight || 0);

  const distributionData = [
    { name: 'Calmado', value: ledStatus === 1 ? 1 : 0, color: 'hsl(var(--accent))' }, // Green
    { name: 'Semicalmado', value: ledStatus === 2 ? 1 : 0, color: 'hsl(var(--chart-3))' }, // Yellow
    { name: 'Estresante', value: ledStatus === 3 ? 1 : 0, color: 'hsl(var(--destructive))' }, // Red
  ];

  // For pie chart, accumulate today's state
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
          <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
            <SensorCard
              icon={<Thermometer className="h-5 w-5 text-chart-4" />}
              title="Temperatura Actual"
              value={temperature}
              unit="°C"
              valueClassName="text-chart-4"
              trend={{ value: "Estable", positive: temperature < 28 }}
            />
            <SensorCard
              icon={<Activity className="h-5 w-5 text-accent" />}
              title="Eventos del Día"
              value={`${totalEvents}`}
              unit="alertas recientes"
              valueClassName="text-accent"
            />
            <SensorCard
              icon={<Volume2 className="h-5 w-5 text-primary" />}
              title="Sonido Máx."
              value={soundLevel}
              unit="bruto"
              valueClassName="text-primary"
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
           <UserInfoCard uid={userId} />
           <SensorSimulator onSendSampleData={handleSendSampleData} />
        </div>
      </div>
    </div>
  );
}