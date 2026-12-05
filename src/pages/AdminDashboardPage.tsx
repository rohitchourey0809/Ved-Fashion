import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Database,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Layers,
  LogOut,
  Package,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  estimateStorageUsage,
  formatBytes,
  getAllMediaRecords,
  saveMediaFile,
} from '../services/mediaDb';
import type { BackupPayload, MediaRef, Product, ProductColor } from '../types';
import { formatINR } from '../utils/format';

const STANDARD_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];
const PRESET_CATEGORIES = ['Jeans', 'Shirts', 'T-Shirts', 'Trousers', 'Jackets', 'Kurtas', 'Accessories'];
const PRESET_COLORS: ProductColor[] = [
  { name: 'Obsidian Black', hex: '#141416' },
  { name: 'Antique Gold', hex: '#C9A45C' },
  { name: 'Ivory Beige', hex: '#EAE3D5' },
  { name: 'Royal Crimson', hex: '#7A1C24' },
  { name: 'Emerald', hex: '#163D32' },
  { name: 'Midnight Navy', hex: '#141D2F' },
];

interface ProductFormState {
  name: string;
  description: string;
  category: string;
  gender: 'Women' | 'Men' | 'Unisex';
  originalPrice: string;
  sellingPrice: string;
  discountPercent: string;
  sizes: string[];
  colors: ProductColor[];
  images: MediaRef[];
  videos: MediaRef[];
  isNewArrival: boolean;
  isTrending: boolean;
  isBestseller: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  fabric: string;
  care: string;
}

const emptyForm = (): ProductFormState => ({
  name: '',
  description: '',
  category: 'Jeans',
  gender: 'Men',
  originalPrice: '',
  sellingPrice: '',
  discountPercent: '0',
  sizes: ['M', 'L'],
  colors: [{ name: 'Antique Gold', hex: '#C9A45C' }],
  images: [],
  videos: [],
  isNewArrival: true,
  isTrending: false,
  isBestseller: false,
  isFeatured: false,
  isPublished: true,
  fabric: '',
  care: 'Dry Clean Only',
});

