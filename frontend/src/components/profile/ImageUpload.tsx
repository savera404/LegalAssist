"use client"
import React, { useState, useRef } from 'react';
import { Camera, X, Upload } from 'lucide-react';

interface ImageUploadProps {
  currentImage?: string;
  onImageUpload: (file: File) => void;
  onImageDelete: () => void;
  type: 'profile' | 'cover';
  isUploading?: boolean;
  className?: string;
}

export default function ImageUpload({ 
  currentImage, 
  onImageUpload, 
  onImageDelete, 
  type,
  isUploading = false,
  className = ''
}: ImageUploadProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload the file
    onImageUpload(file);
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete this ${type} image?`)) {
      onImageDelete();
      setPreviewUrl(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  // Use preview URL if available, otherwise use current image
  const displayImage = previewUrl || currentImage;
  const isProfileType = type === 'profile';

  return (
    <div 
      className={`relative ${className} group`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={isUploading}
      />

      {/* Image Display */}
      <div 
        className={`
          relative overflow-hidden cursor-pointer transition-all duration-300
          ${isProfileType 
            ? 'w-24 h-24 rounded-full border-4 border-white shadow-lg' 
            : 'w-full h-56'
          }
          ${!displayImage ? 'bg-gray-700 hover:bg-gray-600' : ''}
          ${isHovered && !isUploading ? 'brightness-75' : ''}
        `}
        onClick={!isUploading ? openFileDialog : undefined}
      >
        {displayImage ? (
          <img 
            src={displayImage}
            alt={`${type} image`}
            className={`w-full h-full object-cover ${isProfileType ? 'rounded-full' : ''}`}
          />
        ) : (
          <div className={`flex items-center justify-center h-full text-gray-400 ${isProfileType ? '' : 'border-2 border-dashed border-gray-600'}`}>
            <div className="text-center">
              <Camera className={isProfileType ? "w-6 h-6 mx-auto" : "w-8 h-8 mx-auto"} />
              <p className={`mt-1 ${isProfileType ? 'text-xs' : 'text-sm'}`}>
                {isProfileType ? 'Add' : 'Add Cover Image'}
              </p>
            </div>
          </div>
        )}

        {/* Upload Loading Overlay */}
        {isUploading && (
          <div className={`absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center ${isProfileType ? 'rounded-full' : ''}`}>
            <div className="flex flex-col items-center text-white">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
              <p className="mt-2 text-xs">Uploading...</p>
            </div>
          </div>
        )}

        {/* Hover Overlay with Actions */}
        {(isHovered && !isUploading && displayImage) && (
          <div className={`absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center ${isProfileType ? 'rounded-full' : ''}`}>
            <div className="text-white flex gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openFileDialog();
                }}
                className="p-2 bg-blue-600 hover:bg-blue-700 rounded-full transition-all"
                title={`Change ${type} image`}
              >
                <Upload className="w-4 h-4 cursor-pointer" />
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete();
                }}
                className="p-2 bg-red-600 hover:bg-red-700 rounded-full transition-all"
                title={`Delete ${type} image`}
              >
                <X className="w-4 h-4 cursor-pointer" />
              </button>
            </div>
          </div>
        )}
      </div>

      
    </div>
  );
}
