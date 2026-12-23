import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {CheckCircle2, PlusCircle} from 'lucide-react';
import {ItemForm} from '../components/ItemForm';
import {useAuth} from '../context/AuthContext';
import {createItemWithImages, type CreateItemInput} from '../services/itemService';

export function AddItemPage() {
  const {user, profile} = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const handleCreate = async (values: CreateItemInput, files: File[]) => {
    if (!user) return;
    setSubmitting(true);
    try {
      const ownerProfile = profile ?? {
        id: user.uid,
        full_name: user.displayName || user.email?.split('@')[0] || 'Student',
        department: 'Campus',
        academic_year: 'Student',
        avatar_url: user.photoURL ?? null,
      };
      const item = await createItemWithImages(ownerProfile, values, files);
      setCreatedId(item.id);
      setTimeout(() => navigate(`/items/${item.id}`), 900);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 pb-20 sm:px-6">
      <div className="mb-8">
        <p className="inline-flex items-center gap-1.5 font-mono text-label uppercase text-cyan-glow">
          <PlusCircle className="size-3.5" />
          New Campus Listing
        </p>
        <h1 className="mt-2 font-display text-display text-white uppercase">List an Item</h1>
        <p className="mt-2 text-body text-regolith/70">
          Sell, swap, or lend unused gear to students across your campus.
        </p>
      </div>

      {createdId && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-950/30 p-4 text-sm text-emerald-100">
          <CheckCircle2 className="size-5 shrink-0 text-emerald-400" />
          <span>Listing published! Redirecting to your item page...</span>
        </div>
      )}

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <ItemForm loading={submitting} onSubmit={handleCreate} />
      </div>
    </div>
  );
}
