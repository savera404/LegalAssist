"use client"
import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { addBio, updateBio } from '@/lib/redux/slices/profileSlice';
import { Edit2, Save, X, User } from 'lucide-react';

interface BioSectionProps {
  isOwnProfile: boolean;
  profile?: {
    _id: string;
    lawyerId: string;
    bio?: string;
    profilePic?: string;
    coverPic?: string;
    education: any[];
    experience: any[];
  } | null;
}

export default function BioSection({ isOwnProfile, profile: profileProp }: BioSectionProps) {
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.profile);
  
  const [isEditing, setIsEditing] = useState(false);
  const [bioText, setBioText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (profileProp?.bio) {
      setBioText(profileProp.bio);
    }
  }, [profileProp?.bio]);

  const handleEdit = () => {
    setBioText(profileProp?.bio || '');
    setIsEditing(true);
    setError('');
  };

  const handleCancel = () => {
    setBioText(profileProp?.bio || '');
    setIsEditing(false);
    setError('');
  };

  const handleSave = async () => {
    const trimmedBio = bioText.trim();
    
    if (!trimmedBio) {
      setError('Bio cannot be empty');
      return;
    }

    if (trimmedBio.length > 500) {
      setError('Bio must be less than 500 characters');
      return;
    }

    try {
      if (profileProp?.bio) {
        // Update existing bio
        await dispatch(updateBio(trimmedBio)).unwrap();
      } else {
        // Add new bio
        await dispatch(addBio(trimmedBio)).unwrap();
      }
      setIsEditing(false);
      setError('');
    } catch (err: any) {
      setError(err || 'Failed to save bio');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setBioText(e.target.value);
    if (error) setError('');
  };

  return (
    <div className="mt-4">
      {/* Bio Header */}
      <div className="flex items-center mb-2">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <User className="w-5 h-5 text-primary" />
          About
        </h3>
        {isOwnProfile && !isEditing && (
          <button
            onClick={handleEdit}
            className="flex items-center gap-1 ml-4 px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 text-white rounded-full transition-colors"
            disabled={loading}
          >
            <Edit2 className="w-3 h-3" />
            {profileProp?.bio ? 'Edit' : 'Add Bio'}
          </button>
        )}
      </div>

      {/* Bio Content */}
      {isEditing ? (
        <div className="space-y-2">
          <textarea
            value={bioText}
            onChange={handleChange}
            rows={4}
            maxLength={500}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
            placeholder="Write something about yourself, your expertise, achievements, and what makes you unique..."
            disabled={loading}
          />
          
          {/* Character Count */}
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">
              {bioText.length}/500 characters
            </span>
            {error && (
              <span className="text-red-500 text-sm">{error}</span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-yellow-600 text-white rounded-full transition-colors text-sm font-semibold disabled:opacity-50"
              disabled={loading}
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save
                </>
              )}
            </button>
            <button
              onClick={handleCancel}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-full transition-colors text-sm font-semibold"
              disabled={loading}
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div>
          {profileProp?.bio ? (
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
              {profileProp.bio}
            </p>
          ) : isOwnProfile ? (
            <div className="text-center py-6 bg-gray-800/30 rounded-lg border border-gray-700/50 border-dashed">
              <User className="w-12 h-12 text-gray-600 mx-auto mb-2" />
              <p className="text-gray-400 text-sm mb-2">No bio added yet</p>
              <button
                onClick={handleEdit}
                className="text-amber-600 hover:text-amber-500 text-sm font-semibold"
              >
                Add your bio to tell others about yourself
              </button>
            </div>
          ) : (
            <p className="text-gray-500 italic">No bio available</p>
          )}
        </div>
      )}
    </div>
  );
}
