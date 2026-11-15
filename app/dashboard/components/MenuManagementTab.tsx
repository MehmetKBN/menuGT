"use client";

import { useState, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  compressImageToWebP,
  uploadCompressedFile,
  deleteStorageImages,
} from "@/utils/imageCompression";
import {
  Business,
  Category,
  Product,
  QUOTA_LIMITS,
} from "@/types/database";
import {
  FolderPlus,
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Check,
  X,
  Image as ImageIcon,
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  UtensilsCrossed,
  Layers,
  Package,
  Sparkles,
  Eye,
  EyeOff,
} from "lucide-react";

interface MenuManagementTabProps {
  business: Business;
  initialCategories: Category[];
  initialProducts: Product[];
  onDataChange: (categories: Category[], products: Product[]) => void;
}

export default function MenuManagementTab({
  business,
  initialCategories,
  initialProducts,
  onDataChange,
}: MenuManagementTabProps) {
  const supabase = createClient();

  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");

  // Bildirim durumları
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Kategori ekleme & düzenleme state'leri
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null
  );
  const [editingCategoryName, setEditingCategoryName] = useState("");
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(
    null
  );
  const [movingCategory, setMovingCategory] = useState(false);
  const [togglingCategoryId, setTogglingCategoryId] = useState<string | null>(
    null
  );
  const [movingProduct, setMovingProduct] = useState(false);

  // Ürün Modal state'leri
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productCategoryId, setProductCategoryId] = useState<string>("");
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productImageUrl, setProductImageUrl] = useState<string | null>(null);
  const [pendingProductFile, setPendingProductFile] = useState<File | null>(
    null
  );
  const [productAvailable, setProductAvailable] = useState(true);
  const [productSaving, setProductSaving] = useState(false);

  // Görsel sıkıştırma state'leri
  const [imageUploading, setImageUploading] = useState(false);
  const [compressionInfo, setCompressionInfo] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const revokeBlobUrlIfNeeded = (url: string | null) => {
    if (url && url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  };

  const closeProductModal = () => {
    revokeBlobUrlIfNeeded(productImageUrl);
    setPendingProductFile(null);
    setIsProductModalOpen(false);
  };

  // Hızlı ürün işlemleri state'leri
  const [togglingProductId, setTogglingProductId] = useState<string | null>(
    null
  );
  const [deletingProductId, setDeletingProductId] = useState<string | null>(
    null
  );
  const [quickPriceProductId, setQuickPriceProductId] = useState<string | null>(
    null
  );
  const [quickPriceValue, setQuickPriceValue] = useState<string>("");

  const showNotice = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const syncState = (newCats: Category[], newProds: Product[]) => {
    setCategories(newCats);
    setProducts(newProds);
    onDataChange(newCats, newProds);
  };

  const isCategoryQuotaReached =
    categories.length >= QUOTA_LIMITS.MAX_CATEGORIES;
  const isProductQuotaReached = products.length >= QUOTA_LIMITS.MAX_PRODUCTS;

  // ============================================================================
  // KATEGORİ İŞLEMLERİ (CRUD & SIRALAMA)
  // ============================================================================

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;

    if (categories.length >= QUOTA_LIMITS.MAX_CATEGORIES) {
      showNotice(
        "error",
        `Maksimum kategori sınırına (${QUOTA_LIMITS.MAX_CATEGORIES} kategori) ulaştınız.`
      );
      return;
    }

    setCategoryLoading(true);
    const nextOrder =
      categories.length > 0
        ? Math.max(...categories.map((c) => c.sort_order)) + 1
        : 0;

    const { data, error } = await supabase
      .from("categories")
      .insert({
        business_id: business.id,
        name: trimmed,
        sort_order: nextOrder,
        is_active: true,
      })
      .select("*")
      .single();

    setCategoryLoading(false);

    if (error || !data) {
      showNotice("error", `Kategori eklenemedi: ${error?.message}`);
      return;
    }

    const updated = [...categories, data as Category];
    syncState(updated, products);
    setNewCategoryName("");
    if (selectedCategoryId === "all" && updated.length === 1) {
      setSelectedCategoryId(data.id);
    }
    showNotice("success", `"${trimmed}" kategorisi eklendi.`);
  };

  const handleSaveCategoryName = async (categoryId: string) => {
    const trimmed = editingCategoryName.trim();
    if (!trimmed) return;

    const { error } = await supabase
      .from("categories")
      .update({ name: trimmed })
      .eq("id", categoryId)
      .eq("business_id", business.id);

    if (error) {
      showNotice("error", `Kategori güncellenemedi: ${error.message}`);
      return;
    }

    const updated = categories.map((c) =>
      c.id === categoryId ? { ...c, name: trimmed } : c
    );
    syncState(updated, products);
    setEditingCategoryId(null);
    showNotice("success", "Kategori adı güncellendi.");
  };

  const handleMoveCategory = async (index: number, direction: "up" | "down") => {
    if (movingCategory) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const previousCategories = [...categories];
    const reordered = [...categories];
    const temp = reordered[index];
    reordered[index] = reordered[targetIndex];
    reordered[targetIndex] = temp;

    // Yeni sort_order değerlerini ata
    const normalized = reordered.map((cat, idx) => ({
      ...cat,
      sort_order: idx,
    }));

    setMovingCategory(true);
    syncState(normalized, products);

    // Değişen iki kategoriyi veritabanında güncelle
    const first = normalized[index];
    const second = normalized[targetIndex];

    try {
      const [resFirst, resSecond] = await Promise.all([
        supabase
          .from("categories")
          .update({ sort_order: first.sort_order })
          .eq("id", first.id)
          .eq("business_id", business.id),
        supabase
          .from("categories")
          .update({ sort_order: second.sort_order })
          .eq("id", second.id)
          .eq("business_id", business.id),
      ]);

      if (resFirst.error || resSecond.error) {
        syncState(previousCategories, products);
        showNotice(
          "error",
          "Kategori sıralaması kaydedilemedi. Lütfen tekrar deneyin."
        );
      }
    } catch {
      syncState(previousCategories, products);
      showNotice(
        "error",
        "Bağlantı hatası nedeniyle kategori sıralaması güncellenemedi."
      );
    } finally {
      setMovingCategory(false);
    }
  };

  const handleDeleteCategory = async (category: Category) => {
    const productsInCategory = products.filter(
      (p) => p.category_id === category.id
    );
    const productCountInCat = productsInCategory.length;

    const confirmMessage =
      productCountInCat > 0
        ? `"${category.name}" kategorisini silmek istediğinize emin misiniz? İçindeki ${productCountInCat} adet ürün de kalıcı olarak silinecektir.`
        : `"${category.name}" kategorisini silmek istediğinize emin misiniz?`;

    if (!window.confirm(confirmMessage)) return;

    setDeletingCategoryId(category.id);

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", category.id)
      .eq("business_id", business.id);

    setDeletingCategoryId(null);

    if (error) {
      showNotice("error", `Kategori silinemedi: ${error.message}`);
      return;
    }

    // Kategori içindeki ürünlerin görsellerini Storage'dan temizle (Yetim dosya önleme)
    const imageUrlsToRemove = productsInCategory.map((p) => p.image_url);
    await deleteStorageImages(imageUrlsToRemove);

    const updatedCategories = categories.filter((c) => c.id !== category.id);
    const updatedProducts = products.filter(
      (p) => p.category_id !== category.id
    );
    syncState(updatedCategories, updatedProducts);

    if (selectedCategoryId === category.id) {
      setSelectedCategoryId("all");
    }
    showNotice("success", `"${category.name}" kategorisi silindi.`);
  };

  const handleToggleCategoryActive = async (category: Category) => {
    if (togglingCategoryId === category.id) return;
    setTogglingCategoryId(category.id);
    const nextActive = !category.is_active;

    const { error } = await supabase
      .from("categories")
      .update({ is_active: nextActive })
      .eq("id", category.id)
      .eq("business_id", business.id);

    setTogglingCategoryId(null);

    if (error) {
      showNotice(
        "error",
        `Kategori görünürlüğü güncellenemedi: ${error.message}`
      );
      return;
    }

    const updated = categories.map((c) =>
      c.id === category.id ? { ...c, is_active: nextActive } : c
    );
    syncState(updated, products);
    showNotice(
      "success",
      nextActive
        ? `"${category.name}" kategorisi menüde tekrar görünür yapıldı.`
        : `"${category.name}" kategorisi müşteri menüsünden geçici olarak gizlendi.`
    );
  };

  // ============================================================================
  // ÜRÜN İŞLEMLERİ (MODAL, GÖRSEL SIKIŞTIRMA, TÜKENDİ ŞALTERİ, HIZLI FİYAT)
  // ============================================================================

  const openNewProductModal = () => {
    if (categories.length === 0) {
      showNotice(
        "error",
        "Ürün eklemeden önce lütfen en az bir kategori oluşturun."
      );
      return;
    }

    if (isProductQuotaReached) {
      showNotice(
        "error",
        `Maksimum ürün sınırına (${QUOTA_LIMITS.MAX_PRODUCTS} ürün) ulaştınız.`
      );
      return;
    }

    revokeBlobUrlIfNeeded(productImageUrl);
    setEditingProduct(null);
    setProductCategoryId(
      selectedCategoryId !== "all" ? selectedCategoryId : categories[0].id
    );
    setProductName("");
    setProductDescription("");
    setProductPrice("");
    setProductImageUrl(null);
    setPendingProductFile(null);
    setProductAvailable(true);
    setCompressionInfo(null);
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    revokeBlobUrlIfNeeded(productImageUrl);
    setEditingProduct(product);
    setProductCategoryId(product.category_id);
    setProductName(product.name);
    setProductDescription(product.description ?? "");
    setProductPrice(String(product.price));
    setProductImageUrl(product.image_url);
    setPendingProductFile(null);
    setProductAvailable(product.is_available);
    setCompressionInfo(null);
    setIsProductModalOpen(true);
  };

  const handleProductImageSelect = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageUploading(true);
    setCompressionInfo(null);

    try {
      // Sadece tarayıcıda WebP formatına sıkıştır ve yerel önizleme oluştur.
      // Supabase Storage'a yükleme işlemi SADECE "Kaydet" butonuna basıldığında yapılır.
      const result = await compressImageToWebP(file);
      revokeBlobUrlIfNeeded(productImageUrl);
      const localPreviewUrl = URL.createObjectURL(result.file);

      setPendingProductFile(result.file);
      setProductImageUrl(localPreviewUrl);
      setCompressionInfo(
        `Fotoğraf WebP formatına hazırlandı (${result.originalSizeKB} KB → ${result.compressedSizeKB} KB)`
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Görsel işlenirken hata oluştu.";
      showNotice("error", msg);
    } finally {
      setImageUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = productName.trim();
    const parsedPrice = parseFloat(productPrice.replace(",", "."));

    if (!trimmedName) {
      showNotice("error", "Lütfen ürün adını girin.");
      return;
    }
    if (!productCategoryId) {
      showNotice("error", "Lütfen bir kategori seçin.");
      return;
    }
    if (isNaN(parsedPrice) || parsedPrice < 0 || parsedPrice > 9999999) {
      showNotice(
        "error",
        "Lütfen 0 ile 9.999.999 arasında geçerli bir ürün fiyatı girin."
      );
      return;
    }

    if (!editingProduct && products.length >= QUOTA_LIMITS.MAX_PRODUCTS) {
      showNotice(
        "error",
        `Maksimum ${QUOTA_LIMITS.MAX_PRODUCTS} ürün sınırına ulaştınız. Yeni ürün ekleyemezsiniz.`
      );
      return;
    }

    setProductSaving(true);

    let finalImageUrl = productImageUrl;

    try {
      // Eğer kullanıcı yeni bir fotoğraf seçtiyse şimdi Storage'a yükle
      if (pendingProductFile) {
        finalImageUrl = await uploadCompressedFile(
          pendingProductFile,
          business.id,
          "products"
        );
      }
    } catch (err) {
      setProductSaving(false);
      const msg =
        err instanceof Error ? err.message : "Ürün fotoğrafı yüklenemedi.";
      showNotice("error", msg);
      return;
    }

    if (editingProduct) {
      const previousImageUrl = editingProduct.image_url;

      // Ürün Güncelleme
      const { data, error } = await supabase
        .from("products")
        .update({
          category_id: productCategoryId,
          name: trimmedName,
          description: productDescription.trim() || null,
          price: parsedPrice,
          image_url: finalImageUrl,
          is_available: productAvailable,
        })
        .eq("id", editingProduct.id)
        .eq("business_id", business.id)
        .select("*")
        .single();

      setProductSaving(false);

      if (error || !data) {
        // Veritabanı güncellenemezse az önce yüklenen yeni görseli geri sil
        if (pendingProductFile && finalImageUrl) {
          await deleteStorageImages([finalImageUrl]);
        }
        showNotice("error", `Ürün güncellenemedi: ${error?.message}`);
        return;
      }

      // Eski görsel değiştirildiyse veya kaldırıldıysa eski dosyayı Storage'dan sil
      if (previousImageUrl && previousImageUrl !== finalImageUrl) {
        await deleteStorageImages([previousImageUrl]);
      }

      revokeBlobUrlIfNeeded(productImageUrl);
      setPendingProductFile(null);

      const updatedProducts = products.map((p) =>
        p.id === editingProduct.id ? (data as Product) : p
      );
      syncState(categories, updatedProducts);
      setIsProductModalOpen(false);
      showNotice("success", `"${trimmedName}" ürünü güncellendi.`);
    } else {
      // Yeni Ürün Ekleme
      const categoryProducts = products.filter(
        (p) => p.category_id === productCategoryId
      );
      const nextSortOrder =
        categoryProducts.length > 0
          ? Math.max(...categoryProducts.map((p) => p.sort_order)) + 1
          : 0;

      const { data, error } = await supabase
        .from("products")
        .insert({
          business_id: business.id,
          category_id: productCategoryId,
          name: trimmedName,
          description: productDescription.trim() || null,
          price: parsedPrice,
          image_url: finalImageUrl,
          is_available: productAvailable,
          sort_order: nextSortOrder,
        })
        .select("*")
        .single();

      setProductSaving(false);

      if (error || !data) {
        // Veritabanı kaydı başarısız olursa az önce yüklenen görseli temizle
        if (pendingProductFile && finalImageUrl) {
          await deleteStorageImages([finalImageUrl]);
        }
        showNotice("error", `Ürün eklenemedi: ${error?.message}`);
        return;
      }

      revokeBlobUrlIfNeeded(productImageUrl);
      setPendingProductFile(null);

      const updatedProducts = [...products, data as Product];
      syncState(categories, updatedProducts);
      setIsProductModalOpen(false);
      showNotice("success", `"${trimmedName}" menüye eklendi.`);
    }
  };

  // Tek Tıkla "Stokta Var / Tükendi" Şalteri
  const handleToggleProductAvailability = async (product: Product) => {
    setTogglingProductId(product.id);
    const nextState = !product.is_available;

    const { error } = await supabase
      .from("products")
      .update({ is_available: nextState })
      .eq("id", product.id)
      .eq("business_id", business.id);

    setTogglingProductId(null);

    if (error) {
      showNotice("error", `Durum güncellenemedi: ${error.message}`);
      return;
    }

    const updatedProducts = products.map((p) =>
      p.id === product.id ? { ...p, is_available: nextState } : p
    );
    syncState(categories, updatedProducts);
  };

  // Kart Üzerinde Hızlı Fiyat Güncelleme
  const handleSaveQuickPrice = async (product: Product) => {
    const parsed = parseFloat(quickPriceValue.replace(",", "."));
    if (isNaN(parsed) || parsed < 0 || parsed > 9999999) {
      showNotice("error", "Lütfen 0 ile 9.999.999 arasında geçerli bir fiyat girin.");
      return;
    }

    const { error } = await supabase
      .from("products")
      .update({ price: parsed })
      .eq("id", product.id)
      .eq("business_id", business.id);

    if (error) {
      showNotice("error", `Fiyat güncellenemedi: ${error.message}`);
      return;
    }

    const updatedProducts = products.map((p) =>
      p.id === product.id ? { ...p, price: parsed } : p
    );
    syncState(categories, updatedProducts);
    setQuickPriceProductId(null);
    showNotice("success", `"${product.name}" fiyatı güncellendi.`);
  };

  const handleDeleteProduct = async (product: Product) => {
    if (
      !window.confirm(
        `"${product.name}" ürününü menüden silmek istediğinize emin misiniz?`
      )
    ) {
      return;
    }

    setDeletingProductId(product.id);

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id)
      .eq("business_id", business.id);

    setDeletingProductId(null);

    if (error) {
      showNotice("error", `Ürün silinemedi: ${error.message}`);
      return;
    }

    // Ürünün görselini Supabase Storage'dan temizle
    if (product.image_url) {
      await deleteStorageImages([product.image_url]);
    }

    const updatedProducts = products.filter((p) => p.id !== product.id);
    syncState(categories, updatedProducts);
    showNotice("success", `"${product.name}" silindi.`);
  };

  // Kategori İçindeki Ürün Sıralamasını Değiştir (Yukarı / Aşağı)
  const handleMoveProduct = async (
    product: Product,
    direction: "up" | "down"
  ) => {
    if (movingProduct) return;

    const catProducts = products
      .filter((p) => p.category_id === product.category_id)
      .sort((a, b) => a.sort_order - b.sort_order);

    const index = catProducts.findIndex((p) => p.id === product.id);
    if (index === -1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= catProducts.length) return;

    const previousProducts = [...products];
    const reorderedCatProducts = [...catProducts];
    const temp = reorderedCatProducts[index];
    reorderedCatProducts[index] = reorderedCatProducts[targetIndex];
    reorderedCatProducts[targetIndex] = temp;

    const normalizedCatProducts = reorderedCatProducts.map((prod, idx) => ({
      ...prod,
      sort_order: idx,
    }));

    const normalizedMap = new Map(
      normalizedCatProducts.map((p) => [p.id, p])
    );

    // Kategori içindeki yeni sıralamayı koruyarak tüm ürünler dizisini güncelle
    const updatedProducts: Product[] = [];
    const insertedCategoryIds = new Set<string>();

    for (const p of products) {
      if (p.category_id === product.category_id) {
        if (!insertedCategoryIds.has(product.category_id)) {
          updatedProducts.push(...normalizedCatProducts);
          insertedCategoryIds.add(product.category_id);
        }
      } else {
        updatedProducts.push(normalizedMap.get(p.id) ?? p);
      }
    }

    setMovingProduct(true);
    syncState(categories, updatedProducts);

    const first = normalizedCatProducts[index];
    const second = normalizedCatProducts[targetIndex];

    try {
      const [resFirst, resSecond] = await Promise.all([
        supabase
          .from("products")
          .update({ sort_order: first.sort_order })
          .eq("id", first.id)
          .eq("business_id", business.id),
        supabase
          .from("products")
          .update({ sort_order: second.sort_order })
          .eq("id", second.id)
          .eq("business_id", business.id),
      ]);

      if (resFirst.error || resSecond.error) {
        syncState(categories, previousProducts);
        showNotice(
          "error",
          "Ürün sıralaması kaydedilemedi. Lütfen tekrar deneyin."
        );
      }
    } catch {
      syncState(categories, previousProducts);
      showNotice(
        "error",
        "Bağlantı hatası nedeniyle ürün sıralaması güncellenemedi."
      );
    } finally {
      setMovingProduct(false);
    }
  };

  const filteredProducts =
    selectedCategoryId === "all"
      ? products
      : products.filter((p) => p.category_id === selectedCategoryId);

  const getCategoryName = (catId: string) =>
    categories.find((c) => c.id === catId)?.name ?? "Kategorisiz";

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Üst Kota ve Özet Göstergeleri (Mobilde Yan Yana İnce ve Kompakt Çubuk) */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
        {/* Kategori Kotası */}
        <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 px-3 py-2.5 sm:px-4 sm:py-3.5 flex flex-col justify-center gap-1.5 shadow-2xs">
          <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1 truncate">
              <Layers className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span className="sm:hidden">Kategori</span>
              <span className="hidden sm:inline">Kategori Kullanımı</span>
            </span>
            <span
              className={`shrink-0 font-bold ${
                isCategoryQuotaReached ? "text-red-600" : "text-slate-900"
              }`}
            >
              {categories.length}/{QUOTA_LIMITS.MAX_CATEGORIES}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                isCategoryQuotaReached ? "bg-red-500" : "bg-orange-600"
              }`}
              style={{
                width: `${Math.min(
                  100,
                  (categories.length / QUOTA_LIMITS.MAX_CATEGORIES) * 100
                )}%`,
              }}
            />
          </div>
        </div>

        {/* Ürün Kotası */}
        <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 px-3 py-2.5 sm:px-4 sm:py-3.5 flex flex-col justify-center gap-1.5 shadow-2xs">
          <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1 truncate">
              <Package className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span className="sm:hidden">Ürün Limiti</span>
              <span className="hidden sm:inline">
                Ürün Limiti (Başlangıç Paketi)
              </span>
            </span>
            <span
              className={`shrink-0 font-bold ${
                isProductQuotaReached ? "text-red-600" : "text-slate-900"
              }`}
            >
              {products.length}/{QUOTA_LIMITS.MAX_PRODUCTS}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                isProductQuotaReached ? "bg-red-500" : "bg-emerald-600"
              }`}
              style={{
                width: `${Math.min(
                  100,
                  (products.length / QUOTA_LIMITS.MAX_PRODUCTS) * 100
                )}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Bildirim Çubuğu */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-sm ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-900"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span className="font-medium">{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-current opacity-60 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 100 Ürün Limiti Dolduysa Uyarı */}
      {isProductQuotaReached && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">
              Başlangıç Paketi Ürün Sınırına ({QUOTA_LIMITS.MAX_PRODUCTS} Ürün)
              Ulaştınız
            </p>
            <p className="mt-0.5 opacity-90">
              Yeni ürün ekleyebilmek için mevcut ürünlerden bazılarını
              silebilirsiniz.
            </p>
          </div>
        </div>
      )}

      {/* Ana 2 Sütunlu Çalışma Alanı: Sol Kategoriler | Sağ Ürünler */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SOL SÜTUN: KATEGORİ YÖNETİMİ */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Kategoriler
              </h2>
              <p className="text-xs text-slate-500">
                Menü başlıklarınızı ekleyin ve sıralayın
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              {categories.length}/{QUOTA_LIMITS.MAX_CATEGORIES}
            </span>
          </div>

          {/* Yeni Kategori Ekleme Formu */}
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              maxLength={50}
              disabled={isCategoryQuotaReached || categoryLoading}
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder={
                isCategoryQuotaReached
                  ? "Kategori limiti doldu (15/15)"
                  : "Örn: Sıcak İçecekler, Tatlılar..."
              }
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600 disabled:bg-slate-100"
            />
            <button
              type="submit"
              disabled={
                isCategoryQuotaReached ||
                categoryLoading ||
                !newCategoryName.trim()
              }
              className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              {categoryLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FolderPlus className="w-4 h-4" />
              )}
              <span>Ekle</span>
            </button>
          </form>

          {/* Kategori Listesi */}
          {categories.length === 0 ? (
            <div className="text-center py-8 px-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 space-y-2">
              <Layers className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                Henüz kategori eklemediniz
              </p>
              <p className="text-xs text-slate-500">
                Ürünlerinizi ekleyebilmek için yukarıdaki kutudan ilk
                kategorinizi (örn: &ldquo;Kahveler&rdquo;) oluşturun.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Tüm Ürünler Filtre Seçeneği */}
              <button
                type="button"
                onClick={() => setSelectedCategoryId("all")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  selectedCategoryId === "all"
                    ? "bg-orange-600 text-white shadow-xs"
                    : "bg-slate-50 hover:bg-slate-100 text-slate-700"
                }`}
              >
                <span>Tüm Kategorilerdeki Ürünler</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    selectedCategoryId === "all"
                      ? "bg-white/20 text-white"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {products.length} ürün
                </span>
              </button>

              {categories.map((cat, idx) => {
                const isSelected = selectedCategoryId === cat.id;
                const isEditing = editingCategoryId === cat.id;
                const count = products.filter(
                  (p) => p.category_id === cat.id
                ).length;

                return (
                  <div
                    key={cat.id}
                    className={`group rounded-xl border p-2.5 transition-all flex items-center justify-between gap-2 ${
                      isSelected
                        ? "border-orange-500 bg-orange-50/50"
                        : "border-slate-200/80 bg-white hover:border-slate-300"
                    }`}
                  >
                    {isEditing ? (
                      <div className="flex items-center gap-1.5 flex-1">
                        <input
                          type="text"
                          value={editingCategoryName}
                          onChange={(e) =>
                            setEditingCategoryName(e.target.value)
                          }
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-orange-400 text-sm text-slate-900 focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveCategoryName(cat.id)}
                          className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                          title="Kaydet"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategoryId(null)}
                          className="p-1.5 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
                          title="İptal"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setSelectedCategoryId(cat.id)}
                          className="flex-1 text-left flex items-center justify-between gap-2 px-1.5 py-1 min-w-0 cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className={`font-semibold text-sm truncate ${
                                cat.is_active
                                  ? "text-slate-900"
                                  : "text-slate-400 line-through"
                              }`}
                            >
                              {cat.name}
                            </span>
                            {!cat.is_active && (
                              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 shrink-0">
                                Gizli
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">
                            {count}
                          </span>
                        </button>

                        {/* Sıralama, Gizleme ve Düzenleme/Silme Butonları */}
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0 || movingCategory}
                            onClick={() => handleMoveCategory(idx, "up")}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            title="Yukarı Taşı"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={
                              idx === categories.length - 1 || movingCategory
                            }
                            onClick={() => handleMoveCategory(idx, "down")}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            title="Aşağı Taşı"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={togglingCategoryId === cat.id}
                            onClick={() => handleToggleCategoryActive(cat)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-40 ${
                              cat.is_active
                                ? "text-slate-400 hover:text-emerald-600 hover:bg-emerald-50"
                                : "text-amber-600 bg-amber-50 hover:bg-amber-100"
                            }`}
                            title={
                              cat.is_active
                                ? "Kategoriyi Müşteri Menüsünden Geçici Gizle"
                                : "Kategoriyi Müşteri Menüsünde Göster"
                            }
                          >
                            {togglingCategoryId === cat.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : cat.is_active ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategoryId(cat.id);
                              setEditingCategoryName(cat.name);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-orange-600 hover:bg-orange-50 cursor-pointer"
                            title="İsmi Düzenle"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingCategoryId === cat.id}
                            onClick={() => handleDeleteCategory(cat)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Kategoriyi Sil"
                          >
                            {deletingCategoryId === cat.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-red-600" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* SAĞ SÜTUN: ÜRÜN YÖNETİMİ */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {selectedCategoryId === "all"
                  ? "Tüm Ürünler"
                  : `${getCategoryName(selectedCategoryId)} Ürünleri`}
              </h2>
              <p className="text-xs text-slate-500">
                Fiyatları hızlıca güncelleyin veya tükenen ürünleri tek şalterle
                gizleyin
              </p>
            </div>

            <button
              type="button"
              onClick={openNewProductModal}
              disabled={categories.length === 0 || isProductQuotaReached}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs sm:text-sm font-bold shadow-sm shadow-orange-600/20 transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              <span>Yeni Ürün Ekle</span>
            </button>
          </div>

          {/* Ürün Listesi */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 space-y-3">
              <UtensilsCrossed className="w-9 h-9 text-slate-400 mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-700">
                  {categories.length === 0
                    ? "Önce sol taraftan bir kategori ekleyin"
                    : "Bu görünümde henüz ürün bulunmuyor"}
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {categories.length > 0 &&
                    "Sağ üstteki \"Yeni Ürün Ekle\" butonuna basarak fotoğraflı veya fotoğrafsız ilk ürününüzü ekleyebilirsiniz."}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredProducts.map((product) => {
                const isQuickEditingPrice = quickPriceProductId === product.id;
                const sameCategoryProducts = products
                  .filter((p) => p.category_id === product.category_id)
                  .sort((a, b) => a.sort_order - b.sort_order);
                const idxInCategory = sameCategoryProducts.findIndex(
                  (p) => p.id === product.id
                );

                return (
                  <div
                    key={product.id}
                    className={`rounded-2xl border p-3.5 sm:p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      product.is_available
                        ? "bg-white border-slate-200/80 hover:border-slate-300"
                        : "bg-slate-50/80 border-slate-200 opacity-75"
                    }`}
                  >
                    {/* Sol: Görsel + Ürün Bilgileri */}
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200/70 overflow-hidden shrink-0 flex items-center justify-center">
                        {product.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-6 h-6 text-slate-300" />
                        )}
                      </div>

                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                            {product.name}
                          </h3>
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                            {getCategoryName(product.category_id)}
                          </span>
                          {!product.is_available && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-red-100 text-red-700">
                              TÜKENDİ
                            </span>
                          )}
                        </div>

                        {product.description && (
                          <p className="text-xs text-slate-500 line-clamp-2">
                            {product.description}
                          </p>
                        )}

                        {/* Fiyat Gösterimi & Tek Tıkla Hızlı Fiyat Güncelleme */}
                        <div className="pt-0.5 flex items-center gap-2">
                          {isQuickEditingPrice ? (
                            <div className="inline-flex items-center gap-1">
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                max="9999999"
                                value={quickPriceValue}
                                onChange={(e) =>
                                  setQuickPriceValue(e.target.value)
                                }
                                className="w-24 px-2 py-1 rounded-lg border border-orange-400 text-xs font-bold text-slate-900 focus:outline-none"
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveQuickPrice(product)}
                                className="p-1 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                                title="Fiyatı Kaydet"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setQuickPriceProductId(null)}
                                className="p-1 rounded-md bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
                                title="İptal"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setQuickPriceProductId(product.id);
                                setQuickPriceValue(String(product.price));
                              }}
                              className="inline-flex items-center gap-1 text-sm font-extrabold text-orange-600 hover:text-orange-700 cursor-pointer group/price"
                              title="Fiyatı hızlıca değiştirmek için tıklayın"
                            >
                              <span>
                                {Number(product.price).toLocaleString("tr-TR", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}{" "}
                                {business.currency || "₺"}
                              </span>
                              <Pencil className="w-3 h-3 opacity-0 group-hover/price:opacity-100 transition-opacity" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Sağ: Tükendi Şalteri + Düzenle & Sil */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 border-t sm:border-t-0 pt-2.5 sm:pt-0 border-slate-100 shrink-0">
                      {/* Anlık Stokta Var / Tükendi Şalteri */}
                      <button
                        type="button"
                        disabled={togglingProductId === product.id}
                        onClick={() => handleToggleProductAvailability(product)}
                        className="inline-flex items-center gap-2 cursor-pointer select-none"
                        title="Tek tıkla Stokta Var / Tükendi durumunu değiştir"
                      >
                        <div
                          className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                            product.is_available
                              ? "bg-emerald-500 justify-end"
                              : "bg-slate-300 justify-start"
                          }`}
                        >
                          <div className="w-5 h-5 rounded-full bg-white shadow-xs" />
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            product.is_available
                              ? "text-emerald-700"
                              : "text-slate-500"
                          }`}
                        >
                          {product.is_available ? "Stokta" : "Tükendi"}
                        </span>
                      </button>

                      <div className="flex items-center gap-0.5 sm:gap-1">
                        <button
                          type="button"
                          disabled={idxInCategory <= 0 || movingProduct}
                          onClick={() => handleMoveProduct(product, "up")}
                          className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                          title="Kategorisinde Yukarı Taşı"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={
                            idxInCategory === -1 ||
                            idxInCategory >= sameCategoryProducts.length - 1 ||
                            movingProduct
                          }
                          onClick={() => handleMoveProduct(product, "down")}
                          className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                          title="Kategorisinde Aşağı Taşı"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditProductModal(product)}
                          className="p-2 rounded-xl text-slate-500 hover:text-orange-600 hover:bg-orange-50 transition-colors cursor-pointer"
                          title="Ürünü Düzenle"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingProductId === product.id}
                          onClick={() => handleDeleteProduct(product)}
                          className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Ürünü Sil"
                        >
                          {deletingProductId === product.id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-red-600" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================
          ÜRÜN EKLEME / DÜZENLEME MODALI
         ======================================================================== */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 sm:p-7 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {editingProduct ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}
                </h3>
                <p className="text-xs text-slate-500">
                  Fotoğraflar otomatik olarak WebP formatına sıkıştırılır
                </p>
              </div>
              <button
                type="button"
                onClick={closeProductModal}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              {/* Kategori Seçimi */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Kategori <span className="text-orange-600">*</span>
                </label>
                <select
                  required
                  value={productCategoryId}
                  onChange={(e) => setProductCategoryId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Ürün Adı & Fiyat */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Ürün Adı <span className="text-orange-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="Örn: Çay, Adana Kebap, Cheesecake"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Fiyat ({business.currency || "₺"}){" "}
                    <span className="text-orange-600">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="9999999"
                    step="0.01"
                    value={productPrice}
                    onChange={(e) => setProductPrice(e.target.value)}
                    placeholder="45.00"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600"
                  />
                </div>
              </div>

              {/* Ürün Açıklaması */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Açıklama / İçindekiler (Opsiyonel)
                </label>
                <textarea
                  rows={2}
                  maxLength={220}
                  value={productDescription}
                  onChange={(e) => setProductDescription(e.target.value)}
                  placeholder="Örn: Taze demlenmiş Rize çayı veya 180gr dana köfte, karamelize soğan, patates kızartması ile..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600 resize-none"
                />
              </div>

              {/* Ürün Görseli (WebP Sıkıştırmalı) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Ürün Fotoğrafı (Opsiyonel)
                </label>

                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                    {productImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={productImageUrl}
                        alt="Ürün önizleme"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-7 h-7 text-slate-300" />
                    )}
                  </div>

                  <div className="space-y-2 flex-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleProductImageSelect}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={imageUploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-all cursor-pointer disabled:opacity-60"
                      >
                        {imageUploading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-orange-600" />
                            <span>Sıkıştırılıyor & Yükleniyor...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-orange-600" />
                            <span>
                              {productImageUrl
                                ? "Fotoğrafı Değiştir"
                                : "Fotoğraf Seç"}
                            </span>
                          </>
                        )}
                      </button>

                      {productImageUrl && !imageUploading && (
                        <button
                          type="button"
                          onClick={() => {
                            revokeBlobUrlIfNeeded(productImageUrl);
                            setPendingProductFile(null);
                            setProductImageUrl(null);
                            setCompressionInfo(null);
                          }}
                          className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                        >
                          Kaldır
                        </button>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-500">
                      Yüksek boyutlu fotoğraflar otomatik olarak{" "}
                      <strong>WebP (maks. 400KB)</strong> formatına küçültülür.
                    </p>
                  </div>
                </div>

                {compressionInfo && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{compressionInfo}</span>
                  </div>
                )}
              </div>

              {/* Stok Durumu */}
              <div className="pt-1 flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Stok Durumu (Menüde Göster)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Kapatırsanız ürün müşterilere &ldquo;Tükendi&rdquo; olarak
                    görünür
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setProductAvailable(!productAvailable)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center cursor-pointer ${
                    productAvailable
                      ? "bg-emerald-500 justify-end"
                      : "bg-slate-300 justify-start"
                  }`}
                >
                  <div className="w-5 h-5 rounded-full bg-white shadow-xs" />
                </button>
              </div>

              {/* Modal Alt Butonları */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeProductModal}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={productSaving || imageUploading}
                  className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-orange-300 text-white text-xs sm:text-sm font-bold shadow-sm shadow-orange-600/20 flex items-center gap-2 cursor-pointer"
                >
                  {productSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Kaydediliyor...</span>
                    </>
                  ) : (
                    <span>
                      {editingProduct ? "Değişiklikleri Kaydet" : "Ürünü Ekle"}
                    </span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

