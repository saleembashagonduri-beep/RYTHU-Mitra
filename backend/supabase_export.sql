-- Rythu Mitra Platform - Supabase (PostgreSQL) Schema & Data Export
-- Paste and run this entire script in the Supabase SQL Editor.
BEGIN;

CREATE TABLE IF NOT EXISTS community_groups (
	id SERIAL NOT NULL, 
	name VARCHAR(120) NOT NULL, 
	members_label VARCHAR(40), 
	category VARCHAR(64), 
	description TEXT, 
	PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS ix_community_groups_id ON community_groups (id);

CREATE TABLE IF NOT EXISTS contact_messages (
	id SERIAL NOT NULL, 
	first_name VARCHAR(80) NOT NULL, 
	last_name VARCHAR(80), 
	email VARCHAR(160) NOT NULL, 
	contact_type VARCHAR(64), 
	message TEXT NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS ix_contact_messages_id ON contact_messages (id);

CREATE TABLE IF NOT EXISTS country_configs (
	iso_code VARCHAR(8) NOT NULL, 
	name VARCHAR(80) NOT NULL, 
	default_language VARCHAR(16) NOT NULL, 
	supported_languages JSONB NOT NULL, 
	currency_code VARCHAR(16) NOT NULL, 
	currency_symbol VARCHAR(8) NOT NULL, 
	measurement_system VARCHAR(24), 
	land_units JSONB, 
	weight_units JSONB, 
	temperature_unit VARCHAR(8), 
	date_format VARCHAR(24), 
	time_zone VARCHAR(64), 
	weather_provider VARCHAR(40), 
	market_provider VARCHAR(40), 
	government_provider VARCHAR(40), 
	soil_provider VARCHAR(40), 
	ai_provider VARCHAR(40), 
	language_provider VARCHAR(40), 
	PRIMARY KEY (iso_code)
);

CREATE TABLE IF NOT EXISTS government_schemes (
	id SERIAL NOT NULL, 
	title VARCHAR(200) NOT NULL, 
	provider VARCHAR(120), 
	category VARCHAR(80), 
	benefit_summary VARCHAR(200), 
	eligibility_note TEXT, 
	deadline_label VARCHAR(64), 
	status VARCHAR(32), 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS ix_government_schemes_id ON government_schemes (id);

CREATE TABLE IF NOT EXISTS knowledge_articles (
	id SERIAL NOT NULL, 
	title VARCHAR(200) NOT NULL, 
	category VARCHAR(80), 
	read_time VARCHAR(40), 
	author VARCHAR(120), 
	content_type VARCHAR(40), 
	summary TEXT, 
	body TEXT, 
	status VARCHAR(32), 
	updated_label VARCHAR(40), 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS ix_knowledge_articles_id ON knowledge_articles (id);

CREATE TABLE IF NOT EXISTS market_prices (
	id SERIAL NOT NULL, 
	country VARCHAR(64), 
	currency_code VARCHAR(12), 
	currency_symbol VARCHAR(8), 
	crop_name VARCHAR(100) NOT NULL, 
	market_name VARCHAR(120) NOT NULL, 
	distance_km INTEGER, 
	price_per_quintal FLOAT NOT NULL, 
	change_pct FLOAT, 
	trend_series JSONB, 
	updated_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS ix_market_prices_id ON market_prices (id);

CREATE TABLE IF NOT EXISTS users (
	id SERIAL NOT NULL, 
	full_name VARCHAR(120) NOT NULL, 
	email VARCHAR(160) NOT NULL, 
	phone VARCHAR(40), 
	password_hash VARCHAR(256) NOT NULL, 
	role VARCHAR(32), 
	status VARCHAR(32), 
	country VARCHAR(80), 
	state VARCHAR(80), 
	district VARCHAR(80), 
	farm_size_tier VARCHAR(64), 
	farming_type VARCHAR(64), 
	main_crops JSONB, 
	preferred_language VARCHAR(40), 
	experience_years INTEGER, 
	community_points INTEGER, 
	primary_farm_name VARCHAR(120), 
	soil_type VARCHAR(64), 
	badges JSONB, 
	member_since VARCHAR(40), 
	joined_label VARCHAR(40), 
	onboarding_completed BOOLEAN, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id)
);
CREATE UNIQUE INDEX IF NOT EXISTS ix_users_email ON users (email);
CREATE INDEX IF NOT EXISTS ix_users_id ON users (id);

CREATE TABLE IF NOT EXISTS weather_snapshots (
	id SERIAL NOT NULL, 
	location VARCHAR(120) NOT NULL, 
	date_label VARCHAR(64), 
	temp_c INTEGER, 
	feels_like_c INTEGER, 
	high_c INTEGER, 
	low_c INTEGER, 
	condition VARCHAR(80), 
	humidity_pct INTEGER, 
	wind_kmh INTEGER, 
	wind_dir VARCHAR(64), 
	rain_chance_pct INTEGER, 
	rain_mm VARCHAR(40), 
	uv_index VARCHAR(32), 
	uv_note VARCHAR(64), 
	sunrise VARCHAR(32), 
	sunset VARCHAR(32), 
	farming_score INTEGER, 
	condition_rating VARCHAR(64), 
	advisory_title VARCHAR(160), 
	advisory_body TEXT, 
	hourly JSONB, 
	forecast_7d JSONB, 
	PRIMARY KEY (id), 
	UNIQUE (location)
);
CREATE INDEX IF NOT EXISTS ix_weather_snapshots_id ON weather_snapshots (id);

CREATE TABLE IF NOT EXISTS ai_conversations (
	id SERIAL NOT NULL, 
	user_id INTEGER NOT NULL, 
	title VARCHAR(160) NOT NULL, 
	bucket VARCHAR(24), 
	language VARCHAR(40), 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	updated_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id)
);
CREATE INDEX IF NOT EXISTS ix_ai_conversations_id ON ai_conversations (id);
CREATE INDEX IF NOT EXISTS ix_ai_conversations_user_id ON ai_conversations (user_id);

CREATE TABLE IF NOT EXISTS community_posts (
	id SERIAL NOT NULL, 
	user_id INTEGER, 
	author_name VARCHAR(120) NOT NULL, 
	author_initials VARCHAR(8) NOT NULL, 
	avatar_variant INTEGER, 
	group_name VARCHAR(120), 
	time_label VARCHAR(40), 
	content TEXT NOT NULL, 
	image_variant INTEGER, 
	likes_count INTEGER, 
	comments_count INTEGER, 
	liked_by JSONB, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id)
);
CREATE INDEX IF NOT EXISTS ix_community_posts_id ON community_posts (id);

CREATE TABLE IF NOT EXISTS farms (
	id SERIAL NOT NULL, 
	user_id INTEGER NOT NULL, 
	name VARCHAR(120) NOT NULL, 
	location VARCHAR(120) NOT NULL, 
	state VARCHAR(80), 
	area_ha FLOAT NOT NULL, 
	farming_type VARCHAR(64), 
	active_fields INTEGER, 
	status VARCHAR(32), 
	progress_pct INTEGER, 
	soil_type VARCHAR(64), 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id)
);
CREATE INDEX IF NOT EXISTS ix_farms_user_id ON farms (user_id);
CREATE INDEX IF NOT EXISTS ix_farms_id ON farms (id);

CREATE TABLE IF NOT EXISTS notifications (
	id SERIAL NOT NULL, 
	user_id INTEGER NOT NULL, 
	title VARCHAR(200) NOT NULL, 
	category VARCHAR(48), 
	message TEXT, 
	priority VARCHAR(24), 
	time_label VARCHAR(48), 
	is_read BOOLEAN, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id)
);
CREATE INDEX IF NOT EXISTS ix_notifications_user_id ON notifications (user_id);
CREATE INDEX IF NOT EXISTS ix_notifications_id ON notifications (id);

