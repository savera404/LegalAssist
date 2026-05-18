"use client"
import React, { useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/lib/redux/hooks';
import { 
  addEducation, 
  updateEducation, 
  deleteEducation,
  addExperience,
  updateExperience,
  deleteExperience
} from '@/lib/redux/slices/profileSlice';
import EducationList from './EducationList';
import EducationForm from './EducationForm';
import ExperienceList from './ExperienceList';
import ExperienceForm from './ExperienceForm';

interface EducationData {
  _id?: string;
  school: string;
  fieldOfStudy: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

interface ExperienceData {
  _id?: string;
  position: string;
  organization: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

interface ExperienceEducationProps {
  isOwnProfile?: boolean;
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

const ExperienceEducation = ({ isOwnProfile = false, profile: profileProp }: ExperienceEducationProps) => {
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.profile);
  
  const [showEducationForm, setShowEducationForm] = useState(false);
  const [editingEducation, setEditingEducation] = useState<EducationData | null>(null);
  
  const [showExperienceForm, setShowExperienceForm] = useState(false);
  const [editingExperience, setEditingExperience] = useState<ExperienceData | null>(null);

  
  // ==================== Education Handlers ====================
  const handleAddEducation = () => {
    setEditingEducation(null);
    setShowEducationForm(true);
  };

  const handleEditEducation = (edu: EducationData) => {
    setEditingEducation(edu);
    setShowEducationForm(true);
  };

  const handleEducationFormSubmit = async (data: Omit<EducationData, '_id'>) => {
    try {
      if (editingEducation?._id) {
        await dispatch(updateEducation({ 
          eduId: editingEducation._id, 
          education: data 
        })).unwrap();
      } else {
        await dispatch(addEducation(data)).unwrap();
      }
      setShowEducationForm(false);
      setEditingEducation(null);
    } catch (error) {
      console.error('Error saving education:', error);
    }
  };

  const handleDeleteEducation = async (eduId: string) => {
    if (window.confirm('Are you sure you want to delete this education entry?')) {
      try {
        await dispatch(deleteEducation(eduId)).unwrap();
      } catch (error) {
        console.error('Error deleting education:', error);
      }
    }
  };

  const handleEducationFormCancel = () => {
    setShowEducationForm(false);
    setEditingEducation(null);
  };

  // ==================== Experience Handlers ====================
  const handleAddExperience = () => {
    setEditingExperience(null);
    setShowExperienceForm(true);
  };

  const handleEditExperience = (exp: ExperienceData) => {
    setEditingExperience(exp);
    setShowExperienceForm(true);
  };

  const handleExperienceFormSubmit = async (data: Omit<ExperienceData, '_id'>) => {
    try {
      if (editingExperience?._id) {
        await dispatch(updateExperience({ 
          expId: editingExperience._id, 
          experience: data 
        })).unwrap();
      } else {
        await dispatch(addExperience(data)).unwrap();
      }
      setShowExperienceForm(false);
      setEditingExperience(null);
    } catch (error) {
      console.error('Error saving experience:', error);
    }
  };

  const handleDeleteExperience = async (expId: string) => {
    if (window.confirm('Are you sure you want to delete this experience entry?')) {
      try {
        await dispatch(deleteExperience(expId)).unwrap();
      } catch (error) {
        console.error('Error deleting experience:', error);
      }
    }
  };

  const handleExperienceFormCancel = () => {
    setShowExperienceForm(false);
    setEditingExperience(null);
  };

  return (
    <div className="min-h-screen p-6 md:p-12">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Experience Section with Redux Integration */}
        <ExperienceList
          experience={profileProp?.experience || []}
          onAdd={handleAddExperience}
          onEdit={handleEditExperience}
          onDelete={handleDeleteExperience}
          isOwnProfile={isOwnProfile}
          isLoading={loading}
        />
        
        {/* Education Section with Redux Integration */}
        <EducationList
          education={profileProp?.education || []}
          onAdd={handleAddEducation}
          onEdit={handleEditEducation}
          onDelete={handleDeleteEducation}
          isOwnProfile={isOwnProfile}
          isLoading={loading}
        />

        {/* Experience Form Modal */}
        {showExperienceForm && (
          <ExperienceForm
            experience={editingExperience}
            onSubmit={handleExperienceFormSubmit}
            onCancel={handleExperienceFormCancel}
            isLoading={loading}
          />
        )}

        {/* Education Form Modal */}
        {showEducationForm && (
          <EducationForm
            education={editingEducation}
            onSubmit={handleEducationFormSubmit}
            onCancel={handleEducationFormCancel}
            isLoading={loading}
          />
        )}
      </div>
    </div>
  );
};

export default ExperienceEducation;