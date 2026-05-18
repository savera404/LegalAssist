import { useState } from "react";
import { ExplanationBlock } from "./ExplanationBlock";
import { LawTextBlock } from "./LawTextBlock";
import AdminOnly from "@/components/auth/AdminOnly";
import { useAppDispatch } from "@/lib/redux/hooks";
import { deleteSubClause } from "@/lib/redux/slices/lawSlice";
import AddSubClauseModal from "./AddSubClauseModal";
interface SubClauseBlockProps {
  lawId: string;
  subClause: any;
  index: number;
}

export function SubClauseBlock({ lawId, subClause, index  }: SubClauseBlockProps) {
  const dispatch = useAppDispatch();
  const [showEditModal, setShowEditModal] = useState(false);
  return (
    <div>
      <AdminOnly>
        <div className="flex justify-end gap-3 mt-3">
          <button
            onClick={() => setShowEditModal(true)}
            className="cursor-pointer text-yellow-400"
          >
            Edit
          </button>

          <button
            onClick={() =>
              dispatch(
                deleteSubClause({
                  lawId,
                  subClauseId: subClause._id,
                })
              )
            }
            className="cursor-pointer text-red-500"
          >
            Delete
          </button>
        </div>
      </AdminOnly>
      <LawTextBlock subClause={subClause} index={index} />
      {(subClause.explanationEnglish || subClause.explanationUrdu) && (
        <ExplanationBlock subClause={subClause} />
      )}

      <hr className="my-6 border-t border-primary" />
      {/*  Edit Modal */}
      {showEditModal && (
        <AddSubClauseModal
          lawId={lawId}
          existingSubClause={subClause} // 👈 pass subClause for edit
          onClose={() => setShowEditModal(false)}
        />
      )}
    </div>
  );
}