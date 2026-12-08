import { books as fixtureBooks } from "@/features/catalog/data";
import type { Book } from "@/features/catalog/types";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

export type LearningBook = {
  id: string;
  cartBookId: string;
  slug: string;
  title: string;
  arabicTitle: string;
  author: string;
  volumeCount: number;
  price: number;
  position: number;
  quantity: number;
  objective: string;
  durationWeeks: number | null;
};

export type LearningRoadmap = {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: string;
  books: LearningBook[];
};

export type Curriculum = {
  id: string;
  slug: string;
  title: string;
  organization: string;
  academicYear: string;
  level: string;
  semester: string;
  books: LearningBook[];
};

type BookRow = {
  id: string;
  slug: string;
  title: string;
  arabic_title: string | null;
  author: string;
  volume_count: number;
  price: number;
};

const fixtureBySlug = new Map(fixtureBooks.map((book) => [book.slug, book]));
const fixtureSlugAliases: Record<string, string> = {
  "an-nahwu-al-wadhih": "nahwu-wadhih"
};

function getFixtureBook(slug: string) {
  return fixtureBySlug.get(slug) ?? fixtureBySlug.get(fixtureSlugAliases[slug]);
}

function makeLearningBook(
  book: BookRow,
  position: number,
  options: { objective?: string | null; durationWeeks?: number | null; quantity?: number } = {}
): LearningBook {
  const fixture = getFixtureBook(book.slug);
  return {
    id: book.id,
    cartBookId: fixture?.id ?? book.id,
    slug: book.slug,
    title: book.title,
    arabicTitle: book.arabic_title ?? fixture?.arabicTitle ?? "",
    author: book.author,
    volumeCount: book.volume_count,
    price: book.price,
    position,
    quantity: options.quantity ?? 1,
    objective: options.objective ?? "Mempelajari pokok bahasan utama kitab.",
    durationWeeks: options.durationWeeks ?? null
  };
}

function fixtureBookRow(book: Book): BookRow {
  return {
    id: book.id,
    slug: book.slug,
    title: book.title,
    arabic_title: book.arabicTitle,
    author: book.author,
    volume_count: book.volumeCount,
    price: book.price
  };
}

function getFixtureRoadmaps(): LearningRoadmap[] {
  const definitions = [
    {
      id: "fixture-roadmap-basic",
      slug: "dasar-hadis-bahasa-arab",
      title: "Dasar Hadis dan Bahasa Arab",
      description: "Mulai dari kaidah bahasa, lalu membaca hadis pilihan secara bertahap.",
      level: "beginner",
      books: [
        ["an-nahwu-al-wadhih", "Memahami susunan kalimat Arab.", 8],
        ["al-arbain-an-nawawiyah", "Mengenal hadis-hadis pokok.", 6],
        ["riyadhus-shalihin", "Menghubungkan hadis dengan adab dan ibadah.", 8]
      ] as const
    },
    {
      id: "fixture-roadmap-intermediate",
      slug: "fikih-syafii-menengah",
      title: "Fikih Syafi'i Menengah",
      description: "Membaca matan fikih dan memperkuat pemahaman dengan kitab pendamping.",
      level: "intermediate",
      books: [
        ["fathul-qarib", "Membaca matan dan penjelasan fikih dasar.", 12],
        ["riyadhus-shalihin", "Menerapkan dalil dan adab dalam praktik.", 10]
      ] as const
    },
    {
      id: "fixture-roadmap-advanced",
      slug: "kajian-turats-lanjutan",
      title: "Kajian Turats Lanjutan",
      description: "Jalur pengayaan untuk pembaca yang telah memiliki dasar ilmu.",
      level: "advanced",
      books: [
        ["ihya-ulumuddin", "Mengkaji tema adab dan penyucian jiwa secara terarah.", 16],
        ["shahih-bukhari", "Menelaah susunan bab dan sumber hadis.", 20]
      ] as const
    }
  ];

  return definitions.map((definition) => ({
    id: definition.id,
    slug: definition.slug,
    title: definition.title,
    description: definition.description,
    level: definition.level,
    books: definition.books.flatMap(([slug, objective, durationWeeks], index) => {
      const book = fixtureBooks.find((candidate) => candidate.slug === slug);
      return book ? [makeLearningBook(fixtureBookRow(book), index + 1, { objective, durationWeeks })] : [];
    })
  }));
}

