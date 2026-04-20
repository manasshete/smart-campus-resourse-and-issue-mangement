import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar.jsx';
import { TopNav } from './TopNav.jsx';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-surface text-on_surface">
      <TopNav />
      <Sidebar />
      <main className="md:ml-72 pt-24 pb-16 md:pb-12 px-4 md:px-8 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
