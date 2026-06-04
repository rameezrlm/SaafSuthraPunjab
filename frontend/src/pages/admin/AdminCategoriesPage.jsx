import React, { useEffect, useState, useMemo } from 'react';
import * as Icons from 'lucide-react';
import { 
  Tag, Plus, Trash2, Edit2, Search, Sparkles, FolderOpen, AlertCircle, Check, X,
  Cpu, Sofa, Car, Shirt, Book, Briefcase, Home, Dumbbell, Smartphone, HelpCircle
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';
import { Modal } from '../../components/ui/Modal.jsx';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

// Helper to dynamically render Lucide icons by name string
function DynamicIcon({ name, className = "h-5 w-5" }) {
  // Try exact lookup, then try capitalizing first letter
  let IconComponent = Icons[name];
  if (!IconComponent && name) {
    const normalized = name.charAt(0).toUpperCase() + name.slice(1);
    IconComponent = Icons[normalized];
  }
  
  const Component = IconComponent || HelpCircle;
  return <Component className={className} />;
}

// Predefined set of high-quality categories icons admins can select
const PRESET_ICONS = [
  { name: "Cpu", label: "Electronics" },
  { name: "Sofa", label: "Furniture" },
  { name: "Car", label: "Vehicles" },
  { name: "Shirt", label: "Fashion" },
  { name: "Book", label: "Books" },
  { name: "Briefcase", label: "Services" },
  { name: "Home", label: "Home & Kitchen" },
  { name: "Dumbbell", label: "Sports" },
  { name: "Smartphone", label: "Mobiles" },
  { name: "Tag", label: "General Tag" },
  { name: "Gift", label: "Donations/Gifts" },
  { name: "Gem", label: "Luxury Items" },
  { name: "Palette", label: "Art & Crafts" },
  { name: "Coffee", label: "Food/Dining" },
  { name: "Camera", label: "Photography" },
  { name: "Tv", label: "Appliances" },
  { name: "Heart", label: "NGOs/Social" }
];

export function AdminCategoriesPage() {
  const { admin } = useAppData();
  const { pushToast } = useToast();
  const { confirm } = useConfirm();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null); // null for Add, category object for Edit
  const [formData, setFormData] = useState({ name: '', icon: 'Tag' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await admin.categories();
      setCategories(data);
    } catch (err) {
      console.error(err);
      pushToast({ type: 'error', title: 'Fetch Failed', message: 'Could not load categories.' });
    } finally {
      setLoading(false);
    }
  };

  // Client side search filter
  const filteredCategories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return categories;
    return categories.filter(cat => 
      cat.name.toLowerCase().includes(q) || 
      cat.categoryId.toLowerCase().includes(q)
    );
  }, [categories, searchQuery]);

  const handleOpenAddModal = (initialName = '') => {
    setEditingCategory(null);
    setFormData({ name: initialName, icon: 'Tag' });
    setShowAddEditModal(true);
  };

  const handleOpenEditModal = (cat) => {
    setEditingCategory(cat);
    setFormData({ name: cat.name, icon: cat.icon || 'Tag' });
    setShowAddEditModal(true);
  };

  const handleAddEditSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      pushToast({ type: 'warning', title: 'Input Error', message: 'Category name is required.' });
      return;
    }

    try {
      setSubmitting(true);
      if (editingCategory) {
        // Edit category
        const res = await admin.updateCategory(editingCategory._id, {
          name: formData.name,
          icon: formData.icon
        });
        if (res.success) {
          pushToast({ type: 'success', title: 'Category Updated', message: `Successfully updated to "${formData.name}"` });
          setShowAddEditModal(false);
          fetchCategories();
        }
      } else {
        // Add category
        const res = await admin.createCategory({
          name: formData.name,
          icon: formData.icon
        });
        if (res.success) {
          pushToast({ type: 'success', title: 'Category Created', message: `Successfully created "${formData.name}"` });
          setShowAddEditModal(false);
          fetchCategories();
        }
      }
    } catch (err) {
      console.error(err);
      pushToast({ type: 'error', title: 'Action Failed', message: err.message || 'Operation failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (cat) => {
    const hasProducts = cat.productCount > 0;
    const confirmMessage = hasProducts 
      ? `Warning: This category currently has ${cat.productCount} active products. Deleting it may cause alignment issues for those products. Are you sure you want to delete "${cat.name}"?`
      : `Are you sure you want to delete the category "${cat.name}"? This action cannot be undone.`;

    const isConfirmed = await confirm({
      title: 'Delete Category',
      message: confirmMessage
    });

    if (!isConfirmed) return;

    try {
      setLoading(true);
      const res = await admin.deleteCategory(cat._id);
      if (res.success) {
        pushToast({ type: 'success', title: 'Category Deleted', message: `Successfully removed category "${cat.name}".` });
        fetchCategories();
      }
    } catch (err) {
      console.error(err);
      pushToast({ type: 'error', title: 'Delete Failed', message: 'Failed to delete category.' });
      setLoading(false);
    }
  };

  if (loading && categories.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-28 w-full rounded-lg bg-white border border-[#e8e8e8] animate-pulse" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-32 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header and overview */}
      <header className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-bold tracking-tight text-xl text-[#002f34] flex items-center gap-2">
            <Tag className="h-5 w-5 text-[#23b26d]" /> Manage Categories
          </h1>
          <p className="mt-1 text-sm text-[#6e6e6e]">
            Create, update, and monitor product categories on Relife. Drag & drop preset icons to customize categories.
          </p>
        </div>
        <button
          onClick={() => handleOpenAddModal('')}
          className="h-10 px-5 rounded-md bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold flex items-center justify-center gap-2 shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition duration-200"
        >
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </header>

      {/* Search Bar at the Top */}
      <div className="relative rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.02)] p-4 flex items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories by name, slug or identifier..."
            className="w-full h-11 pl-10 pr-4 rounded-md border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20 transition text-[#002f34]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
        <div className="hidden sm:block ml-4 text-xs font-bold text-[#999] shrink-0">
          {filteredCategories.length} matching of {categories.length} total
        </div>
      </div>

      {/* Grid List */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCategories.map((cat) => (
          <div 
            key={cat._id} 
            className="group relative rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition duration-200 p-5 flex flex-col justify-between overflow-hidden animate-fadeIn"
          >
            {/* Top decorative gradient border */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 opacity-0 group-hover:opacity-100 transition duration-300" />
            
            <div className="flex gap-4 items-start">
              {/* Category Icon */}
              <div className="h-12 w-12 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#23b26d] shrink-0 shadow-sm group-hover:scale-110 transition duration-300">
                <DynamicIcon name={cat.icon} className="h-5 w-5 stroke-[2.2]" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-[#002f34] text-base group-hover:text-[#23b26d] transition duration-200 truncate">
                  {cat.name}
                </h3>
                <span className="inline-block mt-0.5 text-[11px] font-mono text-[#999] truncate bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded uppercase">
                  {cat.categoryId}
                </span>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
              {/* Products Listed Counter */}
              <div className="flex items-center gap-1.5">
                <span className={cx(
                  "px-2.5 py-1 rounded-full text-xs font-black",
                  cat.productCount > 0 
                    ? "bg-[#f0fdf7] text-[#23b26d] border border-emerald-100" 
                    : "bg-slate-50 text-slate-400 border border-slate-200/50"
                )}>
                  {cat.productCount} {cat.productCount === 1 ? 'Product' : 'Products'}
                </span>
              </div>

              {/* CRUD Actions */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleOpenEditModal(cat)}
                  className="h-8 w-8 rounded-md bg-white border border-[#e8e8e8] flex items-center justify-center hover:bg-[#23b26d] hover:text-white transition duration-200"
                  title="Edit Category"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat)}
                  className="h-8 w-8 rounded-md bg-white border border-rose-100 text-rose-600 flex items-center justify-center hover:bg-rose-600 hover:text-white hover:border-rose-600 transition duration-200"
                  title="Delete Category"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State when category is not found in search */}
      {filteredCategories.length === 0 && !loading && (
        <div className="py-16 px-6 text-center bg-white rounded-lg border border-dashed border-slate-200 shadow-sm animate-fadeIn">
          <div className="mx-auto h-16 w-16 rounded-full bg-rose-50 border border-rose-100 text-rose-500 flex items-center justify-center mb-4">
            <AlertCircle className="h-8 w-8 stroke-[1.5]" />
          </div>
          <h2 className="text-xl font-bold text-[#002f34]">Category isn't available</h2>
          <p className="mt-2 text-sm text-[#6e6e6e] max-w-md mx-auto">
            We couldn't find any category matching <span className="font-semibold text-rose-600">"{searchQuery}"</span>. Add it now to make it available for listing products.
          </p>
          <button
            type="button"
            onClick={() => handleOpenAddModal(searchQuery)}
            className="mt-6 h-11 px-6 rounded-md bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold inline-flex items-center gap-2 shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition duration-200"
          >
            <Plus className="h-4 w-4" /> Create Category "{searchQuery}"
          </button>
        </div>
      )}

      {/* Slide-in Add / Edit Modal */}
      {showAddEditModal && (
        <Modal 
          open={showAddEditModal} 
          onClose={() => setShowAddEditModal(false)}
          title={editingCategory ? "Edit Category Details" : "Create New Category"}
        >
          <form onSubmit={handleAddEditSubmit} className="space-y-5 py-2">
            <div>
              <label className="block text-xs font-bold text-[#444] uppercase tracking-wider mb-1.5">
                Category Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full h-11 px-4 rounded-md border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20 transition text-[#002f34]"
                placeholder="e.g. Health & Care, Home Decor"
                required
                maxLength={40}
              />
              {!editingCategory && formData.name.trim() && (
                <div className="mt-1.5 text-xs text-[#888] font-mono">
                  Slug ID will be generated as: <span className="text-emerald-600 font-bold">cat_{formData.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_")}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#444] uppercase tracking-wider mb-2">
                Select Visual Icon
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-56 overflow-y-auto p-1.5 border border-[#e8e8e8] rounded-md bg-slate-50">
                {PRESET_ICONS.map((preset) => {
                  const isSelected = formData.icon === preset.name;
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => setFormData({ ...formData, icon: preset.name })}
                      className={cx(
                        "h-12 rounded-md border flex flex-col items-center justify-center gap-1 transition duration-150 relative",
                        isSelected 
                          ? "border-[#23b26d] bg-emerald-50 text-[#23b26d] shadow-sm font-bold scale-105" 
                          : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50"
                      )}
                      title={preset.label}
                    >
                      <DynamicIcon name={preset.name} className="h-4.5 w-4.5" />
                      <span className="text-[9px] font-medium truncate max-w-[90%]">{preset.name}</span>
                      {isSelected && (
                        <div className="absolute -top-1 -right-1 h-4 w-4 bg-[#23b26d] rounded-full border border-white flex items-center justify-center text-white">
                          <Check className="h-2 w-2 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#444] uppercase tracking-wider mb-1.5">
                Or Type Custom Lucide Icon Name
              </label>
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={formData.icon}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  className="flex-1 h-11 px-4 rounded-md border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20 transition text-[#002f34]"
                  placeholder="e.g. Gift, Camera, ShoppingBag, Trash, Leaf"
                />
                <div className="h-11 w-11 border border-[#e8e8e8] bg-slate-50 rounded-md flex items-center justify-center text-[#23b26d] shrink-0 shadow-sm" title="Live Preview of Custom Icon">
                  <DynamicIcon name={formData.icon} className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-1 text-[10px] text-slate-400 font-semibold">
                You can enter any valid <a href="https://lucide.dev/icons" target="_blank" rel="noopener noreferrer" className="text-emerald-600 underline">Lucide icon name</a> (camelCase or PascalCase).
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 h-11 rounded-md bg-[#23b26d] hover:bg-[#1a9058] disabled:opacity-50 text-white font-bold transition flex items-center justify-center gap-2 shadow-sm"
              >
                {submitting ? 'Processing...' : (editingCategory ? 'Save Changes' : 'Create Category')}
              </button>
              <button
                type="button"
                onClick={() => setShowAddEditModal(false)}
                className="flex-1 h-11 rounded-md bg-white border border-[#e8e8e8] text-[#444] font-bold hover:bg-[#fafafa] transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