CREATE TABLE IF NOT EXISTS price_alerts (
	id SERIAL NOT NULL, 
	user_id INTEGER NOT NULL, 
	crop_name VARCHAR(100) NOT NULL, 
	market_name VARCHAR(120), 
	target_price FLOAT NOT NULL, 
	direction VARCHAR(16), 
	triggered BOOLEAN, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id)
);
CREATE INDEX IF NOT EXISTS ix_price_alerts_user_id ON price_alerts (user_id);
CREATE INDEX IF NOT EXISTS ix_price_alerts_id ON price_alerts (id);

CREATE TABLE IF NOT EXISTS scheme_applications (
	id SERIAL NOT NULL, 
	user_id INTEGER NOT NULL, 
	scheme_id INTEGER NOT NULL, 
	status VARCHAR(32), 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id), 
	FOREIGN KEY(scheme_id) REFERENCES government_schemes (id)
);
CREATE INDEX IF NOT EXISTS ix_scheme_applications_id ON scheme_applications (id);
CREATE INDEX IF NOT EXISTS ix_scheme_applications_user_id ON scheme_applications (user_id);

CREATE TABLE IF NOT EXISTS ai_messages (
	id SERIAL NOT NULL, 
	conversation_id INTEGER NOT NULL, 
	role VARCHAR(20) NOT NULL, 
	content TEXT NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(conversation_id) REFERENCES ai_conversations (id)
);
CREATE INDEX IF NOT EXISTS ix_ai_messages_id ON ai_messages (id);
CREATE INDEX IF NOT EXISTS ix_ai_messages_conversation_id ON ai_messages (conversation_id);

CREATE TABLE IF NOT EXISTS community_comments (
	id SERIAL NOT NULL, 
	post_id INTEGER NOT NULL, 
	user_id INTEGER, 
	author_name VARCHAR(120) NOT NULL, 
	content TEXT NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(post_id) REFERENCES community_posts (id), 
	FOREIGN KEY(user_id) REFERENCES users (id)
);
CREATE INDEX IF NOT EXISTS ix_community_comments_id ON community_comments (id);
CREATE INDEX IF NOT EXISTS ix_community_comments_post_id ON community_comments (post_id);

CREATE TABLE IF NOT EXISTS crops (
	id SERIAL NOT NULL, 
	user_id INTEGER NOT NULL, 
	farm_id INTEGER, 
	name VARCHAR(120) NOT NULL, 
	variety VARCHAR(120), 
	field_name VARCHAR(120), 
	area_ha FLOAT, 
	planted_date VARCHAR(40), 
	planted_days_ago INTEGER, 
	expected_harvest_date VARCHAR(40), 
	days_to_harvest INTEGER, 
	growth_stage VARCHAR(80), 
	growth_pct INTEGER, 
	health_status VARCHAR(32), 
	health_score INTEGER, 
	expected_yield_t_ha FLOAT, 
	yield_delta_note VARCHAR(64), 
	next_irrigation VARCHAR(64), 
	last_fertilizer VARCHAR(80), 
	timeline JSONB, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id), 
	FOREIGN KEY(farm_id) REFERENCES farms (id)
);
CREATE INDEX IF NOT EXISTS ix_crops_id ON crops (id);
CREATE INDEX IF NOT EXISTS ix_crops_farm_id ON crops (farm_id);
CREATE INDEX IF NOT EXISTS ix_crops_user_id ON crops (user_id);

CREATE TABLE IF NOT EXISTS soil_samples (
	id SERIAL NOT NULL, 
	user_id INTEGER NOT NULL, 
	farm_id INTEGER, 
	field_name VARCHAR(120), 
	soil_type VARCHAR(64), 
	tested_date VARCHAR(40), 
	overall_score INTEGER, 
	condition_label VARCHAR(64), 
	ph_level FLOAT, 
	nitrogen_mg_kg FLOAT, 
	phosphorus_mg_kg FLOAT, 
	potassium_mg_kg FLOAT, 
	moisture_pct FLOAT, 
	insight TEXT, 
	report_filename VARCHAR(200), 
	history_scores JSONB, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id), 
	FOREIGN KEY(farm_id) REFERENCES farms (id)
);
CREATE INDEX IF NOT EXISTS ix_soil_samples_id ON soil_samples (id);
CREATE INDEX IF NOT EXISTS ix_soil_samples_user_id ON soil_samples (user_id);

CREATE TABLE IF NOT EXISTS calendar_activities (
	id SERIAL NOT NULL, 
	user_id INTEGER NOT NULL, 
	crop_id INTEGER, 
	title VARCHAR(160) NOT NULL, 
	category VARCHAR(32), 
	field_name VARCHAR(120), 
	activity_date VARCHAR(16) NOT NULL, 
	activity_time VARCHAR(32), 
	status VARCHAR(24), 
	notes TEXT, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id), 
	FOREIGN KEY(crop_id) REFERENCES crops (id)
);
CREATE INDEX IF NOT EXISTS ix_calendar_activities_user_id ON calendar_activities (user_id);
CREATE INDEX IF NOT EXISTS ix_calendar_activities_id ON calendar_activities (id);

CREATE TABLE IF NOT EXISTS disease_scans (
	id SERIAL NOT NULL, 
	user_id INTEGER NOT NULL, 
	crop_id INTEGER, 
	crop_type VARCHAR(64) NOT NULL, 
	image_filename VARCHAR(200), 
	image_url VARCHAR(300), 
	file_size_label VARCHAR(40), 
	disease_name VARCHAR(160) NOT NULL, 
	disease_category VARCHAR(120) NOT NULL, 
	severity VARCHAR(40), 
	confidence_pct INTEGER, 
	status_summary VARCHAR(255) NOT NULL, 
	symptoms TEXT NOT NULL, 
	treatment TEXT NOT NULL, 
	prevention TEXT NOT NULL, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id), 
	FOREIGN KEY(crop_id) REFERENCES crops (id)
);
CREATE INDEX IF NOT EXISTS ix_disease_scans_user_id ON disease_scans (user_id);
CREATE INDEX IF NOT EXISTS ix_disease_scans_id ON disease_scans (id);

-- Data for community_groups (3 rows)
INSERT INTO "community_groups" ("id", "name", "members_label", "category", "description") VALUES (1, 'Telangana Rice Growers', '12k members', 'Rice', 'Regional paddy agronomy, monsoon planning, and APMC price updates.') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "community_groups" ("id", "name", "members_label", "category", "description") VALUES (2, 'Organic Farming India', '20k members', 'Organic', 'Bio-inputs, composting, and zero-residue pest management.') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "community_groups" ("id", "name", "members_label", "category", "description") VALUES (3, 'Global Cotton Network', '28k members', 'Cotton', 'Drip irrigation, whitefly management, and lint quality benchmarks.') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"community_groups"', 'id'), COALESCE((SELECT MAX("id") FROM "community_groups"), 1), true);

