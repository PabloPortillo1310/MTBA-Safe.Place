'use client';

import { useState, useEffect } from 'react';
import MainLayout from "@/components/layout/main-layout";
import { useUser, useFirestore, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { doc } from 'firebase/firestore';
import { Cpu, Zap, Sun, Thermometer, Droplets, Volume2, ShieldAlert, Sparkles, RefreshCw } from "lucide-react";
import { cn } from '@/lib/utils';

// Definition of scenario presets
const PRESETS = [
  {
    name: "Día de Campo (Calma)",
    description: "Ambiente templado, silencioso e iluminado.",
    temperature: 21.5,
    humidity: 45,
    soundLevel: 120,
    lightLevel: 800,
    ledStatus: 1, // Calmado (Green)
  },
  {
    name: "Habitación (Sueño)",
    description: "Fresco, oscuro y en completo silencio.",
    temperature: 18.0,
    humidity: 50,
    soundLevel: 45,
    lightLevel: 15,
    ledStatus: 1, // Calmado (Green)
  },
  {
    name: "Oficina (Estrés de Ruido)",
    description: "Cálido, muy ruidoso y con luces brillantes.",
    temperature: 26.5,
    humidity: 40,
    soundLevel: 750,
    lightLevel: 900,
    ledStatus: 2, // Semicalmado / Advertencia (Yellow)
  },
  {
    name: "Tormenta / Emergencia",
    description: "Frío, húmedo, truenos ensordecedores y oscuridad.",
    temperature: 15.5,
    humidity: 85,
    soundLevel: 950,
    lightLevel: 50,
    ledStatus: 3, // Estresante (Red)
  }
];

export default function SimuladorPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const userId = user?.uid;

  const sensorDataRef = useMemoFirebase(() => {
    if (!firestore || !userId) return null;
    return doc(firestore, `users/${userId}/sensorData/latest`);
  }, [firestore, userId]);

  // Simulation states
  const [temperature, setTemperature] = useState(22.0);
  const [humidity, setHumidity] = useState(50.0);
  const [soundLevel, setSoundLevel] = useState(150);
  const [lightLevel, setLightLevel] = useState(400);
  const [ledStatus, setLedStatus] = useState<1 | 2 | 3>(1);
  const [isSending, setIsSending] = useState(false);

  // Auto-generate random values
  const handleRandomize = () => {
    setTemperature(parseFloat((Math.random() * 15 + 15).toFixed(1))); // 15.0 to 30.0
    setHumidity(parseFloat((Math.random() * 50 + 30).toFixed(1))); // 30.0 to 80.0
    setSoundLevel(Math.floor(Math.random() * 1024)); // 0 to 1023
    setLightLevel(Math.floor(Math.random() * 1024)); // 0 to 1023
    
    // Automatically guess a reasonable LED status based on randomized levels
    const randSound = Math.floor(Math.random() * 1024);
    if (randSound > 600) {
      setLedStatus(3);
    } else if (randSound > 300) {
      setLedStatus(2);
    } else {
      setLedStatus(1);
    }

    toast({
      title: "Valores Generados",
      description: "Se han configurado valores aleatorios en los paneles táctiles. Haz clic en 'Enviar a Firebase' para publicarlos.",
    });
  };

  // Load a preset
  const applyPreset = (preset: typeof PRESETS[0]) => {
    setTemperature(preset.temperature);
    setHumidity(preset.humidity);
    setSoundLevel(preset.soundLevel);
    setLightLevel(preset.lightLevel);
    setLedStatus(preset.ledStatus as 1 | 2 | 3);
    
    toast({
      title: `Preset Aplicado: ${preset.name}`,
      description: "Los controles deslizantes han sido ajustados.",
    });
  };

  // Submit data to firebase
  const handleSendData = async () => {
    if (!sensorDataRef) {
      toast({
        title: "Error",
        description: "No se encontró una sesión de usuario válida.",
        variant: "destructive",
      });
      return;
    }

    setIsSending(true);
    try {
      const dataPayload = {
        temperature,
        humidity,
        soundLevel,
        lightLevel,
        ledStatus,
        blockTimeRemaining: ledStatus === 3 ? 60 : 0,
      };

      setDocumentNonBlocking(sensorDataRef, dataPayload, { merge: true });
      
      toast({
        title: "¡Simulación Enviada!",
        description: `Enviado con éxito: Temp ${temperature}°C | Hum ${humidity}% | Sonido ${soundLevel} | Luz ${lightLevel}`,
      });
    } catch (error: any) {
      toast({
        title: "Error de Envío",
        description: error.message || "No se pudo actualizar Firebase.",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  if (isUserLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-pulse text-primary font-semibold">Cargando simulador...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto py-8 px-4 max-w-5xl">
        
        {/* Header */}
        <div className="flex flex-col gap-1 mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Consola del Simulador IoT <Cpu className="h-7 w-7 text-primary" />
          </h1>
          <p className="text-muted-foreground">
            Ajusta los sensores interactivos y envía telemetría de prueba para observar la reacción inmediata del Dashboard y las alertas.
          </p>
        </div>

        <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
          
          {/* Sliders Panel */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-card border-border/50 shadow-xl overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-cyan-400 via-primary to-amber-400" />
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center justify-between">
                  <span>Ajuste Manual de Sensores</span>
                  <Button variant="ghost" size="sm" onClick={handleRandomize} className="text-xs flex gap-1 items-center text-muted-foreground hover:text-foreground">
                    <RefreshCw className="h-3 w-3" /> Autogenerar
                  </Button>
                </CardTitle>
                <CardDescription>Usa los controles deslizantes para fijar valores precisos de telemetría.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8 pt-4">
                
                {/* Temperature Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                      <Thermometer className="h-4 w-4 text-cyan-400" /> Temperatura
                    </Label>
                    <span className="text-lg font-bold text-cyan-400">{temperature.toFixed(1)}°C</span>
                  </div>
                  <Slider 
                    min={10} 
                    max={45} 
                    step={0.5} 
                    value={[temperature]} 
                    onValueChange={(val) => setTemperature(val[0])} 
                    color="primary"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground/60">
                    <span>10°C (Frío)</span>
                    <span>25°C (Templado)</span>
                    <span>45°C (Cálido)</span>
                  </div>
                </div>

                {/* Humidity Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                      <Droplets className="h-4 w-4 text-blue-400" /> Humedad Relativa
                    </Label>
                    <span className="text-lg font-bold text-blue-400">{humidity.toFixed(0)}%</span>
                  </div>
                  <Slider 
                    min={10} 
                    max={100} 
                    step={1} 
                    value={[humidity]} 
                    onValueChange={(val) => setHumidity(val[0])} 
                    color="primary"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground/60">
                    <span>10% (Seco)</span>
                    <span>50% (Óptimo)</span>
                    <span>100% (Saturado)</span>
                  </div>
                </div>

                {/* Sound Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                      <Volume2 className="h-4 w-4 text-purple-400" /> Nivel de Ruido (ADC)
                    </Label>
                    <span className="text-lg font-bold text-purple-400">{soundLevel} u</span>
                  </div>
                  <Slider 
                    min={0} 
                    max={1023} 
                    step={5} 
                    value={[soundLevel]} 
                    onValueChange={(val) => setSoundLevel(val[0])} 
                    color="primary"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground/60">
                    <span>0 (Silencio Absoluto)</span>
                    <span>400 (Conversación)</span>
                    <span>1023 (Alarma ensordecedora)</span>
                  </div>
                </div>

                {/* Light Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                      <Sun className="h-4 w-4 text-amber-400" /> Nivel de Luz (LDR)
                    </Label>
                    <span className="text-lg font-bold text-amber-400">{lightLevel} u</span>
                  </div>
                  <Slider 
                    min={0} 
                    max={1023} 
                    step={5} 
                    value={[lightLevel]} 
                    onValueChange={(val) => setLightLevel(val[0])} 
                    color="primary"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground/60">
                    <span>0 (Oscuridad Total)</span>
                    <span>500 (Iluminación Normal)</span>
                    <span>1023 (Luz Directa Brillante)</span>
                  </div>
                </div>

              </CardContent>
            </Card>
          </div>

          {/* Controls & Presets Panel */}
          <div className="space-y-6">
            
            {/* LED Status selector */}
            <Card className="bg-card border-border/50 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-md flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-primary" /> Lógica de Estado LED
                </CardTitle>
                <CardDescription>Configura el comportamiento del semáforo visual.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => setLedStatus(1)} 
                    className={cn(
                      "flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-semibold gap-1.5 transition-all",
                      ledStatus === 1 
                        ? "bg-accent/10 border-accent text-accent shadow-lg shadow-accent/5" 
                        : "bg-background border-border text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                    )}
                  >
                    <span className="w-3.5 h-3.5 rounded-full bg-accent animate-pulse" />
                    Calmado (Verde)
                  </button>

                  <button 
                    onClick={() => setLedStatus(2)} 
                    className={cn(
                      "flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-semibold gap-1.5 transition-all",
                      ledStatus === 2 
                        ? "bg-yellow-500/10 border-yellow-500 text-yellow-500 shadow-lg shadow-yellow-500/5" 
                        : "bg-background border-border text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                    )}
                  >
                    <span className="w-3.5 h-3.5 rounded-full bg-yellow-500 animate-pulse" />
                    Advertencia
                  </button>

                  <button 
                    onClick={() => setLedStatus(3)} 
                    className={cn(
                      "flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-semibold gap-1.5 transition-all",
                      ledStatus === 3 
                        ? "bg-destructive/10 border-destructive text-destructive shadow-lg shadow-destructive/5" 
                        : "bg-background border-border text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                    )}
                  >
                    <span className="w-3.5 h-3.5 rounded-full bg-destructive animate-pulse" />
                    Estresante (Rojo)
                  </button>
                </div>

                <div className="border-t border-border/50 pt-4 mt-2">
                  <Button 
                    disabled={isSending} 
                    onClick={handleSendData} 
                    className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-semibold py-3 rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Zap className="h-4 w-4" /> 
                    {isSending ? "Enviando telemetría..." : "Enviar a Firebase"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Presets Card */}
            <Card className="bg-card border-border/50 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-md flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-accent" /> Escenarios Rápidos
                </CardTitle>
                <CardDescription>Carga instantáneamente combinaciones predefinidas.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2.5">
                {PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => applyPreset(p)}
                    className="w-full text-left p-3 rounded-xl bg-background hover:bg-muted/40 border border-border/80 hover:border-border transition-all flex flex-col gap-1 hover:translate-x-1 group"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">{p.name}</span>
                      <span className={cn(
                        "w-2 h-2 rounded-full",
                        p.ledStatus === 1 && "bg-accent",
                        p.ledStatus === 2 && "bg-yellow-500",
                        p.ledStatus === 3 && "bg-destructive"
                      )} />
                    </div>
                    <span className="text-xs text-muted-foreground leading-snug">{p.description}</span>
                  </button>
                ))}
              </CardContent>
            </Card>

          </div>

        </div>

      </div>
    </MainLayout>
  );
}
