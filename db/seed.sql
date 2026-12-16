-- Seed data for Phase 0: San Fernando, Pampanga, cars only.
-- Barangay list: 35 barangays of the City of San Fernando. Re-check against PSA PSGC before launch.

insert into cities (name, province, slug) values
  ('San Fernando', 'Pampanga', 'san-fernando-pampanga');

insert into barangays (city_id, name, slug)
select c.id, b.name, b.slug
from cities c,
(values
  ('Alasas','alasas'),('Baliti','baliti'),('Bulaon','bulaon'),('Calulut','calulut'),
  ('Del Carmen','del-carmen'),('Del Pilar','del-pilar'),('Del Rosario','del-rosario'),
  ('Dela Paz Norte','dela-paz-norte'),('Dela Paz Sur','dela-paz-sur'),('Dolores','dolores'),
  ('Juliana','juliana'),('Lara','lara'),('Lourdes','lourdes'),('Magliman','magliman'),
  ('Maimpis','maimpis'),('Malino','malino'),('Malpitic','malpitic'),('Pandaras','pandaras'),
  ('Panipuan','panipuan'),('Pulung Bulu','pulung-bulu'),('Quebiawan','quebiawan'),
  ('Saguin','saguin'),('San Agustin','san-agustin'),('San Felipe','san-felipe'),
  ('San Isidro','san-isidro'),('San Jose','san-jose'),('San Juan','san-juan'),
  ('San Nicolas','san-nicolas'),('San Pedro','san-pedro'),('Santa Lucia','santa-lucia'),
  ('Santa Teresita','santa-teresita'),('Santo Niño','santo-nino'),
  ('Santo Rosario','santo-rosario'),('Sindalan','sindalan'),('Telabastagan','telabastagan')
) as b(name, slug)
where c.slug = 'san-fernando-pampanga';

insert into categories (name, slug) values
  ('General repair', 'general-repair'),
  ('Car aircon', 'car-aircon'),
  ('Tires, battery and alignment', 'tires-battery-alignment'),
  ('Detailing and tint', 'detailing-tint'),
  ('Parts and accessories', 'parts-accessories');

insert into services (category_id, name, slug)
select c.id, s.name, s.slug from categories c join (values
  ('general-repair','Change oil and PMS','change-oil-pms'),
  ('general-repair','Brake repair','brake-repair'),
  ('general-repair','Engine tune-up','engine-tune-up'),
  ('general-repair','Underchassis repair','underchassis-repair'),
  ('general-repair','Diesel engine repair','diesel-engine-repair'),
  ('general-repair','Auto electrical','auto-electrical'),
  ('general-repair','Computer diagnostics (OBD scan)','obd-scan'),
  ('car-aircon','Aircon cleaning','aircon-cleaning'),
  ('car-aircon','Freon recharge','freon-recharge'),
  ('car-aircon','Compressor repair','compressor-repair'),
  ('tires-battery-alignment','Tire sales and mounting','tire-sales'),
  ('tires-battery-alignment','Wheel alignment and balancing','alignment-balancing'),
  ('tires-battery-alignment','Battery replacement','battery-replacement'),
  ('detailing-tint','Car wash and detailing','detailing'),
  ('detailing-tint','Window tint','window-tint'),
  ('detailing-tint','Ceramic coating','ceramic-coating'),
  ('parts-accessories','Replacement parts','replacement-parts'),
  ('parts-accessories','Accessories','accessories')
) as s(cat, name, slug) on c.slug = s.cat;
