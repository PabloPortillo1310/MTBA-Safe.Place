'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Shield, LayoutDashboard, Settings, LogOut, Link2, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';

const navItems = [
  { href: '/panel', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/configuracion', label: 'Configuración', icon: Settings },
  { href: '/vinculacion', label: 'Sincronizar', icon: Link2 },
  { href: '/simulador', label: 'Simulador', icon: Cpu },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/login');
    }
  };

  return (
    <aside className="w-64 bg-background border-r border-border hidden md:flex flex-col h-screen sticky top-0 left-0">
      <div className="p-6 flex items-center gap-3">
        <Shield className="h-8 w-8 text-primary" />
        <span className="text-2xl font-bold tracking-tight">SafePlace</span>
      </div>

      <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        Navegación
      </div>

      <nav className="flex-1 px-3 space-y-1 mt-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/25'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto border-t border-border/50">
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground" 
          onClick={handleSignOut}
        >
          <LogOut className="h-5 w-5" />
          Cerrar Sesión
        </Button>
      </div>
    </aside>
  );
}
