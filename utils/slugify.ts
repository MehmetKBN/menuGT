const TURKISH_CHAR_MAP: Record<string, string> = {
  ç: "c",
  Ç: "c",
  ğ: "g",
  Ğ: "g",
  ı: "i",
  I: "i",
  İ: "i",
  ö: "o",
  Ö: "o",
  ş: "s",
  Ş: "s",
  ü: "u",
  Ü: "u",
};

/**
 * İşletme adını veya metni URL dostu, Türkçe karaktersiz benzersiz slug formatına dönüştürür.
 * Örn: "Yumru Cafe & Bistro!" -> "yumru-cafe-bistro"
 */
export function generateSlug(text: string): string {
  if (!text) return "";

  const replaced = text
    .split("")
    .map((char) => TURKISH_CHAR_MAP[char] ?? char)
    .join("");

  return replaced
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Çakışma durumunda önerilecek aday alternatif slug listesini üretir.
 */
export function generateSlugCandidates(baseSlug: string): string[] {
  const clean = generateSlug(baseSlug);
  if (!clean) return [];

  return [
    `${clean}-merkez`,
    `${clean}-1`,
    `${clean}-cafe`,
    `${clean}-2`,
    `${clean}-tr`,
    `${clean}-menu`,
  ];
}

