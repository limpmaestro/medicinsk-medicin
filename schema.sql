-- Medicinsk Medicin — PostgreSQL Schema
-- Run: psql $DATABASE_URL -f schema.sql

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE evidence_level AS ENUM ('Clinical', 'Traditional', 'Emerging');
CREATE TYPE warning_severity AS ENUM ('Low', 'Moderate', 'High');

-- ─── Products ───────────────────────────────────────────────────────────────
CREATE TABLE products (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                VARCHAR(255) NOT NULL,
    slug                VARCHAR(255) NOT NULL UNIQUE,
    tagline             VARCHAR(512),
    description         TEXT NOT NULL,
    price               NUMERIC(10, 2) NOT NULL,
    stock_count         INTEGER NOT NULL DEFAULT 0,
    potency_percentage  NUMERIC(5, 2),          -- e.g. 80.00 = 80% active extract
    dosage_instructions TEXT,
    image_url           VARCHAR(1024),
    category            VARCHAR(128),
    stripe_price_id     VARCHAR(255),
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Active Compounds ────────────────────────────────────────────────────────
CREATE TABLE active_compounds (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id          UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    compound_name       VARCHAR(255) NOT NULL,
    concentration_mg    NUMERIC(10, 3),
    mechanism_of_action TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Health Benefits ─────────────────────────────────────────────────────────
CREATE TABLE health_benefits (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id          UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    benefit_description TEXT NOT NULL,
    evidence_level      evidence_level NOT NULL DEFAULT 'Emerging',
    target_symptom      VARCHAR(255),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Interaction Warnings ────────────────────────────────────────────────────
CREATE TABLE interaction_warnings (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id              UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    warning_description     TEXT NOT NULL,
    severity                warning_severity NOT NULL DEFAULT 'Low',
    contraindicated_with    VARCHAR(255),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Scientific Sources ──────────────────────────────────────────────────────
CREATE TABLE scientific_sources (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id          UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    pubmed_id           VARCHAR(32),
    title               TEXT NOT NULL,
    authors             TEXT,
    journal             VARCHAR(255),
    publication_year    SMALLINT,
    doi                 VARCHAR(255),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Indexes ─────────────────────────────────────────────────────────────────
CREATE INDEX idx_products_slug        ON products(slug);
CREATE INDEX idx_products_category    ON products(category);
CREATE INDEX idx_health_benefits_symptom ON health_benefits(target_symptom);
CREATE INDEX idx_compounds_product    ON active_compounds(product_id);

-- ─── Updated-at trigger ──────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─── Seed Data ───────────────────────────────────────────────────────────────
INSERT INTO products (id, name, slug, tagline, description, price, stock_count, potency_percentage, dosage_instructions, category) VALUES
(
    '11111111-0000-0000-0000-000000000001',
    'Ashwagandha KSM-66',
    'ashwagandha-ksm66',
    'Kliniskt validerat adaptogen för stresstålighet',
    'KSM-66 är världens mest studerade ashwagandha-extrakt, standardiserat till ≥5% withanolider. Framtaget med en unik rotbaserad extraktion utan alkohol.',
    349.00, 120, 5.00,
    '1 kapsel (600 mg) dagligen med måltid. Ta 8–12 veckors kur för bäst effekt.',
    'Adaptogen'
),
(
    '11111111-0000-0000-0000-000000000002',
    'Magnesium Glycinat 400',
    'magnesium-glycinat-400',
    'Sömnkvalitet och muskelåterhämtning',
    'Magnesiumglycinat är den mest biotillgängliga formen av magnesium. Varje kapsel levererar 200 mg elementärt magnesium bundet till glycin för optimal absorption och minimal gastrointestinal påverkan.',
    279.00, 85, 20.00,
    '2 kapslar (400 mg elementärt Mg) 30–60 minuter före sömn.',
    'Mineraler'
),
(
    '11111111-0000-0000-0000-000000000003',
    'Omega-3 Ultra Pure EPA/DHA',
    'omega3-ultra-pure',
    'Farmaceutisk renhetsgrad • Destillerat molekylärt',
    'Destillerat i tre steg för att eliminera tungmetaller och PCB. Levererar 1200 mg EPA och 800 mg DHA per dagsdos. IFOS 5-stjärnigt certifierat.',
    449.00, 60, 85.00,
    '2 kapslar dagligen med fet måltid. Förvara i kylskåp efter öppning.',
    'Fettsyror'
),
(
    '11111111-0000-0000-0000-000000000004',
    'Rhodiola Rosea SHR-5',
    'rhodiola-rosea-shr5',
    'Mental prestanda under kognitiv belastning',
    'SHR-5-extrakt standardiserat till 3% rosaviner och 1% salidrosid — den kliniskt aktiva fraktionen. Används i nordisk folk- och militärmedicin i mer än 400 år.',
    399.00, 45, 3.00,
    '1 kapsel (200 mg) på fastande mage 30 minuter före aktivitet. Cykla 5 dagar på / 2 dagar av.',
    'Adaptogen'
);

-- Active Compounds
INSERT INTO active_compounds (product_id, compound_name, concentration_mg, mechanism_of_action) VALUES
('11111111-0000-0000-0000-000000000001', 'Withanolider', 30.0,  'Modulerar HPA-axeln; hämmar kortisolsyntesen via stressprotein HSP90'),
('11111111-0000-0000-0000-000000000001', 'Alkaloids (Somniferine)', 2.5,  'GABAerg aktivitet; förmedlar anxiolytisk effekt'),
('11111111-0000-0000-0000-000000000002', 'Elementärt magnesium', 200.0, 'Kofaktor i >300 enzymatiska reaktioner; NMDA-receptorantagonist'),
('11111111-0000-0000-0000-000000000002', 'Glycin', 200.0,               'Inhiberande neurotransmittor; förbättrar sömnarkitektur'),
('11111111-0000-0000-0000-000000000003', 'EPA (eikosapentaensyra)', 1200.0, 'Prostaglandinprekursor; antiinflammatorisk signalering via COX/LOX'),
('11111111-0000-0000-0000-000000000003', 'DHA (dokosahexaensyra)', 800.0,  'Strukturell komponent i neuronal membranfluiditet'),
('11111111-0000-0000-0000-000000000004', 'Rosaviner',   6.0,  'Monoaminoxidashämning; serotonin- och dopaminmodulering'),
('11111111-0000-0000-0000-000000000004', 'Salidrosid',  2.0,  'Neuroprotektiv; minskar stressinducerad hsp70-expression');

-- Health Benefits
INSERT INTO health_benefits (product_id, benefit_description, evidence_level, target_symptom) VALUES
('11111111-0000-0000-0000-000000000001', 'Minskar serumkortisol med upp till 27,9% vid kronisk stress', 'Clinical',     'stress'),
('11111111-0000-0000-0000-000000000001', 'Förbättrar VO2max och muskelstyrka vid träning', 'Clinical',                  'återhämtning'),
('11111111-0000-0000-0000-000000000001', 'Reducerar ångestsymtom enligt Hamilton Anxiety Scale', 'Clinical',            'ångest'),
('11111111-0000-0000-0000-000000000002', 'Förbättrar sömnkvalitet och minskar insomningsvikt', 'Clinical',              'sömn'),
('11111111-0000-0000-0000-000000000002', 'Minskar muskelkramp och restless legs', 'Traditional',                        'muskelkramp'),
('11111111-0000-0000-0000-000000000002', 'Stöder energimetabolism och minskar trötthet', 'Emerging',                    'trötthet'),
('11111111-0000-0000-0000-000000000003', 'Sänker triglycerider med 15–30% vid 2 g/dag EPA+DHA', 'Clinical',            'kolesterol'),
('11111111-0000-0000-0000-000000000003', 'Antiinflammatorisk effekt vid reumatoid artrit', 'Clinical',                  'inflammation'),
('11111111-0000-0000-0000-000000000003', 'Stöder kognitiv funktion och minnesutveckling', 'Emerging',                   'kognitiv funktion'),
('11111111-0000-0000-0000-000000000004', 'Minskar mental trötthet vid stressiga arbetsförhållanden', 'Clinical',        'mental trötthet'),
('11111111-0000-0000-0000-000000000004', 'Förbättrar reaktionstid och koncentration', 'Clinical',                       'koncentration'),
('11111111-0000-0000-0000-000000000004', 'Adaptogen effekt vid höghöjdshypoxia', 'Traditional',                         'stress');

-- Interaction Warnings
INSERT INTO interaction_warnings (product_id, warning_description, severity, contraindicated_with) VALUES
('11111111-0000-0000-0000-000000000001', 'Kan förstärka effekten av sköldkörtelläkemedel. Kontrollera TSH efter 4 veckor.', 'Moderate', 'Tyroxin (Levaxin)'),
('11111111-0000-0000-0000-000000000001', 'Ej rekommenderat under graviditet — uterusstimulering rapporterad i djurstudier.', 'High',     'Graviditet'),
('11111111-0000-0000-0000-000000000002', 'Magnesium kan minska absorption av tetracykliner och bisfosfonater.', 'Moderate',            'Antibiotika (tetracyklin)'),
('11111111-0000-0000-0000-000000000003', 'Hög dos EPA (>3 g/dag) kan förstärka antikoagulerande effekt.', 'High',                     'Warfarin / blodförtunnare'),
('11111111-0000-0000-0000-000000000003', 'Kan sänka blodtrycket — monitorera vid antihypertensiv behandling.', 'Low',                  'Blodtrycksmedicin'),
('11111111-0000-0000-0000-000000000004', 'MAO-hämmande effekt kan interagera med SSRI/SNRI.', 'High',                                  'SSRI / SNRI antidepressiva'),
('11111111-0000-0000-0000-000000000004', 'Kan sänka blodsocker — monitorera vid diabetesmedicin.', 'Moderate',                         'Metformin / insulin');

-- Scientific Sources
INSERT INTO scientific_sources (product_id, pubmed_id, title, authors, journal, publication_year, doi) VALUES
('11111111-0000-0000-0000-000000000001', '23439798', 'A prospective, randomized double-blind, placebo-controlled study of safety and efficacy of a high-concentration full-spectrum extract of ashwagandha root', 'Chandrasekhar K, Kapoor J, Anishetty S', 'Indian J Psychol Med', 2012, '10.4103/0253-7176.106022'),
('11111111-0000-0000-0000-000000000001', '32226684', 'Adaptogenic and Anxiolytic Effects of Ashwagandha Root Extract in Healthy Adults: A Double-blind, Randomized, Placebo-controlled Clinical Study', 'Pratte MA et al.', 'Medicine', 2019, '10.3390/medicina55090090'),
('11111111-0000-0000-0000-000000000002', '23853635', 'Oral Mg supplementation reverses age-related neuroendocrine and sleep EEG changes in humans', 'Held K et al.', 'Pharmacopsychiatry', 2002, '10.1055/s-2002-22354'),
('11111111-0000-0000-0000-000000000003', '17493949', 'Effects of EPA and DHA on serum lipids and their role in cardiovascular disease prevention', 'Mozaffarian D, Wu JH', 'J Am Coll Cardiol', 2011, '10.1016/j.jacc.2011.06.063'),
('11111111-0000-0000-0000-000000000004', '10839209', 'A randomised trial of two different doses of SHR-5 Rhodiola rosea extract versus placebo and control of capacity for mental work', 'Shevtsov VA et al.', 'Phytomedicine', 2003, '10.1078/094471103321659780');
