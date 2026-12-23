import {useEffect, useMemo, type ChangeEvent} from 'react';
import {ImagePlus, Trash2} from 'lucide-react';

interface ImageUploaderProps {
  files: File[];
  onChange: (files: File[]) => void;
  maxFiles?: number;
}

export function ImageUploader({files, onChange, maxFiles = 5}: ImageUploaderProps) {
  const previews = useMemo(
    () => files.map((file) => ({file, url: URL.createObjectURL(file)})),
    [files],
  );

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [previews]);

  const handleSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith('image/'));
    if (picked.length === 0) return;
    const next = [...files, ...picked].slice(0, maxFiles);
    onChange(next);
    e.target.value = '';
  };

  const removeAt = (index: number) => {
    onChange(files.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="font-mono text-label uppercase text-regolith/70">
          Product Photos ({files.length}/{maxFiles})
        </span>
        <span className="font-mono text-[0.625rem] text-regolith/50 uppercase">
          PNG, JPG, WEBP up to 5MB each
        </span>
      </div>

      <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-white/[0.02] px-4 py-7 text-center transition hover:border-cyan-glow/60 hover:bg-cyan-glow/[0.04]">
        <ImagePlus className="size-7 text-cyan-glow" />
        <span className="mt-2 text-sm font-medium text-white">Click to upload item photos</span>
        <span className="mt-1 text-xs text-regolith/55">
          Add clear front, back, and condition angles (max {maxFiles} images)
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleSelect}
          className="sr-only"
          disabled={files.length >= maxFiles}
        />
      </label>

      {previews.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {previews.map((item, index) => (
            <div
              key={`${item.file.name}-${index}`}
              className="group relative aspect-square overflow-hidden rounded-xl bg-void-2 ring-1 ring-white/15"
            >
              <img src={item.url} alt={item.file.name} className="size-full object-cover" />
              <button
                type="button"
                onClick={() => removeAt(index)}
                aria-label={`Remove ${item.file.name}`}
                className="absolute top-1.5 right-1.5 rounded-md bg-void/80 p-1.5 text-rose-300 opacity-90 transition hover:bg-rose-500 hover:text-white"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