-- Data for contact_messages (1 rows)
INSERT INTO "contact_messages" ("id", "first_name", "last_name", "email", "contact_type", "message", "created_at") VALUES (1, 'Ravi', 'Kumar', 'ravi@farm.in', 'Farmer', 'Need soil kit info', '2026-12-04 06:58:55.483468') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"contact_messages"', 'id'), COALESCE((SELECT MAX("id") FROM "contact_messages"), 1), true);

-- Data for country_configs (4 rows)
INSERT INTO "country_configs" ("iso_code", "name", "default_language", "supported_languages", "currency_code", "currency_symbol", "measurement_system", "land_units", "weight_units", "temperature_unit", "date_format", "time_zone", "weather_provider", "market_provider", "government_provider", "soil_provider", "ai_provider", "language_provider") VALUES ('IN', 'India', 'hi', '["hi", "en", "te"]'::jsonb, 'INR', '₹', 'metric', '["hectare", "acre"]'::jsonb, '["kilogram", "quintal", "tonne"]'::jsonb, 'C', 'dd/MM/yyyy', 'Asia/Kolkata', 'openweather', 'agri_market_in', 'india_gov', 'soilgrid', 'vertex_ai', 'google_translate') ON CONFLICT ("iso_code") DO NOTHING;
INSERT INTO "country_configs" ("iso_code", "name", "default_language", "supported_languages", "currency_code", "currency_symbol", "measurement_system", "land_units", "weight_units", "temperature_unit", "date_format", "time_zone", "weather_provider", "market_provider", "government_provider", "soil_provider", "ai_provider", "language_provider") VALUES ('KE', 'Kenya', 'sw', '["sw", "en"]'::jsonb, 'KES', 'KSh', 'metric', '["hectare", "acre"]'::jsonb, '["kilogram", "quintal", "tonne"]'::jsonb, 'C', 'dd/MM/yyyy', 'Africa/Nairobi', 'openweather', 'kamis_ke', 'kilimo_ke', 'soilgrid', 'mitra_agronomy', 'google_translate') ON CONFLICT ("iso_code") DO NOTHING;
INSERT INTO "country_configs" ("iso_code", "name", "default_language", "supported_languages", "currency_code", "currency_symbol", "measurement_system", "land_units", "weight_units", "temperature_unit", "date_format", "time_zone", "weather_provider", "market_provider", "government_provider", "soil_provider", "ai_provider", "language_provider") VALUES ('BR', 'Brazil', 'pt', '["pt", "en"]'::jsonb, 'BRL', 'R$', 'metric', '["hectare", "acre"]'::jsonb, '["kilogram", "quintal", "tonne"]'::jsonb, 'C', 'dd/MM/yyyy', 'America/Sao_Paulo', 'openweather', 'cepea_br', 'mapa_br', 'soilgrid', 'mitra_agronomy', 'google_translate') ON CONFLICT ("iso_code") DO NOTHING;
INSERT INTO "country_configs" ("iso_code", "name", "default_language", "supported_languages", "currency_code", "currency_symbol", "measurement_system", "land_units", "weight_units", "temperature_unit", "date_format", "time_zone", "weather_provider", "market_provider", "government_provider", "soil_provider", "ai_provider", "language_provider") VALUES ('US', 'United States', 'en', '["en", "es"]'::jsonb, 'USD', '$', 'imperial', '["acre", "hectare"]'::jsonb, '["bushel", "pound", "ton"]'::jsonb, 'F', 'MM/dd/yyyy', 'America/Chicago', 'openweather', 'usda_ams', 'usda_gov', 'soilgrid', 'mitra_agronomy', 'google_translate') ON CONFLICT ("iso_code") DO NOTHING;

-- Data for government_schemes (3 rows)
INSERT INTO "government_schemes" ("id", "title", "provider", "category", "benefit_summary", "eligibility_note", "deadline_label", "status", "created_at") VALUES (1, 'PM-KISAN Income Support', 'Government of India', 'Direct income assistance', '₹6,000/year in 3 installments', 'Small and marginal landholding farmer families with verified Aadhaar-linked bank accounts.', 'Open year-round', 'Active', '2026-12-04 06:58:55.038951') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "government_schemes" ("id", "title", "provider", "category", "benefit_summary", "eligibility_note", "deadline_label", "status", "created_at") VALUES (2, 'Pradhan Mantri Fasal Bima Yojana', 'Crop insurance · Up to 90% premium subsidy', 'Crop insurance', 'Up to ₹1.2L coverage per season', 'Kharif paddy, cotton, and maize growers in notified Telangana districts.', 'Closing in 6 days', 'Attention', '2026-12-04 06:58:55.038951') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "government_schemes" ("id", "title", "provider", "category", "benefit_summary", "eligibility_note", "deadline_label", "status", "created_at") VALUES (3, 'Agriculture Infrastructure Fund', 'Low-interest financing · Applications open', 'Infrastructure loan', '3% interest subvention up to ₹2 Cr', 'Individual farmers, FPOs, and agri-entrepreneurs building storage or drip systems.', 'Applications open', 'Active', '2026-12-04 06:58:55.038951') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"government_schemes"', 'id'), COALESCE((SELECT MAX("id") FROM "government_schemes"), 1), true);

-- Data for knowledge_articles (5 rows)
INSERT INTO "knowledge_articles" ("id", "title", "category", "read_time", "author", "content_type", "summary", "body", "status", "updated_label", "created_at") VALUES (1, 'How to prepare paddy for monsoon variability', 'Climate-smart farming', '8 min read', 'Dr. Maya Rao', 'Article', 'Practical bund management, alternate wetting and drying (AWD), and drainage planning for unpredictable rain.', 'Maintain 3–5 cm standing water during flowering, ensure field bunds have overflow outlets, and delay nitrogen top-dressing ahead of heavy rain.', 'Published', 'Today', '2026-12-04 06:58:55.039859') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "knowledge_articles" ("id", "title", "category", "read_time", "author", "content_type", "summary", "body", "status", "updated_label", "created_at") VALUES (2, 'Integrated pest management for cotton', 'Crop protection', '12 min read', 'Expert team', 'Crop guide', 'Yellow sticky traps, neem oil schedules, and threshold-based whitefly control to prevent leaf curl virus.', 'Install 10 yellow sticky traps per hectare at vegetative stage and inspect 20 random plants weekly before applying targeted sprays.', 'Published', 'Yesterday', '2026-12-04 06:58:55.039859') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "knowledge_articles" ("id", "title", "category", "read_time", "author", "content_type", "summary", "body", "status", "updated_label", "created_at") VALUES (3, 'Understanding your soil test report', 'Soil health', '6 min read', 'Jin Park', 'Tutorial', 'How to interpret pH, organic carbon, and available N-P-K numbers for tailored fertilizer doses.', 'A balanced loamy soil targets pH 6.0–7.5 and 45–80 mg/kg NPK. Address limiting micronutrients first to unlock yield.', 'Published', '16 Jun', '2026-12-04 06:58:55.039859') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "knowledge_articles" ("id", "title", "category", "read_time", "author", "content_type", "summary", "body", "status", "updated_label", "created_at") VALUES (4, 'Soil health fundamentals (v2 draft)', 'Soil health', '10 min read', 'Jin Park', 'Tutorial', 'Upcoming visual guide to soil sampling grids.', 'Draft guide awaiting agronomy peer sign-off.', 'Draft', '16 Jun', '2026-12-04 06:58:55.039859') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "knowledge_articles" ("id", "title", "category", "read_time", "author", "content_type", "summary", "body", "status", "updated_label", "created_at") VALUES (5, 'Community report #281', 'Moderation', '2 min review', 'System', 'Moderation', 'Flagged pesticide dosage claim in regional discussion thread.', 'Requires agronomist verification before keeping post live.', 'Review', 'Today', '2026-12-04 06:58:55.039859') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"knowledge_articles"', 'id'), COALESCE((SELECT MAX("id") FROM "knowledge_articles"), 1), true);

