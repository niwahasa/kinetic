import {
  pgTable,
  varchar,
  text,
  timestamp,
  bigint,
  integer,
  boolean,
  jsonb,
  numeric,
  pgEnum,
} from "drizzle-orm/pg-core";

const pk = () => bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity();
const ref = (name: string) => bigint(name, { mode: "number" });

export const userRole = pgEnum("user_role", ["user", "admin"]);
export const clientStatus = pgEnum("client_status", ["active", "inactive"]);
export const ticketStatus = pgEnum("ticket_status", ["open", "in_progress", "resolved", "closed"]);
export const ticketPriority = pgEnum("ticket_priority", ["low", "medium", "high", "urgent"]);
export const invoiceStatus = pgEnum("invoice_status", ["pending", "paid", "overdue", "cancelled"]);
export const quotationStatus = pgEnum("quotation_status", ["draft", "sent", "accepted", "rejected", "expired"]);
export const projectStatus = pgEnum("project_status", ["pending", "in_progress", "completed", "on_hold"]);

export const users = pgTable("users", {
  id: pk(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }).unique(),
  avatar: text("avatar"),
  role: userRole("role").default("user").notNull(),
  passwordHash: varchar("passwordHash", { length: 255 }),
  resetToken: varchar("resetToken", { length: 255 }),
  resetTokenExpires: timestamp("resetTokenExpires"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export const clients = pgTable("clients", {
  id: pk(),
  userId: ref("userId").references(() => users.id),
  companyName: varchar("companyName", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  status: clientStatus("status").default("active"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const staff = pgTable("staff", {
  id: pk(),
  name: varchar("name", { length: 255 }).notNull(),
  position: varchar("position", { length: 255 }).notNull(),
  bio: text("bio"),
  photo: varchar("photo", { length: 500 }),
  linkedin: varchar("linkedin", { length: 255 }),
  email: varchar("email", { length: 255 }),
  order: integer("order").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const services = pgTable("services", {
  id: pk(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  icon: varchar("icon", { length: 100 }),
  features: jsonb("features"),
  order: integer("order").default(0),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const portfolio = pgTable("portfolio", {
  id: pk(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  category: varchar("category", { length: 100 }).notNull(),
  description: text("description"),
  image: varchar("image", { length: 500 }),
  technologies: jsonb("technologies"),
  clientName: varchar("clientName", { length: 255 }),
  isFeatured: boolean("isFeatured").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const galleryPhotos = pgTable("gallery_photos", {
  id: pk(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }).default("Training"),
  // Image path/URL or a compressed data URL from an admin upload.
  image: text("image").notNull(),
  order: integer("order").default(0),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const testimonials = pgTable("testimonials", {
  id: pk(),
  userId: ref("userId").references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  position: varchar("position", { length: 255 }),
  company: varchar("company", { length: 255 }),
  content: text("content").notNull(),
  avatar: varchar("avatar", { length: 500 }),
  rating: integer("rating").default(5),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const blogPosts = pgTable("blog_posts", {
  id: pk(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  excerpt: text("excerpt"),
  content: text("content"),
  image: varchar("image", { length: 500 }),
  category: varchar("category", { length: 100 }),
  authorId: ref("authorId").references(() => users.id),
  publishedAt: timestamp("publishedAt"),
  isPublished: boolean("isPublished").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: pk(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  subject: varchar("subject", { length: 255 }),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const tickets = pgTable("tickets", {
  id: pk(),
  clientId: ref("clientId").references(() => clients.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: ticketStatus("status").default("open"),
  priority: ticketPriority("priority").default("medium"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const ticketReplies = pgTable("ticket_replies", {
  id: pk(),
  ticketId: ref("ticketId").references(() => tickets.id),
  userId: ref("userId").references(() => users.id),
  message: text("message").notNull(),
  isStaff: boolean("isStaff").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const invoices = pgTable("invoices", {
  id: pk(),
  clientId: ref("clientId").references(() => clients.id),
  invoiceNumber: varchar("invoiceNumber", { length: 100 }).notNull().unique(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  status: invoiceStatus("status").default("pending"),
  dueDate: timestamp("dueDate"),
  paidAt: timestamp("paidAt"),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const quotations = pgTable("quotations", {
  id: pk(),
  clientId: ref("clientId").references(() => clients.id),
  quoteNumber: varchar("quoteNumber", { length: 100 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }),
  status: quotationStatus("status").default("draft"),
  validUntil: timestamp("validUntil"),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const projects = pgTable("projects", {
  id: pk(),
  clientId: ref("clientId").references(() => clients.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: projectStatus("status").default("pending"),
  progress: integer("progress").default(0),
  startDate: timestamp("startDate"),
  endDate: timestamp("endDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const files = pgTable("files", {
  id: pk(),
  clientId: ref("clientId").references(() => clients.id),
  name: varchar("name", { length: 255 }).notNull(),
  path: varchar("path", { length: 500 }).notNull(),
  size: integer("size"),
  mimeType: varchar("mimeType", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const notifications = pgTable("notifications", {
  id: pk(),
  userId: ref("userId").references(() => users.id),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message"),
  isRead: boolean("isRead").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const siteSettings = pgTable("site_settings", {
  id: pk(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export const activityLogs = pgTable("activity_logs", {
  id: pk(),
  userId: ref("userId").references(() => users.id),
  action: varchar("action", { length: 255 }).notNull(),
  entityType: varchar("entityType", { length: 100 }),
  entityId: bigint("entityId", { mode: "number" }),
  metadata: jsonb("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Client = typeof clients.$inferSelect;
export type Staff = typeof staff.$inferSelect;
export type Service = typeof services.$inferSelect;
export type PortfolioItem = typeof portfolio.$inferSelect;
export type GalleryPhoto = typeof galleryPhotos.$inferSelect;
export type Testimonial = typeof testimonials.$inferSelect;
export type BlogPost = typeof blogPosts.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type Ticket = typeof tickets.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;
export type Quotation = typeof quotations.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type FileItem = typeof files.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type SiteSetting = typeof siteSettings.$inferSelect;
export type ActivityLog = typeof activityLogs.$inferSelect;
