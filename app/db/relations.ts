import { relations } from "drizzle-orm";
import {
  users,
  clients,
  blogPosts,
  tickets,
  ticketReplies,
  invoices,
  quotations,
  projects,
  files,
  notifications,
  activityLogs,
} from "./schema";

export const usersRelations = relations(users, ({ many, one }) => ({
  client: one(clients, {
    fields: [users.id],
    references: [clients.userId],
  }),
  blogPosts: many(blogPosts),
  notifications: many(notifications),
  activityLogs: many(activityLogs),
}));

export const clientsRelations = relations(clients, ({ one, many }) => ({
  user: one(users, {
    fields: [clients.userId],
    references: [users.id],
  }),
  tickets: many(tickets),
  invoices: many(invoices),
  quotations: many(quotations),
  projects: many(projects),
  files: many(files),
}));

export const ticketsRelations = relations(tickets, ({ one, many }) => ({
  client: one(clients, {
    fields: [tickets.clientId],
    references: [clients.id],
  }),
  replies: many(ticketReplies),
}));

export const ticketRepliesRelations = relations(ticketReplies, ({ one }) => ({
  ticket: one(tickets, {
    fields: [ticketReplies.ticketId],
    references: [tickets.id],
  }),
  user: one(users, {
    fields: [ticketReplies.userId],
    references: [users.id],
  }),
}));

export const blogPostsRelations = relations(blogPosts, ({ one }) => ({
  author: one(users, {
    fields: [blogPosts.authorId],
    references: [users.id],
  }),
}));

export const invoicesRelations = relations(invoices, ({ one }) => ({
  client: one(clients, {
    fields: [invoices.clientId],
    references: [clients.id],
  }),
}));

export const quotationsRelations = relations(quotations, ({ one }) => ({
  client: one(clients, {
    fields: [quotations.clientId],
    references: [clients.id],
  }),
}));

export const projectsRelations = relations(projects, ({ one }) => ({
  client: one(clients, {
    fields: [projects.clientId],
    references: [clients.id],
  }),
}));

export const filesRelations = relations(files, ({ one }) => ({
  client: one(clients, {
    fields: [files.clientId],
    references: [clients.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(users, {
    fields: [activityLogs.userId],
    references: [users.id],
  }),
}));
