import {useCallback, useEffect, useState, type FormEvent} from 'react';
import {useNavigate} from 'react-router-dom';
import {CheckCircle2, LogOut, Save} from 'lucide-react';
import {ErrorMessage} from '../components/ErrorMessage';
import {LoadingSpinner} from '../components/LoadingSpinner';
import {ProductGrid} from '../components/ProductGrid';
import {ProfileCard} from '../components/ProfileCard';
import {useAuth} from '../context/AuthContext';
import {fetchUserItems} from '../services/itemService';
import {updateOwnProfile, uploadProfileAvatar} from '../services/profileService';
import type {MarketplaceItem} from '../types/marketplace';

export function ProfilePage() {
  const {user, profile, refreshProfile, signOut} = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [department, setDepartment] = useState(profile?.department ?? 'Computer Science');
  const [academicYear, setAcademicYear] = useState(profile?.academic_year ?? '2nd Year');

  const [myItems, setMyItems] = useState<MarketplaceItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setDepartment(profile.department);
      setAcademicYear(profile.academic_year);
    }
  }, [profile]);

  const loadListings = useCallback(async () => {
    if (!user) return;
    setLoadingItems(true);
    try {
      const items = await fetchUserItems(user.uid);
      setMyItems(items);
    } catch {
      // ignore if empty
    } finally {
      setLoadingItems(false);
    }
  }, [user]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSavedMsg(null);
    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      await updateOwnProfile(user.uid, {
        full_name: fullName,
        department,
        academic_year: academicYear,
      });
      await refreshProfile();
      setSavedMsg('Profile settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (file: File) => {
    if (!user) return;
    setUploadingAvatar(true);
    setError(null);
    try {
      await uploadProfileAvatar(user.uid, file);
      await refreshProfile();
      setSavedMsg('Profile photo updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Avatar upload failed.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  if (!user || !profile) {
    return (
      <div className="mx-auto max-w-4xl px-4 pt-28 pb-20">
        <LoadingSpinner label="Loading student profile..." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-label uppercase text-cyan-glow">Account & Settings</p>
          <h1 className="mt-2 font-display text-display text-white uppercase">Student Profile</h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-rose-500/15 px-4 py-2.5 font-mono text-label uppercase text-rose-200 ring-1 ring-rose-400/35 transition hover:bg-rose-500/25 sm:self-auto"
        >
          <LogOut className="size-4" />
          Logout
        </button>
      </div>

      <div className="mt-8 space-y-8">
        <ProfileCard
          profile={profile}
          uploadingAvatar={uploadingAvatar}
          onAvatarSelect={handleAvatarUpload}
        />

        <form onSubmit={handleSaveProfile} className="glass-panel rounded-3xl p-6 sm:p-8">
          <h2 className="font-display text-lg text-white uppercase">Account Settings</h2>

          {error && (
            <div className="mt-4">
              <ErrorMessage message={error} />
            </div>
          )}
          {savedMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-950/30 p-3.5 text-xs text-emerald-100">
              <CheckCircle2 className="size-4 text-emerald-400" />
              <span>{savedMsg}</span>
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">
                Full Name
              </span>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl bg-white/[0.04] px-4 py-3 text-sm text-white ring-1 ring-white/15 outline-none focus:ring-cyan-glow"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">
                Department
              </span>
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-xl bg-white/[0.04] px-4 py-3 text-sm text-white ring-1 ring-white/15 outline-none focus:ring-cyan-glow"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">
                Academic Year
              </span>
              <input
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full rounded-xl bg-white/[0.04] px-4 py-3 text-sm text-white ring-1 ring-white/15 outline-none focus:ring-cyan-glow"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-glow px-5 py-3 font-mono text-label font-medium uppercase text-void transition hover:bg-white disabled:opacity-50"
          >
            <Save className="size-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <section>
          <h2 className="mb-5 font-display text-xl text-white uppercase">My Listings</h2>
          {loadingItems ? (
            <LoadingSpinner label="Loading your listings..." />
          ) : (
            <ProductGrid
              items={myItems}
              emptyTitle="No active listings"
              emptyDescription="You haven't posted any campus items yet."
            />
          )}
        </section>
      </div>
    </div>
  );
}
