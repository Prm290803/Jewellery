// Quotations live in the shop's Supabase project (same database as SSJ Orders, Yojana and the
// SSJ Dashboard). Access is per staff member: app id "calculator" in the SSJ Dashboard.
// The publishable key is meant to be public — row-level security only lets signed-in staff
// with calculator access read or change quotations.
import { createClient } from "@supabase/supabase-js";

const URL = import.meta.env.VITE_SUPABASE_URL || "https://qpkehdpxjaqikgyokzmr.supabase.co";
const KEY = import.meta.env.VITE_SUPABASE_KEY || "sb_publishable_agtiVW1Nln8RJzvwiYEB3Q_Bsv7F_0p";
export const APP_ID = "calculator";
export const RETENTION_DAYS = 7;

export const sb = createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true } });

// staff log in with a user ID ("ravi") which is ravi@ssj.staff behind the scenes, or a real email
export const toLoginEmail = (v) => { v = String(v || "").trim().toLowerCase(); return v.includes("@") ? v : v + "@ssj.staff"; };

// Who is signed in, and may they use the calculator? → { user_id, name, role, appRole } | { error }
export async function whoAmI(userId) {
  const { data: me, error } = await sb.from("staff").select("user_id,name,role,active").eq("user_id", userId).maybeSingle();
  if (error) return { error: "offline" };
  if (!me) return { error: "not_staff" };
  if (!me.active) return { error: "off" };
  if (me.role === "owner") return { ...me, appRole: "owner" };
  const { data: acc, error: e2 } = await sb.from("staff_access").select("role").eq("user_id", userId).eq("app_id", APP_ID).maybeSingle();
  if (e2) return { error: "offline" };
  if (!acc) return { error: "no_access" };
  return { ...me, appRole: acc.role };
}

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
    if (!count) throw new Error("Only an admin can delete permanently.");
  },
  async cleanup() {
    const { error, count } = await sb.from("calc_quotations").delete({ count: "exact" }).eq("is_deleted", true).lt("deleted_at", cutoff());
    if (error) throw new Error(error.message);
    return count || 0;
  },
};
