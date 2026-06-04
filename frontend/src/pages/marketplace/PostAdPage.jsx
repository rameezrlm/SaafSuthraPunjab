import React, { useMemo, useRef, useState, useEffect } from 'react';
import { CheckCircle2, CloudUpload, Eye, Image as ImageIcon, MapPin, Package, ShieldAlert, Tag, Trash2, Sparkles, ChevronDown, Check, CreditCard, X } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';
import { validatePhone, validateAdDetails } from '../../utils/validators.js';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { apiClient } from '../../utils/apiClient';
import { useLocation, useNavigate } from 'react-router-dom';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

function dataURLtoFile(dataurl, filename) {
  var arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1],
      bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
  while(n--){
      u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, {type:mime});
}

const compressImage = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1200;
        const MAX_HEIGHT = 1200;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        // Compress to JPEG with 0.7 quality
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (error) => reject(error);
  });
};

function CustomDropdown({ value, onChange, options, placeholder = "Select category", hasError, allowEmpty = true }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = options.find(opt => opt.id === value);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative mt-1" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cx(
          "w-full h-11 rounded-md border bg-white px-3 text-sm font-semibold flex items-center justify-between shadow-[0_2px_8_rgba(0,0,0,0.02)] focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20 hover:bg-[#fafafa] transition duration-200 text-[#002f34]",
          isOpen ? "border-[#e8e8e8]0 ring-2 ring-emerald-400/20" : (hasError ? "border-rose-300 bg-rose-50/20" : "border-[#e8e8e8]")
        )}
      >
        <span className={cx(selectedOption ? "text-[#002f34] font-bold" : "text-[#bbb] font-medium")}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className={cx("h-4 w-4 text-[#999] transition-transform duration-300", isOpen ? "rotate-180 text-[#23b26d]" : "")} />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 w-full bg-white  border border-[#f0f0f0] rounded-md shadow-[0_4px_16px_rgba(0,0,0,0.12)] max-h-60 overflow-y-auto py-1 scrollbar-thin transition-all duration-200">
          {allowEmpty && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setIsOpen(false);
              }}
              className={cx(
                "w-full px-4 py-2.5 text-left text-sm font-semibold flex items-center justify-between transition-all duration-150",
                value === "" ? "text-[#23b26d] bg-[#f0fdf7]" : "text-[#444] hover:bg-[#fafafa] hover:text-[#002f34]"
              )}
            >
              <span>{placeholder}</span>
              {value === "" && <Check className="h-4 w-4 text-[#23b26d]" strokeWidth={2.5} />}
            </button>
          )}
          {options.map((opt, idx) => {
            const isSelected = opt.id === value;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onChange(opt.id);
                  setIsOpen(false);
                }}
                className={cx(
                  "w-full px-4 py-2.5 text-left text-sm font-semibold flex items-center justify-between transition-all duration-150",
                  (idx === 0 && !allowEmpty) ? "" : "border-t border-slate-50/50",
                  isSelected ? "text-[#23b26d] bg-[#f0fdf7]" : "text-[#444] hover:bg-[#fafafa] hover:text-[#002f34]"
                )}
              >
                <span>{opt.label}</span>
                {isSelected && <Check className="h-4 w-4 text-[#23b26d]" strokeWidth={2.5} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const steps = [
  { id: 'type', label: 'Sale / Donate' },
  { id: 'details_media', label: 'Photos & Details' },
  { id: 'contact', label: 'Contact' },
  { id: 'preview', label: 'Preview' },
];

const conditionOptions = [
  { id: 'New', label: 'New' },
  { id: 'Used - Like New', label: 'Used - Like New' },
  { id: 'Used - Good', label: 'Used - Good' },
  { id: 'Used - Fair', label: 'Used - Fair' },
  { id: 'Refurbished', label: 'Refurbished' },
];

const currencyOptions = [
  { id: 'PKR', label: 'PKR' },
];

export function PostAdPage() {
  const { pushToast } = useToast();
  const { user: userSvc, catalog } = useAppData();
  const categoryOptions = useMemo(() => {
    return catalog.getCategories().map(c => ({ id: c.id, label: c.label }));
  }, [catalog]);
  const { role, user: authUser } = useAuth();
  const [step, setStep] = useState(0);
  const [openPreview, setOpenPreview] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [draftImages, setDraftImages] = useState([]);
  const inputRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const editMode = location.state?.editMode || false;
  const editAd = location.state?.ad || null;

  const [beautifying, setBeautifying] = useState(false);
  const [analyzingImage, setAnalyzingImage] = useState(false);

  const handleBeautifyDescription = async () => {
    const textToImprove = form.description.trim();
    if (!textToImprove) {
      pushToast({ type: 'warning', title: 'Empty Description', message: 'Please write a description first so that the AI can improve it.' });
      return;
    }
    if (textToImprove.length < 5) {
      pushToast({ type: 'warning', title: 'Too Short', message: 'Please write at least a few words so the AI has context to improve.' });
      return;
    }

    setBeautifying(true);
    try {
      const response = await apiClient.post('/chat/beautify-description', { text: textToImprove });
      if (response && response.success) {
        setForm(f => ({ ...f, description: response.improved }));
        pushToast({ type: 'success', title: 'Improved', message: 'Description successfully beautified by AI!' });
      } else {
        throw new Error('Invalid response from AI service');
      }
    } catch (error) {
      console.error('Error improving description:', error);
      pushToast({ type: 'error', title: 'AI Error', message: 'Could not beautify description right now. Please try again.' });
    } finally {
      setBeautifying(false);
    }
  };

  const _params = new URLSearchParams(location.search);
  const _urlType = _params.get('type');
  const _urlNgo = _params.get('ngo') || '';
  const _urlRequestTitle = _params.get('requestTitle') || '';

  const [form, setForm] = useState({
    mode: (editAd?.mode === 'sell' ? 'sale' : editAd?.mode) || (_urlType === 'donate' ? 'donate' : 'sale'), // sale | donate
    title: editAd?.title || _urlRequestTitle,
    categoryId: editAd?.categoryId || '',
    price: editAd?.price || '',
    currency: editAd?.currency || 'PKR',
    condition: editAd?.condition || 'Used - Good',
    description: editAd?.description || (_urlRequestTitle ? `Donating in response to NGO urgent request: "${_urlRequestTitle}"` : ''),
    location: editAd?.location || '',
    contactName: editAd?.seller?.name || '',
    contactPhone: editAd?.seller?.phone || '',
    designatedNgo: editAd?.designatedNgo || _urlNgo,
    isPremium: editAd?.isPremium || false,
  });
  const [existingImages, setExistingImages] = useState(editAd?.images || []);
  const [removedImages, setRemovedImages] = useState([]);
  const [touched, setTouched] = useState({});
  const [files, setFiles] = useState([]);

  const [loadingAd, setLoadingAd] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editMode && editAd?.id) {
      setLoadingAd(true);
      apiClient.get(`/product/products/${editAd.id}`)
        .then(res => {
          if (res.success && res.product) {
            const p = res.product;
            setForm({
              mode: (p.listingType === 'sell' ? 'sale' : p.listingType) || 'sale',
              title: p.title || '',
              categoryId: p.mainCategory || '',
              price: p.price || '',
              currency: p.currency || 'PKR',
              condition: p.condition ? (['New', 'Refurbished'].includes(p.condition) ? p.condition : (p.condition.startsWith('Used - ') ? p.condition : `Used - ${p.condition}`)) : 'Used - Good',
              description: p.description || '',
              location: p.location ? (p.location.city || p.location) : '',
              contactName: p.seller?.name || authUser?.name || '',
              contactPhone: p.seller?.phone || authUser?.phone || '',
              isPremium: p.isPremium || false,
            });
            if (p.images) {
              setExistingImages(p.images.map(img => img.url || img));
            }
          }
        })
        .catch(err => {
          console.error("Failed to fetch full ad for editing", err);
          pushToast({ type: 'error', title: 'Loading Failed', message: 'Could not load full listing details.' });
        })
        .finally(() => setLoadingAd(false));
    }
  }, [editMode, editAd, authUser]);

  useEffect(() => {
    if (!editMode && authUser?.name) {
      setForm(prev => ({
        ...prev,
        contactName: authUser.name,
        contactPhone: authUser.phone || ''
      }));
    }
  }, [authUser]);

  useEffect(() => {
    if (!editMode) {
      const typeParam = new URLSearchParams(location.search).get('type');
      setForm(prev => ({
        ...prev,
        mode: (typeParam === 'donation' || typeParam === 'donate') ? 'donate' : 'sale'
      }));
    }
  }, [location.search, editMode]);

  const [verifiedNgos, setVerifiedNgos] = useState([]);

  useEffect(() => {
    if (form.mode === 'donate') {
      apiClient.get('/profile/verified-ngos').then(res => {
        if (res.success && res.ngos) {
          setVerifiedNgos(res.ngos.map(n => ({ id: n.user._id, label: n.organizationName })));
        }
      }).catch(err => console.error("Failed to fetch verified NGOs", err));
    }
  }, [form.mode]);

  // Load draft from localStorage on mount
  useEffect(() => {
    if (!editMode) {
      const savedDraft = localStorage.getItem('relife_ad_draft');
      if (savedDraft) {
        try {
          const { form: savedForm, step: savedStep, draftImages: savedImages } = JSON.parse(savedDraft);
          if (savedForm) {
            setForm(savedForm);
          }
          if (typeof savedStep === 'number') {
            setStep(savedStep);
          }
          if (savedImages && savedImages.length > 0) {
            const restoredFiles = savedImages.map((base64, idx) => {
              return dataURLtoFile(base64, `draft_image_${idx}.jpg`);
            });
            setFiles(restoredFiles);
          }
          pushToast({
            type: 'info',
            title: 'Draft Restored',
            message: 'We restored your unsaved listing draft.'
          });
        } catch (e) {
          console.error("Failed to parse saved draft", e);
        }
      }
    }
  }, [editMode]);

  // Convert selected files to base64 draftImages
  useEffect(() => {
    if (!editMode && files.length > 0) {
      Promise.all(files.map(compressImage))
        .then(base64s => {
          setDraftImages(base64s);
        })
        .catch(err => console.error("Error compressing draft images", err));
    } else if (!editMode && files.length === 0) {
      setDraftImages([]);
    }
  }, [files, editMode]);

  // Save draft to localStorage on form or images changes
  useEffect(() => {
    if (!editMode) {
      const hasContent = form.title || form.description || form.price || form.location || draftImages.length > 0;
      if (hasContent) {
        localStorage.setItem('relife_ad_draft', JSON.stringify({ form, step, draftImages }));
      } else {
        localStorage.removeItem('relife_ad_draft');
      }
    }
  }, [form, step, draftImages, editMode]);

  const previews = useMemo(
    () => files.map((f) => ({ file: f, url: URL.createObjectURL(f) })),
    [files],
  );

  const validation = useMemo(() => {
    const adError = validateAdDetails(form.title, form.description, form.price, form.mode === 'donate');
    const titleOk = form.title.trim().length >= 5;
    const categoryOk = Boolean(form.categoryId);
    const priceOk = form.mode === 'donate' ? true : Number(form.price) > 0;
    const descOk = form.description.trim().length >= 20;
    const locOk = form.location.trim().length >= 2;
    const contactOk = form.contactName.trim().length >= 2 && validatePhone(form.contactPhone) === null;
    const mediaOk = existingImages.length + files.length >= 1;
    const ngoOk = form.mode === 'donate' ? Boolean(form.designatedNgo) : true;
    return { titleOk, categoryOk, priceOk, descOk, locOk, contactOk, mediaOk, adError, ngoOk };
  }, [form, files.length, existingImages.length]);

  const canGoNext =
    step === 0
      ? true
      : step === 1
        ? validation.titleOk && validation.categoryOk && validation.priceOk && validation.descOk && validation.mediaOk && validation.ngoOk
        : step === 2
          ? validation.locOk && validation.contactOk
          : true;

  function next() {
    setTouched((t) => ({ ...t, [`step_${step}`]: true }));
    if (!canGoNext) return;
    setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0));
  }

  async function pickFiles(list) {
    const next = Array.from(list || []).filter((f) => f.type.startsWith('image/'));
    if (!next.length) return;

    setFiles((prev) => [...prev, ...next].slice(0, 8));
    pushToast({ type: 'success', title: 'Added', message: `${next.length} image(s) added.` });
  }

  async function analyzeImage(file) {
    setAnalyzingImage(true);
    pushToast({ type: 'info', title: 'AI Assistant', message: 'Analyzing image to auto-fill details...' });
    try {
      const base64 = await compressImage(file);
      const res = await apiClient.post('/chat/predict-image', { image: base64 });
      if (res && res.success && res.prediction) {
        const prediction = res.prediction;

        // 1. Normalize Category
        let guessedCategoryId = '';
        const aiCat = String(prediction.category || prediction.categoryId || '').toLowerCase();
        if (aiCat.includes('elect') || aiCat.includes('laptop') || aiCat.includes('tv') || aiCat.includes('cat_electronics')) {
          guessedCategoryId = 'cat_electronics';
        } else if (aiCat.includes('furn') || aiCat.includes('sofa') || aiCat.includes('table') || aiCat.includes('chair') || aiCat.includes('cat_furniture')) {
          guessedCategoryId = 'cat_furniture';
        } else if (aiCat.includes('veh') || aiCat.includes('car') || aiCat.includes('bike') || aiCat.includes('cat_vehicles')) {
          guessedCategoryId = 'cat_vehicles';
        } else if (aiCat.includes('fash') || aiCat.includes('cat_fashion')) {
          guessedCategoryId = 'cat_fashion';
        } else if (aiCat.includes('book') || aiCat.includes('read') || aiCat.includes('media') || aiCat.includes('cat_books')) {
          guessedCategoryId = 'cat_books';
        } else if (aiCat.includes('serv') || aiCat.includes('repair') || aiCat.includes('plumb') || aiCat.includes('cat_services')) {
          guessedCategoryId = 'cat_services';
        } else if (aiCat.includes('kitc') || aiCat.includes('appl') || aiCat.includes('home') || aiCat.includes('cat_home')) {
          guessedCategoryId = 'cat_home';
        } else if (aiCat.includes('spor') || aiCat.includes('gym') || aiCat.includes('fitn') || aiCat.includes('dumb') || aiCat.includes('cat_sports')) {
          guessedCategoryId = 'cat_sports';
        } else if (aiCat.includes('phon') || aiCat.includes('mobi') || aiCat.includes('smartp') || aiCat.includes('cat_mobiles')) {
          guessedCategoryId = 'cat_mobiles';
        } else if (aiCat.includes('clot') || aiCat.includes('wear') || aiCat.includes('shoe') || aiCat.includes('pant') || aiCat.includes('apparel') || aiCat.includes('cat_clothes')) {
          guessedCategoryId = 'cat_clothes';
        }

        // 2. Normalize Condition
        let normalizedCondition = 'Used - Good';
        const aiCond = String(prediction.condition || '').toLowerCase();
        if (aiCond.includes('new')) {
          normalizedCondition = 'New';
        } else if (aiCond.includes('like')) {
          normalizedCondition = 'Used - Like New';
        } else if (aiCond.includes('fair')) {
          normalizedCondition = 'Used - Fair';
        } else if (aiCond.includes('good')) {
          normalizedCondition = 'Used - Good';
        } else if (aiCond.includes('refurb')) {
          normalizedCondition = 'Refurbished';
        }

        // 3. Normalize Price (Convert USD to PKR at a standard 280 rate)
        let parsedPrice = '';
        if (prediction.estimated_price) {
          const matches = String(prediction.estimated_price).match(/\d+/g);
          if (matches && matches.length > 0) {
            const usdPrice = Number(matches[0]);
            parsedPrice = String(usdPrice * 280);
          }
        } else if (prediction.price) {
          parsedPrice = String(prediction.price);
        }

        // 4. Format Description & Extra Details
        let finalDescription = prediction.description || '';
        const extraDetails = [];
        const baseKeys = ['title', 'description', 'category', 'categoryId', 'subcategory', 'condition', 'estimated_price', 'price'];

        for (const [key, val] of Object.entries(prediction)) {
          if (!baseKeys.includes(key) && val !== null && val !== undefined) {
            const displayKey = key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
            const displayVal = typeof val === 'object' ? (Array.isArray(val) ? val.join(', ') : JSON.stringify(val)) : val;
            extraDetails.push(`- ${displayKey}: ${displayVal}`);
          }
        }

        if (extraDetails.length > 0) {
          finalDescription += "\n\nProduct Details:\n" + extraDetails.join("\n");
        }

        setForm(f => ({
          ...f,
          title: prediction.title || f.title,
          description: finalDescription || f.description,
          categoryId: guessedCategoryId || f.categoryId,
          price: parsedPrice || f.price,
          condition: normalizedCondition || f.condition
        }));
        pushToast({ type: 'success', title: 'AI Assistant', message: 'Product details auto-filled successfully!' });
      } else {
        throw new Error('AI returned invalid format');
      }
    } catch (error) {
      console.error('Image prediction error:', error);
      pushToast({ type: 'warning', title: 'AI Assistant', message: 'Could not auto-fill details. Please fill manually.' });
    } finally {
      setAnalyzingImage(false);
    }
  }

  function onDrop(e) {
    e.preventDefault();
    pickFiles(e.dataTransfer.files);
  }

  async function onSubmit() {
    setTouched((t) => ({ ...t, step_3: true }));
    if (form.isPremium && !form.premiumReceipt) {
      pushToast({ type: 'warning', title: 'Payment Slip Required', message: 'Please upload your transaction slip/receipt to continue with a Premium listing.' });
      return;
    }
    if (!validation.titleOk || !validation.categoryOk || !validation.priceOk || !validation.descOk || !validation.mediaOk || !validation.locOk || !validation.contactOk) {
      if (validation.adError) {
        pushToast({ type: 'error', title: 'Invalid Details', message: validation.adError });
      } else if (validatePhone(form.contactPhone)) {
        pushToast({ type: 'error', title: 'Invalid Phone', message: validatePhone(form.contactPhone) });
      } else {
        pushToast({ type: 'error', title: 'Fix validation', message: 'Please complete required fields correctly.' });
      }
      return;
    }

    try {
      setIsSubmitting(true);
      pushToast({ type: 'info', title: 'Submitting', message: 'Compressing and uploading, please wait...' });

      const base64Images = await Promise.all(files.map(compressImage));
      const payload = {
        ...form,
        images: [...existingImages, ...base64Images],
        seller: { name: form.contactName, phone: form.contactPhone }
      };

      const res = editMode
        ? await userSvc.updateAd(editAd.id, payload)
        : await userSvc.postAd(payload);

      if (res.success) {
        localStorage.removeItem('relife_ad_draft');
        setSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'instant' });
        pushToast({ type: 'success', title: 'Success', message: editMode ? 'Your ad was updated successfully!' : 'Your ad was posted successfully!' });
      } else {
        pushToast({ type: 'error', title: 'Error', message: res.message || (editMode ? 'Failed to update ad.' : 'Failed to post ad.') });
      }
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: err.message || 'An unexpected error occurred.' });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loadingAd) {
    return (
      <div className="max-w-5xl mx-auto p-12 text-center flex flex-col items-center justify-center min-h-[400px] border border-[#f0f0f0] rounded-lg bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <span className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin inline-block mb-4" />
        <h2 className="text-xl font-bold text-[#002f34]">Loading listing details...</h2>
        <p className="text-[#999] text-sm mt-1">Fetching complete data from Relife servers.</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <section className="max-w-3xl mx-auto rounded-lg border border-[#d0ede0]/70 bg-[#f0fdf7] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-10 text-center">
        <div className="mx-auto h-16 w-16 rounded-lg bg-white border border-[#d0ede0]/70 flex items-center justify-center text-[#23b26d]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Ad submitted</h1>
        <p className="mt-2 text-[#444]">Draft saved successfully.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('relife_ad_draft');
              setSubmitted(false);
              setStep(0);
              setFiles([]);
              setForm({
                mode: 'sale',
                title: '',
                categoryId: '',
                price: '',
                currency: 'PKR',
                condition: 'Used - Good',
                description: '',
                location: '',
                contactName: '',
                contactPhone: '',
                designatedNgo: '',
              });
              pushToast({ type: 'info', title: 'New draft', message: 'Create another post.' });
            }}
            className="h-11 px-5 rounded-md border border-[#e8e8e8] bg-white font-semibold hover:-translate-y-0.5 transition"
          >
            Post another
          </button>
          <button
            type="button"
            onClick={() => (window.location.href = '/')}
            className="h-11 px-5 rounded-md bg-[#23b26d] hover:bg-[#1a9058] text-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:-translate-y-0.5 transition"
          >
            Go home
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <header className="rounded-lg border border-[#d0ede0]/70 bg-[#f0fdf7] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Post an ad</h1>
            <p className="mt-2 text-sm text-[#444]">
              Premium multi-step form with validation, drag & drop upload, and preview.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpenPreview(true)}
            className="h-11 px-4 rounded-md border border-[#d0ede0]/70 bg-white font-semibold hover:-translate-y-0.5 transition inline-flex items-center gap-2"
          >
            <Eye className="h-4 w-4" />
            Preview
          </button>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-2">
          {steps.map((s, i) => (
            <div key={s.id} className="space-y-2">
              <div className={cx('h-2 rounded-full transition', i <= step ? 'bg-[#23b26d]' : 'bg-emerald-200/70')} />
              <div className={cx('text-[11px] font-semibold', i === step ? 'text-[#002f34]' : 'text-[#6e6e6e]')}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </header>

      <section className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6 sm:p-8">
        {step === 0 ? (
          <div className="space-y-4">
            <div className="font-bold tracking-tight text-lg">Choose what you want to do</div>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { id: 'sale', title: 'Sell item', desc: 'Set a price and sell to buyers.', icon: Tag },
                { id: 'donate', title: 'Donate item', desc: 'Offer for NGOs to request pickup.', icon: Package },
              ].map((x) => {
                const Icon = x.icon;
                const active = form.mode === x.id;
                return (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, mode: x.id }))}
                    className={cx(
                      'rounded-lg border p-5 text-left transition hover:-translate-y-1 shadow-[0_1px_3px_rgba(0,0,0,0.08)]',
                      active
                        ? 'border-[#23b26d] bg-[#f0fdf7]'
                        : 'border-[#e8e8e8] bg-white hover:border-[#23b26d]',
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-lg bg-white border border-[#e8e8e8] flex items-center justify-center text-[#23b26d]">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold tracking-tight">{x.title}</div>
                        <div className="mt-1 text-sm text-[#6e6e6e]">{x.desc}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-6 animate-fadeIn">
            <div className="space-y-4">
              <div className="font-bold tracking-tight text-lg flex items-center gap-2">
                Upload photos <span className="text-rose-500">*</span>
                {analyzingImage && <span className="text-sm font-semibold text-[#23b26d] flex items-center gap-1"><Sparkles className="h-4 w-4 animate-pulse" /> AI is analyzing...</span>}
              </div>
              <div
                className={cx(
                  'rounded-lg border-2 border-dashed p-8 text-center transition bg-white',
                  touched.step_1 && !validation.mediaOk ? 'border-rose-300' : 'border-[#d0ede0]/70',
                  analyzingImage && 'opacity-70 pointer-events-none'
                )}
                onDrop={onDrop}
                onDragOver={(e) => e.preventDefault()}
              >
                <div className="mx-auto h-14 w-14 rounded-lg bg-[#f0fdf7] text-[#23b26d] flex items-center justify-center">
                  <CloudUpload className="h-7 w-7" />
                </div>
                <div className="mt-4 font-semibold">Drag & drop images here</div>
                <div className="mt-1 text-sm text-[#6e6e6e]">Up to 8 images. PNG/JPG recommended.</div>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click?.()}
                    className="h-11 px-5 rounded-md bg-[#23b26d] hover:bg-[#1a9058] text-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:-translate-y-0.5 transition inline-flex items-center gap-2"
                  >
                    <ImageIcon className="h-4 w-4" />
                    Choose files
                  </button>
                  <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => pickFiles(e.target.files)}
                  />
                </div>
              </div>

              {(files.length > 0 || existingImages.length > 0) ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {existingImages.map((url, i) => (
                    <div key={`existing-${i}`} className="relative rounded-lg overflow-hidden border border-[#e8e8e8] bg-white">
                      <img src={url} alt="" className="h-28 w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          setRemovedImages(prev => [...prev, url]);
                          setExistingImages(prev => prev.filter(x => x !== url));
                          pushToast({ type: 'info', title: 'Removed', message: 'Image removed.' });
                        }}
                        className="absolute right-2 top-2 h-9 w-9 rounded-md bg-white border border-[#e8e8e8] inline-flex items-center justify-center hover:-translate-y-0.5 transition"
                        aria-label="Remove image"
                      >
                        <Trash2 className="h-4 w-4 text-rose-700" />
                      </button>
                    </div>
                  ))}
                  {previews.map((p) => (
                    <div key={p.url} className="relative rounded-lg overflow-hidden border border-[#e8e8e8] bg-white">
                      <img src={p.url} alt="" className="h-28 w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          setFiles((prev) => prev.filter((x) => x !== p.file));
                          pushToast({ type: 'info', title: 'Removed', message: 'Image removed.' });
                        }}
                        className="absolute right-2 top-2 h-9 w-9 rounded-md bg-white border border-[#e8e8e8] inline-flex items-center justify-center hover:-translate-y-0.5 transition"
                        aria-label="Remove image"
                      >
                        <Trash2 className="h-4 w-4 text-rose-700" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              {files.length > 0 && (
                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={() => analyzeImage(files[0])}
                    disabled={analyzingImage}
                    className="h-11 px-6 rounded-md bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-bold shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:-translate-y-0.5 transition flex items-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
                  >
                    <Sparkles className={cx("h-4 w-4", analyzingImage && "animate-spin")} />
                    {analyzingImage ? 'AI is Writing Details...' : 'Write Details with AI'}
                  </button>
                </div>
              )}

              {touched.step_1 && !validation.mediaOk ? (
                <div className="rounded-md border border-rose-200 bg-rose-50 text-rose-900 p-3 text-sm">Add at least 1 image.</div>
              ) : null}
            </div>

            <hr className="border-[#e8e8e8] my-6" />

            <div className="space-y-4">
              <div className="font-bold tracking-tight text-lg">Listing details</div>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block sm:col-span-2">
                  <div className="text-xs font-semibold text-[#6e6e6e]">Title <span className="text-rose-500">*</span></div>
                  <input
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    className={cx(
                      'mt-1 w-full h-11 rounded-md border bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20',
                      touched.step_1 && !validation.titleOk ? 'border-rose-300' : 'border-[#e8e8e8]',
                    )}
                    placeholder="e.g. Kindle Paperwhite – Like New"
                  />
                </label>
                <label className="block">
                  <div className="text-xs font-semibold text-[#6e6e6e]">Category <span className="text-rose-500">*</span></div>
                  <CustomDropdown
                    value={form.categoryId}
                    onChange={(val) => setForm((f) => ({ ...f, categoryId: val }))}
                    options={categoryOptions}
                    placeholder="Select category"
                    hasError={touched.step_1 && !validation.categoryOk}
                  />
                </label>
                <label className="block">
                  <div className="text-xs font-semibold text-[#6e6e6e]">Condition <span className="text-rose-500">*</span></div>
                  <CustomDropdown
                    value={form.condition}
                    onChange={(val) => setForm((f) => ({ ...f, condition: val }))}
                    options={conditionOptions}
                    placeholder="Select condition"
                    allowEmpty={false}
                  />
                </label>

                {form.mode === 'sale' ? (
                  <>
                    <label className="block">
                      <div className="text-xs font-semibold text-[#6e6e6e]">Currency <span className="text-rose-500">*</span></div>
                      <CustomDropdown
                        value={form.currency}
                        onChange={(val) => setForm((f) => ({ ...f, currency: val }))}
                        options={currencyOptions}
                        placeholder="Select currency"
                        allowEmpty={false}
                      />
                    </label>
                    <label className="block">
                      <div className="text-xs font-semibold text-[#6e6e6e]">Price <span className="text-rose-500">*</span></div>
                      <input
                        value={form.price}
                        onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                        inputMode="numeric"
                        className={cx(
                          'mt-1 w-full h-11 rounded-md border bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20',
                          touched.step_1 && !validation.priceOk ? 'border-rose-300' : 'border-[#e8e8e8]',
                        )}
                        placeholder="e.g. 25000"
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <label className="block sm:col-span-2">
                      <div className="text-xs font-semibold text-[#6e6e6e]">Preferred NGO <span className="text-rose-500">*</span></div>
                      <CustomDropdown
                        value={form.designatedNgo}
                        onChange={(val) => setForm((f) => ({ ...f, designatedNgo: val }))}
                        options={verifiedNgos}
                        placeholder="Select NGO for this donation"
                        allowEmpty={false}
                        hasError={touched.step_1 && !validation.ngoOk}
                      />
                    </label>
                    <div className="sm:col-span-2 rounded-lg border border-[#d0ede0]/70 bg-[#f0fdf7] p-4 text-sm text-[#444]">
                      Donation selected. Price is disabled and the designated NGO will request pickup.
                    </div>
                  </>
                )}

                <label className="block sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-semibold text-[#6e6e6e]">Description <span className="text-rose-500">*</span></div>
                    <button
                      type="button"
                      disabled={beautifying || !form.description.trim()}
                      onClick={handleBeautifyDescription}
                      className="text-xs font-semibold text-[#23b26d] hover:text-[#002f34] flex items-center gap-1 transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer select-none bg-[#f0fdf7] hover:bg-[#d0ede0]/80 px-2.5 py-1 rounded-xl border border-[#d0ede0]/50"
                    >
                      {beautifying ? (
                        <>
                          <span className="w-3 h-3 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin mr-1" />
                          Beautifying...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3 w-3 animate-pulse" />
                          AI Beautify Description
                        </>
                      )}
                    </button>
                  </div>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    rows={5}
                    disabled={beautifying}
                    className={cx(
                      'mt-2 w-full rounded-md border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20 disabled:bg-[#fafafa] disabled:text-[#bbb]',
                      touched.step_1 && !validation.descOk ? 'border-rose-300' : 'border-[#e8e8e8]',
                    )}
                    placeholder="Write a clear, honest description…"
                  />
                  <div className="mt-1 text-xs text-[#999]">{form.description.trim().length}/20 minimum</div>
                </label>
              </div>

              {touched.step_1 && !(validation.titleOk && validation.categoryOk && validation.priceOk && validation.descOk && validation.mediaOk && validation.ngoOk) ? (
                <div className="rounded-md border border-rose-200 bg-rose-50 text-rose-900 p-4 text-sm space-y-1">
                  <div className="font-bold mb-1">Please fix the following:</div>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {!validation.mediaOk && <li>Upload at least one photo.</li>}
                    {!validation.titleOk && <li>Title must be at least 5 characters long.</li>}
                    {!validation.categoryOk && <li>Select a category.</li>}
                    {form.mode === 'sale' && !validation.priceOk && <li>Please enter a valid price greater than 0.</li>}
                    {!validation.descOk && <li>Description must be at least 20 characters long.</li>}
                    {form.mode === 'donate' && !validation.ngoOk && <li>Please select a preferred NGO for donation.</li>}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4 animate-fadeIn">
            <div className="font-bold tracking-tight text-lg">Location & contact</div>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block sm:col-span-2">
                <div className="text-xs font-semibold text-[#6e6e6e]">Location <span className="text-rose-500">*</span></div>
                <div className="relative mt-1">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
                  <input
                    value={form.location}
                    onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                    className={cx(
                      'w-full h-11 rounded-md pl-9 pr-3 border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20',
                      touched.step_2 && !validation.locOk ? 'border-rose-300' : 'border-[#e8e8e8]',
                    )}
                    placeholder="Type a city or area (auto-suggest later)"
                  />
                </div>
              </label>
              <label className="block">
                <div className="text-xs font-semibold text-[#6e6e6e]">Contact name <span className="text-rose-500">*</span></div>
                <input
                  value={form.contactName}
                  onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))}
                  className={cx(
                    'mt-1 w-full h-11 rounded-md border bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20',
                    touched.step_2 && form.contactName.trim().length < 2 ? 'border-rose-300' : 'border-[#e8e8e8]',
                  )}
                  placeholder="Your name"
                />
              </label>
              <label className="block">
                <div className="text-xs font-semibold text-[#6e6e6e]">Phone <span className="text-rose-500">*</span></div>
                <input
                  value={form.contactPhone}
                  onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))}
                  className={cx(
                    'mt-1 w-full h-11 rounded-md border bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20',
                    touched.step_2 && form.contactPhone.trim().length < 7 ? 'border-rose-300' : 'border-[#e8e8e8]',
                  )}
                  placeholder="03001234567"
                  autoComplete="tel"
                />
                {touched.step_3 && validatePhone(form.contactPhone) ? (
                  <div className="mt-1 text-[11px] text-rose-600 font-semibold">{validatePhone(form.contactPhone)}</div>
                ) : null}
              </label>
            </div>

            {touched.step_2 && !(validation.locOk && validation.contactOk) ? (
              <div className="rounded-md border border-rose-200 bg-rose-50 text-rose-900 p-4 text-sm space-y-1">
                <div className="font-bold mb-1">Please fix the following:</div>
                <ul className="list-disc pl-4 space-y-0.5">
                  {!validation.locOk && <li>Please enter a valid location (at least 2 characters).</li>}
                  {form.contactName.trim().length < 2 && <li>Contact name must be at least 2 characters.</li>}
                  {validatePhone(form.contactPhone) && <li>{validatePhone(form.contactPhone)}</li>}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4 animate-fadeIn">
            <div className="font-bold tracking-tight text-lg">Preview before submit</div>
            <div className="rounded-lg border border-[#e8e8e8] bg-white p-5">
              <div className="text-sm text-[#6e6e6e]">Title</div>
              <div className="font-bold tracking-tight text-xl mt-1">{form.title || '—'}</div>
              <div className="mt-3 grid sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-[#6e6e6e]">Category</div>
                  <div className="font-semibold">{categoryOptions.find((c) => c.id === form.categoryId)?.label || '—'}</div>
                </div>
                <div>
                  <div className="text-[#6e6e6e]">Mode</div>
                  <div className="font-semibold capitalize">{form.mode}</div>
                </div>
                <div>
                  <div className="text-[#6e6e6e]">Price</div>
                  <div className="font-semibold">{form.mode === 'donate' ? 'Donation' : `${form.currency} ${form.price || '—'}`}</div>
                </div>
                <div>
                  <div className="text-[#6e6e6e]">Condition</div>
                  <div className="font-semibold">{form.condition}</div>
                </div>
              </div>
              <div className="mt-4">
                <div className="text-sm text-[#6e6e6e]">Description</div>
                <div className="mt-1 text-sm text-[#444] whitespace-pre-wrap">{form.description || '—'}</div>
              </div>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {previews.slice(0, 4).map((p) => (
                  <img key={p.url} src={p.url} alt="" className="h-20 w-full rounded-md object-cover border border-[#e8e8e8]" />
                ))}
              </div>
            </div>

            {/* UPGRADE TO PREMIUM AD AT FINAL STEP */}
            {form.mode === 'sale' && (
              <div className="mt-6 space-y-4">
                <div className="p-5 rounded-lg border border-amber-200 bg-amber-50/50">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-bold tracking-tight text-amber-900 flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-amber-600 fill-amber-300 animate-pulse" />
                        Upgrade to Premium Ad (Featured Boost)
                      </div>
                      <p className="text-sm text-amber-800 mt-1">Boost your ad! Premium ads are manual payment verified, featured with priority badges, and pinned to the very top preferences for all users.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setForm(f => ({ ...f, isPremium: !f.isPremium }))}
                      className={cx(
                        "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                        form.isPremium ? "bg-amber-600" : "bg-[#e8e8e8]"
                      )}
                    >
                      <span
                        className={cx(
                          "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                          form.isPremium ? "translate-x-5" : "translate-x-0"
                        )}
                      />
                    </button>
                  </div>
                </div>

                {form.isPremium && (
                  <div className="p-5 rounded-lg border border-emerald-200 bg-emerald-50/30 space-y-4 animate-fadeIn">
                    <div className="font-bold tracking-tight text-emerald-900 flex items-center gap-2 text-sm uppercase">
                      <CreditCard className="h-4.5 w-4.5 text-emerald-600" />
                      Payment Transaction Instructions
                    </div>
                    <div className="text-xs text-emerald-800 leading-relaxed font-semibold">
                      Please transfer <strong>PKR 499</strong> to the official Relife Till ID below to verify your premium listing:
                      <div className="mt-3 p-3 rounded-lg bg-white border border-emerald-200 text-center text-lg font-black text-emerald-800 tracking-wider">
                        TILL ID: 120491248
                      </div>
                      <p className="mt-3">After making the payment via EasyPaisa/JazzCash/Bank, please upload a screenshot of your transaction slip/receipt below for admin verification.</p>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                        Upload Payment Slip / Receipt <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center gap-3">
                        <div className="relative flex-1 h-20 rounded-lg border-2 border-dashed border-emerald-200 bg-white flex flex-col items-center justify-center overflow-hidden hover:border-emerald-500 transition duration-200">
                          {form.premiumReceipt ? (
                            <>
                              <img src={form.premiumReceipt} alt="Receipt preview" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => setForm(f => ({ ...f, premiumReceipt: '' }))}
                                className="absolute right-2 top-2 h-7 w-7 rounded-full bg-rose-500/90 hover:bg-rose-600 text-white flex items-center justify-center shadow-lg transition duration-150 cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </>
                          ) : (
                            <label className="cursor-pointer flex flex-col items-center justify-center p-4 text-center w-full h-full">
                              <CloudUpload className="h-5 w-5 text-[#23b26d] mb-1" />
                              <span className="text-[11px] font-bold text-slate-500">Click to upload transaction slip</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files[0];
                                  if (file) {
                                    try {
                                      const base64 = await compressImage(file);
                                      setForm(f => ({ ...f, premiumReceipt: base64 }));
                                      pushToast({ type: 'success', title: 'Receipt Uploaded', message: 'Transaction slip mapped successfully.' });
                                    } catch {
                                      pushToast({ type: 'error', title: 'Upload Failed', message: 'Could not parse slip.' });
                                    }
                                  }
                                }}
                              />
                            </label>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onSubmit}
              disabled={isSubmitting}
              className={cx(
                "w-full h-11 rounded-md text-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:-translate-y-0.5 transition flex items-center justify-center gap-2",
                isSubmitting ? "bg-emerald-400 cursor-not-allowed" : "bg-[#23b26d] hover:bg-[#1a9058]"
              )}
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit ad'
              )}
            </button>
          </div>
        ) : null}

        <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:justify-between">
          <button
            type="button"
            onClick={back}
            disabled={step === 0}
            className={cx(
              'h-11 px-4 rounded-md font-semibold border transition',
              step === 0
                ? 'border-[#e8e8e8] bg-[#f5f5f5]/60 text-[#999] cursor-not-allowed'
                : 'border-[#e8e8e8] bg-white hover:-translate-y-0.5',
            )}
          >
            Back
          </button>
          {step < 3 ? (
            <button
              type="button"
              onClick={next}
              className="h-11 px-6 rounded-md bg-[#23b26d] hover:bg-[#1a9058] text-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:-translate-y-0.5 transition"
            >
              Next
            </button>
          ) : null}
        </div>
      </section>

      <Modal
        open={openPreview}
        title="Quick preview"
        onClose={() => setOpenPreview(false)}
        footer={
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={() => setOpenPreview(false)}
              className="h-11 px-4 rounded-md border border-[#e8e8e8] bg-white font-semibold hover:-translate-y-0.5 transition"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenPreview(false);
                pushToast({ type: 'info', title: 'Preview', message: 'Continue to submit from the final step.' });
              }}
              className="h-11 px-4 rounded-md bg-[#23b26d] hover:bg-[#1a9058] text-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:-translate-y-0.5 transition"
            >
              Got it
            </button>
          </div>
        }
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-lg overflow-hidden border border-[#e8e8e8] bg-white">
            <img src={previews[0]?.url} alt="" className="h-56 w-full object-cover" />
          </div>
          <div>
            <div className="text-xs font-semibold text-[#6e6e6e]">Title</div>
            <div className="mt-1 font-bold tracking-tight text-lg">{form.title || '—'}</div>
            <div className="mt-3 text-sm text-[#6e6e6e]">Location</div>
            <div className="mt-1 font-semibold">{form.location || '—'}</div>
            <div className="mt-3 text-sm text-[#6e6e6e]">Mode</div>
            <div className="mt-1 font-semibold capitalize">{form.mode}</div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