export const AdminDashboardPage: React.FC = () => {
  const {
    products,
    settings,
    isAdmin,
    logoutAdmin,
    changeAdminPassword,
    addProduct,
    updateProduct,
    deleteProduct,
    togglePublish,
    updateSettings,
    resolveMediaUrl,
    ensureMediaLoaded,
    exportBackup,
    importBackup,
    resetDemoData,
  } = useStore();

  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'products' | 'settings'>('products');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(emptyForm());
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#C9A45C');
  const [formError, setFormError] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [mediaStats, setMediaStats] = useState({ images: 0, videos: 0, usedMB: 0, quotaMB: null as number | null });
  const [settingsDraft, setSettingsDraft] = useState(settings);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
    }
  }, [isAdmin, navigate]);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  const refreshStorageStats = async () => {
    try {
      const [records, est] = await Promise.all([getAllMediaRecords(), estimateStorageUsage()]);
      const uploadedImages = records.filter((r) => r.type === 'image').length;
      const uploadedVideos = records.filter((r) => r.type === 'video').length;
      const sampleImages = products.reduce((s, p) => s + p.images.filter((i) => !!i.fallbackUrl).length, 0);
      setMediaStats({
        images: uploadedImages + sampleImages,
        videos: uploadedVideos,
        usedMB: est.usedMB,
        quotaMB: est.quotaMB,
      });
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    refreshStorageStats();
  }, [products]);

  const analytics = useMemo(() => {
    const categories = new Set(products.map((p) => p.category)).size;
    const published = products.filter((p) => p.isPublished).length;
    const newArrivals = products.filter((p) => p.isNewArrival).length;
    const trending = products.filter((p) => p.isTrending).length;
    return {
      total: products.length,
      categories,
      published,
      newArrivals,
      trending,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }, [products, search]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm());
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      gender: product.gender,
      originalPrice: String(product.originalPrice),
      sellingPrice: String(product.sellingPrice),
      discountPercent: String(product.discountPercent),
      sizes: [...product.sizes],
      colors: [...product.colors],
      images: [...product.images],
      videos: [...product.videos],
      isNewArrival: product.isNewArrival,
      isTrending: product.isTrending,
      isBestseller: product.isBestseller,
      isFeatured: product.isFeatured,
      isPublished: product.isPublished,
      fabric: product.fabric || '',
      care: product.care || '',
    });
    setFormError('');
    setIsFormOpen(true);
  };

  const handlePriceChange = (field: 'originalPrice' | 'sellingPrice' | 'discountPercent', val: string) => {
    const next = { ...form, [field]: val };
    const orig = Number(next.originalPrice);
    const sell = Number(next.sellingPrice);
    if ((field === 'originalPrice' || field === 'sellingPrice') && orig > 0 && sell > 0 && orig >= sell) {
      next.discountPercent = String(Math.round(((orig - sell) / orig) * 100));
    } else if (field === 'discountPercent' && orig > 0) {
      const disc = Math.min(95, Math.max(0, Number(val) || 0));
      next.sellingPrice = String(Math.round(orig * (1 - disc / 100)));
    }
    setForm(next);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingMedia(true);
    setFormError('');
    try {
      const uploaded: MediaRef[] = [];
      for (const file of files) {
        const ref = await saveMediaFile(file, 'image');
        uploaded.push(ref);
      }
      ensureMediaLoaded(uploaded);
      setForm((prev) => ({ ...prev, images: [...prev.images, ...uploaded] }));
      await refreshStorageStats();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      setUploadingMedia(false);
      e.target.value = '';
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingMedia(true);
    setFormError('');
    try {
      const uploaded: MediaRef[] = [];
      for (const file of files) {
        const ref = await saveMediaFile(file, 'video');
        uploaded.push(ref);
      }
      ensureMediaLoaded(uploaded);
      setForm((prev) => ({ ...prev, videos: [...prev.videos, ...uploaded] }));
      await refreshStorageStats();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to upload video.');
    } finally {
      setUploadingMedia(false);
      e.target.value = '';
    }
  };

  const toggleSize = (sz: string) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(sz) ? prev.sizes.filter((s) => s !== sz) : [...prev.sizes, sz],
    }));
  };

  const toggleColor = (color: ProductColor) => {
    setForm((prev) => {
      const exists = prev.colors.some((c) => c.name === color.name);
      return {
        ...prev,
        colors: exists ? prev.colors.filter((c) => c.name !== color.name) : [...prev.colors, color],
      };
    });
  };

  const addCustomColor = () => {
    const name = customColorName.trim();
    if (!name) return;
    if (!form.colors.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      setForm((prev) => ({ ...prev, colors: [...prev.colors, { name, hex: customColorHex }] }));
    }
    setCustomColorName('');
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const orig = Number(form.originalPrice);
    const sell = Number(form.sellingPrice);
    const disc = Number(form.discountPercent) || 0;

    if (!form.name.trim()) return setFormError('Product name is required.');
    if (!form.description.trim()) return setFormError('Product description is required.');
    if (!orig || orig <= 0) return setFormError('Original price must be greater than 0.');
    if (!sell || sell <= 0) return setFormError('Selling price must be greater than 0.');
    if (sell > orig) return setFormError('Selling price cannot exceed original price.');
    if (form.sizes.length === 0) return setFormError('Select at least one available size.');
    if (form.colors.length === 0) return setFormError('Select at least one color.');
    if (form.images.length === 0) return setFormError('Upload at least one product image.');

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category.trim() || 'Couture',
      gender: form.gender,
      originalPrice: orig,
      sellingPrice: sell,
      discountPercent: Math.max(0, Math.min(99, disc)),
      sizes: form.sizes,
      colors: form.colors,
      images: form.images,
      videos: form.videos,
      isNewArrival: form.isNewArrival,
      isTrending: form.isTrending,
      isBestseller: form.isBestseller,
      isFeatured: form.isFeatured,
      isPublished: form.isPublished,
      fabric: form.fabric.trim(),
      care: form.care.trim(),
    };

    if (editingId) {
      updateProduct(editingId, payload);
      setStatusBanner({ type: 'success', text: `Updated "${payload.name}" — changes are live on the storefront.` });
    } else {
      addProduct(payload);
      setStatusBanner({ type: 'success', text: `Added "${payload.name}" — now live on the storefront.` });
    }

    setIsFormOpen(false);
    setEditingId(null);
  };

  const handleExportJson = async () => {
    try {
      const data = await exportBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ved-fashion-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusBanner({ type: 'success', text: 'Full JSON backup (including IndexedDB media) exported.' });
    } catch (err) {
      setStatusBanner({ type: 'error', text: err instanceof Error ? err.message : 'Export failed.' });
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupPayload;
      await importBackup(parsed);
      await refreshStorageStats();
      setStatusBanner({ type: 'success', text: 'Backup imported and restored successfully.' });
    } catch (err) {
      setStatusBanner({ type: 'error', text: err instanceof Error ? err.message : 'Invalid backup file.' });
    } finally {
      e.target.value = '';
    }
  };

  const handleResetDemo = async () => {
    if (!window.confirm('Reset all products and media to the initial sample demo catalog?')) return;
    await resetDemoData();
    await refreshStorageStats();
    setStatusBanner({ type: 'success', text: 'Storefront reset to sample demo products.' });
  };

  if (!isAdmin) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#D4AF37]/25 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D4AF37]">
            VED FASHION Management
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#FAF8F5]">Admin Dashboard</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/"
            className="rounded-full border border-[#D4AF37]/40 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#F6E299] hover:bg-[#D4AF37]/15"
          >
            View Storefront
          </Link>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B08729] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#0B0B0C] hover:brightness-110"
          >
            <Plus className="h-4 w-4" /> Add Product
          </button>
          <button
            type="button"
            onClick={() => {
              logoutAdmin();
              navigate('/admin/login');
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs text-[#C8BEA9] hover:border-red-400 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </div>

      {statusBanner && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs ${
            statusBanner.type === 'success'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-red-500/40 bg-red-500/10 text-red-300'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {statusBanner.text}
          </span>
          <button type="button" onClick={() => setStatusBanner(null)} className="hover:opacity-75">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Total Products', value: analytics.total, icon: Package },
          { label: 'Categories', value: analytics.categories, icon: Layers },
          { label: 'Published', value: analytics.published, icon: Eye },
          { label: 'New Arrivals', value: analytics.newArrivals, icon: Sparkles },
          { label: 'Trending', value: analytics.trending, icon: TrendingUp },
          { label: 'Images & Videos', value: `${mediaStats.images} / ${mediaStats.videos}`, icon: Film },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-[#D4AF37]/20 bg-[#141416] p-4">
            <div className="flex items-center justify-between text-[#D4AF37]">
              <card.icon className="h-4 w-4" />
              <span className="text-[10px] uppercase tracking-wider text-[#8C8374]">Live</span>
            </div>
            <div className="mt-2 font-serif text-2xl font-bold text-[#FAF8F5]">{card.value}</div>
            <div className="text-xs text-[#B9B0A0]">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
            activeTab === 'products' ? 'bg-[#D4AF37] text-[#0B0B0C]' : 'text-[#C8BEA9] hover:bg-white/5'
          }`}
        >
          Product &amp; Media Manager
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
            activeTab === 'settings' ? 'bg-[#D4AF37] text-[#0B0B0C]' : 'text-[#C8BEA9] hover:bg-white/5'
          }`}
        >
          Backup &amp; Store Settings
        </button>
      </div>

      {activeTab === 'products' ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter products by name or category..."
              className="w-full max-w-sm rounded-xl border border-white/15 bg-[#141416] px-4 py-2 text-sm text-[#FAF8F5] focus:border-[#D4AF37] focus:outline-none"
            />
            <span className="text-xs text-[#8C8374]">
              IndexedDB Storage Used: <strong className="text-[#F6E299]">{mediaStats.usedMB} MB</strong>
              {mediaStats.quotaMB ? ` / ${mediaStats.quotaMB} MB` : ''}
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#D4AF37]/20 bg-[#141416]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-[#0E0E10] text-[11px] uppercase tracking-wider text-[#C9A45C]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Media</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredProducts.map((p) => {
                  const thumb = resolveMediaUrl(p.images[0]);
                  return (
                    <tr key={p.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-[#0B0B0C] border border-white/10">
                            {thumb && <img src={thumb} alt={p.name} className="h-full w-full object-cover" />}
                          </div>
                          <div>
                            <div className="font-serif font-semibold text-[#FAF8F5]">{p.name}</div>
                            <div className="text-[11px] text-[#8C8374]">
                              {p.sizes.join(', ')} • {p.colors.length} colors
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#C8BEA9]">
                        {p.category} ({p.gender})
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#F6E299]">{formatINR(p.sellingPrice)}</div>
                        <div className="text-[11px] text-[#8C8374]">
                          MRP {formatINR(p.originalPrice)} ({p.discountPercent}% off)
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#C8BEA9]">
                        {p.images.length} img • {p.videos.length} vid
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => togglePublish(p.id)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            p.isPublished
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : 'bg-zinc-700/40 text-zinc-300 border border-zinc-600'
                          }`}
                        >
                          {p.isPublished ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          {p.isPublished ? 'Published' : 'Unpublished'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(p)}
                            className="rounded-lg border border-white/15 p-2 text-[#F6E299] hover:border-[#D4AF37]"
                            title="Edit Product"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (window.confirm(`Delete "${p.name}"?`)) {
                                await deleteProduct(p.id);
                                setStatusBanner({ type: 'success', text: `Deleted "${p.name}" from catalog.` });
                              }
                            }}
                            className="rounded-lg border border-white/15 p-2 text-red-400 hover:border-red-500"
                            title="Delete Product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* JSON Backup & Storage */}
          <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#141416] p-6 space-y-5">
            <div className="flex items-center gap-2 text-[#D4AF37]">
              <Database className="h-5 w-5" />
              <h2 className="font-serif text-xl font-bold text-[#FAF8F5]">Backup &amp; IndexedDB Storage</h2>
            </div>
            <p className="text-xs leading-relaxed text-[#B9B0A0]">
              Product metadata is saved in <code className="text-[#F6E299]">localStorage</code>, while uploaded photos and MP4 videos are stored as binary blobs in <code className="text-[#F6E299]">IndexedDB</code>. Export a full JSON backup anytime to move or safeguard your catalog.
            </p>
            <div className="rounded-xl border border-white/10 bg-[#0B0B0C] p-4 text-xs space-y-1">
              <p className="text-[#C8BEA9]">
                Estimated Browser Storage Used: <strong className="text-[#F6E299]">{mediaStats.usedMB} MB</strong>
              </p>
              <p className="text-[#8C8374]">
                Uploaded Media: {mediaStats.images} images, {mediaStats.videos} videos
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B08729] px-5 py-2.5 text-xs font-bold uppercase text-[#0B0B0C]"
              >
                <Download className="h-4 w-4" /> Export JSON Backup
              </button>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#D4AF37]/50 px-5 py-2.5 text-xs font-semibold uppercase text-[#F6E299] hover:bg-[#D4AF37]/15">
                <Upload className="h-4 w-4" /> Import JSON Backup
                <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
              </label>

              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 px-4 py-2.5 text-xs text-red-300 hover:bg-red-500/10"
              >
                <RotateCcw className="h-4 w-4" /> Reset Demo Catalog
              </button>
            </div>
          </div>

          {/* Storefront Settings */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateSettings(settingsDraft);
              setStatusBanner({ type: 'success', text: 'Storefront & WhatsApp settings saved.' });
            }}
            className="rounded-2xl border border-[#D4AF37]/25 bg-[#141416] p-6 space-y-4"
          >
            <h2 className="font-serif text-xl font-bold text-[#FAF8F5]">Boutique &amp; WhatsApp Settings</h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] uppercase text-[#C8BEA9] mb-1">WhatsApp Number (with country code)</label>
                <input
                  type="text"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-3 py-2 text-sm text-[#FAF8F5]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase text-[#C8BEA9] mb-1">Offer Code</label>
                <input
                  type="text"
                  value={settingsDraft.offerCode}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, offerCode: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-3 py-2 text-sm text-[#FAF8F5]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase text-[#C8BEA9] mb-1">Offer Banner Text</label>
              <input
                type="text"
                value={settingsDraft.offerBannerText}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, offerBannerText: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-3 py-2 text-sm text-[#FAF8F5]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase text-[#C8BEA9] mb-1">Boutique Address</label>
              <input
                type="text"
                value={settingsDraft.address}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-3 py-2 text-sm text-[#FAF8F5]"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B08729] px-6 py-2.5 text-xs font-bold uppercase text-[#0B0B0C]"
            >
              <Save className="h-4 w-4" /> Save Settings
            </button>
          </form>

          {/* Change Admin Password */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (newPass.length < 6) {
                setStatusBanner({ type: 'error', text: 'New password must be at least 6 characters.' });
                return;
              }
              const ok = await changeAdminPassword(currentPass, newPass);
              if (ok) {
                setCurrentPass('');
                setNewPass('');
                setStatusBanner({ type: 'success', text: 'Admin password updated (stored as SHA-256 hash in browser).' });
              } else {
                setStatusBanner({ type: 'error', text: 'Current password is incorrect.' });
              }
            }}
            className="rounded-2xl border border-[#D4AF37]/25 bg-[#141416] p-6 space-y-4 lg:col-span-2"
          >
            <h2 className="font-serif text-xl font-bold text-[#FAF8F5]">Admin Security (Frontend SHA-256)</h2>
            <p className="text-xs text-[#B9B0A0]">
              Change your local Admin password (hashed with SHA-256, 30-min session timeout, 5-attempt lockout). Note: For true production security, connect a backend authentication service.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="password"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                placeholder="Current Password"
                className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-3 py-2 text-sm text-[#FAF8F5]"
              />
              <input
                type="password"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="New Password (min 6 chars)"
                className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-3 py-2 text-sm text-[#FAF8F5]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/60 px-5 py-2 text-xs font-bold uppercase text-[#F6E299] hover:bg-[#D4AF37] hover:text-[#0B0B0C]"
            >
              Update Admin Password
            </button>
          </form>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#D4AF37]/40 bg-[#141416] p-6 sm:p-8 shadow-2xl">
            <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-serif text-2xl font-bold text-[#F6E299]">
                {editingId ? 'Edit Couture Product' : 'Add New Couture Product'}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-full p-1.5 text-[#C8BEA9] hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs uppercase text-[#C8BEA9] mb-1">Product Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Royal Banarasi Silk Saree"
                    className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#FAF8F5]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase text-[#C8BEA9] mb-1">Category *</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#FAF8F5]"
                    >
                      {PRESET_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#C8BEA9] mb-1">Collection</label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value as 'Women' | 'Men' | 'Unisex' })}
                      className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#FAF8F5]"
                    >
                      <option value="Women">Women</option>
                      <option value="Men">Men</option>
                      <option value="Unisex">Unisex</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase text-[#C8BEA9] mb-1">Description *</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe fabric, embroidery, craftsmanship, and occasion..."
                  className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#FAF8F5]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs uppercase text-[#C8BEA9] mb-1">Original Price (₹) *</label>
                  <input
                    type="number"
                    min={1}
                    value={form.originalPrice}
                    onChange={(e) => handlePriceChange('originalPrice', e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#FAF8F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#C8BEA9] mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    min={1}
                    value={form.sellingPrice}
                    onChange={(e) => handlePriceChange('sellingPrice', e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#FAF8F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#C8BEA9] mb-1">Discount (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={95}
                    value={form.discountPercent}
                    onChange={(e) => handlePriceChange('discountPercent', e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#FAF8F5]"
                  />
                </div>
              </div>

              {/* Sizes */}
              <div>
                <label className="block text-xs uppercase text-[#C8BEA9] mb-2">Available Sizes *</label>
                <div className="flex flex-wrap gap-2">
                  {STANDARD_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => toggleSize(sz)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        form.sizes.includes(sz)
                          ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0B0B0C]'
                          : 'border-white/15 bg-[#0B0B0C] text-[#C8BEA9]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div>
                <label className="block text-xs uppercase text-[#C8BEA9] mb-2">Available Colors *</label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {PRESET_COLORS.map((c) => {
                    const active = form.colors.some((fc) => fc.name === c.name);
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => toggleColor(c)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${
                          active
                            ? 'border-[#D4AF37] bg-[#1E1A12] text-[#F6E299]'
                            : 'border-white/15 bg-[#0B0B0C] text-[#C8BEA9]'
                        }`}
                      >
                        <span className="h-3 w-3 rounded-full border border-white/30" style={{ backgroundColor: c.hex }} />
                        {c.name}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <input
                    type="text"
                    value={customColorName}
                    onChange={(e) => setCustomColorName(e.target.value)}
                    placeholder="Custom color name"
                    className="rounded-lg border border-white/15 bg-[#0B0B0C] px-3 py-1.5 text-xs text-[#FAF8F5]"
                  />
                  <input
                    type="color"
                    value={customColorHex}
                    onChange={(e) => setCustomColorHex(e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded border border-white/15 bg-[#0B0B0C]"
                  />
                  <button
                    type="button"
                    onClick={addCustomColor}
                    className="rounded-lg border border-[#D4AF37]/40 px-3 py-1.5 text-xs text-[#F6E299] hover:bg-[#D4AF37]/15"
                  >
                    + Add Color
                  </button>
                </div>
              </div>

              {/* Media Upload */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Photos */}
                <div className="rounded-2xl border border-white/10 bg-[#0B0B0C] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-[#D4AF37]">
                      <ImageIcon className="h-4 w-4" /> Photos (JPG, PNG, WEBP)
                    </span>
                    <label className="cursor-pointer rounded-full bg-[#D4AF37] px-3 py-1 text-[11px] font-bold text-[#0B0B0C]">
                      + Upload Photos
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {form.images.map((img) => {
                      const url = resolveMediaUrl(img);
                      return (
                        <div key={img.id} className="relative aspect-square overflow-hidden rounded-lg border border-white/15">
                          {url && <img src={url} alt={img.name} className="h-full w-full object-cover" />}
                          <button
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, images: p.images.filter((i) => i.id !== img.id) }))}
                            className="absolute right-1 top-1 rounded-full bg-black/75 p-1 text-red-400 hover:text-red-300"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Videos */}
                <div className="rounded-2xl border border-white/10 bg-[#0B0B0C] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-[#D4AF37]">
                      <Film className="h-4 w-4" /> Videos (MP4)
                    </span>
                    <label className="cursor-pointer rounded-full border border-[#D4AF37]/50 px-3 py-1 text-[11px] font-semibold text-[#F6E299]">
                      + Upload MP4
                      <input
                        type="file"
                        accept="video/mp4"
                        multiple
                        onChange={handleVideoUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="space-y-2">
                    {form.videos.map((vid) => {
                      const url = resolveMediaUrl(vid);
                      return (
                        <div key={vid.id} className="rounded-lg border border-white/15 bg-[#141416] p-2">
                          {url && <video src={url} controls className="max-h-32 w-full rounded bg-black" />}
                          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#B9B0A0]">
                            <span className="truncate">{vid.name} ({formatBytes(vid.size)})</span>
                            <button
                              type="button"
                              onClick={() => setForm((p) => ({ ...p, videos: p.videos.filter((v) => v.id !== vid.id) }))}
                              className="text-red-400 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {form.videos.length === 0 && (
                      <p className="text-[11px] text-[#8C8374]">Optional: Upload MP4 runway/lookbook videos (max 50 MB).</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-4 rounded-xl border border-white/10 bg-[#0B0B0C] p-3.5 text-xs">
                {[
                  { key: 'isNewArrival', label: 'New Arrival' },
                  { key: 'isTrending', label: 'Trending' },
                  { key: 'isBestseller', label: 'Bestseller' },
                  { key: 'isFeatured', label: 'Featured' },
                  { key: 'isPublished', label: 'Published on Storefront' },
                ].map((flag) => (
                  <label key={flag.key} className="inline-flex items-center gap-2 cursor-pointer text-[#EAE3D5]">
                    <input
                      type="checkbox"
                      checked={Boolean(form[flag.key as keyof ProductFormState])}
                      onChange={(e) => setForm({ ...form, [flag.key]: e.target.checked })}
                      className="accent-[#D4AF37]"
                    />
                    {flag.label}
                  </label>
                ))}
              </div>

              {formError && (
                <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-xl border border-white/15 px-5 py-2.5 text-xs font-semibold text-[#C8BEA9]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingMedia}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B08729] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0B0C] disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {uploadingMedia ? 'Uploading...' : editingId ? 'Save Changes' : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
