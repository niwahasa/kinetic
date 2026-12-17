-- ============================================================
-- Inskill Business Consultants — PostgreSQL / Neon migration
-- Run this once in the Neon SQL editor (or psql) before starting
-- the app. Drizzle's schema is the source of truth; this script
-- creates all 17 tables. It is safe to re-run (IF NOT EXISTS).
-- ============================================================

-- Enums (MySQL ENUM columns become native PostgreSQL enums)
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('user', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE client_status AS ENUM ('active', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE ticket_status AS ENUM ('open', 'in_progress', 'resolved', 'closed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE ticket_priority AS ENUM ('low', 'medium', 'high', 'urgent');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE invoice_status AS ENUM ('pending', 'paid', 'overdue', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE quotation_status AS ENUM ('draft', 'sent', 'accepted', 'rejected', 'expired');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE project_status AS ENUM ('pending', 'in_progress', 'completed', 'on_hold');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ── users ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "unionId"       varchar(255) NOT NULL UNIQUE,
  name            varchar(255),
  email           varchar(320) UNIQUE,
  avatar          text,
  role            user_role NOT NULL DEFAULT 'user',
  "passwordHash"  varchar(255),
  "resetToken"    varchar(255),
  "resetTokenExpires" timestamp,
  "createdAt"     timestamp NOT NULL DEFAULT now(),
  "updatedAt"     timestamp NOT NULL DEFAULT now(),
  "lastSignInAt"  timestamp NOT NULL DEFAULT now()
);

-- ── clients ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS clients (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "userId"     bigint REFERENCES users(id),
  "companyName" varchar(255),
  phone        varchar(50),
  address      text,
  status       client_status DEFAULT 'active',
  "createdAt"  timestamp NOT NULL DEFAULT now()
);

-- ── staff ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS staff (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       varchar(255) NOT NULL,
  position   varchar(255) NOT NULL,
  bio        text,
  photo      varchar(500),
  linkedin   varchar(255),
  email      varchar(255),
  "order"    integer DEFAULT 0,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

-- ── services ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS services (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title       varchar(255) NOT NULL,
  slug        varchar(255) NOT NULL UNIQUE,
  description text,
  icon        varchar(100),
  features    jsonb,
  "order"     integer DEFAULT 0,
  "isActive"  boolean DEFAULT true,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

-- ── portfolio ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS portfolio (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title        varchar(255) NOT NULL,
  slug         varchar(255) NOT NULL UNIQUE,
  category     varchar(100) NOT NULL,
  description  text,
  image        varchar(500),
  technologies jsonb,
  "clientName" varchar(255),
  "isFeatured" boolean DEFAULT false,
  "createdAt"  timestamp NOT NULL DEFAULT now()
);

-- ── gallery_photos ───────────────────────────────────────────────
-- `image` holds a path/URL or a compressed data URL from admin uploads;
-- plain TEXT in PostgreSQL is effectively unlimited.
CREATE TABLE IF NOT EXISTS gallery_photos (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title       varchar(255) NOT NULL,
  description text,
  category    varchar(100) DEFAULT 'Training',
  image       text NOT NULL,
  "order"     integer DEFAULT 0,
  "isActive"  boolean DEFAULT true,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

-- ── testimonials ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS testimonials (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "userId"   bigint REFERENCES users(id),
  name       varchar(255) NOT NULL,
  position   varchar(255),
  company    varchar(255),
  content    text NOT NULL,
  avatar     varchar(500),
  rating     integer DEFAULT 5,
  "isActive" boolean DEFAULT true,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

-- ── blog_posts ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS blog_posts (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title        varchar(255) NOT NULL,
  slug         varchar(255) NOT NULL UNIQUE,
  excerpt      text,
  content      text,
  image        varchar(500),
  category     varchar(100),
  "authorId"   bigint REFERENCES users(id),
  "publishedAt" timestamp,
  "isPublished" boolean DEFAULT false,
  "createdAt"  timestamp NOT NULL DEFAULT now()
);

-- ── contact_messages ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS contact_messages (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       varchar(255) NOT NULL,
  email      varchar(255) NOT NULL,
  phone      varchar(50),
  subject    varchar(255),
  message    text NOT NULL,
  "isRead"   boolean DEFAULT false,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

-- ── tickets ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tickets (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "clientId" bigint REFERENCES clients(id),
  title      varchar(255) NOT NULL,
  description text,
  status     ticket_status DEFAULT 'open',
  priority   ticket_priority DEFAULT 'medium',
  "createdAt" timestamp NOT NULL DEFAULT now()
);

-- ── ticket_replies ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ticket_replies (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "ticketId" bigint REFERENCES tickets(id),
  "userId"  bigint REFERENCES users(id),
  message   text NOT NULL,
  "isStaff" boolean DEFAULT false,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

-- ── invoices ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS invoices (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "clientId"    bigint REFERENCES clients(id),
  "invoiceNumber" varchar(100) NOT NULL UNIQUE,
  amount        numeric(10,2) NOT NULL,
  status        invoice_status DEFAULT 'pending',
  "dueDate"     timestamp,
  "paidAt"      timestamp,
  description   text,
  "createdAt"   timestamp NOT NULL DEFAULT now()
);

-- ── quotations ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS quotations (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "clientId"  bigint REFERENCES clients(id),
  "quoteNumber" varchar(100) NOT NULL UNIQUE,
  title       varchar(255) NOT NULL,
  amount      numeric(10,2),
  status      quotation_status DEFAULT 'draft',
  "validUntil" timestamp,
  description text,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

-- ── projects ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS projects (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "clientId"  bigint REFERENCES clients(id),
  title       varchar(255) NOT NULL,
  description text,
  status      project_status DEFAULT 'pending',
  progress    integer DEFAULT 0,
  "startDate" timestamp,
  "endDate"   timestamp,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

-- ── files ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS files (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "clientId" bigint REFERENCES clients(id),
  name      varchar(255) NOT NULL,
  path      varchar(500) NOT NULL,
  size      integer,
  "mimeType" varchar(100),
  "createdAt" timestamp NOT NULL DEFAULT now()
);

-- ── notifications ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "userId"  bigint REFERENCES users(id),
  title     varchar(255) NOT NULL,
  message   text,
  "isRead"  boolean DEFAULT false,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

-- ── site_settings ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS site_settings (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  key        varchar(100) NOT NULL UNIQUE,
  value      text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

-- ── activity_logs ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activity_logs (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "userId"    bigint REFERENCES users(id),
  action      varchar(255) NOT NULL,
  "entityType" varchar(100),
  "entityId"  bigint,
  metadata    jsonb,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

-- ============================================================
-- Done! All 17 tables created successfully.
-- ============================================================
