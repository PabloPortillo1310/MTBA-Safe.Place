'use client';

import { useState, useEffect } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Loader2, Save, ShoppingBag, BookOpen, Briefcase, Baby, 
  Sparkles, Volume2, Sun, Thermometer, ShieldAlert, Timer, RotateCcw
} from "lucide-react";
import { doc } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { useUI } from '@/context/ui-context';

const INITIAL_THRESHOLD_CONFIG = {
    soundThresholdLow: 300,
    soundThresholdMedium: 380,
    lightThresholdLow: 3000,
    lightThresholdMedium: 1000,
    temperatureThresholdVerde: 24,
    temperatureThresholdNaranja: 28,
    orangeSoundEventCount: 3,
    redSoundEventCount: 3,
    timeBetweenEvents: 10000,
    orangeBlockDuration: 60000,
    redBlockDuration: 60000,
    orangeLightEventCount: 3,
    redLightEventCount: 3,
    timeBetweenLightEvents: 10000,
    orangeLightBlockDuration: 60000,
    redLightBlockDuration: 60000,
};

type ThresholdConfiguration = typeof INITIAL_THRESHOLD_CONFIG;

// Define environmental location presets
const LOCATION_PRESETS = [
  {
    id: 'shopping',
    nameKey: 'presets.shopping.name',
    icon: ShoppingBag,
    color: 'text-amber-500 bg-amber-500/10 border-amber-500/30',
    descKey: 'presets.shopping.desc',
    config: {
      soundThresholdLow: 550,
      soundThresholdMedium: 750,
      lightThresholdLow: 3500,
      lightThresholdMedium: 2000,
      temperatureThresholdVerde: 24,
      temperatureThresholdNaranja: 28,
      orangeSoundEventCount: 4,
      redSoundEventCount: 4,
      timeBetweenEvents: 10000,
      orangeBlockDuration: 60000,
      redBlockDuration: 60000,
      orangeLightEventCount: 4,
      redLightEventCount: 4,
      timeBetweenLightEvents: 10000,
      orangeLightBlockDuration: 60000,
      redLightBlockDuration: 60000,
    }
  },
  {
    id: 'biblioteca',
    nameKey: 'presets.biblioteca.name',
    icon: BookOpen,
    color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/30',
    descKey: 'presets.biblioteca.desc',
    config: {
      soundThresholdLow: 180,
      soundThresholdMedium: 280,
      lightThresholdLow: 1500,
      lightThresholdMedium: 600,
      temperatureThresholdVerde: 21,
      temperatureThresholdNaranja: 25,
      orangeSoundEventCount: 2,
      redSoundEventCount: 2,
      timeBetweenEvents: 8000,
      orangeBlockDuration: 45000,
      redBlockDuration: 45000,
      orangeLightEventCount: 2,
      redLightEventCount: 2,
      timeBetweenLightEvents: 8000,
      orangeLightBlockDuration: 45000,
      redLightBlockDuration: 45000,
    }
  },
  {
    id: 'oficina',
    nameKey: 'presets.oficina.name',
    icon: Briefcase,
    color: 'text-primary bg-primary/10 border-primary/30',
    descKey: 'presets.oficina.desc',
    config: {
      soundThresholdLow: 350,
      soundThresholdMedium: 500,
      lightThresholdLow: 2500,
      lightThresholdMedium: 1200,
      temperatureThresholdVerde: 23,
      temperatureThresholdNaranja: 27,
      orangeSoundEventCount: 3,
      redSoundEventCount: 3,
      timeBetweenEvents: 10000,
      orangeBlockDuration: 60000,
      redBlockDuration: 60000,
      orangeLightEventCount: 3,
      redLightEventCount: 3,
      timeBetweenLightEvents: 10000,
      orangeLightBlockDuration: 60000,
      redLightBlockDuration: 60000,
    }
  },
  {
    id: 'bebe',
    nameKey: 'presets.bebe.name',
    icon: Baby,
    color: 'text-pink-500 bg-pink-500/10 border-pink-500/30',
    descKey: 'presets.bebe.desc',
    config: {
      soundThresholdLow: 130,
      soundThresholdMedium: 220,
      lightThresholdLow: 800,
      lightThresholdMedium: 300,
      temperatureThresholdVerde: 20,
      temperatureThresholdNaranja: 24,
      orangeSoundEventCount: 1, 
      redSoundEventCount: 2,
      timeBetweenEvents: 5000,
      orangeBlockDuration: 30000,
      redBlockDuration: 30000,
      orangeLightEventCount: 1,
      redLightEventCount: 2,
      timeBetweenLightEvents: 5000,
      orangeLightBlockDuration: 30000,
      redLightBlockDuration: 30000,
    }
  }
];

