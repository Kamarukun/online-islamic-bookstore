insert into public.categories (name, slug)
values
  ('Hadis', 'hadis'),
  ('Fikih', 'fikih'),
  ('Bahasa Arab', 'bahasa-arab'),
  ('Pendidikan', 'pendidikan'),
  ('Tafsir', 'tafsir'),
  ('Akidah', 'akidah'),
  ('Akhlak & Tasawuf', 'akhlak-tasawuf')
on conflict (slug) do update set name = excluded.name;

insert into public.publishers (name, slug, country)
values
  ('Darul Minhaj', 'darul-minhaj', 'Indonesia'),
  ('Pustaka Sunnah', 'pustaka-sunnah', 'Indonesia'),
  ('Darul Ilmi Press', 'darul-ilmi-press', 'Indonesia')
on conflict (slug) do update set name = excluded.name, country = excluded.country;

insert into public.books (
  slug, title, arabic_title, author, editor, publisher_id, category_id,
  school, difficulty, paper_type, cover_type, volume_count, description,
  price, stock, popularity, published_at, is_published
)
values
  (
    'riyadhus-shalihin', 'Riyadhus Shalihin', 'رياض الصالحين', 'Imam An-Nawawi',
    'Tim Tahqiq Darul Ilmi', (select id from public.publishers where slug = 'darul-minhaj'),
    (select id from public.categories where slug = 'hadis'), 'Syafi''i', 'beginner',
    'bookpaper', 'hard_cover', 2, 'Himpunan hadis pilihan tentang adab, ibadah, dan kehidupan.',
    185000, 18, 96, '2025-02-14', true
  ),
  (
    'al-arbain-an-nawawiyah', 'Al-Arba''in An-Nawawiyah', 'الأربعون النووية', 'Imam An-Nawawi',
    'Ust. Ahmad Zainuddin', (select id from public.publishers where slug = 'pustaka-sunnah'),
    (select id from public.categories where slug = 'hadis'), 'Syafi''i', 'beginner',
    'hvs', 'soft_cover', 1, 'Empat puluh dua hadis inti untuk dasar memahami agama.',
    68000, 32, 88, '2024-11-02', true
  ),
  (
    'fathul-qarib', 'Fathul Qarib Al-Mujib', 'فتح القريب المجيب', 'Syekh Muhammad bin Qasim',
    'Ust. H. M. Faqih', (select id from public.publishers where slug = 'darul-minhaj'),
    (select id from public.categories where slug = 'fikih'), 'Syafi''i', 'intermediate',
    'hvs', 'soft_cover', 1, 'Syarah matan fikih dasar yang disusun sistematis.',
    79000, 22, 84, '2025-01-08', true
  ),
  (
    'an-nahwu-al-wadhih', 'An-Nahwu Al-Wadhih', 'النحو الواضح', 'Ali Al-Jarim & Mustafa Amin',
    'Tim Bahasa Darul Ilmi', (select id from public.publishers where slug = 'darul-ilmi-press'),
    (select id from public.categories where slug = 'bahasa-arab'), 'Umum', 'beginner',
    'hvs', 'soft_cover', 3, 'Pelajaran tata bahasa Arab bertahap dengan contoh dan latihan.',
    156000, 24, 79, '2025-03-01', true
  ),
  (
    'panduan-belajar-kitab-kontemporer', 'Panduan Belajar Kitab Kontemporer',
    'دليل دراسة الكتب المعاصرة', 'Tim Kurikulum Darul Ilmi', 'Ust. Ahmad Zainuddin',
    (select id from public.publishers where slug = 'darul-ilmi-press'),
    (select id from public.categories where slug = 'pendidikan'), 'Umum', 'beginner',
    'bookpaper', 'soft_cover', 1, 'Panduan bertahap memilih dan mempelajari kitab klasik dan kontemporer.',
    99000, 40, 75, '2025-06-01', true
  ),
  (
    'adab-belajar-era-digital', 'Adab Belajar di Era Digital',
    'آداب التعلم في العصر الرقمي', 'Tim Pendidikan Darul Ilmi', 'Tim Kurikulum Darul Ilmi',
    (select id from public.publishers where slug = 'darul-ilmi-press'),
    (select id from public.categories where slug = 'pendidikan'), 'Umum', 'beginner',
    'hvs', 'soft_cover', 1, 'Panduan kontemporer untuk menjaga adab, fokus, dan disiplin belajar.',
    85000, 28, 72, '2025-08-15', true
  )
