'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, Menu, X, LayoutDashboard, Settings, LogOut, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { cn } from '@/lib/utils';
import { useUI } from '@/context/ui-context';

const navItems = [
  { href: '/panel', labelKey: 'dashboard', icon: LayoutDashboard },
  { href: '/configuracion', labelKey: 'config', icon: Settings },
];

export default function Header() {
  const router = useRouter();
  const auth = useAuth();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { theme, toggleTheme, language, setLanguage, t } = useUI();

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/login');
    }
  };

  const closeSheet = () => setIsSheetOpen(false);

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link href="/panel" className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold hidden sm:inline">MTBA SAFE PLACE</span>
        </Link>
        
        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
              <span className="sr-only">{t('openMenu')}</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] flex flex-col">
            <SheetTitle className="sr-only">{t('navMenu')}</SheetTitle>
            <div className="p-4 border-b border-border">
                <div className="flex items-center gap-3">
                    <Shield className="h-8 w-8 text-primary" />
                    <span className="text-xl font-bold">MTBA SAFE PLACE</span>
                </div>
            </div>
            
            <nav className="flex-grow p-4 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeSheet}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-3 text-lg text-muted-foreground transition-all hover:bg-muted hover:text-primary',
                  )}
                >
                  <item.icon className="h-6 w-6" />
                  {t(item.labelKey)}
                </Link>
              ))}
            </nav>

            {/* Theme & Language Toggles for Mobile */}
            <div className="p-4 border-t border-border/60 space-y-3 bg-muted/10 rounded-t-xl">
              {/* Theme Toggle */}
              <div className="flex items-center justify-between p-1 bg-muted/60 rounded-xl">
                <button
                  onClick={() => theme !== 'light' && toggleTheme()}
                  className={cn(
                    "flex-grow flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all",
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
                    "flex-grow flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all",
                    theme === 'dark' 
                      ? "bg-background text-foreground shadow-sm" 
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Moon className="h-4 w-4 text-indigo-400" />
                  Dark
                </button>
              </div>

              {/* Language Toggle */}
              <div className="flex items-center justify-between p-1 bg-muted/60 rounded-xl">
                <button
                  onClick={() => setLanguage('es')}
                  className={cn(
                    "flex-grow py-2 px-3 rounded-lg text-xs font-semibold transition-all",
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
                    "flex-grow py-2 px-3 rounded-lg text-xs font-semibold transition-all",
                    language === 'en' 
                      ? "bg-background text-foreground shadow-sm" 
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  English
                </button>
              </div>
            </div>

            <div className="p-4 border-t border-border">
              <Button variant="ghost" className="w-full justify-start gap-3 text-lg" onClick={handleSignOut}>
                <LogOut className="h-6 w-6" />
                {t('signOut')}
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
