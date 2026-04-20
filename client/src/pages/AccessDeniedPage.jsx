import { Link } from 'react-router-dom';

export default function AccessDeniedPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
      <div className="text-6xl mb-4 font-black text-error">403</div>
      <h1 className="text-2xl font-bold text-primary mb-2">Access denied</h1>
      <p className="text-on_surface_variant max-w-md mb-8">
        You don’t have permission to view this page with your current role.
      </p>
      <Link to="/dashboard" className="px-6 py-3 rounded-xl bg-gradient-to-br from-primary to-primary_container text-white font-bold">
        Back to Dashboard
      </Link>
    </div>
  );
}
