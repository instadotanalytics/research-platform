import React, { useEffect, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2, AlertCircle } from 'lucide-react';
import { optimizeCloudinaryUrl } from '../../utils/format';
import { useToast } from '../../context/ToastContext';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

const ImageUploadField = ({
  label = 'Image Upload',
  currentUrl = '',
  file = null,
  onFileSelect,
  onRemove,
  progress = 0,
  helperText = 'JPG, PNG, or WEBP (max 5 MB). Stored in Cloudinary.',
}) => {
  const { toast } = useToast();
  const [previewUrl, setPreviewUrl] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      return undefined;
    }
    const objUrl = URL.createObjectURL(file);
    setPreviewUrl(objUrl);
    return () => URL.revokeObjectURL(objUrl);
  }, [file]);

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    setValidationError('');
    if (!selected) return;

    if (!ALLOWED_TYPES.includes(selected.type)) {
      const msg = 'Unsupported image format. Please choose JPG, PNG, or WEBP.';
      setValidationError(msg);
      toast.error(msg, 'Invalid Image Format');
      e.target.value = '';
      return;
    }
    if (selected.size > MAX_BYTES) {
      const msg = 'Image exceeds the 5 MB limit.';
      setValidationError(msg);
      toast.error(msg, 'File Too Large');
      e.target.value = '';
      return;
    }
    onFileSelect(selected);
  };

  const displayUrl = previewUrl || (currentUrl ? optimizeCloudinaryUrl(currentUrl, { width: 600 }) : '');

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium uppercase tracking-wider text-[#777777]">
        {label}
      </label>

      {displayUrl ? (
        <div className="relative rounded-2xl overflow-hidden bg-[#FFFFFF] p-2 shadow-editorial-sm border border-[#DCDDDF]">
          <img
            src={displayUrl}
            alt={label}
            className="w-full max-h-44 object-cover rounded-xl"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
            <span className="text-[#777777] truncate max-w-[200px]">
              {file ? `Ready to upload: ${file.name}` : 'Active Cloudinary asset'}
            </span>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#256FA3]/25 hover:bg-[#256FA3]/45 text-[#17191D] font-medium cursor-pointer">
                <RefreshCw className="w-3 h-3 text-[#256FA3]" /> Replace
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {onRemove && (
                <button
                  type="button"
                  onClick={() => {
                    setValidationError('');
                    onFileSelect(null);
                    onRemove();
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-100/80 hover:bg-rose-200 text-rose-800 font-semibold"
                >
                  <Trash2 className="w-3 h-3" /> Remove
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center rounded-2xl bg-[#FFFFFF] hover:bg-[#EEEDE9]/60 p-5 cursor-pointer transition-all shadow-editorial-sm border border-[#DCDDDF] text-center">
          <div className="w-10 h-10 rounded-xl bg-[#EEEDE9] flex items-center justify-center text-[#256FA3] mb-2">
            <ImagePlus className="w-5 h-5" />
          </div>
          <span className="text-xs font-medium text-[#17191D]">Choose Image File</span>
          <span className="text-[11px] text-[#777777] mt-0.5">{helperText}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      )}

      {progress > 0 && progress < 100 && (
        <div className="space-y-1">
          <div className="h-1.5 w-full rounded-full bg-[#EEEDE9] overflow-hidden">
            <div
              className="h-full bg-[#256FA3] transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-[11px] font-mono text-[#777777]">Uploading: {progress}%</span>
        </div>
      )}

      {validationError && (
        <p className="text-xs text-rose-700 font-medium inline-flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5" /> {validationError}
        </p>
      )}
    </div>
  );
};

export default ImageUploadField;
