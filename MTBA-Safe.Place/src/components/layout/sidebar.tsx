'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Shield, LayoutDashboard, Settings, LogOut, Link2, Cpu, 
  ChevronLeft, ChevronRight, Sun, Moon, Languages 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { useUI } from '@/context/ui-context';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { 
    theme, 
    toggleTheme, 
    language, 
    setLanguage, 
    isSidebarCollapsed, 
    setSidebarCollapsed, 
    t 
  } = useUI();

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/login');
    }
  };

  const navItems = [
    { href: '/panel', labelKey: 'dashboard', icon: LayoutDashboard },
    { href: '/configuracion', labelKey: 'config', icon: Settings },
    { href: '/vinculacion', labelKey: 'sync', icon: Link2 },
    { href: '/simulador', labelKey: 'simulator', icon: Cpu },
  ];

  return (
    <TooltipProvider delayDuration={100}>
      <aside 
        className={cn(
          "bg-card border-r border-border/60 hidden md:flex flex-col h-screen sticky top-0 left-0 transition-all duration-300 ease-in-out z-45 shadow-sm",
          isSidebarCollapsed ? "w-20" : "w-64"
        )}
      >
        {/* Header Logo & Collapse Toggle */}
        <div className={cn("p-5 flex items-center justify-between border-b border-border/40", isSidebarCollapsed ? "justify-center" : "")}>
          <div className="flex items-center gap-3 overflow-hidden">
            <Shield className="h-7 w-7 text-primary flex-shrink-0 animate-pulse" />
            {!isSidebarCollapsed && (
              <span className="text-base font-bold tracking-tight text-foreground transition-all duration-300 truncate">
                MTBA SAFE PLACE
              </span>
            )}
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
            className="h-8 w-8 rounded-lg hover:bg-muted/80 text-muted-foreground hover:text-foreground hidden md:flex"
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="h-4.5 w-4.5" />
            ) : (
              <ChevronLeft className="h-4.5 w-4.5" />
            )}
          </Button>
        </div>

        {/* Navigation Category Label */}
        {!isSidebarCollapsed ? (
          <div className="px-5 pt-5 pb-2 text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider transition-all duration-300">
            {t('navigation')}
          </div>
        ) : (
          <div className="my-3 border-t border-border/40 mx-4" />
        )}

        {/* Nav Items */}
        <nav className="flex-grow px-3 space-y-1.5 mt-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const labelText = t(item.labelKey);
            
            const linkContent = (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center rounded-xl text-sm font-medium transition-all duration-200 group relative',
                  isSidebarCollapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25 font-semibold'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                )}
              >
                <item.icon className={cn("h-5 w-5 flex-shrink-0 transition-transform group-hover:scale-110", isActive ? "" : "text-muted-foreground/80 group-hover:text-foreground")} />
                {!isSidebarCollapsed && (
                  <span className="truncate transition-all duration-300">
                    {labelText}
                  </span>
                )}
                {/* Active Indicator Dot for Collapsed View */}
                {isSidebarCollapsed && isActive && (
                  <span className="absolute left-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary" />
                )}
              </Link>
            );

            if (isSidebarCollapsed) {
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    {linkContent}
                  </TooltipTrigger>
                  <TooltipContent side="right" className="font-medium">
                    {labelText}
                  </TooltipContent>
                </Tooltip>
              );
            }

            return linkContent;
          })}
        </nav>

        {/* System Toggles (Theme & Language) */}
        <div className="px-3 py-2 border-t border-border/40 space-y-2 bg-muted/20">
          {/* Theme Toggle */}
          {isSidebarCollapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  className="w-full h-12 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-5 w-5 text-amber-400" />
                  ) : (
                    <Moon className="h-5 w-5 text-indigo-500" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                {theme === 'dark' ? t('lightMode') : t('darkMode')}
              </TooltipContent>
            </Tooltip>
          ) : (
            <div className="flex items-center justify-between p-1 bg-muted/60 rounded-xl">
              <button
                onClick={() => theme !== 'light' && toggleTheme()}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all",
                  theme === 'light' 
                    ? "bg-background text-foreground shadow-sm" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Sun className="h-4 w-4 text-amber-500" />
                Light
              </button>
              <button
                onClick={() => theme !== 'dark' && toggleTheme()}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all",
                  theme === 'dark' 
                    ? "bg-background text-foreground shadow-sm" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Moon className="h-4 w-4 text-indigo-400" />
                Dark
              </button>
            </div>
          )}

          {/* Language Toggle */}
          {isSidebarCollapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
                  className="w-full h-12 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 font-bold text-xs"
                >
                  <Languages className="h-5 w-5 text-sky-400" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                {language === 'es' ? t('switchToEnglish') : t('switchToSpanish')}
              </TooltipContent>
            </Tooltip>
          ) : (
            <div className="flex items-center justify-between p-1 bg-muted/60 rounded-xl">
              <button
                onClick={() => setLanguage('es')}
                className={cn(
                  "flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all",
                  language === 'es' 
                    ? "bg-background text-foreground shadow-sm" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Español
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={cn(
                  "flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all",
                  language === 'en' 
                    ? "bg-background text-foreground shadow-sm" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                English
              </button>
            </div>
          )}
        </div>

        {/* Footer Area with Sign Out */}
        <div className="p-3 border-t border-border/40">
          {isSidebarCollapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="w-full h-12 rounded-xl flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10" 
                  onClick={handleSignOut}
                >
                  <LogOut className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" className="font-semibold text-destructive">
                {t('signOut')}
              </TooltipContent>
            </Tooltip>
          ) : (
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors" 
              onClick={handleSignOut}
            >
              <LogOut className="h-5 w-5 flex-shrink-0" />
              {t('signOut')}
            </Button>
          )}
        </div>
      </aside>
    </TooltipProvider>
  );
}
