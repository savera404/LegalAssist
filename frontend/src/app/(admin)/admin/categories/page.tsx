"use client";

import { useState, useEffect } from "react";
import { Grid3x3, Book, ChevronDown, Plus, Edit2, Trash2 } from 'lucide-react';
import { StatCard } from "@/components/admin/common/Statcard";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { fetchCategories, createCategory, updateCategory, deleteCategory } from "@/lib/redux/slices/categorySlice";
import { fetchSubCategories, setEmptySubCategories, createSubCategory, updateSubCategory, deleteSubCategory } from "@/lib/redux/slices/subCategorySlice";

// ── Types ──────────────────────────────────────────────────────────────────
interface SubCategory {
  id: string;
  name: string;
  description?: string;
}

interface Category {
  id: string;
  name: string;
  description?: string;
  subCategories: SubCategory[];
}


// ── Accordion Row ─────────────────────────────────────────────────────────
function CategoryRow({
  category,
  onEdit,
  onDelete,
  onEditSub,
  onDeleteSub,
}: {
  category: Category;
  onEdit: (cat: Category) => void;
  onDelete: (cat: Category) => void;
  onEditSub: (sub: any) => void;
  onDeleteSub: (sub: any) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`border-b border-stone-100 last:border-0 transition-colors ${
        open ? "bg-stone-50/60" : "hover:bg-stone-50/40"
      }`}
    >
      <div className="flex items-center justify-between px-6 py-4">
        <button
          onClick={() => setOpen(!open)}
          className="flex-1 flex items-center justify-between text-left group"
        >
          <div className="flex items-center gap-3">
            <span
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                open ? "bg-stone-800" : "bg-stone-300 group-hover:bg-stone-500"
              }`}
            />
            <span className="text-sm font-medium text-stone-700 tracking-tight">
              {category.name}
            </span>
            <span className="text-xs text-stone-400 font-normal">
              {category.subCategories.length} subcategories
            </span>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-stone-400 transition-transform duration-300 ${
              open ? "rotate-180 text-stone-600" : ""
            }`}
          />
        </button>
        <div className="flex items-center gap-1 ml-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(category);
            }}
            className="p-1 hover:bg-stone-200 rounded transition-colors"
            title="Edit category"
          >
            <Edit2 className="w-4 h-4 text-stone-400" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(category);
            }}
            className="p-1 hover:bg-red-100 rounded transition-colors"
            title="Delete category"
          >
            <Trash2 className="w-4 h-4 text-red-400" />
          </button>
        </div>
      </div>

      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          open ? "max-h-96" : "max-h-0"
        }`}
      >
        <div className="px-6 pb-4 grid grid-cols-1 gap-2">
          {category.subCategories.map((sub) => (
            <div
              key={sub.id}
              className="flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-stone-100 text-xs text-stone-500 hover:text-stone-700 hover:border-stone-200 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-stone-300 flex-shrink-0" />
                <span>{sub.name}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditSub(sub);
                  }}
                  className="p-0.5 hover:bg-stone-200 rounded transition-colors"
                  title="Edit subcategory"
                >
                  <Edit2 className="w-3 h-3 text-stone-400" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSub(sub);
                  }}
                  className="p-0.5 hover:bg-red-100 rounded transition-colors"
                  title="Delete subcategory"
                >
                  <Trash2 className="w-3 h-3 text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}





// ── Page ───────────────────────────────────────────────────────────────────
export default function CategoriesPage() {
  const dispatch = useAppDispatch();
  const catState = useAppSelector((s) => s.categories);
  const subState = useAppSelector((s) => s.subCategories);

  // add category form state
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  // add subcategory form state
  const [addingSub, setAddingSub] = useState(false);
  const [subName, setSubName] = useState("");
  const [subDesc, setSubDesc] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  // edit category state
  const [editing, setEditing] = useState(false);
  const [editId, setEditId] = useState("");
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  // delete category state
  const [deleting, setDeleting] = useState(false);
  const [deleteId, setDeleteId] = useState("");
  const [deleteName, setDeleteName] = useState("");

  // edit subcategory state
  const [editingSub, setEditingSub] = useState(false);
  const [editSubId, setEditSubId] = useState("");
  const [editSubName, setEditSubName] = useState("");
  const [editSubDesc, setEditSubDesc] = useState("");

  // delete subcategory state
  const [deletingSub, setDeletingSub] = useState(false);
  const [deleteSubId, setDeleteSubId] = useState("");
  const [deleteSubName, setDeleteSubName] = useState("");

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const result = await dispatch(createCategory({ name: newName.trim(), description: newDesc.trim() }));
    // set empty subcategories for the new category
    if (result.payload) {
      dispatch(setEmptySubCategories((result.payload as any)._id));
    }
    // reset
    setNewName("");
    setNewDesc("");
    setAdding(false);
  };

  const handleCreateSub = async () => {
    if (!subName.trim() || !selectedCategoryId) return;
    await dispatch(createSubCategory({ categoryId: selectedCategoryId, name: subName.trim(), description: subDesc.trim() }));
    // reset
    setSubName("");
    setSubDesc("");
    setSelectedCategoryId("");
    setAddingSub(false);
  };

  const handleEditOpen = (cat: Category) => {
    setEditId(cat.id);
    setEditName(cat.name);
    setEditDesc(cat.description || "");
    setEditing(true);
  };

  const handleEditSave = async () => {
    if (!editName.trim()) return;
    await dispatch(updateCategory({ id: editId, name: editName.trim(), description: editDesc.trim() }));
    setEditing(false);
    setEditId("");
    setEditName("");
    setEditDesc("");
  };

  const handleDeleteOpen = (cat: Category) => {
    setDeleteId(cat.id);
    setDeleteName(cat.name);
    setDeleting(true);
  };

  const handleDeleteConfirm = async () => {
    await dispatch(deleteCategory(deleteId));
    setDeleting(false);
    setDeleteId("");
    setDeleteName("");
  };

  const handleEditSubOpen = (sub: any) => {
    setEditSubId(sub.id);
    setEditSubName(sub.name);
    setEditSubDesc(sub.description || "");
    setEditingSub(true);
  };

  const handleEditSubSave = async () => {
    if (!editSubName.trim()) return;
    await dispatch(updateSubCategory({ id: editSubId, name: editSubName.trim(), description: editSubDesc.trim() }));
    setEditingSub(false);
    setEditSubId("");
    setEditSubName("");
    setEditSubDesc("");
  };

  const handleDeleteSubOpen = (sub: any) => {
    setDeleteSubId(sub.id);
    setDeleteSubName(sub.name);
    setDeletingSub(true);
  };

  const handleDeleteSubConfirm = async () => {
    await dispatch(deleteSubCategory(deleteSubId));
    setDeletingSub(false);
    setDeleteSubId("");
    setDeleteSubName("");
  };

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    if (!catState.categories) return;
    catState.categories.forEach((c) => {
      dispatch(fetchSubCategories(c._id));
    });
  }, [dispatch, catState.categories]);

  const categories: Category[] = (catState.categories ?? []).map((c: any) => ({
    id: c._id,
    name: c.name,
    description: c.description,
    subCategories: (subState.subCategoriesByCategory[c._id] ?? []).map((s: any) => ({ id: s._id, name: s.name, description: s.description })),
  }));

  console.log(categories);

  // only show loading on initial fetch, not during create
  const initialLoading = catState.loading && catState.categories === null;
  const totalSubCategories = categories.reduce((acc, c) => acc + c.subCategories.length, 0);

  return (
    <div className="min-h-screen bg-stone-50/50 font-sans  mt-4 lg:mt-16">
      {/* Main */}
      <main className="flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-8 py-5 bg-white border-b border-stone-100">
          <div>
            <h1 className="text-lg font-semibold text-stone-900 tracking-tight">Categories</h1>
            <p className="text-xs text-stone-400 mt-0.5">Manage legal categories and subcategories</p>
          </div>
        </header>

        {/* add category modal */}
        {adding && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">New Category</h3>
              <input
                type="text"
                placeholder="Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full mb-2 px-3 py-2 border rounded"
              />
              <textarea
                placeholder="Description (optional)"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full mb-4 px-3 py-2 border rounded"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={handleCreate}
                  disabled={catState.loading}
                  className="px-4 py-2 bg-stone-900 text-white rounded disabled:opacity-50"
                >
                  Create
                </button>
                <button
                  onClick={() => setAdding(false)}
                  className="px-4 py-2 bg-stone-200 rounded"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* add subcategory modal */}
        {addingSub && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">New Sub-category</h3>
              <select
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                className="w-full mb-2 px-3 py-2 border rounded"
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Name"
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                className="w-full mb-2 px-3 py-2 border rounded"
              />
              <textarea
                placeholder="Description (optional)"
                value={subDesc}
                onChange={(e) => setSubDesc(e.target.value)}
                className="w-full mb-4 px-3 py-2 border rounded"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={handleCreateSub}
                  disabled={subState.loading || !selectedCategoryId}
                  className="px-4 py-2 bg-stone-900 text-white rounded disabled:opacity-50"
                >
                  Create
                </button>
                <button
                  onClick={() => setAddingSub(false)}
                  className="px-4 py-2 bg-stone-200 rounded"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 p-8 space-y-6">
          {/* Stat Cards */}
          <div className="grid grid-cols-2 gap-4 max-w-lg">
            <StatCard
              icon={<Grid3x3 className="w-5 h-5" />}
              label="Total Categories"
              value={categories.length}
            />
            <StatCard
              icon={<Book className="w-5 h-5" />}
              label="Subcategories"
              value={totalSubCategories}
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setAdding(true)}
              className="cursor-pointer flex items-center gap-2 px-4 py-2.5 bg-stone-900 text-white text-sm font-medium rounded-xl hover:bg-stone-700 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Category
            </button>
            <button
              onClick={() => setAddingSub(true)}
              className="cursor-pointer flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-200 text-stone-600 text-sm font-medium rounded-xl hover:border-stone-300 hover:text-stone-800 transition-colors"
            >
              <Plus className="cursor-pointer w-3.5 h-3.5" />
              Add Sub-category
            </button>
          </div>

          {/* Category List */}
          <div className="bg-white border border-stone-100 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h2 className="text-sm font-medium text-stone-700">All Categories</h2>
              <span className="text-xs text-stone-400 bg-stone-50 px-2.5 py-1 rounded-full border border-stone-100">
                {categories.length} total
              </span>
            </div>

            <div className="divide-y divide-stone-100">
              {initialLoading ? (
                <div className="p-6 text-sm text-stone-500">Loading categories...</div>
              ) : (
                categories.map((category) => (
                  <CategoryRow
                    key={category.id}
                    category={category}
                    onEdit={handleEditOpen}
                    onDelete={handleDeleteOpen}
                    onEditSub={handleEditSubOpen}
                    onDeleteSub={handleDeleteSubOpen}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      {/* edit category modal */}
      {editing && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Category</h3>
            <input
              type="text"
              placeholder="Name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full mb-2 px-3 py-2 border rounded"
            />
            <textarea
              placeholder="Description (optional)"
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full mb-4 px-3 py-2 border rounded"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={handleEditSave}
                disabled={catState.loading}
                className="px-4 py-2 bg-stone-900 text-white rounded disabled:opacity-50"
              >
                Save
              </button>
              <button
                onClick={() => setEditing(false)}
                className="px-4 py-2 bg-stone-200 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* delete category modal */}
      {deleting && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Delete Category?</h3>
            <p className="text-sm text-stone-600 mb-6">
              Are you sure you want to delete <strong>{deleteName}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={handleDeleteConfirm}
                disabled={catState.loading}
                className="px-4 py-2 bg-red-500 text-white rounded disabled:opacity-50"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleting(false)}
                className="px-4 py-2 bg-stone-200 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* edit subcategory modal */}
      {editingSub && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Sub-category</h3>
            <input
              type="text"
              placeholder="Name"
              value={editSubName}
              onChange={(e) => setEditSubName(e.target.value)}
              className="w-full mb-2 px-3 py-2 border rounded"
            />
            <textarea
              placeholder="Description (optional)"
              value={editSubDesc}
              onChange={(e) => setEditSubDesc(e.target.value)}
              className="w-full mb-4 px-3 py-2 border rounded"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={handleEditSubSave}
                disabled={subState.loading}
                className="px-4 py-2 bg-stone-900 text-white rounded disabled:opacity-50"
              >
                Save
              </button>
              <button
                onClick={() => setEditingSub(false)}
                className="px-4 py-2 bg-stone-200 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* delete subcategory modal */}
      {deletingSub && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Delete Sub-category?</h3>
            <p className="text-sm text-stone-600 mb-6">
              Are you sure you want to delete <strong>{deleteSubName}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={handleDeleteSubConfirm}
                disabled={subState.loading}
                className="px-4 py-2 bg-red-500 text-white rounded disabled:opacity-50"
              >
                Delete
              </button>
              <button
                onClick={() => setDeletingSub(false)}
                className="px-4 py-2 bg-stone-200 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}