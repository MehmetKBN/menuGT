import imageCompression from "browser-image-compression";
import { createClient } from "@/utils/supabase/client";

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
];
const MAX_RAW_FILE_SIZE_BYTES = 15 * 1024 * 1024; // Maksimum 15 MB ham dosya sınırı (Mobil RAM koruması)

export interface CompressionResult {
  file: File;
  originalSizeKB: number;
  compressedSizeKB: number;
}

/**
 * Yüklenen fotoğrafı tarayıcıda doğrulayıp maksimum 400 KB boyutuna,
 * maksimum 1200px genişlik/yüksekliğe ve image/webp formatına dönüştürür.
 */
export async function compressImageToWebP(
  imageFile: File
): Promise<CompressionResult> {
  if (
    !imageFile.type ||
    (!ALLOWED_IMAGE_TYPES.includes(imageFile.type.toLowerCase()) &&
      !imageFile.type.startsWith("image/"))
  ) {
    throw new Error(
      "Geçersiz dosya formatı. Lütfen sadece JPG, PNG, WebP veya GIF formatında bir görsel seçin."
    );
  }

  if (imageFile.size > MAX_RAW_FILE_SIZE_BYTES) {
    throw new Error(
      "Seçilen görsel çok büyük (Maksimum 15 MB). Lütfen daha küçük boyutlu bir fotoğraf seçin."
    );
  }

  const originalSizeKB = Math.max(1, Math.round(imageFile.size / 1024));

  const options = {
    maxSizeMB: 0.4, // Maksimum ~400 KB (400-500 KB sınırı)
    maxWidthOrHeight: 1200,
    useWebWorker: true,
    fileType: "image/webp",
    initialQuality: 0.82,
  };

  const compressedBlob = await imageCompression(imageFile, options);

  const baseName = imageFile.name.replace(/\.[^/.]+$/, "") || "gorsel";
  const webpFile = new File([compressedBlob], `${baseName}.webp`, {
    type: "image/webp",
    lastModified: Date.now(),
  });

  const compressedSizeKB = Math.max(1, Math.round(webpFile.size / 1024));

  return {
    file: webpFile,
    originalSizeKB,
    compressedSizeKB,
  };
}

/**
 * Daha önce sıkıştırılmış WebP dosyasını Supabase Storage 'menu-images' bucket'ına yükler.
 * Sadece "Kaydet" butonuna basıldığında çağrılarak yetim (orphan) dosya oluşmasını engeller.
 */
export async function uploadCompressedFile(
  webpFile: File,
  businessId: string,
  folder: "logos" | "products"
): Promise<string> {
  const supabase = createClient();
  const uniqueSuffix = `${Date.now()}-${Math.random()
    .toString(36)
    .substring(2, 8)}`;
  const filePath = `${businessId}/${folder}/${uniqueSuffix}.webp`;

  const { error: uploadError } = await supabase.storage
    .from("menu-images")
    .upload(filePath, webpFile, {
      contentType: "image/webp",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Görsel yüklenemedi: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from("menu-images").getPublicUrl(filePath);
  return data.publicUrl;
}

/**
 * Fotoğrafı istemci tarafında WebP'ye sıkıştırır ve Supabase Storage 'menu-images' bucket'ına yükler.
 */
export async function compressAndUploadImage(
  imageFile: File,
  businessId: string,
  folder: "logos" | "products"
): Promise<{
  publicUrl: string;
  originalSizeKB: number;
  compressedSizeKB: number;
}> {
  const { file, originalSizeKB, compressedSizeKB } =
    await compressImageToWebP(imageFile);

  const publicUrl = await uploadCompressedFile(file, businessId, folder);

  return {
    publicUrl,
    originalSizeKB,
    compressedSizeKB,
  };
}

/**
 * Supabase Storage public URL'sinden bucket içi dosya yolunu (path) güvenli şekilde ayrıştırır.
 * Örn: "https://.../storage/v1/object/public/menu-images/uuid/products/123.webp" -> "uuid/products/123.webp"
 */
export function extractStoragePathFromUrl(
  url: string | null | undefined
): string | null {
  if (!url) return null;
  const marker = "/storage/v1/object/public/menu-images/";
  const idx = url.indexOf(marker);
  if (idx === -1) return null;

  const rawPath = url.substring(idx + marker.length).split("?")[0];
  return rawPath ? decodeURIComponent(rawPath) : null;
}

/**
 * Silinen veya değiştirilen ürün/logo görsellerini Supabase Storage ('menu-images') içinden
 * sessizce ve güvenli şekilde temizler (Yetim / Orphan dosya oluşumunu önler).
 */
export async function deleteStorageImages(
  urls: (string | null | undefined)[]
): Promise<void> {
  try {
    const paths = Array.from(
      new Set(
        urls
          .map((u) => extractStoragePathFromUrl(u))
          .filter((p): p is string => Boolean(p))
      )
    );

    if (paths.length === 0) return;

    const supabase = createClient();
    await supabase.storage.from("menu-images").remove(paths);
  } catch {
    // Storage temizleme hatası ana kullanıcı akışını kesintiye uğratmamalıdır
  }
}