-- Data for market_prices (4 rows)
INSERT INTO "market_prices" ("id", "country", "currency_code", "currency_symbol", "crop_name", "market_name", "distance_km", "price_per_quintal", "change_pct", "trend_series", "updated_at") VALUES (1, 'India', 'INR', '₹', 'Basmati Rice', 'Warangal APMC', 12, 3240.0, 4.2, '[2910, 2945, 2930, 3020, 3010, 3110, 3090, 3170, 3165, 3240]'::jsonb, '2026-12-04 06:58:55.018854') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "market_prices" ("id", "country", "currency_code", "currency_symbol", "crop_name", "market_name", "distance_km", "price_per_quintal", "change_pct", "trend_series", "updated_at") VALUES (2, 'India', 'INR', '₹', 'Soybean', 'Nizamabad APMC', 68, 4780.0, 3.7, '[4480, 4510, 4540, 4600, 4610, 4660, 4700, 4730, 4755, 4780]'::jsonb, '2026-12-04 06:58:55.018854') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "market_prices" ("id", "country", "currency_code", "currency_symbol", "crop_name", "market_name", "distance_km", "price_per_quintal", "change_pct", "trend_series", "updated_at") VALUES (3, 'India', 'INR', '₹', 'Cotton', 'Karimnagar Market', 42, 7180.0, 1.8, '[6950, 6980, 7010, 7000, 7040, 7090, 7110, 7135, 7150, 7180]'::jsonb, '2026-12-04 06:58:55.018854') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "market_prices" ("id", "country", "currency_code", "currency_symbol", "crop_name", "market_name", "distance_km", "price_per_quintal", "change_pct", "trend_series", "updated_at") VALUES (4, 'India', 'INR', '₹', 'Maize', 'Jangaon APMC', 36, 2120.0, -0.6, '[2160, 2155, 2145, 2150, 2140, 2138, 2130, 2128, 2124, 2120]'::jsonb, '2026-12-04 06:58:55.018854') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"market_prices"', 'id'), COALESCE((SELECT MAX("id") FROM "market_prices"), 1), true);

-- Data for users (5 rows)
INSERT INTO "users" ("id", "full_name", "email", "phone", "password_hash", "role", "status", "country", "state", "district", "farm_size_tier", "farming_type", "main_crops", "preferred_language", "experience_years", "community_points", "primary_farm_name", "soil_type", "badges", "member_since", "joined_label", "onboarding_completed", "created_at") VALUES (1, 'Arjun Reddy', 'arjun@rythumitra.ag', '+91 98765 43210', 'bd3978af3dc6b182048a4296dea2f9f5$dbe6ec83409f2c9b182b9fd25df4fe9a9c2b3da103028e480acd8514442fd85f', 'Farmer', 'Active', 'India', 'Telangana', 'Warangal', '10–50 hectares', 'Mixed crop farming', '["Rice", "Cotton", "Maize"]'::jsonb, 'English', 16, 847, 'Green Valley Farm', 'Loamy soil', '["Crop mentor", "Helpful farmer"]'::jsonb, 'March 2024', '18 Jun 2026', TRUE, '2026-12-04 06:58:55.000897') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "users" ("id", "full_name", "email", "phone", "password_hash", "role", "status", "country", "state", "district", "farm_size_tier", "farming_type", "main_crops", "preferred_language", "experience_years", "community_points", "primary_farm_name", "soil_type", "badges", "member_since", "joined_label", "onboarding_completed", "created_at") VALUES (2, 'Amara Okafor', 'amara@rythumitra.ag', '+234 803 555 0142', '36d11ed4f9b26f396b897c874d116ae4$693e4de2bf730d6fac98016f9e77d006231212e50365d72a5535b12bfc19dfb9', 'Expert', 'Active', 'Nigeria', 'Oyo', 'Ibadan', '10–50 hectares', 'Agronomy advisory', '["Maize", "Cassava"]'::jsonb, 'English', 16, 842, 'Green Valley Farm', 'Loamy soil', '["Crop mentor", "Helpful farmer"]'::jsonb, 'March 2024', '17 Jun 2026', TRUE, '2026-12-04 06:58:55.002992') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "users" ("id", "full_name", "email", "phone", "password_hash", "role", "status", "country", "state", "district", "farm_size_tier", "farming_type", "main_crops", "preferred_language", "experience_years", "community_points", "primary_farm_name", "soil_type", "badges", "member_since", "joined_label", "onboarding_completed", "created_at") VALUES (3, 'Carlos Silva', 'carlos@rythumitra.ag', '+55 11 98888 1234', 'f64a61d673fff3791fbe22b993d25617$131fe7045cc10b3a78795af6961a62fa38736cbc9f840e806fc3dbccdb4717e8', 'Farmer', 'Review', 'Brazil', 'Mato Grosso', 'Sorriso', '10–50 hectares', 'Crop farming', '["Soybean", "Maize"]'::jsonb, 'English', 16, 842, 'Green Valley Farm', 'Loamy soil', '["Crop mentor", "Helpful farmer"]'::jsonb, 'March 2024', '17 Jun 2026', TRUE, '2026-12-04 06:58:55.002992') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "users" ("id", "full_name", "email", "phone", "password_hash", "role", "status", "country", "state", "district", "farm_size_tier", "farming_type", "main_crops", "preferred_language", "experience_years", "community_points", "primary_farm_name", "soil_type", "badges", "member_since", "joined_label", "onboarding_completed", "created_at") VALUES (4, 'Maya Chen', 'maya.chen@rythumitra.ag', '+65 6123 4567', '24ed9e05e30d3f93b04816ba9385f8e1$8e81ac86855b35fa9f5e207930ea91b55ffc122482c58e64c7052865b4dddb82', 'Organization', 'Active', 'Singapore', 'Central', 'Singapore', '10–50 hectares', 'Agri-Tech Cooperative', '["Rice", "Vegetables"]'::jsonb, 'English', 16, 842, 'Green Valley Farm', 'Loamy soil', '["Crop mentor", "Helpful farmer"]'::jsonb, 'March 2024', '16 Jun 2026', TRUE, '2026-12-04 06:58:55.002992') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "users" ("id", "full_name", "email", "phone", "password_hash", "role", "status", "country", "state", "district", "farm_size_tier", "farming_type", "main_crops", "preferred_language", "experience_years", "community_points", "primary_farm_name", "soil_type", "badges", "member_since", "joined_label", "onboarding_completed", "created_at") VALUES (5, 'Lakshmi Devi', 'lakshmi@example.com', '+91 90000 11111', '8e20bc1814892b30fca92324838e8126$32519475477c5e96531afe4cc8914d6ae71dcfe8b3755bb4acbfed74632ee2e0', 'Farmer', 'Active', 'India', 'Telangana', 'Nalgonda', '2–10 hectares', 'Organic farming', '["Rice", "Pulses"]'::jsonb, 'తెలుగు', 16, 842, 'Green Valley Farm', 'Loamy soil', '["New grower"]'::jsonb, 'June 2026', '18 Jun 2026', TRUE, '2026-12-04 06:58:55.144605') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"users"', 'id'), COALESCE((SELECT MAX("id") FROM "users"), 1), true);

