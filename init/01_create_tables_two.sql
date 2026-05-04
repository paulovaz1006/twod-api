-- ==========================
-- TABLE: tb_report_type
-- ==========================
CREATE TABLE IF NOT EXISTS tb_report_type (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

-- ==========================
-- TABLE: tb_report
-- ==========================
CREATE TABLE IF NOT EXISTS tb_report (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    id_type INTEGER NOT NULL,
    id_report_type INTEGER NOT NULL REFERENCES tb_report_type(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================
-- TABLE: tb_status_adset
-- ==========================
CREATE TABLE IF NOT EXISTS tb_status_adset (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

-- ==========================
-- TABLE: tb_log_adset
-- ==========================
CREATE TABLE IF NOT EXISTS tb_log_adset (
    id SERIAL PRIMARY KEY,
    tipo VARCHAR(255),
    requisitions TEXT,
    new_values TEXT,
    date_time TIMESTAMP,
    id_adset INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================
-- TABLE: tb_permission
-- ==========================
CREATE TABLE IF NOT EXISTS tb_permission (
    id SERIAL PRIMARY KEY,
    module VARCHAR(255),
    type VARCHAR(255)
);

-- ==========================
-- TABLE: tb_company
-- ==========================
CREATE TABLE IF NOT EXISTS tb_company (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255),
    cnpj VARCHAR(20)
);

-- ==========================
-- TABLE: tb_profile
-- ==========================
CREATE TABLE IF NOT EXISTS tb_profile (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255)
);

-- ==========================
-- TABLE: tb_user
-- ==========================
CREATE TABLE IF NOT EXISTS tb_user (
    id SERIAL PRIMARY KEY,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    cpf VARCHAR(20),
    phone VARCHAR(255),
    id_company INTEGER REFERENCES tb_company(id) DEFAULT NULL,
    id_profile INTEGER REFERENCES tb_profile(id) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================
-- TABLE: tb_permission_profile
-- ==========================
CREATE TABLE IF NOT EXISTS tb_permission_profile (
    id SERIAL PRIMARY KEY,
    profile_id INTEGER REFERENCES tb_profile(id),
    permission_id INTEGER REFERENCES tb_permission(id)
);

-- ==========================
-- TABLE: tb_country
-- ==========================
CREATE TABLE IF NOT EXISTS tb_country (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    acronym VARCHAR(10)
);

-- ==========================
-- TABLE: tb_social_media
-- ==========================
CREATE TABLE IF NOT EXISTS tb_social_media (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

-- ==========================
-- TABLE: tb_nicho
-- ==========================
CREATE TABLE IF NOT EXISTS tb_nicho (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);


-- ==========================
-- TABLE: tb_rules_price
-- ==========================
CREATE TABLE IF NOT EXISTS tb_rules_price (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

-- ==========================
-- TABLE: tb_feature_flags
-- ==========================
CREATE TABLE IF NOT EXISTS tb_feature_flags (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    enabled BOOLEAN DEFAULT FALSE
);

-- ==========================
-- TABLE: tb_project
-- ==========================
CREATE TABLE IF NOT EXISTS tb_project (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255),
    revenue NUMERIC,
    investment NUMERIC,
    profit NUMERIC,
    comission NUMERIC,
    roi NUMERIC,
    id_country INTEGER REFERENCES tb_country(id),
    id_rule_price INTEGER REFERENCES tb_rules_price(id),
    id_profile INTEGER REFERENCES tb_profile(id),
    id_post_report INTEGER,
    utm_post_report VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tb_short_url (
    id SERIAL PRIMARY KEY,
    origin VARCHAR NOT NULL,
    short_url VARCHAR NOT NULL,
    created_at TIMESTAMP DEFAULT now() NOT NULL,
    updated_at TIMESTAMP DEFAULT now() NOT NULL
);

CREATE TABLE tb_campaign_metrics (
    id BIGSERIAL PRIMARY KEY,
    project VARCHAR(255),
    manager VARCHAR(255),
    id_post VARCHAR(255),
    id_campaign VARCHAR(255),
    country VARCHAR(100),
    revenue DOUBLE PRECISION,
    investment DOUBLE PRECISION,
    cpc DOUBLE PRECISION,
    cpr DOUBLE PRECISION,
    ctr DOUBLE PRECISION,
    ecpm DOUBLE PRECISION,
    clicks INTEGER,
    result_campaign INTEGER,
    impressions INTEGER,
    viewability DOUBLE PRECISION,
    efficient_traffic DOUBLE PRECISION,
    profit DOUBLE PRECISION,
    roi DOUBLE PRECISION,
    actions TEXT,
    origin VARCHAR(255),
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);