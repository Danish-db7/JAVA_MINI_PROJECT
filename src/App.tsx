import { RouterProvider, Sidebar, TopBar } from '@/components/AppShell';
import type { Route } from '@/components/AppShell';
import { ToastProvider } from '@/components/Toast';
import { Dashboard } from '@/screens/Dashboard';
import { Vehicles } from '@/screens/Vehicles';
import { NewRental } from '@/screens/NewRental';
import { Rentals } from '@/screens/Rentals';
import { AddVehicle } from '@/screens/AddVehicle';

const BREADCRUMBS: Record<Route['name'], string[]> = {
  dashboard: ['GoWheels', 'Dashboard'],
  vehicles: ['GoWheels', 'Vehicles'],
  'new-rental': ['GoWheels', 'Rentals', 'New Rental'],
  rentals: ['GoWheels', 'Rentals'],
  'add-vehicle': ['GoWheels', 'Vehicles', 'Add Vehicle'],
};

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'vehicles':
      return <Vehicles />;
    case 'new-rental':
      return <NewRental />;
    case 'rentals':
      return <Rentals />;
    case 'add-vehicle':
      return <AddVehicle />;
    case 'dashboard':
    default:
      return <Dashboard />;
  }
}

export default function App() {
  return (
    <ToastProvider>
      <RouterProvider>
        {(route) => (
          <div className="min-h-screen">
            <Sidebar />
            <div className="ml-[260px]">
              <TopBar breadcrumb={BREADCRUMBS[route.name]} />
              <main className="mx-auto max-w-[1440px] p-8">
                <Screen route={route} />
              </main>
            </div>
          </div>
        )}
      </RouterProvider>
    </ToastProvider>
  );
}
