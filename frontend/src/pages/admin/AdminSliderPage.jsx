import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Plus, Trash2, Upload } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function AdminSliderPage() {
  const { admin } = useAppData();
  const { pushToast } = useToast();
  const { confirm } = useConfirm();
  const [loading, setLoading] = useState(true);
  const [sliders, setSliders] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newSlider, setNewSlider] = useState({ title: '', subtitle: '', image: '' });
  const [uploading, setUploading] = useState(false);
  const [currentTab, setCurrentTab] = useState('home'); // 'home' | 'banner'

  useEffect(() => {
    fetchSliders();
  }, []);

  const fetchSliders = async () => {
    try {
      setLoading(true);
      const data = await admin.getSliders();
      setSliders(data);
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: 'Failed to fetch sliders' });
    } finally {
      setLoading(false);
    }
  };

  const filteredSliders = sliders.filter(s => s.type === currentTab);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewSlider({ ...newSlider, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSlider = async (e) => {
    e.preventDefault();
    if (!newSlider.image) {
      pushToast({ type: 'error', title: 'Error', message: 'Image is required' });
      return;
    }

    try {
      setUploading(true);
      await admin.createSlider({ ...newSlider, type: currentTab });
      pushToast({ type: 'success', title: 'Success', message: `${currentTab === 'home' ? 'Slider' : 'Banner'} added successfully` });
      setShowAdd(false);
      setNewSlider({ title: '', subtitle: '', image: '' });
      fetchSliders();
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: err.message || 'Failed to add' });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteSlider = async (id) => {
    const isConfirmed = await confirm({
      title: 'Delete Slider/Banner',
      message: 'Are you sure you want to delete this slider? This action cannot be undone.'
    });
    if (!isConfirmed) return;
    try {
      await admin.deleteSlider(id);
      pushToast({ type: 'success', title: 'Success', message: 'Slider deleted successfully' });
      fetchSliders();
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: 'Failed to delete slider' });
    }
  };

  if (loading && sliders.length === 0) return <Skeleton className="h-[520px] w-full" />;

  return (
    <div className="space-y-6">
      <header className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6 flex justify-between items-center">
        <div>
          <h1 className="font-bold tracking-tight text-xl">
            {currentTab === 'home' ? 'Manage Homepage Sliders' : 'Manage Product Details Banners'}
          </h1>
          <p className="mt-1 text-sm text-[#6e6e6e]">
            {currentTab === 'home' 
              ? 'Upload and manage images for the homepage hero section.' 
              : 'Upload and manage the premium banner shown on product details pages.'}
          </p>
        </div>
        <div className="flex items-center gap-3">
           <div className="px-3 py-1 bg-[#f5f5f5] rounded-full text-xs font-bold text-[#6e6e6e]">
             {filteredSliders.length} Total
           </div>
           <button
             onClick={() => setShowAdd(!showAdd)}
             className="h-10 px-4 rounded-md bg-emerald-600 text-white font-bold flex items-center gap-2 hover:bg-emerald-700 transition"
           >
             <Plus className="h-4 w-4" />
             Add {currentTab === 'home' ? 'Slider' : 'Banner'}
           </button>
        </div>
      </header>

      <div className="flex gap-2 p-1.5 bg-[#f5f5f5] rounded-md w-fit">
        <button
          onClick={() => { setCurrentTab('home'); setShowAdd(false); }}
          className={cx(
            "px-6 py-2 rounded-xl text-sm font-bold transition",
            currentTab === 'home' ? "bg-white text-[#23b26d] shadow-sm" : "text-[#999] hover:text-[#444]"
          )}
        >
          Homepage Sliders
        </button>
        <button
          onClick={() => { setCurrentTab('banner'); setShowAdd(false); }}
          className={cx(
            "px-6 py-2 rounded-xl text-sm font-bold transition",
            currentTab === 'banner' ? "bg-white text-[#23b26d] shadow-sm" : "text-[#999] hover:text-[#444]"
          )}
        >
          Product Details Banners
        </button>
      </div>

      {showAdd && (
        <section className="rounded-lg border border-[#e8e8e8] bg-[#f0fdf7]/30 p-6 animate-fadeIn">
          <form onSubmit={handleAddSlider} className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#444] mb-1">
                  {currentTab === 'home' ? 'Slider' : 'Banner'} Title (Optional)
                </label>
                <input
                  type="text"
                  value={newSlider.title}
                  onChange={(e) => setNewSlider({ ...newSlider, title: e.target.value })}
                  className="w-full h-11 rounded-xl border border-[#e8e8e8] px-4 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  placeholder={currentTab === 'home' ? "e.g. Premium Collections" : "e.g. Special Offer"}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#444] mb-1">Subtitle</label>
                <input
                  type="text"
                  value={newSlider.subtitle}
                  onChange={(e) => setNewSlider({ ...newSlider, subtitle: e.target.value })}
                  className="w-full h-11 rounded-xl border border-[#e8e8e8] px-4 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  placeholder="e.g. Discover the best deals today"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 h-11 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 disabled:opacity-50 transition"
                >
                  {uploading ? 'Uploading...' : `Save ${currentTab === 'home' ? 'Slider' : 'Banner'}`}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="flex-1 h-11 rounded-xl bg-white border border-[#e8e8e8] text-[#444] font-bold hover:bg-[#fafafa] transition"
                >
                  Cancel
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-[#444] mb-1">
                {currentTab === 'home' ? 'Slider' : 'Banner'} Image *
              </label>
              <div className="relative group aspect-[16/6] rounded-md border-2 border-dashed border-slate-300 bg-white overflow-hidden flex flex-col items-center justify-center transition hover:border-emerald-400">
                {newSlider.image ? (
                  <>
                    <img src={newSlider.image} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setNewSlider({ ...newSlider, image: '' })}
                      className="absolute top-2 right-2 h-8 w-8 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg transform scale-0 group-hover:scale-100 transition"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <label className="cursor-pointer flex flex-col items-center">
                    <Upload className="h-8 w-8 text-[#bbb] mb-2" />
                    <span className="text-xs font-bold text-[#999]">
                      Click to upload ({currentTab === 'home' ? '1600x600' : '800x80'} recommended)
                    </span>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </label>
                )}
              </div>
            </div>
          </form>
        </section>
      )}

      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSliders.map((s) => (
          <div key={s._id} className="group relative rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden animate-fadeIn">
            <div className="aspect-[16/9] overflow-hidden relative">
              <img src={s.image.url} alt={s.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              <div className={cx(
                "absolute top-3 left-3 px-2 py-1 rounded-lg text-[10px] font-black uppercase shadow-sm ring-1 ring-white/20",
                s.active ? "bg-[#f0fdf7]0 text-white" : "bg-[#fafafa]0 text-white"
              )}>
                {s.active ? "Active" : "Inactive"}
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-[#002f34] truncate">{s.title}</h3>
              <p className="text-xs text-[#999] truncate mt-1">{s.subtitle || 'No subtitle'}</p>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={async () => {
                    try {
                      await admin.updateSliderStatus(s._id, !s.active);
                      fetchSliders();
                      pushToast({ type: 'success', title: 'Status Updated', message: `Slider is now ${!s.active ? 'active' : 'inactive'}` });
                    } catch (err) {
                      pushToast({ type: 'error', title: 'Error', message: 'Failed to update status' });
                    }
                  }}
                  className={cx(
                    "flex-1 h-9 rounded-xl border text-xs font-bold transition",
                    s.active ? "border-[#e8e8e8] bg-white text-[#444] hover:bg-[#fafafa]" : "border-[#e8e8e8] bg-[#f0fdf7] text-[#23b26d] hover:bg-[#e0faf0]"
                  )}
                >
                  {s.active ? "Deactivate" : "Activate"}
                </button>
                <button
                  onClick={() => handleDeleteSlider(s._id)}
                  className="h-9 w-9 rounded-xl border border-rose-100 bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {sliders.length === 0 && !loading && (
          <div className="col-span-full py-20 text-center bg-[#fafafa] rounded-lg border border-dashed border-slate-300">
            <ImageIcon className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-[#999] font-medium">No sliders found. Add one to get started!</p>
          </div>
        )}
      </section>
    </div>
  );
}
