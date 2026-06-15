import { useLocation, Link } from 'react-router-dom';
import { Home, ShoppingBag, LogOut, Store, User } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { useSidebar } from '@/components/ui/sidebar';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';

const navItems = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Products', href: '/products', icon: ShoppingBag },
];

export default function AppSidebar() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const { open, isMobile } = useSidebar();
  const collapsed = !open && !isMobile;

  async function handleLogout() {
    await logout();
    toast.success('Logged out');
  }

  return (
    <Sidebar>
      {/* Logo */}
      <SidebarHeader>
        <Link to="/" className="flex items-center gap-3 px-1 py-1">
          <Store className="h-5 w-5 shrink-0" />
          {!collapsed && <span className="font-bold text-base truncate">ShopNepal</span>}
        </Link>
      </SidebarHeader>

      <Separator className="mx-3 w-auto opacity-20" />

      {/* Navigation */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarMenu>
            {navItems.map(({ label, href, icon: Icon }) => (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton asChild isActive={pathname === href} tooltip={label}>
                  <Link to={href} className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{label}</span>}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      {/* User + Logout */}
      <SidebarFooter>
        <Separator className="opacity-20 mb-1" />
        {user && (
          <div className={`flex items-center gap-3 px-2 py-2 ${collapsed ? 'justify-center' : ''}`}>
            <div className="h-7 w-7 rounded-full bg-sidebar-accent flex items-center justify-center shrink-0">
              <User className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{user.displayName ?? 'User'}</p>
                <p className="text-xs text-sidebar-foreground/60 truncate">{user.email}</p>
              </div>
            )}
          </div>
        )}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout} tooltip="Logout" className="text-destructive hover:text-destructive">
              <LogOut className="h-4 w-4 shrink-0" />
              {!collapsed && <span>Logout</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