on conflict (slug) do update set
  title = excluded.title,
  arabic_title = excluded.arabic_title,
  author = excluded.author,
  editor = excluded.editor,
  publisher_id = excluded.publisher_id,
  category_id = excluded.category_id,
  school = excluded.school,
  difficulty = excluded.difficulty,
  paper_type = excluded.paper_type,
  cover_type = excluded.cover_type,
  volume_count = excluded.volume_count,
  description = excluded.description,
  price = excluded.price,
  stock = excluded.stock,
  popularity = excluded.popularity,
  published_at = excluded.published_at,
  is_published = excluded.is_published;

insert into public.books (
  slug, title, arabic_title, author, editor, publisher_id, category_id,
  school, difficulty, paper_type, cover_type, volume_count, description,
  price, stock, popularity, published_at, is_published
)
values
  (
    'aqidatul-awam', 'Aqidatul Awam', 'عقيدة العوام', 'Syekh Ahmad Al-Marzuqi',
    'KH. Abdullah Faqih', (select id from public.publishers where slug = 'pustaka-sunnah'),
    (select id from public.categories where slug = 'akidah'), 'Asy''ariyah', 'beginner',
    'hvs', 'soft_cover', 1, 'Nazam ringkas pengantar akidah dengan panduan belajar.',
    45000, 41, 74, '2024-12-17', true
  ),
  (
    'tafsir-jalalain', 'Tafsir Jalalain', 'تفسير الجلالين', 'Jalaluddin Al-Mahalli & As-Suyuthi',
    'Dr. Muhammad A. Syakir', (select id from public.publishers where slug = 'darul-minhaj'),
    (select id from public.categories where slug = 'tafsir'), 'Syafi''i', 'intermediate',
    'bookpaper', 'hard_cover', 2, 'Tafsir ringkas yang dikenal luas di lingkungan pesantren.',
    245000, 7, 92, '2024-08-20', true
  ),
  (
    'ihya-ulumuddin', 'Ihya'' Ulumiddin', 'إحياء علوم الدين', 'Imam Abu Hamid Al-Ghazali',
    'Syekh Abdul Halim Mahmud', (select id from public.publishers where slug = 'darul-minhaj'),
    (select id from public.categories where slug = 'akhlak-tasawuf'), 'Syafi''i', 'advanced',
    'bookpaper', 'hard_cover', 4, 'Karya klasik tentang penyucian jiwa, ibadah, dan adab.',
    560000, 5, 97, '2023-06-11', true
  ),
  (
    'shahih-bukhari', 'Shahih Al-Bukhari', 'صحيح البخاري', 'Imam Muhammad Al-Bukhari',
    'M. Fuad Abdul Baqi', (select id from public.publishers where slug = 'darul-minhaj'),
    (select id from public.categories where slug = 'hadis'), 'Umum', 'advanced',
    'bookpaper', 'hard_cover', 5, 'Koleksi hadis sahih dengan penyusunan bab yang menjadi rujukan.',
    790000, 3, 99, '2022-10-05', true
  )
on conflict (slug) do update set
  title = excluded.title,
  arabic_title = excluded.arabic_title,
  author = excluded.author,
  editor = excluded.editor,
  publisher_id = excluded.publisher_id,
  category_id = excluded.category_id,
  school = excluded.school,
  difficulty = excluded.difficulty,
  paper_type = excluded.paper_type,
  cover_type = excluded.cover_type,
  volume_count = excluded.volume_count,
  description = excluded.description,
  price = excluded.price,
  stock = excluded.stock,
  popularity = excluded.popularity,
  published_at = excluded.published_at,
  is_published = excluded.is_published;

insert into public.book_variants (
  book_id, sku, label, paper_type, cover_type, unit_price, stock_available,
  preorder_capacity, weight_grams, is_active
)
select b.id, seed.sku, seed.label, seed.paper_type, seed.cover_type, seed.unit_price,
       seed.stock_available, seed.preorder_capacity, seed.weight_grams, true
