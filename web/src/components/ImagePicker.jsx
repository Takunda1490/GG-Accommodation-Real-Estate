import React, { useState, useCallback } from 'react';
import imageCompression from 'browser-image-compression';

// --- Compression options for browser-image-compression ---
const COMPRESSION_OPTIONS = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1920,
  useWebWorker: true,
  fileType: 'image/jpeg',
  initialQuality: 0.8,
};

const ImagePicker = ({ 
  propertyId, 
  onImagesChange, 
  initialImages = [],
  isReadOnly = false 
}) => {
  // --- Component state ---
  const [images, setImages] = useState(initialImages);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  // --- Upload a single image file to the API (with compression) ---
  const uploadImage = useCallback(async (file) => {
    if (!propertyId) {
      setError('Property ID is required');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      // --- Compress image before upload ---
      let fileToUpload = file;
      if (file.type.startsWith('image/')) {
        try {
          fileToUpload = await imageCompression(file, COMPRESSION_OPTIONS);
        } catch (compressionErr) {
          // If compression fails, fall back to original file
          console.warn('Image compression failed, using original:', compressionErr);
          fileToUpload = file;
        }
      }

      const formData = new FormData();
      formData.append('file', fileToUpload);

      const token = localStorage.getItem('accessToken');
      const baseUrl = import.meta.env.VITE_API_BASE_URL || '';
      const response = await fetch(`${baseUrl}/api/properties/${propertyId}/images`, {
        method: 'POST',
        headers: token ? {
          'Authorization': `Bearer ${token}`
        } : {},
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to upload image');
      }

      const data = await response.json();
      const newImage = {
        id: data.fileId,
        imageUrl: data.imageUrl,
        imageKitFileId: data.fileId,
        sortOrder: images.length,
        isPrimary: images.length === 0
      };

      setImages(prev => [...prev, newImage]);
      onImagesChange?.([...images, newImage]);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }, [propertyId, images, onImagesChange]);

  // --- Delete an image from the API ---
  const deleteImage = useCallback(async (imageId) => {
    if (!propertyId) return;

    setUploading(true);
    setError(null);

    try {
      const token = localStorage.getItem('accessToken');
      const baseUrl = import.meta.env.VITE_API_BASE_URL || '';
      const response = await fetch(`${baseUrl}/api/properties/${propertyId}/images/${imageId}`, {
        method: 'DELETE',
        headers: token ? {
          'Authorization': `Bearer ${token}`
        } : {}
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete image');
      }

      setImages(prev => prev.filter(img => img.id !== imageId));
      onImagesChange?.(images.filter(img => img.id !== imageId));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }, [propertyId, images, onImagesChange]);

  // --- Handle file selection from the hidden input ---
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      uploadImage(file);
    }
  };

  // --- Drag-over handler (visual feedback) ---
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  // --- Drag-leave handler (clear feedback) ---
  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  // --- Drop handler: process dropped file ---
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please drop an image file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      uploadImage(file);
    }
  };

  // --- Set an image as the primary image ---
  const setPrimary = (imageId) => {
    setImages(prev => prev.map(img => ({
      ...img,
      isPrimary: img.id === imageId
    })));
  };

  // -------- Read-only view (no upload controls) --------
  if (isReadOnly) {
    return (
      <div className="p-6 bg-accent-50 rounded-xl border border-gray-200">
        <h3 className="text-lg font-semibold text-dark mb-4">Property Images</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((image, index) => (
            <div key={image.id} className="relative aspect-[4/3] rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
              <img 
                src={image.imageUrl} 
                alt={`Property image ${index + 1}`}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              {image.isPrimary && (
                <span className="absolute bottom-2 left-2 bg-accent text-dark text-xs font-bold px-2 py-1 rounded uppercase tracking-wide">
                  Primary
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // -------- Editable view (with upload, delete, set primary) --------
  return (
    <div className="p-6 bg-accent-50 rounded-xl border border-gray-200">
      {/* Header: title + image count */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-dark">Property Images</h3>
        {images.length > 0 && (
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            {images.length} image(s)
          </span>
        )}
      </div>

      {/* Error alert banner */}
      {error && (
        <div className="flex justify-between items-center p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 mb-4 text-sm" role="alert">
          <span>{error}</span>
          <button 
            onClick={() => setError(null)} 
            aria-label="Dismiss error"
            className="ml-2 hover:text-red-800 text-xl font-medium"
          >
            ×
          </button>
        </div>
      )}

      {/* Drag & drop upload zone */}
      <div 
        className={`border-2 rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${dragOver || uploading ? 'border-accent bg-accent-100' : 'border-dashed border-gray-300 hover:border-accent hover:bg-accent-50'}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          disabled={uploading}
          id="image-upload"
          className="hidden"
          aria-label="Upload property image"
        />
        <label htmlFor="image-upload" className="flex flex-col items-center gap-2">
          <svg className="w-12 h-12 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <span className="text-sm font-medium text-dark">{uploading ? 'Compressing & Uploading...' : 'Drag & drop or click to upload'}</span>
          <span className="text-xs text-gray-500">PNG, JPG up to 10MB • Auto-compressed to &lt;1MB</span>
        </label>
      </div>

      {/* Image grid (thumbnails with delete / set-primary controls) */}
      {images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {images.map((image, index) => (
            <div key={image.id} className="relative aspect-[4/3] rounded-lg overflow-hidden bg-gray-100 border border-gray-200 group">
              {/* Delete button (hover-revealed) */}
              <button
                type="button"
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => deleteImage(image.id)}
                disabled={uploading}
                aria-label={`Delete image ${index + 1}`}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
              <img 
                src={image.imageUrl} 
                alt={`Property image ${index + 1}`}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
              {/* Primary badge */}
              {image.isPrimary && (
                <span className="absolute bottom-2 left-2 bg-accent text-dark text-xs font-bold px-2 py-1 rounded uppercase tracking-wide">
                  Primary
                </span>
              )}
              {/* Set as Primary button (hover-revealed, not shown for primary) */}
              {!image.isPrimary && (
                <button
                  type="button"
                  className="absolute bottom-2 right-2 bg-dark text-white text-xs font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => setPrimary(image.id)}
                  disabled={uploading}
                  aria-label={`Set as primary image`}
                >
                  Set as Primary
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImagePicker;