-- Data for weather_snapshots (2 rows)
INSERT INTO "weather_snapshots" ("id", "location", "date_label", "temp_c", "feels_like_c", "high_c", "low_c", "condition", "humidity_pct", "wind_kmh", "wind_dir", "rain_chance_pct", "rain_mm", "uv_index", "uv_note", "sunrise", "sunset", "farming_score", "condition_rating", "advisory_title", "advisory_body", "hourly", "forecast_7d") VALUES (1, 'Warangal, India', 'Tuesday, 18 June', 28, 30, 32, 24, 'Clear skies', 64, 12, 'From southeast', 20, '0.4 mm expected', '7 High', 'Protection advised', '5:38 AM', '6:48 PM', 86, 'Excellent conditions', 'Plan irrigation for early evening', 'Low wind and moderate temperatures between 5:30–7:00 PM will reduce water loss by approximately 18%.', '[{"time": "Now", "temp": "28°", "rain": "5%", "icon": "spark"}, {"time": "11 AM", "temp": "29°", "rain": "5%", "icon": "spark"}, {"time": "12 PM", "temp": "30°", "rain": "5%", "icon": "spark"}, {"time": "1 PM", "temp": "31°", "rain": "5%", "icon": "spark"}, {"time": "2 PM", "temp": "32°", "rain": "5%", "icon": "spark"}, {"time": "3 PM", "temp": "31°", "rain": "5%", "icon": "spark"}, {"time": "4 PM", "temp": "30°", "rain": "30%", "icon": "cloud"}, {"time": "5 PM", "temp": "29°", "rain": "30%", "icon": "cloud"}]'::jsonb, '[{"day": "Tue", "condition": "Clear skies", "high": 32, "low": 24, "rain": "20%"}, {"day": "Wed", "condition": "Evening showers", "high": 30, "low": 23, "rain": "75%"}, {"day": "Thu", "condition": "Partly cloudy", "high": 29, "low": 22, "rain": "35%"}, {"day": "Fri", "condition": "Sunny", "high": 31, "low": 23, "rain": "10%"}, {"day": "Sat", "condition": "Clear", "high": 33, "low": 24, "rain": "10%"}, {"day": "Sun", "condition": "Light breeze", "high": 32, "low": 24, "rain": "15%"}, {"day": "Mon", "condition": "Humid", "high": 30, "low": 23, "rain": "40%"}]'::jsonb) ON CONFLICT ("id") DO NOTHING;
INSERT INTO "weather_snapshots" ("id", "location", "date_label", "temp_c", "feels_like_c", "high_c", "low_c", "condition", "humidity_pct", "wind_kmh", "wind_dir", "rain_chance_pct", "rain_mm", "uv_index", "uv_note", "sunrise", "sunset", "farming_score", "condition_rating", "advisory_title", "advisory_body", "hourly", "forecast_7d") VALUES (2, 'Karimnagar, India', 'Tuesday, 18 June', 29, 31, 33, 25, 'Partly cloudy', 61, 14, 'From south', 25, '0.8 mm expected', '7 High', 'Protection advised', '5:39 AM', '6:49 PM', 84, 'Good conditions', 'Complete cotton foliar scouting before dusk', 'Moderate humidity favors early evening monitoring; avoid spraying during midday peak heat.', '[{"time": "Now", "temp": "29°", "rain": "10%", "icon": "spark"}, {"time": "11 AM", "temp": "30°", "rain": "10%", "icon": "spark"}, {"time": "12 PM", "temp": "31°", "rain": "15%", "icon": "spark"}, {"time": "1 PM", "temp": "32°", "rain": "15%", "icon": "spark"}, {"time": "2 PM", "temp": "33°", "rain": "20%", "icon": "cloud"}, {"time": "3 PM", "temp": "32°", "rain": "20%", "icon": "cloud"}, {"time": "4 PM", "temp": "31°", "rain": "25%", "icon": "cloud"}, {"time": "5 PM", "temp": "30°", "rain": "25%", "icon": "cloud"}]'::jsonb, '[{"day": "Tue", "condition": "Partly cloudy", "high": 33, "low": 25, "rain": "25%"}, {"day": "Wed", "condition": "Rain showers", "high": 29, "low": 23, "rain": "80%"}, {"day": "Thu", "condition": "Cloudy", "high": 29, "low": 23, "rain": "40%"}, {"day": "Fri", "condition": "Sunny", "high": 32, "low": 24, "rain": "10%"}, {"day": "Sat", "condition": "Clear", "high": 33, "low": 24, "rain": "10%"}, {"day": "Sun", "condition": "Sunny", "high": 33, "low": 25, "rain": "15%"}, {"day": "Mon", "condition": "Breezy", "high": 31, "low": 24, "rain": "30%"}]'::jsonb) ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"weather_snapshots"', 'id'), COALESCE((SELECT MAX("id") FROM "weather_snapshots"), 1), true);

-- Data for ai_conversations (5 rows)
INSERT INTO "ai_conversations" ("id", "user_id", "title", "bucket", "language", "created_at", "updated_at") VALUES (1, 1, 'Irrigation timing', 'TODAY', 'English', '2026-12-04 06:58:55.013951', '2026-12-04 06:58:55.013951') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_conversations" ("id", "user_id", "title", "bucket", "language", "created_at", "updated_at") VALUES (2, 1, 'Cotton leaf issue', 'TODAY', 'English', '2026-12-04 06:58:55.013951', '2026-12-04 06:58:55.013951') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_conversations" ("id", "user_id", "title", "bucket", "language", "created_at", "updated_at") VALUES (3, 1, 'Rice fertilizer plan', 'TODAY', 'English', '2026-12-04 06:58:55.013951', '2026-12-04 06:58:55.013951') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_conversations" ("id", "user_id", "title", "bucket", "language", "created_at", "updated_at") VALUES (4, 1, 'Monsoon crop planning', 'PREVIOUS', 'English', '2026-12-04 06:58:55.013951', '2026-12-04 06:58:55.013951') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_conversations" ("id", "user_id", "title", "bucket", "language", "created_at", "updated_at") VALUES (5, 1, 'Soil pH guidance', 'PREVIOUS', 'English', '2026-12-04 06:58:55.013951', '2026-12-04 06:58:55.013951') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"ai_conversations"', 'id'), COALESCE((SELECT MAX("id") FROM "ai_conversations"), 1), true);

