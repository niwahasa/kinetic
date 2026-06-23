import {
  mysqlTable,
  mysqlEnum,
  varchar,
  text,
  timestamp,
  datetime,
  bigint,
  int,
  boolean,
  json,
  decimal,
} from "drizzle-orm/mysql-core";

const pk = () => bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey();

export const users = mysqlTable("users", {
  id: pk(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }).unique(),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  passwordHash: varchar("passwordHash", { length: 255 }),
  resetToken: varchar("resetToken", { length: 255 }),
  resetTokenExpires: datetime("resetTokenExpires"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export const clients = mysqlTable("clients", {
  id: pk(),
  userId: bigint("userId", { mode: "number", unsigned: true }).references(() => users.id),
  companyName: varchar("companyName", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  status: mysqlEnum("status", ["active", "inactive"]).default("active"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const staff = mysqlTable("staff", {
  id: pk(),
  name: varchar("name", { length: 255 }).notNull(),
  position: varchar("position", { length: 255 }).notNull(),
  bio: text("bio"),
  photo: varchar("photo", { length: 500 }),
  linkedin: varchar("linkedin", { length: 255 }),
  email: varchar("email", { length: 255 }),
  order: int("order").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const services = mysqlTable("services", {
  id: pk(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  icon: varchar("icon", { length: 100 }),
  features: json("features"),
  order: int("order").default(0),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const portfolio = mysqlTable("portfolio", {
  id: pk(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  category: mysqlEnum("category", ["web", "mobile", "ai", "networking", "security"]).notNull(),
  description: text("description"),
  image: varchar("image", { length: 500 }),
  technologies: json("technologies"),
  clientName: varchar("clientName", { length: 255 }),
  isFeatured: boolean("isFeatured").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const testimonials = mysqlTable("testimonials", {
  id: pk(),
  userId: bigint("userId", { mode: "number", unsigned: true }).references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  position: varchar("position", { length: 255 }),
  company: varchar("company", { length: 255 }),
  content: text("content").notNull(),
  avatar: varchar("avatar", { length: 500 }),
  rating: int("rating").default(5),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const blogPosts = mysqlTable("blog_posts", {
  id: pk(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  excerpt: text("excerpt"),
  content: text("content"),
  image: varchar("image", { length: 500 }),
  category: varchar("category", { length: 100 }),
  authorId: bigint("authorId", { mode: "number", unsigned: true }).references(() => users.id),
  publishedAt: datetime("publishedAt"),
  isPublished: boolean("isPublished").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const contactMessages = mysqlTable("contact_messages", {
  id: pk(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  subject: varchar("subject", { length: 255 }),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const tickets = mysqlTable("tickets", {
  id: pk(),
  clientId: bigint("clientId", { mode: "number", unsigned: true }).references(() => clients.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["open", "in_progress", "resolved", "closed"]).default("open"),
  priority: mysqlEnum("priority", ["low", "medium", "high", "urgent"]).default("medium"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const ticketReplies = mysqlTable("ticket_replies", {
  id: pk(),
  ticketId: bigint("ticketId", { mode: "number", unsigned: true }).references(() => tickets.id),
  userId: bigint("userId", { mode: "number", unsigned: true }).references(() => users.id),
  message: text("message").notNull(),
  isStaff: boolean("isStaff").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const invoices = mysqlTable("invoices", {
  id: pk(),
  clientId: bigint("clientId", { mode: "number", unsigned: true }).references(() => clients.id),
  invoiceNumber: varchar("invoiceNumber", { length: 100 }).notNull().unique(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "paid", "overdue", "cancelled"]).default("pending"),
  dueDate: datetime("dueDate"),
  paidAt: datetime("paidAt"),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const quotations = mysqlTable("quotations", {
  id: pk(),
  clientId: bigint("clientId", { mode: "number", unsigned: true }).references(() => clients.id),
  quoteNumber: varchar("quoteNumber", { length: 100 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }),
  status: mysqlEnum("status", ["draft", "sent", "accepted", "rejected", "expired"]).default("draft"),
  validUntil: datetime("validUntil"),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const projects = mysqlTable("projects", {
  id: pk(),
  clientId: bigint("clientId", { mode: "number", unsigned: true }).references(() => clients.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["pending", "in_progress", "completed", "on_hold"]).default("pending"),
  progress: int("progress").default(0),
  startDate: datetime("startDate"),
  endDate: datetime("endDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const files = mysqlTable("files", {
  id: pk(),
  clientId: bigint("clientId", { mode: "number", unsigned: true }).references(() => clients.id),
  name: varchar("name", { length: 255 }).notNull(),
  path: varchar("path", { length: 500 }).notNull(),
  size: int("size"),
  mimeType: varchar("mimeType", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const notifications = mysqlTable("notifications", {
  id: pk(),
  userId: bigint("userId", { mode: "number", unsigned: true }).references(() => users.id),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message"),
  isRead: boolean("isRead").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const siteSettings = mysqlTable("site_settings", {
  id: pk(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export const activityLogs = mysqlTable("activity_logs", {
  id: pk(),
  userId: bigint("userId", { mode: "number", unsigned: true }).references(() => users.id),
  action: varchar("action", { length: 255 }).notNull(),
  entityType: varchar("entityType", { length: 100 }),
  entityId: bigint("entityId", { mode: "number", unsigned: true }),
  metadata: json("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Client = typeof clients.$inferSelect;
export type Staff = typeof staff.$inferSelect;
export type Service = typeof services.$inferSelect;
export type PortfolioItem = typeof portfolio.$inferSelect;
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
