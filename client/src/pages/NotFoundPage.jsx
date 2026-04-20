import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
      <div className="text-6xl mb-4 font-black text-primary">404</div>
      <h1 className="text-2xl font-bold text-primary mb-2">Page not found</h1>
      <p className="text-on_surface_variant max-w-md mb-8">The page you requested doesn’t exist.</p>
      <Link to="/dashboard" className="px-6 py-3 rounded-xl bg-gradient-to-br from-primary to-primary_container text-white font-bold">
        Go home
      </Link>
    </div>
  );
}