-- Data for community_posts (3 rows)
INSERT INTO "community_posts" ("id", "user_id", "author_name", "author_initials", "avatar_variant", "group_name", "time_label", "content", "image_variant", "likes_count", "comments_count", "liked_by", "created_at") VALUES (1, 2, 'Sita Mendez', 'SM', 0, 'Cotton Growers', '2h', 'Has anyone tried drip irrigation with this cotton variety? We reduced water use by almost 30% this season.', 0, 124, 1, '[]'::jsonb, '2026-12-04 06:58:55.034854') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "community_posts" ("id", "user_id", "author_name", "author_initials", "avatar_variant", "group_name", "time_label", "content", "image_variant", "likes_count", "comments_count", "liked_by", "created_at") VALUES (2, 3, 'Joseph Kamau', 'JK', 1, 'Maize Farmers Kenya', '5h', 'Sharing today’s field progress after following Mitra’s nitrogen recommendation. The crop response has been excellent.', 1, 89, 1, '[]'::jsonb, '2026-12-04 06:58:55.034854') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "community_posts" ("id", "user_id", "author_name", "author_initials", "avatar_variant", "group_name", "time_label", "content", "image_variant", "likes_count", "comments_count", "liked_by", "created_at") VALUES (3, 1, 'Arjun Reddy', 'AR', 0, 'Telangana Rice Growers', 'Just now', 'Mulching helped hold moisture all week!', 0, 1, 0, '[1]'::jsonb, '2026-12-04 06:58:55.447463') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"community_posts"', 'id'), COALESCE((SELECT MAX("id") FROM "community_posts"), 1), true);

-- Data for farms (5 rows)
INSERT INTO "farms" ("id", "user_id", "name", "location", "state", "area_ha", "farming_type", "active_fields", "status", "progress_pct", "soil_type", "created_at") VALUES (1, 1, 'Green Valley Farm', 'Warangal', 'Telangana', 14.2, 'Mixed farming', 4, 'Active', 82, 'Loamy soil', '2026-12-04 06:58:55.006322') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "farms" ("id", "user_id", "name", "location", "state", "area_ha", "farming_type", "active_fields", "status", "progress_pct", "soil_type", "created_at") VALUES (2, 1, 'Riverside Fields', 'Karimnagar', 'Telangana', 9.6, 'Crop farming', 3, 'Attention', 69, 'Alluvial clay', '2026-12-04 06:58:55.006322') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "farms" ("id", "user_id", "name", "location", "state", "area_ha", "farming_type", "active_fields", "status", "progress_pct", "soil_type", "created_at") VALUES (3, 1, 'Hill View Plot', 'Warangal', 'Telangana', 4.6, 'Organic farming', 1, 'Active', 56, 'Red sandy loam', '2026-12-04 06:58:55.006322') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "farms" ("id", "user_id", "name", "location", "state", "area_ha", "farming_type", "active_fields", "status", "progress_pct", "soil_type", "created_at") VALUES (4, 5, 'Green Valley Farm', 'Nalgonda', 'Telangana', 6.4, 'Organic farming', 2, 'Active', 80, 'Loamy soil', '2026-12-04 06:58:55.168532') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "farms" ("id", "user_id", "name", "location", "state", "area_ha", "farming_type", "active_fields", "status", "progress_pct", "soil_type", "created_at") VALUES (5, 1, 'East Orchard', 'Khammam', 'Telangana', 5.2, 'Organic farming', 3, 'Active', 85, 'Loamy soil', '2026-12-04 06:58:55.256055') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"farms"', 'id'), COALESCE((SELECT MAX("id") FROM "farms"), 1), true);

-- Data for notifications (4 rows)
INSERT INTO "notifications" ("id", "user_id", "title", "category", "message", "priority", "time_label", "is_read", "created_at") VALUES (1, 1, 'Heavy rainfall expected tomorrow', 'Weather alert', 'Warangal district forecast shows 75% chance of evening showers. Postpone North Field fertilizer application until Thursday.', 'high', '12 minutes ago', TRUE, '2026-12-04 06:58:55.042946') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "notifications" ("id", "user_id", "title", "category", "message", "priority", "time_label", "is_read", "created_at") VALUES (2, 1, 'Cotton scan follow-up reminder', 'Crop health', 'Scheduled 6:15 PM follow-up leaf scan for South Block Cotton after whitefly check.', 'high', '2 hours ago', TRUE, '2026-12-04 06:58:55.042946') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "notifications" ("id", "user_id", "title", "category", "message", "priority", "time_label", "is_read", "created_at") VALUES (3, 1, 'Basmati rice price up 4.2%', 'Market update', 'Warangal APMC modal price reached ₹3,240/q, crossing your ₹3,200/q alert threshold.', 'normal', 'Today', TRUE, '2026-12-04 06:58:55.042946') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "notifications" ("id", "user_id", "title", "category", "message", "priority", "time_label", "is_read", "created_at") VALUES (4, 5, 'Welcome to Rythu Mitra', 'System', 'Complete your farm profile onboarding to unlock tailored weather and crop guidance.', 'normal', 'Just now', FALSE, '2026-12-04 06:58:55.149094') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"notifications"', 'id'), COALESCE((SELECT MAX("id") FROM "notifications"), 1), true);

-- Data for price_alerts (2 rows)
INSERT INTO "price_alerts" ("id", "user_id", "crop_name", "market_name", "target_price", "direction", "triggered", "created_at") VALUES (1, 1, 'Basmati Rice', 'Warangal APMC', 3200.0, 'above', TRUE, '2026-12-04 06:58:55.020854') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "price_alerts" ("id", "user_id", "crop_name", "market_name", "target_price", "direction", "triggered", "created_at") VALUES (2, 1, 'Cotton', 'Karimnagar Market', 7150.0, 'above', TRUE, '2026-12-04 06:58:55.020854') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"price_alerts"', 'id'), COALESCE((SELECT MAX("id") FROM "price_alerts"), 1), true);

-- Data for scheme_applications (3 rows)
INSERT INTO "scheme_applications" ("id", "user_id", "scheme_id", "status", "created_at") VALUES (1, 1, 1, 'Approved', '2026-12-04 06:58:55.045855') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "scheme_applications" ("id", "user_id", "scheme_id", "status", "created_at") VALUES (2, 1, 2, 'Approved', '2026-12-04 06:58:55.045855') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "scheme_applications" ("id", "user_id", "scheme_id", "status", "created_at") VALUES (3, 1, 3, 'Under review', '2026-12-04 06:58:55.045855') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"scheme_applications"', 'id'), COALESCE((SELECT MAX("id") FROM "scheme_applications"), 1), true);

