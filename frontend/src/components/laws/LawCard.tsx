import { Law } from "@/types/law";
import { useState } from "react";
import { LawHeader } from "./LawHeader";
import { SubClauseBlock } from "./SubClauseBlock";
import AdminOnly from "@/components/auth/AdminOnly";
import AddSubClauseModal from "@/components/laws/AddSubClauseModal";
interface LawCardProps {
  law: Law;
}

export default function LawCard({ law }: LawCardProps) {
  const [showAddSubClauseModal, setShowAddSubClauseModal] = useState(false);

  return (
    <div className="mb-10 bg-bgBlack rounded-2xl overflow-hidden shadow-lg">
      <LawHeader law={law} />

      <div className="max-h-screen overflow-y-auto p-6 space-y-6">
        {law.subClauses?.map((subClause, index) => (
          <SubClauseBlock
            key={index}
            lawId={law._id}
            subClause={subClause}
            index={index}
          />
        ))}
        {/* ✅ Add Sub-Clause Button (Admin only) */}
        <AdminOnly>
          <button
            onClick={() => setShowAddSubClauseModal(true)}
            className="cursor-pointer mt-4 bg-primary px-4 py-2 rounded text-white"
          >
            + Add Sub-Clause
          </button>
        </AdminOnly>

        {/* Modal to add sub-clause */}
        {showAddSubClauseModal && (
          <AddSubClauseModal
            lawId={law._id}
            onClose={() => setShowAddSubClauseModal(false)}
          />
        )}
      </div>
    </div>
  );
}