function getFixtureCurricula(): Curriculum[] {
  const definitions = [
    {
      id: "fixture-curriculum-basic",
      slug: "kurikulum-pesantren-dasar",
      title: "Kurikulum Pesantren — Tingkat Dasar",
      organization: "Program dasar",
      academicYear: "2026/2027",
      level: "beginner",
      semester: "Semester 1",
      books: [
        ["aqidatul-awam", 1],
        ["an-nahwu-al-wadhih", 1],
        ["al-arbain-an-nawawiyah", 1]
      ] as const
    },
    {
      id: "fixture-curriculum-intermediate",
      slug: "kurikulum-pesantren-menengah",
      title: "Kurikulum Pesantren — Tingkat Menengah",
      organization: "Program menengah",
      academicYear: "2026/2027",
      level: "intermediate",
      semester: "Semester 2",
      books: [
        ["fathul-qarib", 1],
        ["riyadhus-shalihin", 1],
        ["tafsir-jalalain", 1]
      ] as const
    }
  ];

  return definitions.map((definition) => ({
    id: definition.id,
    slug: definition.slug,
    title: definition.title,
    organization: definition.organization,
    academicYear: definition.academicYear,
    level: definition.level,
    semester: definition.semester,
    books: definition.books.flatMap(([slug, quantity], index) => {
      const book = fixtureBooks.find((candidate) => candidate.slug === slug);
      return book
        ? [makeLearningBook(fixtureBookRow(book), index + 1, {
            quantity,
            objective: `Bahan ajar ${definition.semester.toLowerCase()}.`
          })]
        : [];
    })
  }));
}

async function loadBooksById(bookIds: string[]) {
  if (bookIds.length === 0) return new Map<string, BookRow>();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("books")
    .select("id, slug, title, arabic_title, author, volume_count, price")
    .in("id", bookIds)
    .eq("is_published", true);
  if (error) throw new Error(`Tidak dapat memuat kitab pembelajaran: ${error.message}`);
  return new Map((data ?? []).map((book) => [book.id, book as BookRow]));
}

export async function getRoadmaps(): Promise<LearningRoadmap[]> {
  if (!isSupabaseServerConfigured()) return getFixtureRoadmaps();
  const supabase = await createSupabaseServerClient();
  const { data: rows, error } = await supabase
    .from("learning_roadmaps")
    .select("id, slug, title, description, level")
    .eq("is_published", true)
    .order("created_at", { ascending: true });
  if (error) throw new Error(`Tidak dapat memuat learning roadmap: ${error.message}`);
  if (!rows?.length) return [];

  const roadmapIds = rows.map((row) => row.id);
  const { data: links, error: linksError } = await supabase
    .from("roadmap_books")
    .select("roadmap_id, book_id, position, learning_objective, duration_weeks")
    .in("roadmap_id", roadmapIds)
    .order("position", { ascending: true });
  if (linksError) throw new Error(`Tidak dapat memuat daftar kitab roadmap: ${linksError.message}`);
  const booksById = await loadBooksById([...new Set((links ?? []).map((link) => link.book_id))]);

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description ?? "",
    level: row.level,
    books: (links ?? []).flatMap((link) => {
      if (link.roadmap_id !== row.id) return [];
      const book = booksById.get(link.book_id);
      return book
        ? [makeLearningBook(book, link.position, {
            objective: link.learning_objective,
            durationWeeks: link.duration_weeks
          })]
        : [];
    })
  }));
}

export async function getRoadmap(slug: string): Promise<LearningRoadmap | null> {
  return (await getRoadmaps()).find((roadmap) => roadmap.slug === slug) ?? null;
}

export async function getCurricula(): Promise<Curriculum[]> {
  if (!isSupabaseServerConfigured()) return getFixtureCurricula();
  const supabase = await createSupabaseServerClient();
  const { data: rows, error } = await supabase
    .from("curricula")
    .select("id, slug, title, organization, academic_year, level, semester")
    .eq("is_published", true)
    .order("level", { ascending: true });
  if (error) throw new Error(`Tidak dapat memuat paket kurikulum: ${error.message}`);
  if (!rows?.length) return [];

  const curriculumIds = rows.map((row) => row.id);
  const { data: links, error: linksError } = await supabase
    .from("curriculum_books")
    .select("curriculum_id, book_id, quantity, position")
    .in("curriculum_id", curriculumIds)
    .order("position", { ascending: true });
  if (linksError) throw new Error(`Tidak dapat memuat isi kurikulum: ${linksError.message}`);
  const booksById = await loadBooksById([...new Set((links ?? []).map((link) => link.book_id))]);

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    organization: row.organization ?? "",
    academicYear: row.academic_year ?? "",
    level: row.level,
    semester: row.semester ?? "",
    books: (links ?? []).flatMap((link) => {
      if (link.curriculum_id !== row.id) return [];
      const book = booksById.get(link.book_id);
      return book ? [makeLearningBook(book, link.position, { quantity: link.quantity })] : [];
    })
  }));
}

export async function getCurriculum(slug: string): Promise<Curriculum | null> {
  return (await getCurricula()).find((curriculum) => curriculum.slug === slug) ?? null;
}
