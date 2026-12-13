import { useEffect, useState } from "react";
import { Loader, LogIn } from "lucide-react";
import { sb, toLoginEmail, whoAmI } from "../lib/db";

const MSG = {
  wrong: "Wrong user ID or password.",
  offline: "No internet. Check the connection and try again.",
  not_staff: "This login isn't on the shop team. Ask the owner.",
  off: "Your access has been switched off. Ask the owner.",
  no_access: "You don't have access to the SSJ Calculator. Ask the owner to turn it on in the SSJ Dashboard.",
};

// Shows the login screen until a staff member with calculator access is signed in.
export default function AuthGate({ children }) {
  const [state, setState] = useState({ phase: "checking" }); // checking | login | ready
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const enter = async (session) => {
    if (!session) { setState({ phase: "login" }); return; }
    const me = await whoAmI(session.user.id);
    if (me.error) {
      if (me.error !== "offline") await sb.auth.signOut();
      setMsg(MSG[me.error]); setState({ phase: "login" }); return;
    }
    setState({ phase: "ready", me });
  };

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => enter(data.session));
    // never await Supabase calls inside onAuthStateChange (it can deadlock on token refresh)
    const { data } = sb.auth.onAuthStateChange((ev, session) => { if (ev === "SIGNED_OUT") setState({ phase: "login" }); else if (ev === "SIGNED_IN") setTimeout(() => enter(session), 0); });
    return () => data.subscription.unsubscribe();
  }, []);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setMsg("");
    const { error } = await sb.auth.signInWithPassword({ email: toLoginEmail(user), password: pass }).catch((err) => ({ error: err }));
    setBusy(false);
    if (error) setMsg(/fetch|network/i.test(error.message || "") ? MSG.offline : MSG.wrong);
    else setPass("");
  };

  if (state.phase === "ready") return children({ me: state.me, signOut: () => sb.auth.signOut() });
  if (state.phase === "checking") return <div className="min-h-screen grid place-items-center"><Loader className="w-8 h-8 text-[#2FA084] animate-spin" /></div>;

  return (
    <div className="min-h-screen grid place-items-center px-4 bg-gradient-to-br from-[#e8f5f0] via-white to-[#f3f3f3]">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-3xl shadow-xl border border-[#6FCF97]/20 p-7 grid gap-4">
        <img src="/icon-192.png" alt="SSJ Calculator" className="w-20 h-20 rounded-2xl shadow-md mx-auto" />
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#1F6F5F]">SSJ Calculator</h1>
          <p className="text-sm text-gray-500">Suvarna Shilpi Jewellers · staff login</p>
        </div>
        <label className="grid gap-1 text-xs uppercase tracking-wider text-gray-600">User ID or email
          <input value={user} onChange={(e) => setUser(e.target.value)} required autoCapitalize="none" autoCorrect="off" spellCheck="false" autoComplete="username"
            className="normal-case tracking-normal text-base text-gray-800 bg-white border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#6FCF97]/50 focus:border-[#2FA084]" />
        </label>
        <label className="grid gap-1 text-xs uppercase tracking-wider text-gray-600">Password
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} required autoComplete="current-password"
            className="normal-case tracking-normal text-base text-gray-800 bg-white border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#6FCF97]/50 focus:border-[#2FA084]" />
        </label>
        <button disabled={busy} className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#1F6F5F] to-[#2FA084] text-white font-semibold rounded-xl py-3 disabled:opacity-60">
          {busy ? <Loader className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />} Sign in
        </button>
        {msg && <p role="alert" className="text-sm text-red-600 text-center">{msg}</p>}
      </form>
    </div>
  );
}
