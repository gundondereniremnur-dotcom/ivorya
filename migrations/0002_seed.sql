-- Seed initial data for Ivorya Cafe (idempotent via INSERT OR IGNORE / count guard)

INSERT INTO products (id, name, name_en, category, price, description, description_en, allergens, allergens_en, image_url, featured, available)
VALUES
  (1, 'Ivorya Kadife Flat White', 'Ivorya Velvet Flat White', 'coffee', 135, 'Çift shot Etiyopya çekirdeği ve mikro köpüklü günlük çiftlik sütüyle dengeli, ipeksi espresso deneyimi.', 'Double shot Ethiopian espresso balanced with velvety micro-foamed farm milk.', 'Süt', 'Dairy', '/images/coffee-latte.jpg', 1, 1),
  (2, 'El Yapımı V60 Pour-Over', 'Artisan V60 Pour-Over', 'coffee', 155, 'Tek kökenli Kolombiya Huila çekirdeklerinden yavaş demleme; çiçeksi ve narenciye notaları.', 'Single-origin Colombia Huila slow-brewed to highlight floral and citrus notes.', 'Yok', 'None', '/images/barista-team.jpg', 0, 1),
  (3, 'Buzlu Karamel Yulaf Latte', 'Iced Caramel Oat Latte', 'cold', 165, 'Ev yapımı tuzlu karamel sos, yulaf sütü ve soğuk espresso katmanlarıyla ferahlatıcı imza içecek.', 'House-made salted caramel, oat milk, and layered cold espresso over crystal ice.', 'Yulaf', 'Oats', '/images/coffee-iced.jpg', 1, 1),
  (4, 'Buzlu Matcha & Vanilya', 'Iced Matcha Vanilla', 'cold', 175, 'Törensel sınıf Uji matcha, doğal vanilya özütü ve soğuk badem sütüyle ipeksi bir uyum.', 'Ceremonial-grade Uji matcha whisked with natural vanilla and chilled almond milk.', 'Badem', 'Almonds', '/images/coffee-iced.jpg', 0, 1),
  (5, 'San Sebastian Cheesecake', 'San Sebastian Cheesecake', 'dessert', 225, 'Karamelize dışı, akışkan kremsi içi ve yanında Belçika bitter çikolata sosu ile günlük fırından.', 'Caramelized crust, molten creamy center, served with warm Belgian dark chocolate sauce.', 'Süt, Yumurta, Gluten', 'Dairy, Egg, Gluten', '/images/dessert-cheesecake.jpg', 1, 1),
  (6, 'Antep Fıstıklı Tiramisu', 'Pistachio Mascarpone Tiramisu', 'dessert', 235, 'Espresso ile ıslatılmış kedi dili, hafif mascarpone kreması ve kavrulmuş Antep fıstığı.', 'Espresso-soaked savoiardi layered with whipped mascarpone cream and roasted pistachios.', 'Süt, Yumurta, Gluten, Antep Fıstığı', 'Dairy, Egg, Gluten, Pistachio', '/images/dessert-tiramisu.jpg', 0, 1),
  (7, 'Tereyağlı Kruvasan & Kahvaltı Tabağı', 'Artisan Croissant & Brunch', 'dessert', 145, 'Fransız tereyağı ile 72 saat mayalanmış çıtır kruvasan ve ev yapımı orman meyveli reçel.', '72-hour laminated French butter croissant served with house-made berry compote.', 'Süt, Gluten, Yumurta', 'Dairy, Gluten, Egg', '/images/hero-cafe.jpg', 0, 1),
  (8, 'Poşe Yumurtalı Avokado Tartine', 'Poached Egg Avocado Tartine', 'breakfast', 295, 'Ekşi maya ekmek üzerine ezilmiş avokado, iki adet organik poşe yumurta, beyaz peynir ve mikro filizler.', 'Sourdough toast topped with smashed avocado, two organic poached eggs, feta, and microgreens.', 'Gluten, Yumurta, Süt', 'Gluten, Egg, Dairy', '/images/breakfast-avocado.jpg', 1, 1),
  (9, 'İncirli & Ballı Granola Kasesi', 'Fig & Honey Granola Bowl', 'breakfast', 245, 'Süzme yoğurt, fırınlanmış fındıklı granola, taze siyah incir, böğürtlen ve doğal çiçek balı.', 'Strained yogurt topped with roasted hazelnut granola, fresh figs, berries, and raw blossom honey.', 'Süt, Fındık, Yulaf', 'Dairy, Hazelnut, Oats', '/images/breakfast-granola.jpg', 0, 1)
ON CONFLICT(id) DO NOTHING;

INSERT INTO reviews (id, author_name, rating, comment, created_at)
VALUES
  (1, 'Elif Karahan', 5, 'Sabah kahvaltısı için gittiğimizde poşe yumurtalı avokado tartine ve flat white tek kelimeyle harikaydı. Mekânın ışığı ve sakinliği insanı dinlendiriyor.', '2026-11-18 10:15:00'),
  (2, 'Mert Demirci', 5, 'San Sebastian cheesecake yanında sıcak çikolata sosuyla İstanbul''da yediklerimin en iyilerinden biri. Baristalar çok ilgili ve V60 demlemeleri kusursuz.', '2026-11-24 16:40:00'),
  (3, 'Zeynep Aksoy', 4, 'Buzlu karamel yulaf latte çok dengeli, aşırı şekerli değil. Hafta sonu biraz kalabalık olabiliyor ama rezervasyon sistemi sayesinde hiç beklemedik.', '2026-12-02 14:20:00')
ON CONFLICT(id) DO NOTHING;

INSERT INTO orders (id, order_code, customer_name, customer_phone, order_type, notes, items_json, total_amount, payment_method, status, created_at)
VALUES
  (1, 'IVR-1042', 'Selin Yılmaz', '+90 532 411 22 33', 'pickup', 'Şekersiz olsun lütfen', '[{"productId":1,"name":"Ivorya Kadife Flat White","nameEn":"Ivorya Velvet Flat White","unitPrice":135,"quantity":2,"lineTotal":270},{"productId":5,"name":"San Sebastian Cheesecake","nameEn":"San Sebastian Cheesecake","unitPrice":225,"quantity":1,"lineTotal":225}]', 495, 'card_demo', 'preparing', '2026-12-10 11:30:00')
ON CONFLICT(id) DO NOTHING;

INSERT INTO reservations (id, reservation_code, customer_name, customer_phone, customer_email, reservation_date, reservation_time, party_size, notes, status, created_at)
VALUES
  (1, 'RSV-2084', 'Caner Aydın', '+90 533 890 12 45', 'caner@example.com', '2026-12-12', '11:00', 4, 'Pencere kenarı masa rica ediyoruz', 'pending', '2026-12-10 09:45:00')
ON CONFLICT(id) DO NOTHING;
