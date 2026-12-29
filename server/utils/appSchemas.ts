import type { NeonQueryFunction } from '@neondatabase/serverless'
import {
  DEFAULT_PIPE_SIZES,
  DEFAULT_PIPE_GRADES,
  DEFAULT_PIPE_CLASSES,
  DEFAULT_PIPE_CATEGORIES
} from '~/utils/spindoPipeMath'

let opnameSchemaReady = false
let mappingSchemaReady = false

/**
 * Isolated PostgreSQL schema `stock_opname_app` inside Neon
 * Dedicated exclusively to the SPINDO Stock Opname Cerdas app.
 */
export async function ensureStockOpnameAppSchema(sql: NeonQueryFunction<false, false>) {
  if (opnameSchemaReady) return

  await sql`CREATE SCHEMA IF NOT EXISTS stock_opname_app`

  await sql`
    CREATE TABLE IF NOT EXISTS stock_opname_app.pipe_sizes (
      id text PRIMARY KEY,
      size_label text NOT NULL,
      pcs_per_bundle integer NOT NULL DEFAULT 1,
      sort_order integer NOT NULL DEFAULT 0
    )
  `
  await sql`
    CREATE TABLE IF NOT EXISTS stock_opname_app.pipe_grades (
      code text PRIMARY KEY,
      name text NOT NULL
    )
  `
  await sql`
    CREATE TABLE IF NOT EXISTS stock_opname_app.pipe_classes (
      code text PRIMARY KEY,
      name text NOT NULL
    )
  `
  await sql`
    CREATE TABLE IF NOT EXISTS stock_opname_app.pipe_categories (
      code text PRIMARY KEY,
      name text NOT NULL
    )
  `
  await sql`
    CREATE TABLE IF NOT EXISTS stock_opname_app.opname_entries (
      id bigserial PRIMARY KEY,
      gudang text NOT NULL,
      blok text NOT NULL,
      sloc text NOT NULL,
      sku text DEFAULT '',
      size_label text NOT NULL,
      pcs_per_bundle integer NOT NULL DEFAULT 1,
      grade_code text NOT NULL DEFAULT 'G-B',
      class_name text DEFAULT '',
      category_name text NOT NULL DEFAULT 'PIPA HITAM',
      bdl_per_row integer NOT NULL DEFAULT 0,
      row_count integer NOT NULL DEFAULT 0,
      adjust_bundles integer NOT NULL DEFAULT 0,
      total_bundles integer NOT NULL DEFAULT 0,
      loose_pcs integer NOT NULL DEFAULT 0,
      total_pcs integer NOT NULL DEFAULT 0,
      petugas_name text NOT NULL DEFAULT 'Operator',
      input_date text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT timezone('utc'::text, now()),
      updated_at timestamptz NOT NULL DEFAULT timezone('utc'::text, now())
    )
  `
  await sql`
    CREATE INDEX IF NOT EXISTS idx_so_entries_loc_date
    ON stock_opname_app.opname_entries (gudang, blok, input_date)
  `

  // Seed official SPINDO master specs if empty
  const sizeCount = await sql`SELECT COUNT(*)::int AS c FROM stock_opname_app.pipe_sizes`
  if (Number(sizeCount[0]?.c || 0) === 0) {
    for (let i = 0; i < DEFAULT_PIPE_SIZES.length; i++) {
      const s = DEFAULT_PIPE_SIZES[i]
      await sql`
        INSERT INTO stock_opname_app.pipe_sizes (id, size_label, pcs_per_bundle, sort_order)
        VALUES (${s.id}, ${s.size_label}, ${s.pcs_per_bundle}, ${i})
        ON CONFLICT (id) DO NOTHING
      `
    }
  }

  const gradeCount = await sql`SELECT COUNT(*)::int AS c FROM stock_opname_app.pipe_grades`
  if (Number(gradeCount[0]?.c || 0) === 0) {
    for (const g of DEFAULT_PIPE_GRADES) {
      await sql`
        INSERT INTO stock_opname_app.pipe_grades (code, name)
        VALUES (${g.code}, ${g.name})
        ON CONFLICT (code) DO NOTHING
      `
    }
  }

  const classCount = await sql`SELECT COUNT(*)::int AS c FROM stock_opname_app.pipe_classes`
  if (Number(classCount[0]?.c || 0) === 0) {
    for (const c of DEFAULT_PIPE_CLASSES) {
      await sql`
        INSERT INTO stock_opname_app.pipe_classes (code, name)
        VALUES (${c.code}, ${c.name})
        ON CONFLICT (code) DO NOTHING
      `
    }
  }

  const catCount = await sql`SELECT COUNT(*)::int AS c FROM stock_opname_app.pipe_categories`
  if (Number(catCount[0]?.c || 0) === 0) {
    for (const cat of DEFAULT_PIPE_CATEGORIES) {
      await sql`
        INSERT INTO stock_opname_app.pipe_categories (code, name)
        VALUES (${cat.code}, ${cat.name})
        ON CONFLICT (code) DO NOTHING
      `
    }
  }

  opnameSchemaReady = true
}

/**
 * Isolated PostgreSQL schema `mapping_2d_app` inside Neon
 * Dedicated exclusively to the WMS SC-U7 Mapping 2D app.
 */
export async function ensureMapping2dAppSchema(sql: NeonQueryFunction<false, false>) {
  if (mappingSchemaReady) return

  await sql`CREATE SCHEMA IF NOT EXISTS mapping_2d_app`

  await sql`
    CREATE TABLE IF NOT EXISTS mapping_2d_app.block_inventories (
      id text PRIMARY KEY,
      sloc_code text NOT NULL,
      gudang text NOT NULL,
      blok text NOT NULL,
      sku text NOT NULL,
      nama_mudah text NOT NULL,
      size_label text DEFAULT '',
      pipe_class text DEFAULT '',
      is_drat boolean NOT NULL DEFAULT false,
      pcs_per_bundle integer NOT NULL DEFAULT 0,
      qty_bundles integer NOT NULL DEFAULT 0,
      loose_pcs integer NOT NULL DEFAULT 0,
      qty_pcs integer NOT NULL DEFAULT 0,
      max_stock_pc integer NOT NULL DEFAULT 0,
      total_weight_kg numeric(14,2) NOT NULL DEFAULT 0,
      qc_status text NOT NULL DEFAULT 'PASSED',
      updated_at timestamptz NOT NULL DEFAULT timezone('utc'::text, now())
    )
  `
  await sql`
    CREATE INDEX IF NOT EXISTS idx_map2d_inv_loc
    ON mapping_2d_app.block_inventories (gudang, blok)
  `

  await sql`
    CREATE TABLE IF NOT EXISTS mapping_2d_app.sync_logs (
      id bigserial PRIMARY KEY,
      synced_at timestamptz NOT NULL DEFAULT timezone('utc'::text, now()),
      total_blocks_filled integer NOT NULL DEFAULT 0,
      total_pcs integer NOT NULL DEFAULT 0,
      total_tons numeric(14,2) NOT NULL DEFAULT 0,
      added_count integer NOT NULL DEFAULT 0,
      increased_count integer NOT NULL DEFAULT 0,
      decreased_count integer NOT NULL DEFAULT 0,
      removed_count integer NOT NULL DEFAULT 0
    )
  `

  mappingSchemaReady = true
}
