import { useRef, useState } from 'react';
import { ImagePlus, Link2, Trash2, UploadCloud } from 'lucide-react';
import { uploadsApi } from '../../services';
import { imageUrl, cn } from '../../utils/helpers';
import { Spinner } from '../../components/Feedback';
import { useToast } from '../../context/ToastContext';

/**
 * Image field with drag & drop uploading, previews and an optional "paste a
 * URL" mode (handy for the seeded Unsplash imagery).
 *
 * multiple=false -> value is a string
 * multiple=true  -> value is an array of strings
 */
export default function ImageUploader({
  label,
  hint,
  value,
  onChange,
  multiple = false,
  className,
}) {
  const inputRef = useRef(null);
  const toast = useToast();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [urlMode, setUrlMode] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');

  const images = multiple ? value || [] : value ? [value] : [];

  const applyUrls = (urls) => {
    if (multiple) {
      onChange([...images, ...urls].slice(0, 12));
    } else {
      onChange(urls[0] || '');
    }
  };

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((file) => file.type.startsWith('image/'));
    if (!files.length) return;

    if (!multiple && files.length > 1) {
      // Single image field: upload only the first selection.
      files.splice(1);
    }

    setUploading(true);
    setProgress(0);
    try {
      const uploaded = await uploadsApi.uploadImages(files, setProgress);
      applyUrls(uploaded.map((item) => item.url));
      toast.success(`${uploaded.length} image${uploaded.length > 1 ? 's' : ''} uploaded`);
    } catch (error) {
      toast.error(error.message || 'Upload failed');
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const removeAt = (index) => {
    if (multiple) onChange(images.filter((_, i) => i !== index));
    else onChange('');
  };

  const addUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    applyUrls([trimmed]);
    setUrlDraft('');
    setUrlMode(false);
  };

  return (
    <div className={className}>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="field-label mb-0">{label}</span>
        <button
          type="button"
          onClick={() => setUrlMode((mode) => !mode)}
          className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-sage transition-colors hover:text-forest"
        >
          <Link2 size={12} /> {urlMode ? 'Upload file' : 'Use URL'}
        </button>
      </div>

      {urlMode ? (
        <div className="flex gap-2">
          <input
            type="url"
            value={urlDraft}
            onChange={(event) => setUrlDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                addUrl();
              }
            }}
            placeholder="https://images.unsplash.com/…"
            className="field bg-white text-[13px]"
          />
          <button type="button" onClick={addUrl} className="btn btn-outline btn-sm shrink-0">
            Add
          </button>
        </div>
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            handleFiles(event.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click();
          }}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed px-4 py-6 text-center transition-colors',
            dragging
              ? 'border-olive bg-olive/5'
              : 'border-forest/20 bg-white hover:border-sage hover:bg-white/70',
            uploading && 'pointer-events-none opacity-70'
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple={multiple}
            onChange={(event) => handleFiles(event.target.files)}
            className="hidden"
          />
          {uploading ? (
            <>
              <Spinner size={18} className="text-olive" />
              <p className="text-[11.5px] text-charcoal/60">Uploading… {progress}%</p>
              <div className="mt-1 h-0.5 w-32 overflow-hidden bg-forest/10">
                <div className="h-full bg-olive transition-all" style={{ width: `${progress}%` }} />
              </div>
            </>
          ) : (
            <>
              <UploadCloud size={20} className="text-sage" />
              <p className="text-[12px] text-charcoal/65">
                Drag an image here or <span className="text-forest underline">browse</span>
              </p>
              <p className="text-[10.5px] text-charcoal/40">JPG, PNG, WebP or AVIF · max 6 MB</p>
            </>
          )}
        </div>
      )}

      {hint ? <p className="mt-1.5 text-[11.5px] text-charcoal/45">{hint}</p> : null}

      {images.length ? (
        <div
          className={cn(
            'mt-3 grid gap-2',
            multiple ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-2 sm:max-w-xs'
          )}
        >
          {images.map((url, index) => (
            <div key={`${url}-${index}`} className="group relative aspect-square overflow-hidden border border-forest/10 bg-linen">
              <img
                src={imageUrl(url)}
                alt={`Upload preview ${index + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeAt(index)}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center bg-forest-deep/80 text-bone opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                aria-label="Remove image"
              >
                <Trash2 size={12} />
              </button>
              {!multiple ? (
                <span className="absolute bottom-0 left-0 right-0 bg-forest-deep/70 px-2 py-1 text-[9px] uppercase tracking-[0.14em] text-bone">
                  Preview
                </span>
              ) : null}
            </div>
          ))}

          {multiple && images.length < 12 ? (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex aspect-square flex-col items-center justify-center gap-1 border border-dashed border-forest/20 text-sage transition-colors hover:border-sage hover:text-forest"
            >
              <ImagePlus size={16} />
              <span className="text-[9px] uppercase tracking-[0.12em]">Add</span>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
