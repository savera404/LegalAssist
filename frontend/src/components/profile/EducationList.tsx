"use client"
import React from 'react';
import { Edit2, Trash2, Plus, GraduationCap } from 'lucide-react';

interface Education {
  _id: string;
  school: string;
  fieldOfStudy: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

interface EducationListProps {
  education: Education[];
  onAdd: () => void;
  onEdit: (edu: Education) => void;
  onDelete: (eduId: string) => void;
  isOwnProfile: boolean;
  isLoading?: boolean;
}

export default function EducationList({ 
  education, 
  onAdd, 
  onEdit, 
  onDelete, 
  isOwnProfile,
  isLoading = false 
}: EducationListProps) {

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    } catch {
      return dateString;
    }
  };

  const getPeriod = (startDate: string, endDate?: string) => {
    const start = formatDate(startDate);
    const end = endDate ? formatDate(endDate) : 'Present';
    return `${start} - ${end}`;
  };

  return (
    <div className="bg-bgBlack rounded-3xl p-8 border border-gray-700/50 shadow-2xl">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-white text-2xl font-hedvig tracking-wide flex items-center gap-2">
          <GraduationCap className="w-7 h-7 text-primary" />
          Education
        </h2>
        {isOwnProfile && (
          <button
            onClick={onAdd}
            className="font-instrument flex items-center gap-2 px-4 py-2 bg-primary hover:bg-yellow-600 transition text-white rounded-full transition-colors text-sm font-semibold"
            disabled={isLoading}
          >
            <Plus className="w-4 h-4" />
            Add Education
          </button>
        )}
      </div>

      {/* Education List */}
      {education.length === 0 ? (
        <div className="text-center py-12">
          <GraduationCap className="w-16 h-16 text-primary mx-auto mb-4" />
          <p className="font-instrument text-white text-lg mb-2">No education added yet</p>
          {isOwnProfile && (
            <p className="text-white font-instruemnt text-sm">Click &quot;Add Education&quot; to get started</p>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {education.map((edu) => (
            <div 
              key={edu._id} 
              className={`border-b border-gray-700/50 last:border-0 pb-6 last:pb-0 group p-4 rounded-xl transition-all ${isOwnProfile ? 'cursor-pointer hover:bg-gray-800/30' : 'cursor-default'}`}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="text-primary font-imbue text-lg font-serif mb-1">
                    {edu.school}
                  </h3>
                  <p className="font-instrument text-white font-medium ">
                    {edu.fieldOfStudy}
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-white font-instrument text-sm whitespace-nowrap mr-3">
                    {getPeriod(edu.startDate, edu.endDate)}
                  </span>
                  
                  {isOwnProfile && (
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onEdit(edu)}
                        className="cursor-pointer p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-colors"
                        title="Edit education"
                        disabled={isLoading}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(edu._id)}
                        className="cursor-pointer p-2 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors"
                        title="Delete education"
                        disabled={isLoading}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              {edu.description && (
                <p className="font-instrument text-white text-sm leading-relaxed mt-2">
                  {edu.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
