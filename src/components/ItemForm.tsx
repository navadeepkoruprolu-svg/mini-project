import {useState, type FormEvent} from 'react';
import {ITEM_CATEGORIES, ITEM_CONDITIONS, LISTING_TYPES} from '../data/sampleItems';
import type {CreateItemInput} from '../services/itemService';
import type {ItemCategory, ItemCondition, ListingType} from '../types/marketplace';
import {ErrorMessage} from './ErrorMessage';
import {ImageUploader} from './ImageUploader';

interface ItemFormProps {
  initialValues?: Partial<CreateItemInput>;
  submitLabel?: string;
  includeImages?: boolean;
  loading?: boolean;
  onSubmit: (values: CreateItemInput, files: File[]) => Promise<void>;
}

export function ItemForm({
  initialValues,
  submitLabel = 'Publish Campus Listing',
  includeImages = true,
  loading = false,
  onSubmit,
}: ItemFormProps) {
  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [category, setCategory] = useState<ItemCategory>(initialValues?.category ?? 'Textbooks');
  const [condition, setCondition] = useState<ItemCondition>(initialValues?.condition ?? 'Like New');
  const [listingType, setListingType] = useState<ListingType>(initialValues?.listing_type ?? 'Sell');
  const [price, setPrice] = useState(
    initialValues?.price !== null && initialValues?.price !== undefined ? String(initialValues.price) : '',
  );
  const [exchangePreference, setExchangePreference] = useState(initialValues?.exchange_preference ?? '');
  const [borrowDuration, setBorrowDuration] = useState(initialValues?.borrow_duration ?? '');
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 3) {
      setError('Please enter an item title (at least 3 characters).');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please add a helpful description (at least 10 characters).');
      return;
    }
    if (listingType === 'Sell') {
      const parsed = Number(price);
      if (!price || Number.isNaN(parsed) || parsed < 0) {
        setError('Please enter a valid selling price (0 or higher).');
        return;
      }
    }
    if (listingType === 'Exchange' && exchangePreference.trim().length < 3) {
      setError('Tell other students what you would like in exchange.');
      return;
    }
    if (listingType === 'Borrow' && borrowDuration.trim().length < 3) {
      setError('Please specify how long students can borrow this item.');
      return;
    }

    try {
      await onSubmit(
        {
          title,
          description,
          category,
          condition,
          listing_type: listingType,
          price: listingType === 'Sell' ? Number(price) : null,
          exchange_preference: listingType === 'Exchange' ? exchangePreference : null,
          borrow_duration: listingType === 'Borrow' ? borrowDuration : null,
        },
        files,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save listing.');
    }
  };

  const inputClass =
    'w-full rounded-xl bg-white/[0.04] px-4 py-3 text-sm text-white ring-1 ring-white/15 outline-none transition placeholder:text-regolith/40 focus:ring-cyan-glow';

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {error && <ErrorMessage message={error} />}

      <div>
        <span className="mb-2 block font-mono text-label uppercase text-regolith/70">Listing Mode</span>
        <div className="grid grid-cols-3 gap-3">
          {LISTING_TYPES.map((mode) => {
            const active = listingType === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setListingType(mode)}
                className={`rounded-xl px-3 py-3 font-mono text-label uppercase ring-1 transition ${
                  active
                    ? 'bg-cyan-glow/15 text-cyan-glow ring-cyan-glow shadow-[0_0_20px_rgba(56,189,248,0.2)]'
                    : 'bg-white/[0.03] text-regolith/70 ring-white/10 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                {mode}
              </button>
            );
          })}
        </div>
      </div>

      <label className="block">
        <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">Item Title</span>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., TI-84 Plus CE Graphing Calculator"
          className={inputClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ItemCategory)}
            className={`${inputClass} bg-void`}
          >
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">Condition</span>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value as ItemCondition)}
            className={`${inputClass} bg-void`}
          >
            {ITEM_CONDITIONS.map((cond) => (
              <option key={cond} value={cond}>
                {cond}
              </option>
            ))}
          </select>
        </label>
      </div>

      {listingType === 'Sell' && (
        <label className="block">
          <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">
            Selling Price (USD)
          </span>
          <input
            type="number"
            min="0"
            step="1"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g., 35"
            className={inputClass}
          />
        </label>
      )}

      {listingType === 'Exchange' && (
        <label className="block">
          <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">
            Exchange Preference
          </span>
          <input
            required
            value={exchangePreference}
            onChange={(e) => setExchangePreference(e.target.value)}
            placeholder="e.g., Looking for Physics textbook, Arduino kit, or USB-C hub"
            className={inputClass}
          />
        </label>
      )}

      {listingType === 'Borrow' && (
        <label className="block">
          <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">
            Borrow Duration & Availability
          </span>
          <input
            required
            value={borrowDuration}
            onChange={(e) => setBorrowDuration(e.target.value)}
            placeholder="e.g., Up to 2 weeks · Pickup near Engineering Library"
            className={inputClass}
          />
        </label>
      )}

      <label className="block">
        <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">Description</span>
        <textarea
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe condition, accessories included, and preferred campus pickup spot..."
          className={inputClass}
        />
      </label>

      {includeImages && <ImageUploader files={files} onChange={setFiles} />}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-gradient-to-r from-cyan-glow to-electric px-6 py-4 font-mono text-label font-medium uppercase text-void shadow-[0_0_30px_rgba(56,189,248,0.3)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? 'Saving Listing...' : submitLabel}
      </button>
    </form>
  );
}
