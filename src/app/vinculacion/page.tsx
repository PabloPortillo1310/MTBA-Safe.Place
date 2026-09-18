'use client';

import MainLayout from "@/components/layout/main-layout";
import { useUser } from '@/context/auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Copy, Check, Link2, Server, HelpCircle, Code, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';

type AccountInfo = {
  userId: string;
  email: string;
  deviceToken: string;
};

export default function VinculacionPage() {
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  const [copied, setCopied] = useState<'token' | 'uid' | null>(null);
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [rotating, setRotating] = useState(false);

  const load = async () => {
    const res = await fetch('/api/account', { credentials: 'include' });
    if (!res.ok) return;
    setAccount(await res.json());
  };

  useEffect(() => {
    if (user) void load();
  }, [user]);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://TU-DOMINIO';
  const deviceToken = account?.deviceToken ?? '';
  const userId = account?.userId ?? user?.uid ?? '';

  const copy = async (value: string, kind: 'token' | 'uid') => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopied(kind);
    toast({
      title: kind === 'token' ? 'Token de dispositivo copiado' : 'UID copiado',
      description: 'Pégalo en el firmware del ESP32.',
    });
    setTimeout(() => setCopied(null), 2000);
  };

  const rotateToken = async () => {
    setRotating(true);
    try {
      const res = await fetch('/api/account', { method: 'POST', credentials: 'include' });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'No se pudo regenerar el token.');
      await load();
      toast({
        title: 'Token regenerado',
        description: 'Actualiza DEVICE_TOKEN en el firmware. El token anterior deja de funcionar.',
      });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setRotating(false);
    }
  };

  if (isUserLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-pulse text-primary font-semibold">Cargando vinculación...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto py-8 px-4 max-w-4xl">
        <div className="flex flex-col gap-1 mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Vinculación de Dispositivo <Link2 className="h-7 w-7 text-primary animate-pulse" />
          </h1>
          <p className="text-muted-foreground">
            Sincroniza tus sensores de hardware con el servidor para monitorear tu entorno en tiempo real.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 flex flex-col gap-6">
            <Card className="bg-card border-border/50 shadow-xl shadow-black/10 overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-primary via-purple-500 to-accent" />
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Server className="h-5 w-5 text-primary" /> Credenciales de Conexión
                </CardTitle>
                <CardDescription>
                  El ESP32 autentica con el token de dispositivo. No lo publiques en el frontend ni en repositorios.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="space-y-2">
                  <label htmlFor="device-token" className="text-sm font-semibold text-muted-foreground">
                    Token de dispositivo (DEVICE_TOKEN)
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="device-token"
                      readOnly
                      value={deviceToken}
                      className="flex-1 bg-background font-mono text-sm tracking-wide border-border/75 select-all"
                    />
                    <Button
                      variant="default"
                      onClick={() => copy(deviceToken, 'token')}
                      className="min-w-[100px] flex items-center justify-center gap-2"
                    >
                      {copied === 'token' ? <><Check className="h-4 w-4" /> Copiado</> : <><Copy className="h-4 w-4" /> Copiar</>}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="user-uid" className="text-sm font-semibold text-muted-foreground">
                    UID de cuenta
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="user-uid"
                      readOnly
                      value={userId}
                      className="flex-1 bg-background font-mono text-sm tracking-wide border-border/75 select-all"
                    />
                    <Button variant="outline" onClick={() => copy(userId, 'uid')} className="min-w-[100px]">
                      {copied === 'uid' ? 'Copiado' : 'Copiar'}
                    </Button>
                  </div>
                </div>

                <Button variant="outline" onClick={rotateToken} disabled={rotating} className="w-fit gap-2">
                  <RefreshCw className={`h-4 w-4 ${rotating ? 'animate-spin' : ''}`} />
                  Regenerar token
                </Button>

                <div className="bg-muted/30 border border-border/50 rounded-xl p-4 flex gap-3 items-start">
                  <HelpCircle className="h-5 w-5 text-accent mt-0.5 shrink-0" />
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold text-foreground">¿Cómo utilizar este código?</p>
                    <p className="text-muted-foreground leading-relaxed">
                      Copia el token y colócalo en <code className="bg-background px-1.5 py-0.5 rounded text-primary font-mono text-xs">DEVICE_TOKEN</code> del firmware. Define también <code className="bg-background px-1.5 py-0.5 rounded text-primary font-mono text-xs">API_BASE</code> con la URL de este sitio.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-foreground">
                  <Code className="h-5 w-5 text-accent" /> Guía Rápida de Configuración (Firmware)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="relative border-l border-border/80 pl-6 ml-3 space-y-4">
                  <div className="relative">
                    <div className="absolute -left-[30px] top-0 bg-primary/20 border border-primary text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">1</div>
                    <p className="font-bold text-foreground">Configura el Wi-Fi</p>
                    <p className="text-muted-foreground">Tu microcontrolador debe tener conexión a internet estable.</p>
                  </div>
                  
                  <div className="relative">
                    <div className="absolute -left-[30px] top-0 bg-primary/20 border border-primary text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">2</div>
                    <p className="font-bold text-foreground">Apunta al API del servidor</p>
                    <p className="text-muted-foreground">Envía JSON cada 3 segundos y lee umbrales cada 60 segundos:</p>
                    <code className="block bg-background p-2 rounded border border-border/80 font-mono text-xs text-primary mt-1 break-all">
                      POST {origin}/api/device/sensor{'\n'}
                      GET {origin}/api/device/thresholds
                    </code>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-[30px] top-0 bg-primary/20 border border-primary text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">3</div>
                    <p className="font-bold text-foreground">Cabecera y JSON</p>
                    <pre className="bg-background p-3 rounded border border-border/80 font-mono text-xs text-muted-foreground mt-1 overflow-x-auto">
{`X-Device-Token: TU_DEVICE_TOKEN

{
  "temperature": 24.5,
  "humidity": 45.0,
  "soundLevel": 320,
  "lightLevel": 580,
  "ledStatus": 1
}`}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle>Cuentas registradas</CardTitle>
                <CardDescription>Usuarios creados en este servidor (alta por registro).</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {(account ? [{ id: account.userId, email: account.email }] : []).map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2">
                    <span>{item.email}</span>
                    <span className="font-mono text-xs text-muted-foreground">{item.id.slice(0, 8)}…</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-1">
            <Card className="bg-card border-border/50 h-full flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg">Estado de Sincronización</CardTitle>
                <CardDescription>Monitorea si hay conexión con el hardware.</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-center items-center gap-6 py-10">
                <div className="relative flex items-center justify-center">
                  <span className="absolute inline-flex h-16 w-16 rounded-full bg-accent/20 animate-ping" />
                  <div className="relative bg-background border border-border rounded-full p-6 text-accent shadow-lg shadow-accent/15">
                    <Link2 className="h-10 w-10" />
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 border border-accent/25 text-accent text-xs font-semibold">
                    Listo para recibir
                  </div>
                  <p className="text-sm text-muted-foreground max-w-[200px] mx-auto">
                    El API está activo esperando el tráfico de datos desde tu ESP32.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
