import {
  date,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import type { InferInsertModel, InferSelectModel } from "drizzle-orm";

export const dataSampah = pgTable("data_sampah", {
  id: serial("id").primaryKey(),
  kecamatan: varchar("kecamatan", { length: 100 }).notNull(),
  jumlahTonase: doublePrecision("jumlah_tonase").notNull(),
  tanggalUpdate: date("tanggal_update").notNull(),
});

export const keranjang = pgTable("keranjang", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 50 }).notNull(),
  idProduk: integer("id_produk").notNull(),
  jumlah: integer("jumlah").default(1),
});

export const logSetor = pgTable("log_setor", {
  idSetor: serial("id_setor").primaryKey(),
  username: varchar("username", { length: 50 }).notNull(),
  lokasiDropPoint: varchar("lokasi_drop_point", { length: 100 }).notNull(),
  beratKg: doublePrecision("berat_kg").notNull(),
  poinDidapat: integer("poin_didapat").notNull(),
  tanggalSetor: timestamp("tanggal_setor").defaultNow(),
});

export const pesanan = pgTable("pesanan", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 50 }).notNull(),
  idProduk: integer("id_produk"),
  penjual: varchar("penjual", { length: 50 }).notNull().default("admin"),
  totalHarga: integer("total_harga").notNull(),
  statusPesanan: varchar("status_pesanan", { length: 50 }).default(
    "Menunggu Pembayaran"
  ),
  tanggalPesan: timestamp("tanggal_pesan").defaultNow(),
});

export const produkKerajinan = pgTable("produk_kerajinan", {
  id: serial("id").primaryKey(),
  namaProduk: varchar("nama_produk", { length: 150 }).notNull(),
  deskripsi: text("deskripsi").notNull(),
  harga: integer("harga").notNull(),
  penjual: varchar("penjual", { length: 50 }).notNull().default("admin"),
  gambar: varchar("gambar", { length: 255 }).notNull(),
  hargaVendor: integer("harga_vendor").notNull().default(0),
  biayaAdmin: integer("biaya_admin").notNull().default(0),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 50 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  role: varchar("role", { length: 20 }).notNull().default("user"),
});

export const vouchers = pgTable("vouchers", {
  id: serial("id").primaryKey(),
  kode: varchar("kode", { length: 50 }).notNull(),
  potongan: integer("potongan").notNull(),
  penjual: varchar("penjual", { length: 50 }).notNull(),
});

export const penarikanDana = pgTable("penarikan_dana", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 50 }).notNull(),
  role: varchar("role", { length: 20 }).notNull(),
  channel: varchar("channel", { length: 40 }).notNull(),
  accountNumber: varchar("account_number", { length: 60 }).notNull(),
  accountHolder: varchar("account_holder", { length: 100 }).notNull(),
  amount: integer("amount").notNull(),
  status: varchar("status", { length: 30 }).notNull().default("Berhasil Dicairkan"),
  referenceCode: varchar("reference_code", { length: 40 }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type UserRole = "admin" | "mitra" | "user";
export type OrderStatus =
  | "Menunggu Pembayaran"
  | "Diproses / Dikemas"
  | "Selesai / Diambil";

export type DataSampah = InferSelectModel<typeof dataSampah>;
export type KeranjangItem = InferSelectModel<typeof keranjang>;
export type LogSetor = InferSelectModel<typeof logSetor>;
export type Pesanan = InferSelectModel<typeof pesanan>;
export type ProdukKerajinan = InferSelectModel<typeof produkKerajinan>;
export type UserRecord = InferSelectModel<typeof users>;
export type NewUserRecord = InferInsertModel<typeof users>;
export type Voucher = InferSelectModel<typeof vouchers>;
export type PenarikanDana = InferSelectModel<typeof penarikanDana>;
export type NewPenarikanDana = InferInsertModel<typeof penarikanDana>;