export default function ThresholdForm() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useUI();
  const [isSaving, setIsSaving] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const configRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, `users/${user.uid}/thresholdConfigurations/main`);
  }, [firestore, user?.uid]);

  const { data: activeThresholdConfig, isLoading: isConfigLoading } = useDoc<ThresholdConfiguration>(configRef);

  const [config, setConfig] = useState<ThresholdConfiguration>(INITIAL_THRESHOLD_CONFIG);

  useEffect(() => {
    if (!isConfigLoading) {
      if (activeThresholdConfig) {
        setConfig(activeThresholdConfig);
        
        // Detect if active config matches any preset
        const matchedPreset = LOCATION_PRESETS.find(preset => {
          return Object.keys(preset.config).every(key => {
            const k = key as keyof ThresholdConfiguration;
            return preset.config[k] === activeThresholdConfig[k];
          });
        });
        if (matchedPreset) {
          setActivePreset(matchedPreset.id);
        }
      } else {
        setConfig(INITIAL_THRESHOLD_CONFIG);
      }
      setIsInitialLoading(false);
    }
  }, [activeThresholdConfig, isConfigLoading]);
  
  const handleInputChange = (field: keyof ThresholdConfiguration, value: string | number) => {
    setConfig(prev => ({ ...prev, [field]: Number(value) }));
    setActivePreset(null);
  };
  
  const handleSliderChange = (field: keyof ThresholdConfiguration, value: number[]) => {
    setConfig(prev => ({ ...prev, [field]: value[0] }));
    setActivePreset(null);
  };

  const handleApplyPreset = (preset: typeof LOCATION_PRESETS[0]) => {
    setConfig(preset.config);
    setActivePreset(preset.id);
    toast({
      title: `${t('applyPresetTitle')}: ${t(preset.nameKey)}`,
      description: t('applyPresetDesc'),
    });
  };

  const handleResetToDefaults = () => {
    setConfig(INITIAL_THRESHOLD_CONFIG);
    setActivePreset(null);
    toast({
      title: t('restoreSuccessTitle'),
      description: t('restoreSuccessDesc'),
    });
  };

  const handleSaveConfiguration = async () => {
    if (!configRef) {
        toast({
            title: t('configError'),
            description: t('configUserErrorDesc'),
            variant: "destructive"
        });
        return;
    }
    setIsSaving(true);
    try {
        setDocumentNonBlocking(configRef, config, { merge: true });
        toast({
            title: t('configSaved'),
            description: t('configSavedDesc'),
        });
    } catch (e: any) {
        toast({
            title: t('configSaveErrorTitle'),
            description: e.message || t('configSaveErrorDesc'),
            variant: "destructive",
        });
    } finally {
        setIsSaving(false);
    }
  };

  // Sound label helper
  const getSoundLabel = (val: number) => {
    if (val < 200) return t('soundQuiet');
    if (val < 450) return t('soundNormal');
    if (val < 650) return t('soundLoud');
    return t('soundNoisy');
  };

  // Light label helper (Inverse LDR sensor where low = bright, high = dark)
  const getLightLabel = (val: number) => {
    if (val < 1000) return t('lightBright');
    if (val < 2500) return t('lightNormal');
    if (val < 3500) return t('lightDim');
    return t('lightDark');
  };

  if (isInitialLoading) {
      return (
          <div className="flex justify-center items-center h-96">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
      )
  }

  return (
    <div className="space-y-8">
      
      {/* SECTION 1: Location Presets Card */}
      <Card className="bg-card border-border/50 shadow-xl overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-emerald-500 via-primary to-amber-500" />
        <CardHeader className="pb-4">
          <CardTitle className="text-xl flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-accent animate-pulse" /> {t('presetsTitle')}
          </CardTitle>
          <CardDescription>
            {t('presetsDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {LOCATION_PRESETS.map((preset) => {
              const IconComponent = preset.icon;
              const isSelected = activePreset === preset.id;
              
              return (
                <button
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className={cn(
                    "text-left p-4 rounded-xl border flex flex-col gap-3 transition-all relative overflow-hidden group hover:scale-[1.02] active:scale-[0.98]",
                    isSelected 
                      ? "bg-primary/10 border-primary shadow-lg shadow-primary/5 text-primary" 
                      : "bg-background border-border hover:bg-muted/40 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className={cn("p-2 rounded-lg border", isSelected ? "bg-primary/20 border-primary/30 text-primary" : "bg-muted/30 border-border text-muted-foreground group-hover:text-foreground")}>
                      <IconComponent className="h-5 w-5" />
                    </div>
                    {isSelected && (
                      <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-primary/20 text-primary">
                        {t('presetActive')}
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">{t(preset.nameKey)}</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed mt-1 text-justify line-clamp-3">
                      {t(preset.descKey)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* SECTION 2: Fine Tuning Cards Grid */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        
        {/* CARD A: Sound Sensitivity */}
        <Card className="bg-card border-border/50 shadow-md">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-lg flex items-center gap-2">
              <Volume2 className="h-5 w-5 text-purple-400" /> {t('soundSettings')}
            </CardTitle>
            <CardDescription>{t('soundSettingsDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-5">
            
            {/* Low Sound Threshold */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-semibold text-muted-foreground" htmlFor="sound-low">
                  {t('soundLowLabel')}
                </Label>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-muted text-muted-foreground font-mono">
                  {getSoundLabel(config.soundThresholdLow)}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Slider
                  id="sound-low"
                  min={0}
                  max={1023}
                  step={10}
                  value={[config.soundThresholdLow]}
                  onValueChange={(value) => handleSliderChange('soundThresholdLow', value)}
                  className="flex-1"
                />
                <Input
                  type="number"
                  value={config.soundThresholdLow}
                  onChange={(e) => handleInputChange('soundThresholdLow', e.target.value)}
                  className="w-20 bg-background font-bold text-center"
                />
              </div>
            </div>

            {/* Medium Sound Threshold */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-semibold text-muted-foreground" htmlFor="sound-medium">
                  {t('soundMediumLabel')}
                </Label>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-muted text-muted-foreground font-mono">
                  {getSoundLabel(config.soundThresholdMedium)}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Slider
                  id="sound-medium"
                  min={0}
                  max={1023}
                  step={10}
                  value={[config.soundThresholdMedium]}
                  onValueChange={(value) => handleSliderChange('soundThresholdMedium', value)}
                  className="flex-1"
                />
                <Input
                  type="number"
                  value={config.soundThresholdMedium}
                  onChange={(e) => handleInputChange('soundThresholdMedium', e.target.value)}
                  className="w-20 bg-background font-bold text-center"
                />
              </div>
            </div>

          </CardContent>
        </Card>

        {/* CARD B: Light Sensitivity (Inverse) */}
        <Card className="bg-card border-border/50 shadow-md">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-lg flex items-center gap-2">
              <Sun className="h-5 w-5 text-amber-400" /> {t('lightSettings')}
            </CardTitle>
            <CardDescription>{t('lightSettingsDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-5">
            
            {/* Low Light Threshold */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-semibold text-muted-foreground" htmlFor="light-low">
                  {t('lightLowLabel')}
                </Label>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-muted text-muted-foreground font-mono">
                  {getLightLabel(config.lightThresholdLow)}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Slider
                  id="light-low"
                  min={0}
                  max={4095}
                  step={20}
                  value={[config.lightThresholdLow]}
                  onValueChange={(value) => handleSliderChange('lightThresholdLow', value)}
                  className="flex-1"
                />
                <Input
                  type="number"
                  value={config.lightThresholdLow}
                  onChange={(e) => handleInputChange('lightThresholdLow', e.target.value)}
                  className="w-20 bg-background font-bold text-center"
                />
              </div>
            </div>

            {/* Medium Light Threshold */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-semibold text-muted-foreground" htmlFor="light-medium">
                  {t('lightMediumLabel')}
                </Label>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-muted text-muted-foreground font-mono">
                  {getLightLabel(config.lightThresholdMedium)}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Slider
                  id="light-medium"
                  min={0}
                  max={4095}
                  step={20}
                  value={[config.lightThresholdMedium]}
                  onValueChange={(value) => handleSliderChange('lightThresholdMedium', value)}
                  className="flex-1"
                />
                <Input
                  type="number"
                  value={config.lightThresholdMedium}
                  onChange={(e) => handleInputChange('lightThresholdMedium', e.target.value)}
                  className="w-20 bg-background font-bold text-center"
                />
              </div>
            </div>

          </CardContent>
        </Card>

        {/* CARD C: Thermal Comfort (Temperature) */}
        <Card className="bg-card border-border/50 shadow-md">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-lg flex items-center gap-2">
              <Thermometer className="h-5 w-5 text-cyan-400" /> {t('tempSettings')}
            </CardTitle>
            <CardDescription>{t('tempSettingsDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-5">
            
            {/* Green (Comfort limit) */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-semibold text-muted-foreground" htmlFor="temp-green">
                  {t('tempGreenLabel')}
                </Label>
                <span className="text-xs font-semibold text-emerald-400 font-mono">
                  {t('tempGreenDesc')}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Slider
                  id="temp-green"
                  min={0}
                  max={40}
                  step={0.5}
                  value={[config.temperatureThresholdVerde]}
                  onValueChange={(value) => handleSliderChange('temperatureThresholdVerde', value)}
                  className="flex-1"
                />
                <Input
                  type="number"
                  value={config.temperatureThresholdVerde}
                  onChange={(e) => handleInputChange('temperatureThresholdVerde', e.target.value)}
                  className="w-20 bg-background font-bold text-center"
                />
              </div>
            </div>

            {/* Orange (Warning limit) */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-semibold text-muted-foreground" htmlFor="temp-orange">
                  {t('tempOrangeLabel')}
                </Label>
                <span className="text-xs font-semibold text-rose-500 font-mono">
                  {t('tempOrangeDesc')}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Slider
                  id="temp-orange"
                  min={0}
                  max={40}
                  step={0.5}
                  value={[config.temperatureThresholdNaranja]}
                  onValueChange={(value) => handleSliderChange('temperatureThresholdNaranja', value)}
                  className="flex-1"
                />
                <Input
                  type="number"
                  value={config.temperatureThresholdNaranja}
                  onChange={(e) => handleInputChange('temperatureThresholdNaranja', e.target.value)}
                  className="w-20 bg-background font-bold text-center"
                />
              </div>
            </div>

          </CardContent>
        </Card>

        {/* CARD D: Alert Event Logic */}
        <Card className="bg-card border-border/50 shadow-md">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-lg flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-500 animate-pulse" /> {t('eventSettings')}
            </CardTitle>
            <CardDescription>{t('eventSettingsDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 grid-cols-2 pt-5">
            
            {/* Sound Event Logic */}
            <div className="space-y-4 border-r border-border/30 pr-4">
              <h4 className="font-semibold text-xs uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                <Volume2 className="h-3.5 h-3.5" /> {t('soundEventsLabel')}
              </h4>
              
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">{t('orangeTriggers')}</Label>
                <Input 
                  type="number" 
                  value={config.orangeSoundEventCount} 
                  onChange={(e) => handleInputChange('orangeSoundEventCount', e.target.value)} 
                  className="bg-background font-bold"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">{t('redTriggers')}</Label>
                <Input 
                  type="number" 
                  value={config.redSoundEventCount} 
                  onChange={(e) => handleInputChange('redSoundEventCount', e.target.value)} 
                  className="bg-background font-bold"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">{t('orangeBlockDurationLabel')}</Label>
                <Input 
                  type="number" 
                  value={config.orangeBlockDuration} 
                  onChange={(e) => handleInputChange('orangeBlockDuration', e.target.value)} 
                  className="bg-background font-bold"
                />
              </div>
            </div>

            {/* Light Event Logic */}
            <div className="space-y-4 pl-2">
              <h4 className="font-semibold text-xs uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
                <Sun className="h-3.5 h-3.5" /> {t('lightEventsLabel')}
              </h4>
              
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">{t('orangeTriggers')}</Label>
                <Input 
                  type="number" 
                  value={config.orangeLightEventCount} 
                  onChange={(e) => handleInputChange('orangeLightEventCount', e.target.value)} 
                  className="bg-background font-bold"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">{t('redTriggers')}</Label>
                <Input 
                  type="number" 
                  value={config.redLightEventCount} 
                  onChange={(e) => handleInputChange('redLightEventCount', e.target.value)} 
                  className="bg-background font-bold"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">{t('orangeBlockDurationLabel')}</Label>
                <Input 
                  type="number" 
                  value={config.orangeLightBlockDuration} 
                  onChange={(e) => handleInputChange('orangeLightBlockDuration', e.target.value)} 
                  className="bg-background font-bold"
                />
              </div>
            </div>

            {/* Time Window (Spans bottom) */}
            <div className="col-span-2 border-t border-border/30 pt-4 flex gap-4 items-center">
              <div className="flex-1 space-y-1">
                <Label className="text-xs text-muted-foreground flex items-center gap-1">
                  <Timer className="h-3 w-3" /> {t('samplingWindowLabel')}
                </Label>
                <p className="text-[10px] text-muted-foreground leading-normal">
                  {t('samplingWindowDesc')}
                </p>
              </div>
              <Input 
                type="number" 
                value={config.timeBetweenEvents} 
                onChange={(e) => handleInputChange('timeBetweenEvents', e.target.value)} 
                className="w-32 bg-background font-bold text-center"
              />
            </div>

          </CardContent>
        </Card>

      </div>

      {/* SECTION 3: Action Buttons Footer */}
      <div className="flex justify-between items-center border-t border-border/40 pt-6">
        <Button 
          variant="outline" 
          onClick={handleResetToDefaults} 
          disabled={isSaving}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="h-4 w-4" /> {t('restoringDefaults')}
        </Button>
        
        <Button 
          onClick={handleSaveConfiguration} 
          disabled={isSaving}
          className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-6 shadow-lg shadow-primary/20 py-2.5 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> {t('saving')}
            </>
          ) : (
            <>
              <Save className="h-4 w-4" /> {t('saveConfig')}
            </>
          )}
        </Button>
      </div>

    </div>
  );
}
