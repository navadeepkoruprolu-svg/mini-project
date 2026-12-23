import type {ChangeEvent} from 'react';
import {Camera, GraduationCap, Mail, ShieldCheck} from 'lucide-react';
import type {Profile} from '../types/marketplace';

interface ProfileCardProps {
  profile: Profile;
  uploadingAvatar?: boolean;
  onAvatarSelect?: (file: File) => void;
}

export function ProfileCard({profile, uploadingAvatar = false, onAvatarSelect}: ProfileCardProps) {
  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onAvatarSelect) {
      onAvatarSelect(file);
    }
    e.target.value = '';
  };

  const initials = profile.full_name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="glass-panel rounded-2xl p-6">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <div className="relative">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="size-20 rounded-2xl object-cover ring-2 ring-cyan-glow/40"
            />
          ) : (
            <div className="flex size-20 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-glow/25 to-violet-glow/25 font-display text-2xl text-white ring-1 ring-cyan-glow/40">
              {initials || 'ST'}
            </div>
          )}

          {onAvatarSelect && (
            <label
              title="Upload profile photo"
              className="absolute -right-2 -bottom-2 flex size-8 cursor-pointer items-center justify-center rounded-lg bg-cyan-glow text-void shadow-lg transition hover:bg-white"
            >
              <Camera className="size-4" />
              <input
                type="file"
                accept="image/*"
                onChange={handleFile}
                disabled={uploadingAvatar}
                className="sr-only"
              />
            </label>
          )}
        </div>

        <div className="flex-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[0.625rem] tracking-[0.14em] text-emerald-300 uppercase ring-1 ring-emerald-400/30">
            <ShieldCheck className="size-3" />
            Verified Campus Account
          </div>
          <h2 className="mt-2 font-display text-xl tracking-wide text-white uppercase">
            {profile.full_name}
          </h2>
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-regolith/75">
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="size-4 text-cyan-glow" />
              {profile.department} · {profile.academic_year}
            </span>
            {profile.college_email && (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-4 text-violet-glow" />
                {profile.college_email}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
