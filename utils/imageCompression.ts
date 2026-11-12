import imageCompression from "browser-image-compression";
import { createClient } from "@/utils/supabase/client";

export interface CompressionResult {
  file: File;
  originalSizeKB: number;
  compressedSizeKB: number;
}

/**
 * Yüklenen fotoğrafı tarayıcıda maksimum 400 KB boyutuna,
 * maksimum 1200px genişlik/yüksekliğe ve image/webp formatına dönüştürür.
 */
export async function compressImageToWebP(
  imageFile: File
): Promise<CompressionResult> {
  const originalSizeKB = Math.round(imageFile.size / 1024);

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

  const compressedSizeKB = Math.round(webpFile.size / 1024);

  return {
    file: webpFile,
    originalSizeKB,
    compressedSizeKB,
  };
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

  const supabase = createClient();
  const uniqueSuffix = `${Date.now()}-${Math.random()
    .toString(36)
    .substring(2, 8)}`;
  const filePath = `${businessId}/${folder}/${uniqueSuffix}.webp`;

  const { error: uploadError } = await supabase.storage
    .from("menu-images")
    .upload(filePath, file, {
      contentType: "image/webp",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Görsel yüklenemedi: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from("menu-images").getPublicUrl(filePath);

  return {
    publicUrl: data.publicUrl,
    originalSizeKB,
    compressedSizeKB,
  };
}

