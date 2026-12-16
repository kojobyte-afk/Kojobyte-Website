-- KOJOBYTE Technologies — seed data (ROADMAP.md sections 2, 3 and 6).
-- Safe to re-run: existing rows (matched on slug / slot / key) are left untouched.

-- ---------------------------------------------------------------------------
-- Business divisions
-- ---------------------------------------------------------------------------
insert into public.business_divisions
  (name, slug, number, description, hero_line, introduction, areas_of_focus, display_order, is_published)
values
(
  'Education', 'education', '01',
  'Empowering learning through educational publishing, digital resources and education technology.',
  'Educational publishing, digital learning and school management for learners, teachers and schools.',
  array[
    'The Education division brings together everything KOJOBYTE builds for learning: curriculum-aligned Computing and Digital Technology textbooks, the digital platform that delivers them, interactive learning games, and software that simplifies school administration.',
    'Each product is designed to work in real classrooms and schools, for learners, teachers and school leaders alike.'
  ],
  '[
    {"title": "Curriculum-aligned publishing", "description": "Textbooks, workbooks, Teacher''s Guides and instructional materials for Computing and Digital Technology."},
    {"title": "Digital learning", "description": "A protected digital reader, lesson videos, teacher resources and interactive learning games."},
    {"title": "Education management", "description": "Tools for students, staff, attendance, academic records, assessment, results and parent communication."}
  ]'::jsonb,
  1, true
),
(
  'Mobility & Transportation', 'mobility', '02',
  'Connecting people and creating smarter transportation experiences through technology.',
  'Technology-enabled student transportation that keeps schools and parents connected.',
  array[
    'The Mobility & Transportation division applies technology to how students travel to and from school. Its first product, KOJOBYTE Ride, gives schools and parents a clear, connected view of every journey.'
  ],
  '[
    {"title": "Parent and student registration", "description": "Online registration for students and parents, in one place."},
    {"title": "QR-code student identification", "description": "Every registered student carries a QR-code ID for quick, reliable identification."},
    {"title": "Pickup and drop-off scanning", "description": "Students are scanned at pickup and drop-off, with journey monitoring throughout."}
  ]'::jsonb,
  2, true
),
(
  'Business Technology', 'business-technology', '03',
  'Building intelligent digital tools that simplify business operations and drive growth.',
  'Intelligent digital tools that simplify how businesses operate and grow.',
  array[
    'The Business Technology division is building KOJOBYTE Nexus, an AI-powered business operating system. Nexus is under development: the capabilities below are planned and are not yet available.'
  ],
  '[
    {"title": "Scattered tools and data", "description": "Customer records, quotations, invoices and marketing often live in separate tools that do not talk to each other."},
    {"title": "Repetitive manual work", "description": "Routine tasks and follow-ups take time that teams could spend serving customers."},
    {"title": "Limited visibility", "description": "Without connected data, it is hard to see how the business is performing."}
  ]'::jsonb,
  3, true
)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------------
insert into public.products
  (division_id, name, slug, short_description, full_description, external_url, status, display_order, is_published)