-- Data for ai_messages (13 rows)
INSERT INTO "ai_messages" ("id", "conversation_id", "role", "content", "created_at") VALUES (1, 1, 'assistant', 'Good morning, Arjun. How can I help with your farm today?', '2026-12-04 06:58:55.026877') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_messages" ("id", "conversation_id", "role", "content", "created_at") VALUES (2, 2, 'user', 'My cotton leaves are curling upward near the edges. What should I check?', '2026-12-04 06:58:55.026877') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_messages" ("id", "conversation_id", "role", "content", "created_at") VALUES (3, 2, 'assistant', 'Upward leaf curl with vein yellowing often indicates Cotton leaf curl virus transmitted by whiteflies. Check leaf undersides and remove heavily affected plants early.', '2026-12-04 06:58:55.026877') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_messages" ("id", "conversation_id", "role", "content", "created_at") VALUES (4, 3, 'user', 'When should I apply the next fertilizer dose for Basmati Rice?', '2026-12-04 06:58:55.026877') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_messages" ("id", "conversation_id", "role", "content", "created_at") VALUES (5, 3, 'assistant', 'Rain is expected tomorrow evening. Postpone top-dressing until Thursday morning so nutrients stay in the root zone.', '2026-12-04 06:58:55.026877') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_messages" ("id", "conversation_id", "role", "content", "created_at") VALUES (6, 4, 'assistant', 'Monsoon variability favors short-duration pulses alongside Basmati Rice to balance water demand.', '2026-12-04 06:58:55.026877') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_messages" ("id", "conversation_id", "role", "content", "created_at") VALUES (7, 5, 'assistant', 'Your North Field soil pH is 6.8 (optimal). Focus on adding 18–22 kg/ha potassium before the next irrigation.', '2026-12-04 06:58:55.026877') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_messages" ("id", "conversation_id", "role", "content", "created_at") VALUES (8, 1, 'user', 'When should I irrigate?', '2026-12-04 06:58:55.408495') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_messages" ("id", "conversation_id", "role", "content", "created_at") VALUES (9, 1, 'assistant', 'Based on your North Field conditions (28°C, 64% humidity, 12 km/h wind), I recommend irrigating between 5:30 and 7:00 PM today. This can reduce evaporation loss by about 18%.', '2026-12-04 06:58:55.416853') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_messages" ("id", "conversation_id", "role", "content", "created_at") VALUES (10, 1, 'user', 'hlo', '2026-12-04 07:29:09.443871') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_messages" ("id", "conversation_id", "role", "content", "created_at") VALUES (11, 1, 'assistant', 'Hello Arjun, Basmati Rice, Sweet Corn, Turmeric are progressing well. Your optimal irrigation window today is 5:30–7:00 PM, and Basmati Rice prices at Warangal APMC rose +4.2% to ₹3,240/q. Ask me about irrigation, soil NPK, disease scans, or market timing anytime.', '2026-12-04 07:29:09.465871') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_messages" ("id", "conversation_id", "role", "content", "created_at") VALUES (12, 1, 'user', 'today climate recoerds', '2026-12-04 07:29:25.291110') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ai_messages" ("id", "conversation_id", "role", "content", "created_at") VALUES (13, 1, 'assistant', 'Arjun, two items need attention today: (1) Cotton is flagged for a follow-up leaf scan at 6:15 PM, and (2) North Field potassium is 50 mg/kg (slightly low) — add 18–22 kg/ha muriate of potash before tomorrow''s rain.', '2026-12-04 07:29:25.324944') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"ai_messages"', 'id'), COALESCE((SELECT MAX("id") FROM "ai_messages"), 1), true);

-- Data for community_comments (2 rows)
INSERT INTO "community_comments" ("id", "post_id", "user_id", "author_name", "content", "created_at") VALUES (1, 1, 1, 'Arjun Reddy', 'Yes! Drip fertigation in South Block cut our pump hours by 25% too.', '2026-12-04 06:58:55.036854') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "community_comments" ("id", "post_id", "user_id", "author_name", "content", "created_at") VALUES (2, 2, 1, 'Arjun Reddy', 'Great stand uniformity, Joseph!', '2026-12-04 06:58:55.036854') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"community_comments"', 'id'), COALESCE((SELECT MAX("id") FROM "community_comments"), 1), true);

-- Data for crops (4 rows)
INSERT INTO "crops" ("id", "user_id", "farm_id", "name", "variety", "field_name", "area_ha", "planted_date", "planted_days_ago", "expected_harvest_date", "days_to_harvest", "growth_stage", "growth_pct", "health_status", "health_score", "expected_yield_t_ha", "yield_delta_note", "next_irrigation", "last_fertilizer", "timeline", "created_at") VALUES (1, 1, 1, 'Basmati Rice', 'Pusa Basmati 1121', 'North Field', 14.2, '14 Jun', 46, '26 July 2026', 18, 'Flowering', 72, 'Healthy', 94, 4.8, '+8% vs target', 'Today · At 5:30 PM', '8 days · NPK 20:10:10', '[{"icon": "check", "stage": "Land preparation", "date": "Completed · 02 Jun", "current": false}, {"icon": "check", "stage": "Sowing", "date": "Completed · 14 Jun", "current": false}, {"icon": "sprout", "stage": "Flowering", "date": "Current stage · Day 46", "current": true}, {"icon": "calendar", "stage": "Grain filling", "date": "Expected · 28 Jun", "current": false}, {"icon": "farm", "stage": "Harvest", "date": "Expected · 26 Jul", "current": false}]'::jsonb, '2026-12-04 06:58:55.009415') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "crops" ("id", "user_id", "farm_id", "name", "variety", "field_name", "area_ha", "planted_date", "planted_days_ago", "expected_harvest_date", "days_to_harvest", "growth_stage", "growth_pct", "health_status", "health_score", "expected_yield_t_ha", "yield_delta_note", "next_irrigation", "last_fertilizer", "timeline", "created_at") VALUES (2, 1, 2, 'Cotton', 'Bt Bollgard II', 'South Block', 5.6, '02 May', 62, '24 Aug 2026', 52, 'Boll development', 64, 'Attention', 78, 2.9, 'Monitor whitefly', 'Tomorrow · 6:00 AM', '12 days · Potash booster', '[{"icon": "check", "stage": "Land preparation", "date": "Completed · 20 Apr", "current": false}, {"icon": "check", "stage": "Sowing", "date": "Completed · 02 May", "current": false}, {"icon": "sprout", "stage": "Boll development", "date": "Current stage · Day 62", "current": true}, {"icon": "calendar", "stage": "Boll opening", "date": "Expected · 28 Jul", "current": false}, {"icon": "farm", "stage": "Picking", "date": "Expected · 24 Aug", "current": false}]'::jsonb, '2026-12-04 06:58:55.009415') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "crops" ("id", "user_id", "farm_id", "name", "variety", "field_name", "area_ha", "planted_date", "planted_days_ago", "expected_harvest_date", "days_to_harvest", "growth_stage", "growth_pct", "health_status", "health_score", "expected_yield_t_ha", "yield_delta_note", "next_irrigation", "last_fertilizer", "timeline", "created_at") VALUES (3, 1, 3, 'Sweet Corn', 'Sugar-75 Hybrid', 'East Field', 4.6, '22 May', 27, '15 Aug 2026', 44, 'Vegetative', 41, 'Healthy', 91, 6.2, '+11% vs target', 'Thu · 6:00 AM', '2 days · Urea top-dress', '[{"icon": "check", "stage": "Land preparation", "date": "Completed · 12 May", "current": false}, {"icon": "check", "stage": "Sowing", "date": "Completed · 22 May", "current": false}, {"icon": "sprout", "stage": "Vegetative", "date": "Current stage · Day 27", "current": true}, {"icon": "calendar", "stage": "Tasseling", "date": "Expected · 12 Jul", "current": false}, {"icon": "farm", "stage": "Harvest", "date": "Expected · 15 Aug", "current": false}]'::jsonb, '2026-12-04 06:58:55.009415') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "crops" ("id", "user_id", "farm_id", "name", "variety", "field_name", "area_ha", "planted_date", "planted_days_ago", "expected_harvest_date", "days_to_harvest", "growth_stage", "growth_pct", "health_status", "health_score", "expected_yield_t_ha", "yield_delta_note", "next_irrigation", "last_fertilizer", "timeline", "created_at") VALUES (4, 1, NULL, 'Turmeric', '', 'East Orchard', 2.4, '14 Jun', 46, '26 July 2026', 30, 'Vegetative', 45, 'Healthy', 92, 4.5, '+8% vs target', 'Tomorrow · 6:00 AM', '5 days · NPK 20:10:10', '[{"icon": "check", "stage": "Land preparation", "date": "Completed", "current": false}, {"icon": "check", "stage": "Sowing", "date": "Completed · 14 Jun", "current": false}, {"icon": "sprout", "stage": "Vegetative", "date": "Current stage", "current": true}, {"icon": "farm", "stage": "Harvest", "date": "Expected · 26 July 2026", "current": false}]'::jsonb, '2026-12-04 06:58:55.302330') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"crops"', 'id'), COALESCE((SELECT MAX("id") FROM "crops"), 1), true);

