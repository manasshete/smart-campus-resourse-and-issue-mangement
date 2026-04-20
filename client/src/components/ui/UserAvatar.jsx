/** Avatar image or initial letter; works with Cloudinary URLs or `/uploads/...` paths. */
export function UserAvatar({ user, sizeClass = 'w-10 h-10 text-lg', className = '' }) {
  const initial = user?.name?.trim()?.slice(0, 1)?.toUpperCase() || '?';

  return (
    <div
      className={`rounded-xl bg-primary_container overflow-hidden ring-2 ring-surface_container_high flex items-center justify-center text-white font-bold shrink-0 ${sizeClass} ${className}`}
    >
      {user?.avatar ? (
        <img src={user.avatar} alt="" className="w-full h-full object-cover" />
      ) : (
        initial
      )}
    </div>
  );
}
