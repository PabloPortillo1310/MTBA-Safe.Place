'use client';

import MainLayout from "@/components/layout/main-layout";
import { useUser } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Copy, Check, Link2, Server, HelpCircle, Code } from 'lucide-react';
import { useState } from 'react';
import { useUI } from '@/context/ui-context';

export default function VinculacionPage() {
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  const { t } = useUI();
  const [copied, setCopied] = useState(false);

  const userId = user?.uid ?? "";

  const copyToClipboard = () => {
    if (!userId) return;
    navigator.clipboard.writeText(userId);
    setCopied(true);
    toast({
      title: t('copySuccessTitle'),
      description: t('copySuccessDesc'),
    });
    setTimeout(() => setCopied(false), 2000);
  };

  if (isUserLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-pulse text-primary font-semibold">{t('loadingSync')}</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto py-8 px-4 max-w-4xl">
        {/* Header */}
        <div className="flex flex-col gap-1 mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            {t('syncTitle')} <Link2 className="h-7 w-7 text-primary animate-pulse" />
          </h1>
          <p className="text-muted-foreground">
            {t('syncSubtitle')}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Main Sync Card */}
          <div className="md:col-span-2 flex flex-col gap-6">
            <Card className="bg-card border-border/50 shadow-xl shadow-black/10 overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-primary via-purple-500 to-accent" />
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Server className="h-5 w-5 text-primary" /> {t('connCredentials')}
                </CardTitle>
                <CardDescription>
                  {t('connCredentialsDesc')}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="space-y-2">
                  <label htmlFor="user-uid" className="text-sm font-semibold text-muted-foreground">
                    {t('ownerUid')}
                  </label>
                  <div className="flex gap-2">
                    <Input 
                      id="user-uid" 
                      readOnly 
                      value={userId} 
                      className="flex-1 bg-background font-mono text-sm tracking-wide border-border/75 select-all focus-visible:ring-primary" 
                    />
                    <Button 
                      variant="default" 
                      onClick={copyToClipboard}
                      className="min-w-[100px] flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-lg shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4" /> {t('copied')}
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" /> {t('copy')}
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="bg-muted/30 border border-border/50 rounded-xl p-4 flex gap-3 items-start">
                  <HelpCircle className="h-5 w-5 text-accent mt-0.5 shrink-0" />
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold text-foreground">{t('howToUseTitle')}</p>
                    <p className="text-muted-foreground leading-relaxed">
                      {t('howToUseDesc')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Tutorial */}
            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-foreground">
                  <Code className="h-5 w-5 text-accent" /> {t('guideTitle')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="relative border-l border-border/80 pl-6 ml-3 space-y-4">
                  <div className="relative">
                    <div className="absolute -left-[30px] top-0 bg-primary/20 border border-primary text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">1</div>
                    <p className="font-bold text-foreground">{t('guideStep1Title')}</p>
                    <p className="text-muted-foreground">{t('guideStep1Desc')}</p>
                  </div>
                  
                  <div className="relative">
                    <div className="absolute -left-[30px] top-0 bg-primary/20 border border-primary text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">2</div>
                    <p className="font-bold text-foreground">{t('guideStep2Title')}</p>
                    <p className="text-muted-foreground">{t('guideStep2Desc')}</p>
                    <code className="block bg-background p-2 rounded border border-border/80 font-mono text-xs text-primary mt-1 break-all">
                      users/{"{"}TU_UID_AQUÍ{"}"}/sensorData/latest
                    </code>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-[30px] top-0 bg-primary/20 border border-primary text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">3</div>
                    <p className="font-bold text-foreground">{t('guideStep3Title')}</p>
                    <p className="text-muted-foreground">{t('guideStep3Desc')}</p>
                    <pre className="bg-background p-3 rounded border border-border/80 font-mono text-xs text-muted-foreground mt-1 overflow-x-auto">
{`{
  "temperature": 24.5,
  "humidity": 45.0,
  "soundLevel": 320,
  "lightLevel": 580
}`}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Connection Status Card */}
          <div className="md:col-span-1">
            <Card className="bg-card border-border/50 h-full flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg">{t('syncStatusTitle')}</CardTitle>
                <CardDescription>{t('syncStatusDesc')}</CardDescription>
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
                    {t('syncStatusReady')}
                  </div>
                  <p className="text-sm text-muted-foreground max-w-[200px] mx-auto">
                    {t('syncStatusReadyDesc')}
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
