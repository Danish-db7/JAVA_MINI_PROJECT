import { type ReactNode, createContext, useContext, useState } from 'react';
import { Bell, Bike, Car, ChevronsUpDown, LayoutDashboard, Plus, Search, Truck } from 'lucide-react';
import { useToast } from '@/components/Toast';

export type Route =
  | { name: 'dashboard' }
  | { name: 'vehicles' }
  | { name: 'new-rental'; vehicleId?: string }
  | { name: 'rentals' }
  | { name: 'add-vehicle' };

interface RouterValue {
  route: Route;
  navigate: (r: Route) => void;
}

const RouterContext = createContext<RouterValue | null>(null);

export function useRouter(): RouterValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used within RouterProvider');
  return ctx;
}

export function RouterProvider({ children }: { children: (route: Route) => ReactNode }) {
  const [route, setRoute] = useState<Route>({ name: 'dashboard' });
  return (
    <RouterContext.Provider value={{ route, navigate: setRoute }}>
      {children(route)}
    </RouterContext.Provider>
  );
}

export function Sidebar() {
  const { route, navigate } = useRouter();

  const icons: Record<string, typeof Car> = {
    Dashboard: LayoutDashboard,
    Vehicles: Car,
    'New Rental': Plus,
    Rentals: Bike,
    'Add Vehicle': Truck,
  };

  const items: Array<{ label: string; active: boolean; onClick: () => void }> = [
    { label: 'Dashboard', active: route.name === 'dashboard', onClick: () => navigate({ name: 'dashboard' }) },
    { label: 'Vehicles', active: route.name === 'vehicles', onClick: () => navigate({ name: 'vehicles' }) },
    { label: 'New Rental', active: route.name === 'new-rental', onClick: () => navigate({ name: 'new-rental' }) },
    { label: 'Rentals', active: route.name === 'rentals', onClick: () => navigate({ name: 'rentals' }) },
    { label: 'Add Vehicle', active: route.name === 'add-vehicle', onClick: () => navigate({ name: 'add-vehicle' }) },
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-[260px] flex-col border-r border-line bg-white">
      <div className="flex h-20 items-center border-b border-line px-6">
        <img
          src="/gowheels-logo.png"
          alt="GoWheels"
          className="h-[68px] w-[190px] object-contain object-left"
        />
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {items.map((item) => {
          const Icon = icons[item.label];
          return (
            <button
              key={item.label}
              onClick={item.onClick}
              className={`relative flex h-10 w-full items-center gap-3 rounded-lg px-3 text-[14px] font-medium transition-colors ${
                item.active
                  ? 'bg-primary-tint text-primary'
                  : 'text-body hover:bg-app hover:text-ink'
              }`}
            >
              {item.active && <span className="absolute inset-y-0 left-0 w-[3px] rounded-full bg-primary" style={{ left: '-12px' }} />}
              <Icon size={20} strokeWidth={1.5} className={item.active ? 'text-primary' : 'text-muted'} />
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="border-t border-line p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-tint text-[13px] font-semibold text-primary">
            A
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-medium text-ink">Admin</p>
            <p className="text-[12px] text-muted">Branch: Bengaluru</p>
          </div>
          <ChevronsUpDown size={16} strokeWidth={1.5} className="text-muted" />
        </div>
      </div>
    </aside>
  );
}

export function TopBar({ breadcrumb }: { breadcrumb: string[] }) {
  const toast = useToast();
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-6 border-b border-line bg-white px-8">
      <nav className="flex min-w-0 items-center gap-1.5 text-[14px]" aria-label="Breadcrumb">
        {breadcrumb.map((crumb, i) => (
          <span key={crumb} className="flex items-center gap-1.5 whitespace-nowrap">
            {i > 0 && <span className="text-muted">/</span>}
            <span className={i === breadcrumb.length - 1 ? 'font-medium text-ink' : 'text-muted'}>
              {crumb}
            </span>
          </span>
        ))}
      </nav>
      <div className="flex flex-1 justify-center">
        <div className="relative w-full max-w-md">
          <Search size={16} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            placeholder="Search vehicles, customers..."
            className="h-10 w-full rounded-lg border border-line bg-app pl-9 pr-3 text-[14px] text-ink outline-none placeholder:text-muted focus:border-primary focus:bg-white focus:shadow-[0_0_0_2px_#4F46E5]"
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          className="relative flex h-10 w-10 items-center justify-center rounded-lg text-body hover:bg-app"
          onClick={() => toast.success('You are all caught up — no new notifications')}
          aria-label="Notifications"
        >
          <Bell size={20} strokeWidth={1.5} />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full border-2 border-white bg-danger" />
        </button>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-tint text-[13px] font-semibold text-primary">
          A
        </div>
      </div>
    </header>
  );
}