from (values
  ('riyadhus-shalihin', 'DI-RS-STANDARD', 'Edisi standar', 'bookpaper', 'hard_cover', 185000, 18, 24, 1040),
  ('riyadhus-shalihin', 'DI-RS-ALTERNATE', 'Edisi alternatif', 'hvs', 'soft_cover', 200000, 9, 12, 1120),
  ('al-arbain-an-nawawiyah', 'DI-ARB-STANDARD', 'Edisi standar', 'hvs', 'soft_cover', 68000, 32, 32, 520),
  ('fathul-qarib', 'DI-FQ-STANDARD', 'Edisi standar', 'hvs', 'soft_cover', 79000, 22, 24, 520),
  ('an-nahwu-al-wadhih', 'DI-NAH-STANDARD', 'Edisi standar', 'hvs', 'soft_cover', 156000, 24, 30, 1560),
  ('aqidatul-awam', 'DI-AQIDAH-STANDARD', 'Edisi standar', 'hvs', 'soft_cover', 45000, 41, 48, 520),
  ('tafsir-jalalain', 'DI-TAFSIR-STANDARD', 'Edisi standar', 'bookpaper', 'hard_cover', 245000, 7, 10, 1040),
  ('ihya-ulumuddin', 'DI-IHYA-STANDARD', 'Edisi standar', 'bookpaper', 'hard_cover', 560000, 5, 8, 2080),
  ('shahih-bukhari', 'DI-BUKHARI-STANDARD', 'Edisi standar', 'bookpaper', 'hard_cover', 790000, 3, 5, 2600),
  ('panduan-belajar-kitab-kontemporer', 'DI-PANDUAN-STANDARD', 'Edisi standar', 'bookpaper', 'soft_cover', 99000, 40, 48, 620),
  ('adab-belajar-era-digital', 'DI-ADAB-DIGITAL-STANDARD', 'Edisi standar', 'hvs', 'soft_cover', 85000, 28, 36, 520)
) as seed(book_slug, sku, label, paper_type, cover_type, unit_price, stock_available, preorder_capacity, weight_grams)
join public.books b on b.slug = seed.book_slug
on conflict (sku) do update set
  label = excluded.label,
  unit_price = excluded.unit_price,
  preorder_capacity = greatest(book_variants.preorder_reserved, excluded.preorder_capacity),
  weight_grams = excluded.weight_grams,
  is_active = true,
  updated_at = now();

insert into public.book_fihris (book_id, position, title_arabic, title_latin, start_page)
select b.id, seed.position, seed.title_arabic, seed.title_latin, seed.start_page
from (values
  ('riyadhus-shalihin', 1, 'باب الإخلاص', 'Keikhlasan dan niat', 1),
  ('riyadhus-shalihin', 2, 'باب التوبة', 'Taubat', 17),
  ('riyadhus-shalihin', 3, 'باب الصبر', 'Kesabaran', 42),
  ('al-arbain-an-nawawiyah', 1, 'الأعمال بالنيات', 'Amal bergantung niat', 1),
  ('al-arbain-an-nawawiyah', 2, 'مراتب الدين', 'Tingkatan agama', 8),
  ('fathul-qarib', 1, 'كتاب الطهارة', 'Kitab bersuci', 1),
  ('fathul-qarib', 2, 'كتاب الصلاة', 'Kitab salat', 31),
  ('an-nahwu-al-wadhih', 1, 'الكلمة', 'Kata dalam bahasa Arab', 1),
  ('an-nahwu-al-wadhih', 2, 'الجملة المفيدة', 'Kalimat sempurna', 23)
) as seed(book_slug, position, title_arabic, title_latin, start_page)
join public.books b on b.slug = seed.book_slug
on conflict (book_id, position) do update set
  title_arabic = excluded.title_arabic,
  title_latin = excluded.title_latin,
  start_page = excluded.start_page;

delete from public.wholesale_price_tiers
where book_id is null and minimum_units in (10, 25, 50);

insert into public.wholesale_price_tiers (minimum_units, discount_percent, book_id, is_active)
values (10, 5, null, true), (25, 10, null, true), (50, 15, null, true)
on conflict (book_id, minimum_units) do nothing;

insert into public.learning_roadmaps (title, slug, description, level, is_published)
values
  ('Tahap Dasar: Hadis dan Bahasa Arab', 'tahap-dasar-hadis-bahasa-arab',
   'Jalur belajar pemula dari dasar bahasa dan hadis pilihan.', 'beginner', true),
  ('Tahap Menengah: Fikih Syafi''i', 'tahap-menengah-fikih-syafii',
   'Jalur bertahap untuk membaca matan dan syarah fikih.', 'intermediate', true)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  level = excluded.level,
  is_published = excluded.is_published;

