import { Link } from 'react-router-dom';

const items = [
  {
    to: '/resources',
    title: 'Add New Resource',
    subtitle: 'Create a bookable campus resource',
    icon: 'add_circle',
  },
  { to: '/admin/users', title: 'Manage Users', subtitle: 'Accounts & roles', icon: 'manage_accounts' },
  { to: '/admin/issues', title: 'View All Issues', subtitle: 'Triage & assign', icon: 'bug_report' },
  { to: '/admin/analytics', title: 'Analytics Report', subtitle: 'Utilization & trends', icon: 'analytics' },
];

export function AdminQuickActions() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-primary mb-4">Admin quick actions</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="bg-white rounded-xl p-6 shadow-ambient hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col gap-2 group"
          >
            <span className="material-symbols-outlined text-primary text-3xl group-hover:scale-105 transition-transform">
              {item.icon}
            </span>
            <p className="font-black text-primary text-lg">{item.title}</p>
            <p className="text-xs text-on_surface_variant font-medium leading-snug">{item.subtitle}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
