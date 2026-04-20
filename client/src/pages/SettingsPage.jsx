import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '../api/client.js';
import { UserAvatar } from '../components/ui/UserAvatar.jsx';
import { LogoutButton } from '../components/ui/LogoutButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [institutionalId, setInstitutionalId] = useState('');
  const [pendingFile, setPendingFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    setName(user.name ?? '');
    setDepartment(user.department ?? '');
    setInstitutionalId(user.institutionalId ?? '');
  }, [user]);

  useEffect(() => {
    if (!pendingFile) return;
    const url = URL.createObjectURL(pendingFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [pendingFile]);

  function onPickFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Choose an image file.');
      return;
    }
    setRemoveAvatar(false);
    setPendingFile(file);
  }

  function onRemovePhoto() {
    setPendingFile(null);
    setPreviewUrl(null);
    if (fileRef.current) fileRef.current.value = '';
    setRemoveAvatar(true);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('name', name.trim());
      fd.append('department', department.trim());
      fd.append('institutionalId', institutionalId.trim());
      if (pendingFile) {
        fd.append('avatar', pendingFile);
      } else if (removeAvatar && user?.avatar) {
        fd.append('removeAvatar', 'true');
      }

      const res = await api.patch('/api/auth/profile', fd);
      const next = res.data?.data;
      if (next) setUser(next);
      setPendingFile(null);
      setPreviewUrl(null);
      setRemoveAvatar(false);
      if (fileRef.current) fileRef.current.value = '';
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not update profile.');
    } finally {
      setBusy(false);
    }
  }

  const previewUser =
    previewUrl || removeAvatar
      ? {
          ...user,
          avatar: removeAvatar ? '' : previewUrl || user?.avatar,
        }
      : user;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <h1 className="text-4xl font-bold text-primary">Settings</h1>

      <form
        onSubmit={onSubmit}
        className="bg-white rounded-xl p-8 shadow-sm space-y-6"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant mb-4">
            Profile photo
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <UserAvatar user={previewUser} sizeClass="w-24 h-24 text-3xl rounded-2xl" />
            <div className="flex flex-col gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                id="avatar-input"
                onChange={onPickFile}
              />
              <label
                htmlFor="avatar-input"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary text-white text-sm font-bold cursor-pointer hover:opacity-90 transition-opacity"
              >
                Upload photo
              </label>
              {(user?.avatar || pendingFile) && (
                <button
                  type="button"
                  onClick={onRemovePhoto}
                  className="text-sm font-semibold text-error hover:underline text-left"
                >
                  Remove photo
                </button>
              )}
              <p className="text-xs text-on_secondary_container max-w-xs">
                JPEG, PNG, WebP, or GIF — up to 5 MB. Without Cloudinary, files are stored under{' '}
                <code className="text-[10px] bg-surface_container_high px-1 rounded">uploads/avatars</code>.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-2 border-t border-outline_variant/20">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant block mb-1">
              Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full max-w-md px-4 py-3 rounded-lg bg-surface_container_highest border-none text-on_surface focus:ring-2 focus:ring-primary/20 text-sm"
              required
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant block mb-1">
              Email
            </label>
            <p className="text-lg font-bold text-primary">{user?.email}</p>
            <p className="text-xs text-on_secondary_container mt-1">Email cannot be changed here.</p>
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant block mb-1">
              Role
            </label>
            <p className="text-lg font-bold text-primary capitalize">{user?.role}</p>
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant block mb-1">
              Department
            </label>
            <input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full max-w-md px-4 py-3 rounded-lg bg-surface_container_highest border-none text-on_surface focus:ring-2 focus:ring-primary/20 text-sm"
              placeholder="e.g. Computer Science"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant block mb-1">
              Institutional ID
            </label>
            <input
              value={institutionalId}
              onChange={(e) => setInstitutionalId(e.target.value)}
              className="w-full max-w-md px-4 py-3 rounded-lg bg-surface_container_highest border-none text-on_surface focus:ring-2 focus:ring-primary/20 text-sm"
              placeholder="Optional"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="px-6 py-3 rounded-lg bg-primary_container text-white font-bold text-sm hover:opacity-95 disabled:opacity-50"
        >
          {busy ? 'Saving…' : 'Save changes'}
        </button>
      </form>

      <div className="bg-white rounded-xl p-8 shadow-sm space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant mb-3">Session</p>
          <LogoutButton variant="settings" />
        </div>
      </div>
    </div>
  );
}
