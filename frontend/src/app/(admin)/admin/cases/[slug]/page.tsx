'use client';
import { useState } from 'react';
import Link from 'next/link';
import React from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { useParams } from 'next/navigation';
import CaseModal from '@/components/cases/CaseModal';
import { Case } from '@/types/case';
import { deleteCase } from '@/lib/redux/slices/caseSlice';

export default function CasesPage() {
  const dispatch = useAppDispatch();
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingCase, setEditingCase] = useState<Case | null>(null);
  const { slug } = useParams<{ slug: string }>();
  // Get which subcategory is currently selected (controlled by sidebar)
  const selectedSubCategoryId = useAppSelector(
    (state) => state.cases.selectedSubCategoryId
  );
  
  // Get cases for the selected subcategory
  const cases = useAppSelector((state) => 
    selectedSubCategoryId 
      ? (state.cases.casesBySubCategory[selectedSubCategoryId] || []).filter(Boolean)
      : []
  );
  
  const casesLoading = useAppSelector((state) => state.cases.loading);
  
  // Get current category
  const category = useAppSelector((state) =>
    state.categories.categories?.find((c) => c.slug === slug)
  );
  
  // Get subcategory name for display
  const subCategories = useAppSelector((state) => 
    category ? state.subCategories.subCategoriesByCategory[category._id] || [] : []
  );
  const selectedSubCategory = subCategories.find(
    (sub) => sub._id === selectedSubCategoryId
  );

  if (casesLoading) {
    return (
      <div className="min-h-screen text-white flex-1 p-4 sm:p-6 lg:pb-8">
        <div className="flex items-center justify-center h-64">
          <p className="text-xl">Loading cases...</p>
        </div>
      </div>
    );
  }

  // if (!selectedSubCategoryId) {
  //   return (
  //     <div className="min-h-screen text-white flex-1 p-4 sm:p-6 lg:pb-8">
  //       <div className="flex items-center justify-center h-64">
  //         <p className="text-xl text-gray-400">Please select a subcategory from the sidebar</p>
  //       </div>
  //     </div>
  //   );
  // }

  // if (cases.length === 0) {
  //   return (

  //     <div className="min-h-screen text-white flex-1 p-4 sm:p-6 lg:pb-8">
  //       <div className="flex items-center justify-center h-64">
  //         <p className="text-xl text-gray-400">No cases found for this subcategory</p>
  //       </div>
  //     </div>
  //   );
  // }

  return (
    <div className="min-h-screen text-white flex-1 p-4 sm:p-6 lg:pb-8">
      <div className='flex justify-between items-center'>
        {selectedSubCategory?.name && <h1 className="font-imbue text-3xl sm:text-4xl font-normal mb-8">
          Cases: {selectedSubCategory.name}
        </h1>}
        {/* AdminOnly */}
         {selectedSubCategory &&  <button
            onClick={() => setShowAddModal(true)}
            className="cursor-pointer bg-primary px-4 py-2 rounded-lg text-white hover:opacity-90 transition"
          >
            + Add Case
          </button>}
      </div>

      <div className="space-y-4">
        {cases.map((caseItem) => (
          <div
            key={caseItem._id}
            className="bg-gold-gradient rounded-lg p-6 flex items-center justify-between hover:shadow-lg transition-shadow"
          >
            <div className="flex-1">
              <h2 className="font-hedvig text-2xl font-bold text-white mb-2">
                {caseItem.title}
              </h2>
              <p className="font-instrument text-blackSecondary">
                {caseItem.description}
              </p>
            </div>
            <div className='flex flex-col gap-2'>
              {/* AdminOnly */}
                <div className="flex justify-end gap-3 ">
                  <button
                    onClick={() => {
                      setShowEditModal(true)
                      setEditingCase(caseItem)
                    }}
                    className="cursor-pointer text-yellow-400"
                  >
                    Edit
                  </button>
      
                  <button
                    onClick={() =>
                      dispatch(
                        deleteCase({
                          caseId:caseItem._id,
                          subCategoryId : selectedSubCategoryId!
                        })
                      )
                    }
                    className="cursor-pointer text-red-500"
                  >
                    Delete
                  </button>
                </div>
              <Link 
                className="font-hedvig ml-4 text-white hover:text-blackSecondary font-normal underline whitespace-nowrap hover:cursor-pointer" 
                href={`/admin/cases/${slug}/case-detail/${caseItem._id}`}
              >
                View Details
              </Link>
            </div>
          </div>
        ))}
      </div>
      {showAddModal && <CaseModal subCategoryId={selectedSubCategoryId!} onClose={()=>setShowAddModal(false)}/>}
      {showEditModal && editingCase  && <CaseModal subCategoryId={selectedSubCategoryId!} initialData={editingCase} onClose={()=>{setShowEditModal(false) 
        setEditingCase(null)}}/>}
    </div>
  );
}