-- Data for soil_samples (2 rows)
INSERT INTO "soil_samples" ("id", "user_id", "farm_id", "field_name", "soil_type", "tested_date", "overall_score", "condition_label", "ph_level", "nitrogen_mg_kg", "phosphorus_mg_kg", "potassium_mg_kg", "moisture_pct", "insight", "report_filename", "history_scores", "created_at") VALUES (1, 1, 1, 'North Field', 'Loamy soil', '12 Jun 2026', 82, 'Good condition', 6.8, 62.0, 48.0, 31.0, 38.0, 'Potassium is slightly below the ideal range. Add 18–22 kg/ha before the next irrigation.', 'north-field-june-2026.pdf', '[{"month": "Jan", "score": 45}, {"month": "Feb", "score": 58}, {"month": "Mar", "score": 52}, {"month": "Apr", "score": 67}, {"month": "May", "score": 74}, {"month": "Jun", "score": 82}]'::jsonb, '2026-12-04 06:58:55.021853') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "soil_samples" ("id", "user_id", "farm_id", "field_name", "soil_type", "tested_date", "overall_score", "condition_label", "ph_level", "nitrogen_mg_kg", "phosphorus_mg_kg", "potassium_mg_kg", "moisture_pct", "insight", "report_filename", "history_scores", "created_at") VALUES (2, 1, NULL, 'South Block', 'Black cotton soil', '18 Jun 2026', 98, 'Excellent condition', 6.6, 68.0, 52.0, 50.0, 42.0, 'All core nutrients and pH are balanced for vigorous crop growth.', '', '[{"month": "Jan", "score": 45}, {"month": "Feb", "score": 58}, {"month": "Mar", "score": 52}, {"month": "Apr", "score": 67}, {"month": "May", "score": 74}, {"month": "Jun", "score": 98}]'::jsonb, '2026-12-04 06:58:55.364170') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"soil_samples"', 'id'), COALESCE((SELECT MAX("id") FROM "soil_samples"), 1), true);

-- Data for calendar_activities (7 rows)
INSERT INTO "calendar_activities" ("id", "user_id", "crop_id", "title", "category", "field_name", "activity_date", "activity_time", "status", "notes", "created_at") VALUES (1, 1, 1, 'Irrigation', 'irrigate', 'North Field', '2026-06-05', '6:00 AM', 'completed', '', '2026-12-04 06:58:55.030859') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "calendar_activities" ("id", "user_id", "crop_id", "title", "category", "field_name", "activity_date", "activity_time", "status", "notes", "created_at") VALUES (2, 1, 1, 'Fertilizer', 'fertilize', 'North Field', '2026-06-12', '7:30 AM', 'completed', '', '2026-12-04 06:58:55.030859') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "calendar_activities" ("id", "user_id", "crop_id", "title", "category", "field_name", "activity_date", "activity_time", "status", "notes", "created_at") VALUES (3, 1, 1, 'Irrigate · 5:30 PM', 'irrigate', 'North Field', '2026-06-18', '5:30 PM', 'planned', '', '2026-12-04 06:58:55.030859') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "calendar_activities" ("id", "user_id", "crop_id", "title", "category", "field_name", "activity_date", "activity_time", "status", "notes", "created_at") VALUES (4, 1, 2, 'Crop scan', 'scan-event', 'South Block', '2026-06-18', '6:15 PM', 'planned', '', '2026-12-04 06:58:55.030859') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "calendar_activities" ("id", "user_id", "crop_id", "title", "category", "field_name", "activity_date", "activity_time", "status", "notes", "created_at") VALUES (5, 1, 1, 'Review market prices', 'harvest', 'Warangal APMC', '2026-06-18', '7:00 PM', 'planned', '', '2026-12-04 06:58:55.030859') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "calendar_activities" ("id", "user_id", "crop_id", "title", "category", "field_name", "activity_date", "activity_time", "status", "notes", "created_at") VALUES (6, 1, 1, 'Rice harvest', 'harvest', 'North Field', '2026-06-26', '6:30 AM', 'planned', '', '2026-12-04 06:58:55.030859') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "calendar_activities" ("id", "user_id", "crop_id", "title", "category", "field_name", "activity_date", "activity_time", "status", "notes", "created_at") VALUES (7, 1, NULL, 'Neem spray', 'scan-event', 'North Field', '2026-06-20', '6:00 PM', 'planned', '', '2026-12-04 06:58:55.433576') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"calendar_activities"', 'id'), COALESCE((SELECT MAX("id") FROM "calendar_activities"), 1), true);

-- Data for disease_scans (2 rows)
INSERT INTO "disease_scans" ("id", "user_id", "crop_id", "crop_type", "image_filename", "image_url", "file_size_label", "disease_name", "disease_category", "severity", "confidence_pct", "status_summary", "symptoms", "treatment", "prevention", "created_at") VALUES (1, 1, 2, 'Cotton', 'cotton-leaf-scan.jpg', '', '2.4 MB', 'Cotton leaf curl virus', 'Viral disease', 'Moderate', 94, 'Moderate attention needed — Early treatment can limit spread to nearby plants.', 'Upward curling, yellowing veins, and reduced leaf size.', 'Remove severely affected plants. Apply imidacloprid to control whitefly vectors.', 'Use resistant varieties and maintain a 2-week field monitoring schedule.', '2026-12-04 06:58:55.016949') ON CONFLICT ("id") DO NOTHING;
INSERT INTO "disease_scans" ("id", "user_id", "crop_id", "crop_type", "image_filename", "image_url", "file_size_label", "disease_name", "disease_category", "severity", "confidence_pct", "status_summary", "symptoms", "treatment", "prevention", "created_at") VALUES (2, 1, NULL, 'Rice', 'rice-leaf.jpg', '/uploads/scan_7b9a9e65e0.jpg', '1 KB', 'Rice sheath blight', 'Fungal disease (Rhizoctonia solani)', 'Moderate', 92, 'Moderate attention needed — Treat before panicle emergence to protect yield.', 'Oval greenish-grey lesions near the waterline on leaf sheaths, expanding upward with dark brown borders.', 'Drain standing water temporarily and apply hexaconazole or azoxystrobin foliar spray as advised.', 'Avoid excessive nitrogen top-dressing, maintain wider row spacing, and clear bund weeds.', '2026-12-04 06:58:55.338627') ON CONFLICT ("id") DO NOTHING;
SELECT setval(pg_get_serial_sequence('"disease_scans"', 'id'), COALESCE((SELECT MAX("id") FROM "disease_scans"), 1), true);

COMMIT;