insert into public.roadmap_books (roadmap_id, book_id, position, learning_objective, duration_weeks)
select r.id, b.id, seed.position, seed.objective, seed.weeks
from (values
  ('tahap-dasar-hadis-bahasa-arab', 'an-nahwu-al-wadhih', 1, 'Mengenali struktur kalimat Arab.', 8),
  ('tahap-dasar-hadis-bahasa-arab', 'al-arbain-an-nawawiyah', 2, 'Memahami hadis-hadis pokok.', 6),
  ('tahap-menengah-fikih-syafii', 'fathul-qarib', 1, 'Membaca susunan fikih dasar.', 12),
  ('tahap-menengah-fikih-syafii', 'riyadhus-shalihin', 2, 'Mengaitkan hadis dengan praktik ibadah.', 10)
) as seed(roadmap_slug, book_slug, position, objective, weeks)
join public.learning_roadmaps r on r.slug = seed.roadmap_slug
join public.books b on b.slug = seed.book_slug
on conflict (roadmap_id, position) do update set
  book_id = excluded.book_id,
  learning_objective = excluded.learning_objective,
  duration_weeks = excluded.duration_weeks;

insert into public.learning_roadmaps (title, slug, description, level, is_published)
values (
  'Kajian Turats Tingkat Lanjut',
  'kajian-turats-lanjutan',
  'Jalur pengayaan kitab klasik untuk pembaca tingkat lanjut.',
  'advanced',
  true
)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  level = excluded.level,
  is_published = excluded.is_published;

insert into public.roadmap_books (roadmap_id, book_id, position, learning_objective, duration_weeks)
select r.id, b.id, seed.position, seed.objective, seed.weeks
from (values
  ('kajian-turats-lanjutan', 'ihya-ulumuddin', 1, 'Mengkaji adab dan penyucian jiwa secara terarah.', 16),
  ('kajian-turats-lanjutan', 'shahih-bukhari', 2, 'Menelaah susunan bab dan sumber hadis.', 20)
) as seed(roadmap_slug, book_slug, position, objective, weeks)
join public.learning_roadmaps r on r.slug = seed.roadmap_slug
join public.books b on b.slug = seed.book_slug
on conflict (roadmap_id, position) do update set
  book_id = excluded.book_id,
  learning_objective = excluded.learning_objective,
  duration_weeks = excluded.duration_weeks;

insert into public.curricula (slug, title, organization, academic_year, level, semester, is_published)
values
  ('kurikulum-pesantren-dasar', 'Kurikulum Pesantren — Tingkat Dasar', 'Program dasar', '2026/2027', 'beginner', 'Semester 1', true),
  ('kurikulum-pesantren-menengah', 'Kurikulum Pesantren — Tingkat Menengah', 'Program menengah', '2026/2027', 'intermediate', 'Semester 2', true),
  ('kurikulum-pesantren-lanjut', 'Kurikulum Pesantren — Tingkat Lanjut', 'Program lanjutan', '2026/2027', 'advanced', 'Semester 1', true)
on conflict (slug) do update set
  title = excluded.title,
  organization = excluded.organization,
  academic_year = excluded.academic_year,
  level = excluded.level,
  semester = excluded.semester,
  is_published = excluded.is_published;

insert into public.curriculum_books (curriculum_id, book_id, quantity, position)
select c.id, b.id, seed.quantity, seed.position
from (values
  ('kurikulum-pesantren-dasar', 'aqidatul-awam', 1, 1),
  ('kurikulum-pesantren-dasar', 'an-nahwu-al-wadhih', 1, 2),
  ('kurikulum-pesantren-dasar', 'al-arbain-an-nawawiyah', 1, 3),
  ('kurikulum-pesantren-menengah', 'fathul-qarib', 1, 1),
  ('kurikulum-pesantren-menengah', 'riyadhus-shalihin', 1, 2),
  ('kurikulum-pesantren-menengah', 'tafsir-jalalain', 1, 3),
  ('kurikulum-pesantren-lanjut', 'ihya-ulumuddin', 1, 1),
  ('kurikulum-pesantren-lanjut', 'shahih-bukhari', 1, 2)
) as seed(curriculum_slug, book_slug, quantity, position)
join public.curricula c on c.slug = seed.curriculum_slug
join public.books b on b.slug = seed.book_slug
on conflict (curriculum_id, book_id) do update set
  quantity = excluded.quantity,
  position = excluded.position;