select d.id, v.name, v.slug, v.short_description, v.full_description, v.external_url, v.status::public.product_status, v.display_order, true
from (values
  ('education', 'KOJOBYTE Publications', 'kojobyte-publications',
   'Curriculum-aligned Computing and Digital Technology textbooks, workbooks, Teacher''s Guides and instructional materials.',
   E'KOJOBYTE Publications develops curriculum-aligned Computing and Digital Technology learning materials: textbooks, workbooks, Teacher''s Guides and other instructional materials.\n\nThe materials are written to support both learners and teachers, and their digital editions are available through KOJOBYTE Books.',
   null, 'Active', 1),
  ('education', 'KOJOBYTE Books', 'kojobyte-books',
   'The digital home of our textbooks: access-code activation, protected reader, lesson videos and teacher resources.',
   'KOJOBYTE Books is the digital home of KOJOBYTE textbooks. Learners and teachers activate their books with an access code and read them in a protected reader, alongside lesson videos and teacher resources.',
   'https://books.kojobyte.com', 'Active', 2),
  ('education', 'KOJOBYTE Play', 'kojobyte-play',
   'Interactive learning games and children''s educational content that make learning engaging.',
   'KOJOBYTE Play brings interactive learning games and children''s educational content together in one place, so that learning feels engaging.',
   'https://play.kojobyte.com', 'Active', 3),
  ('education', 'School Management System', 'school-management-system',
   'Simplifies school administration: students, staff, attendance, academic records, assessment, results and parent communication.',
   E'The KOJOBYTE School Management System simplifies school administration. It brings students, staff, attendance, academic records, assessment and results, parent communication and reporting into one system.\n\nCampuzCrib and Abura are product identities in this area.',
   null, 'Active', 4),
  ('mobility', 'KOJOBYTE Ride', 'kojobyte-ride',
   'Technology-enabled student transportation: online registration, QR-code student ID, pickup and drop-off scanning and journey monitoring.',
   'KOJOBYTE Ride is technology-enabled student transportation. Students and parents register online, each student receives a QR-code ID, and students are scanned at pickup and drop-off while their journey is monitored.',
   'https://ride.kojobyte.com', 'Active', 5),
  ('business-technology', 'KOJOBYTE Nexus', 'kojobyte-nexus',
   'An AI-powered business operating system, currently under development.',
   E'KOJOBYTE Nexus is an AI-powered business operating system that KOJOBYTE is currently developing. It is not yet available.\n\nThe capabilities listed below are planned. Businesses interested in early access can register their interest using the form on this page.',
   null, 'Under Development', 6)
) as v(division_slug, name, slug, short_description, full_description, external_url, status, display_order)
join public.business_divisions d on d.slug = v.division_slug
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Product features (only for products that have none yet)
-- ---------------------------------------------------------------------------
insert into public.product_features (product_id, title, description, is_planned, display_order)
select p.id, f.title, f.description, f.is_planned, f.display_order
from (values
  ('kojobyte-publications', 'Textbooks', 'Curriculum-aligned Computing and Digital Technology textbooks.', false, 1),
  ('kojobyte-publications', 'Workbooks', 'Practice material that reinforces each lesson.', false, 2),
  ('kojobyte-publications', 'Teacher''s Guides', 'Guidance that helps teachers plan and deliver lessons.', false, 3),
  ('kojobyte-publications', 'Instructional materials', 'Supporting resources for classroom teaching.', false, 4),
  ('kojobyte-books', 'Access-code activation', 'Unlock a book with the access code that comes with it.', false, 1),
  ('kojobyte-books', 'Protected reader', 'Read textbooks in a secure digital reader.', false, 2),
  ('kojobyte-books', 'Lesson videos', 'Video lessons that accompany the textbook content.', false, 3),
  ('kojobyte-books', 'Teacher resources', 'Materials that support teachers in the classroom.', false, 4),
  ('kojobyte-play', 'Interactive learning games', 'Games that turn practice into play.', false, 1),
  ('kojobyte-play', 'Children''s educational content', 'Learning content made for children.', false, 2),
  ('school-management-system', 'Students and staff', 'Keep student and staff records organised.', false, 1),
  ('school-management-system', 'Attendance', 'Record and review attendance.', false, 2),
  ('school-management-system', 'Academic records', 'Maintain each learner''s academic history.', false, 3),
  ('school-management-system', 'Assessment and results', 'Capture assessments and prepare results.', false, 4),
  ('school-management-system', 'Parent communication', 'Keep parents informed.', false, 5),
  ('school-management-system', 'Reporting', 'Produce reports for school leaders.', false, 6),
  ('kojobyte-ride', 'Online registration', 'Students and parents register online.', false, 1),
  ('kojobyte-ride', 'QR-code student ID', 'Each student receives a QR-code identification.', false, 2),
  ('kojobyte-ride', 'Pickup and drop-off scanning', 'Students are scanned on and off the bus.', false, 3),
  ('kojobyte-ride', 'Journey monitoring', 'Each journey is monitored from start to finish.', false, 4),
  ('kojobyte-nexus', 'CRM', 'Manage customers and relationships.', true, 1),
  ('kojobyte-nexus', 'Quotations and invoicing', 'Prepare quotations and invoices.', true, 2),
  ('kojobyte-nexus', 'AI marketing', 'AI-assisted marketing.', true, 3),
  ('kojobyte-nexus', 'Automation', 'Automate routine tasks.', true, 4),
  ('kojobyte-nexus', 'Workflows', 'Organise how work moves through the business.', true, 5),
  ('kojobyte-nexus', 'Analytics', 'Understand business performance.', true, 6)
) as f(product_slug, title, description, is_planned, display_order)
join public.products p on p.slug = f.product_slug
where not exists (select 1 from public.product_features x where x.product_id = p.id);

-- ---------------------------------------------------------------------------
-- Homepage media slots (empty until an admin fills them)
-- ---------------------------------------------------------------------------
insert into public.homepage_media (slot)
values
  ('hero_video'), ('hero_photo_1'), ('hero_photo_2'), ('hero_photo_3'), ('intro_photo'), ('demo_video'),
  ('gallery_feature'), ('gallery_1'), ('gallery_2'), ('gallery_3'), ('gallery_video')
on conflict (slot) do nothing;

-- ---------------------------------------------------------------------------
-- Site settings. null = not supplied yet (the UI hides it).
-- ---------------------------------------------------------------------------
insert into public.site_settings (key, value, is_public)
values
  ('company', '{
    "name": "KOJOBYTE Technologies",
    "short_name": "KOJOBYTE",
    "tagline": "Building Technology. Empowering Possibilities.",
    "description": "KOJOBYTE Technologies is a technology-driven organisation developing practical digital solutions across education, mobility and transportation, and business technology."
  }'::jsonb, true),
  ('contact', '{
    "city": "Accra",
    "country": "Ghana",
    "phone": "0505 916 992",
    "phone_e164": "+233505916992",
    "email": null
  }'::jsonb, true),
  ('social_links', '[]'::jsonb, true),
  ('seo', '{
    "site_url": "https://kojobyte.com",
    "description": "KOJOBYTE Technologies is a technology-driven organisation in Accra, Ghana, developing practical digital solutions across education, mobility and transportation, and business technology."
  }'::jsonb, true),
  ('footer', '{
    "description": "A technology-driven organisation developing practical digital solutions across education, mobility and transportation, and business technology."
  }'::jsonb, true),
  ('show_news', 'false'::jsonb, true),
  ('show_careers', 'false'::jsonb, true),
  -- Edited in the admin (Phase 7); until then the pages show their draft text.
  ('privacy_policy', 'null'::jsonb, true),
  ('terms', 'null'::jsonb, true)
on conflict (key) do nothing;
