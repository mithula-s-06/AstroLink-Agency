import React, { useState } from 'react';
import { quickSaveImageUrl, uploadImageFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';

export default function ImageModal({ isOpen, onClose, entityType, entityId, onImageUpdated }) {
  const [imageUrl, setImageUrl] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  if (!isOpen) return null;

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setImageUrl(url);
    setPreview(url);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSave = async () => {
    if (!file && !imageUrl.trim()) {
      showToast('Please provide an image file or URL', 'error');
      return;
    }

    const confirmed = await confirm({
      title: 'Confirm Save Image',
      message: 'Are you sure you want to save this image?',
      confirmText: 'Save Image',
      variant: 'success',
    });
    if (!confirmed) return;

    setIsSubmitting(true);
    try {
      let finalUrl = imageUrl.trim();

      if (file) {
        const uploadRes = await uploadImageFile(file, entityType);
        finalUrl = uploadRes.imageUrl;
      }

      await quickSaveImageUrl(entityType, entityId, finalUrl);
      showToast('Image updated successfully!', 'success');
      onImageUpdated();
      onClose();
    } catch (err) {
      showToast(err.message || 'Error updating image', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#1a1f3a] text-white rounded-2xl w-full max-w-lg p-6 border border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-700">
          <h2 className="text-lg font-bold text-white capitalize">Add / Update Image</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        <div className="space-y-4 my-6">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wide">
              Image URL
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={handleUrlChange}
              placeholder="https://example.com/image.jpg or /uploads/..."
              className="w-full px-4 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
            />
          </div>

          <div className="text-center text-xs text-slate-400">— OR UPLOAD FILE —</div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wide">
              Upload Image File
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#5b7cfa] file:text-white hover:file:bg-[#4a65d9]"
            />
          </div>

          {preview && (
            <div className="mt-4">
              <p className="text-xs text-slate-400 mb-1">Preview:</p>
              <img
                src={preview}
                alt="Preview"
                className="w-full h-48 object-cover rounded-lg border border-slate-700"
                onError={() => showToast('Invalid image source', 'error')}
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSubmitting}
            className="px-5 py-2 rounded-lg bg-[#5b7cfa] hover:bg-[#4a65d9] text-white text-sm font-semibold transition disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : 'Save Image'}
          </button>
        </div>
      </div>
    </div>
  );
}
