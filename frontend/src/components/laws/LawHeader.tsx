import  {Law} from "@/types/law"
import { useState } from "react";
import AdminOnly from "@/components/auth/AdminOnly";
import UpdateLawModal from "./UpdateLawModal";
import { deleteLaw } from "@/lib/redux/slices/lawSlice";
import { useAppDispatch } from "@/lib/redux/hooks";
interface LawHeaderProps {
  law: Law;
}

export function LawHeader({ law }: LawHeaderProps) {
  const dispatch= useAppDispatch();
  const [showEditModal, setShowEditModal] = useState(false);
  return (
    <div className="font-hedvig bg-gold-gradient px-6 py-3 flex justify-between items-center">
      <h2 className="text-xl font-semibold">
        {law.clauseNumber ? `Clause ${law.clauseNumber}: ` : ""}
        {law.title}
      </h2>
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
                  deleteLaw({
                    lawId:law._id
                  })
                )
              }
              className="cursor-pointer text-red-500"
            >
              Delete
            </button>
          </div>
        </AdminOnly>
        <span className="text-sm italic text-gray-100">
        {law.actName}
        </span>
      </div>
      {showEditModal && <UpdateLawModal existingLaw={law} onClose={() => setShowEditModal(false)}/>}
    </div>
  );
}