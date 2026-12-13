// Quotations live in the shop's Supabase project (same database as SSJ Orders, Yojana and the
// SSJ Dashboard), table calc_quotations. No login: anyone with the calculator page can use it
// (owner's choice, same as the old MongoDB server). The publishable key is meant to be public.
import { createClient } from "@supabase/supabase-js";

const URL = import.meta.env.VITE_SUPABASE_URL || "https://qpkehdpxjaqikgyokzmr.supabase.co";
const KEY = import.meta.env.VITE_SUPABASE_KEY || "sb_publishable_agtiVW1Nln8RJzvwiYEB3Q_Bsv7F_0p";
export const RETENTION_DAYS = 7;

export const sb = createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const cutoff = () => new Date(Date.now() - RETENTION_DAYS * 864e5).toISOString();
const toQuote = (r) => ({ ...r.data, id: r.id, createdAt: r.created_at, updatedAt: r.updated_at, isDeleted: r.is_deleted, deletedAt: r.deleted_at, deletedBy: r.deleted_by });
const COLS = "id,data,is_deleted,deleted_at,deleted_by,created_at,updated_at";
const check = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

export const db = {
  async list() {
    const out = [];
    for (let from = 0; ; from += 1000) {
      const rows = check(await sb.from("calc_quotations").select(COLS).eq("is_deleted", false).order("created_at", { ascending: false }).range(from, from + 999));
      out.push(...rows); if (rows.length < 1000) break;
    }
    return out.map(toQuote);
  },
  async deleted() {
    return check(await sb.from("calc_quotations").select(COLS).eq("is_deleted", true).gte("deleted_at", cutoff()).order("deleted_at", { ascending: false })).map(toQuote);
  },
  async deletedCount() {
    const { count, error } = await sb.from("calc_quotations").select("id", { count: "exact", head: true }).eq("is_deleted", true).gte("deleted_at", cutoff());
    if (error) throw new Error(error.message);
    return count || 0;
  },
  async save(q, isNew) {
    const { id, ...data } = q;
    const row = isNew
      ? check(await sb.from("calc_quotations").insert({ id, data }).select(COLS).single())
      : check(await sb.from("calc_quotations").update({ data }).eq("id", id).select(COLS).single());
    return toQuote(row);
  },
  async remove(id, by) {
    check(await sb.from("calc_quotations").update({ is_deleted: true, deleted_at: new Date().toISOString(), deleted_by: by || "" }).eq("id", id));
  },
  async restore(id) {
    return toQuote(check(await sb.from("calc_quotations").update({ is_deleted: false, deleted_at: null, deleted_by: null }).eq("id", id).select(COLS).single()));
  },
  async destroy(id) {
    const { error, count } = await sb.from("calc_quotations").delete({ count: "exact" }).eq("id", id);
    if (error) throw new Error(error.message);
  },
  async cleanup() {
    const { error, count } = await sb.from("calc_quotations").delete({ count: "exact" }).eq("is_deleted", true).lt("deleted_at", cutoff());
    if (error) throw new Error(error.message);
    return count || 0;
  },
};
