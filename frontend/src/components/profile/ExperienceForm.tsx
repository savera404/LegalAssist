"use client"
import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface Experience {
  _id?: string;
  position: string;
  organization: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

interface ExperienceFormProps {
  experience?: Experience | null;
  onSubmit: (data: Omit<Experience, '_id'>) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function ExperienceForm({ 
  experience, 
  onSubmit, 
  onCancel, 
  isLoading = false 
}: ExperienceFormProps) {
  const [formData, setFormData] = useState({
    position: '',
    organization: '',
    startDate: '',
    endDate: '',
    description: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (experience) {
      setFormData({
        position: experience.position || '',
        organization: experience.organization || '',
        startDate: experience.startDate || '',
        endDate: experience.endDate || '',
        description: experience.description || ''
      });
    }
  }, [experience]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.position.trim()) {
      newErrors.position = 'Position/Title is required';
    }
    if (!formData.organization.trim()) {
      newErrors.organization = 'Organization/Company is required';
    }
    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }
    if (formData.endDate && formData.startDate && new Date(formData.endDate) < new Date(formData.startDate)) {
      newErrors.endDate = 'End date must be after start date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    const submitData: Omit<Experience, '_id'> = {
      position: formData.position.trim(),
      organization: formData.organization.trim(),
      startDate: formData.startDate,
      description: formData.description.trim()
    };

    // Only include endDate if it's provided
    if (formData.endDate) {
      submitData.endDate = formData.endDate;
    }

    onSubmit(submitData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-bgBlack rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-700">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-hedvig text-2xl font-bold text-primary">
            {experience ? 'Edit Experience' : 'Add Experience'}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-white transition-colors"
            disabled={isLoading}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Position/Title */}
          <div>
            <label htmlFor="position" className="font-instrument block text-sm font-medium text-white mb-2">
              Position/Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="position"
              name="position"
              value={formData.position}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-gray-800 border ${errors.position ? 'border-red-500' : 'border-gray-700'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500`}
              placeholder="e.g., Senior Associate Attorney"
              disabled={isLoading}
            />
            {errors.position && <p className="text-red-500 text-sm mt-1">{errors.position}</p>}
          </div>

          {/* Organization/Company */}
          <div>
            <label htmlFor="organization" className="font-instrument block text-sm font-medium text-white mb-2">
              Organization/Company <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="organization"
              name="organization"
              value={formData.organization}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-gray-800 border ${errors.organization ? 'border-red-500' : 'border-gray-700'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500`}
              placeholder="e.g., Smith & Associates Law Firm"
              disabled={isLoading}
            />
            {errors.organization && <p className="text-red-500 text-sm mt-1">{errors.organization}</p>}
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Start Date */}
            <div>
              <label htmlFor="startDate" className="font-instrument block text-sm font-medium text-white mb-2">
                Start Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className={`w-full px-4 py-2 bg-gray-800 border ${errors.startDate ? 'border-red-500' : 'border-gray-700'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500`}
                disabled={isLoading}
              />
              {errors.startDate && <p className="text-red-500 text-sm mt-1">{errors.startDate}</p>}
            </div>

            {/* End Date */}
            <div>
              <label htmlFor="endDate" className="font-instrument block text-sm font-medium text-white mb-2">
                End Date (Optional)
              </label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                className={`w-full px-4 py-2 bg-gray-800 border ${errors.endDate ? 'border-red-500' : 'border-gray-700'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500`}
                disabled={isLoading}
              />
              {errors.endDate && <p className="text-red-500 text-sm mt-1">{errors.endDate}</p>}
              <p className="text-xs text-gray-500 mt-1">Leave empty if currently working</p>
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="font-instrument block text-sm font-medium text-white mb-2">
              Description (Optional)
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
              placeholder="Describe your responsibilities, achievements, and key contributions..."
              disabled={isLoading}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-full transition-colors"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-2 bg-primary hover:bg-yellow-600 text-white font-semibold rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </span>
              ) : (
                experience ? 'Update' : 'Add'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
