import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { PanelLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';

const SIDEBAR_WIDTH = '16rem';
const SIDEBAR_WIDTH_ICON = '3.5rem';
const SIDEBAR_COOKIE = 'sidebar_state';

type SidebarContextValue = {
  open: boolean;
  setOpen: (v: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (v: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
};

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

function useSidebar() {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) throw new Error('useSidebar must be used inside SidebarProvider');
  return ctx;
}

function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return isMobile;
}

function SidebarProvider({ children, defaultOpen = true }: { children: React.ReactNode; defaultOpen?: boolean }) {
  const isMobile = useIsMobile();
  const [open, setOpenState] = React.useState(() => {
    try {
      const stored = document.cookie.match(new RegExp(`${SIDEBAR_COOKIE}=([^;]+)`))?.[1];
      return stored ? stored === 'true' : defaultOpen;
    } catch {
      return defaultOpen;
    }
  });
  const [openMobile, setOpenMobile] = React.useState(false);

  function setOpen(v: boolean) {
    setOpenState(v);
    document.cookie = `${SIDEBAR_COOKIE}=${v}; path=/; max-age=${60 * 60 * 24 * 7}`;
  }

  function toggleSidebar() {
    if (isMobile) setOpenMobile((p) => !p);
    else setOpen(!open);
  }

  return (
    <SidebarContext.Provider value={{ open, setOpen, openMobile, setOpenMobile, isMobile, toggleSidebar }}>
      <div
        style={
          {
            '--sidebar-width': SIDEBAR_WIDTH,
            '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
          } as React.CSSProperties
        }
        className="flex min-h-screen w-full"
        data-sidebar-open={open}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

function Sidebar({ className, children }: { className?: string; children: React.ReactNode }) {
  const { open, openMobile, setOpenMobile, isMobile } = useSidebar();

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent side="left" className="w-[var(--sidebar-width)] p-0 [&>button]:hidden">
          <div className="flex h-full flex-col">{children}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside
      className={cn(
        'relative hidden md:flex flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300 ease-in-out shrink-0',
        open ? 'w-[var(--sidebar-width)]' : 'w-[var(--sidebar-width-icon)]',
        className,
      )}
    >
      {children}
    </aside>
  );
}

function SidebarTrigger({ className }: { className?: string }) {
  const { toggleSidebar } = useSidebar();
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleSidebar}
      className={cn('h-8 w-8', className)}
    >
      <PanelLeft className="h-4 w-4" />
      <span className="sr-only">Toggle sidebar</span>
    </Button>
  );
}

function SidebarHeader({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('flex flex-col gap-2 p-3', className)}>{children}</div>;
}

function SidebarFooter({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('mt-auto flex flex-col gap-2 p-3', className)}>{children}</div>;
}

function SidebarContent({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('flex flex-1 flex-col gap-1 overflow-y-auto p-3', className)}>{children}</div>;
}

function SidebarGroup({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('flex flex-col gap-1', className)}>{children}</div>;
}

function SidebarGroupLabel({ className, children }: { className?: string; children: React.ReactNode }) {
  const { open, isMobile } = useSidebar();
  if (!open && !isMobile) return null;
  return (
    <p className={cn('px-2 py-1 text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider', className)}>
      {children}
    </p>
  );
}

function SidebarMenu({ className, children }: { className?: string; children: React.ReactNode }) {
  return <ul className={cn('flex flex-col gap-0.5', className)}>{children}</ul>;
}

function SidebarMenuItem({ className, children }: { className?: string; children: React.ReactNode }) {
  return <li className={cn('list-none', className)}>{children}</li>;
}

interface SidebarMenuButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  isActive?: boolean;
  tooltip?: string;
}

function SidebarMenuButton({ asChild, isActive, tooltip, className, children, ...props }: SidebarMenuButtonProps) {
  const { open, isMobile } = useSidebar();
  const Comp = asChild ? Slot : 'button';
  const collapsed = !open && !isMobile;

  return (
    <Comp
      title={collapsed ? tooltip : undefined}
      data-active={isActive}
      className={cn(
        'flex w-full items-center gap-3 rounded-md px-2 py-2 text-sm font-medium transition-colors',
        'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        'data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground',
        collapsed && 'justify-center px-2',
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  );
}

function SidebarInset({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('flex flex-1 flex-col min-w-0 overflow-hidden', className)}>{children}</div>;
}

export {
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarHeader,
  SidebarFooter,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  useSidebar,
};
