'use client';
import { useState } from 'react';
import React, { useEffect, useRef } from 'react';
import { Download, ArrowLeft } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useAppSelector, useAppDispatch } from '@/lib/redux/hooks';
import CaseModal from '@/components/cases/CaseModal';
import { deleteCase } from '@/lib/redux/slices/caseSlice';

export default function CaseDetailPage() {
  const dispatch = useAppDispatch();
  const [showEditModal, setShowEditModal]=useState(false);
  const { id, slug } = useParams<{ id: string; slug: string }>();
  const router = useRouter();
  
  // Get which subcategory is currently selected (controlled by sidebar)
  const selectedSubCategoryId = useAppSelector(
    (state) => state.cases.selectedSubCategoryId
  );

  // Get cases for the selected subcategory
  const cases = useAppSelector((state) => 
      selectedSubCategoryId 
        ? state.cases.casesBySubCategory[selectedSubCategoryId] || []
        : []
    );
  //caseDetail is the case object that matches the id from the URL params
  const caseDetail = cases.find((c) => c._id === id);
  
  // Get subcategory name for display
  const subCategories = useAppSelector((state) => 
    Object.values(state.subCategories.subCategoriesByCategory).flat()
  );
  const selectedSubCategory = subCategories.find(
    (sub) => sub._id === selectedSubCategoryId
  );

  // Track the subcategory ID of the current case to detect changes
  const caseSubCategoryRef = useRef<string | null>(null);
  
  // Store the subcategory ID of the current case on first load
  useEffect(() => {
    if (caseDetail && !caseSubCategoryRef.current) {
      caseSubCategoryRef.current = selectedSubCategoryId || null;
    }
  }, [caseDetail, selectedSubCategoryId]);

  // Navigate back to cases list when subcategory changes
  useEffect(() => {
    if (
      caseSubCategoryRef.current && 
      selectedSubCategoryId && 
      caseSubCategoryRef.current !== selectedSubCategoryId
    ) {
      // Subcategory has changed, navigate to the cases list page
      router.push(`/admin/cases/${slug}`);
    }
  }, [selectedSubCategoryId, slug, router]);

  if (!caseDetail) {
    return <div className="p-6 text-white">Case not found.</div>;
  }
  return (
    <div className="min-h-screen text-white">
      {/* Main Content */}
      <main className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Back Button */}
        <button
          onClick={() => router.push(`/admin/cases/${slug}`)}
          className="cursor-pointer flex items-center gap-2 text-primary hover:text-white transition-colors mb-4 group"
        >
          <ArrowLeft className=" w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-instrument">Back to Cases List</span>
        </button>
        <div className='flex justify-between items-center'>
          <h1 className="font-imbue text-3xl sm:text-4xl font-normal mb-8">Cases: {selectedSubCategory?.name || 'All'}</h1>
            {/* AdminOnly */}
            <div className="flex justify-end gap-3 ">
              <button
                onClick={() => setShowEditModal(true)}
                className="cursor-pointer text-yellow-400"
              >
                Edit
              </button>
  
              <button
                  onClick={() =>{
                    dispatch(
                      deleteCase({
                        caseId:caseDetail._id,
                        subCategoryId : selectedSubCategoryId? selectedSubCategoryId:''
                      })
                    )
                    router.push(`/admin/cases/${slug}`)
                  }
                  }
                  className="cursor-pointer text-red-500"
                >
                  Delete
                </button>
            </div>
        </div>
        {/* Case Title Section */}
        <div className="bg-gold-gradient rounded-lg p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="font-hedvig text-2xl font-bold text-white mb-2">
                {caseDetail.title}
              </h1>
              <p className="font-instrument text-blackSecondary">
                {caseDetail.description}
              </p>
            </div>
            <button className="flex items-center space-x-2  text-white py-2 underline whitespace-nowrap ml-4 hover:cursor-pointer">
              <Download className="w-4 h-4  " />
              {caseDetail.pdfUrl ? (
                <a href={caseDetail.pdfUrl} target="_blank" rel="noopener noreferrer">
                  <span className="hidden sm:inline">Download PDF</span>
                </a>
              ) : (
                <span className="hidden sm:inline">No PDF Available</span>
              )}
            </button>
          </div>
        </div>
      <div className="mb-6 bg-bgBlack rounded-lg p-4 ">
        {/* Laws Cited */}
        <div className="mb-6">
          <h2 className="font-instrument text-lg font-semibold mb-2">Laws Cited: {caseDetail.lawsCited}</h2>
        </div>

        {/* English Summary */}
        <div className="mb-8">
          <h2 className="font-instrument text-xl font-bold mb-4">English Summary:</h2>
          <div className="font-hedvig bg-bgGray rounded-lg p-6 space-y-4">
            <p className="leading-relaxed">
              {caseDetail.englishSummary}
            </p>
            <div className="pt-4 border-t border-gray-600">
              <p className="font-semibold mb-2">Result:</p>
              <p className="leading-relaxed">
                {caseDetail.englishResult}
              </p>
            </div>
          </div>
        </div>

        {/* Urdu Summary */}
        <div className="mb-8">
          <h2 className="font-instrument text-xl font-bold mb-4">Urdu Summary:</h2>
          <div className="bg-bgGray rounded-lg p-6" dir="rtl">
            <div className="space-y-4 text-right leading-loose font-urdu">
              <p>
                {caseDetail?.urduSummary}
              </p>
              <div className="pt-4 border-t border-gray-600">
                <p className="font-semibold mb-2">نتیجہ:</p>
                <p>
                  {caseDetail?.urduResult}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      </main>
      {showEditModal && selectedSubCategoryId && <CaseModal subCategoryId={selectedSubCategoryId} initialData={caseDetail} onClose={()=>setShowEditModal(false)}/>}
    </div>
  );
}