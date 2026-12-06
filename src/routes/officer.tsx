import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Officer } from "@/components/election/ElectionApp";
import { useElection } from "@/lib/election/store";

export const Route = createFileRoute("/officer")({
  component: OfficerPage,
});

function OfficerPage() {
  const officerIn = useElection((s) => s.officerIn);
  const reset = useElection((s) => s.reset);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6 sm:px-6 sm:py-10">
      <header className="border-b border-line pb-5">
        <h1 className="text-3xl text-ink">香港特別行政區 • 區議會地方選區投票系統</h1>
        <p className="mt-2 text-muted">
          Hong Kong Special Administrative Region • District Council Geographical Constituency Voting System
        </p>
        <p className="mt-3 text-sm font-medium text-teal">選舉主任 Election officer</p>
      </header>
      <div className={officerIn ? "mt-6 flex-1" : "mt-6 flex flex-1 flex-col justify-center"}>
        {note && !officerIn && <p className="mb-4 text-sm text-teal">{note}</p>}
        {officerIn ? <Officer /> : <OfficerLogin />}
      </div>
      <footer className="mt-16 flex items-center justify-between pb-2">
        <Link to="/" className="text-xs text-muted">
          返回
        </Link>
        {officerIn && !confirming && (
          <button type="button" className="text-xs text-muted" onClick={() => { setNote(null); setConfirming(true); }}>
            還原
            <span className="block">Reset</span>
          </button>
        )}
        {officerIn && confirming && (
          <div className="text-right text-xs text-muted">
            <p>確定還原至已儲存的版本？</p>
            <div className="mt-2 flex justify-end gap-3">
              <button type="button" className="min-h-11 px-2" disabled={pending} onClick={() => setConfirming(false)}>
                取消
              </button>
              <button
                type="button"
                className="min-h-11 px-2 text-seal"
                disabled={pending}
                onClick={() => {
                  setPending(true);
                  void reset().then((message) => {
                    setPending(false);
                    if (message) {
                      setNote(message);
                      return;
                    }
                    setConfirming(false);
                    setNote("已還原至已儲存的版本。");
                  });
                }}
              >
                {pending ? "還原中" : "確定"}
              </button>
            </div>
            {note && <p className="mt-2 text-seal">{note}</p>}
          </div>
        )}
      </footer>
    </main>
  );
}

function OfficerLogin() {
  const signInOfficer = useElection((s) => s.signInOfficer);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <section className="mx-auto w-full max-w-sm rounded-card border border-line bg-card p-6">
      <h2 className="text-2xl">登入</h2>
      <form
        className="mt-5 grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (pending) return;
          const data = new FormData(e.currentTarget);
          const account = String(data.get("account") ?? "").trim();
          const pin = String(data.get("pin") ?? "").trim();
          if (!account || !pin) {
            setError("請輸入帳戶和密碼。 Enter the account and PIN.");
            return;
          }
          setPending(true);
          setError(null);
          void (async () => {
            try {
              const ok = await signInOfficer(account, pin);
              if (!ok) setError("帳戶或密碼不正確。 The account or PIN is incorrect.");
            } catch {
              setError("暫時未能連線，請再按一次登入。 The service did not respond. Try again.");
            } finally {
              setPending(false);
            }
          })();
        }}
      >
        <label className="grid gap-1 text-sm">
          帳戶 Account
          <input name="account" className="min-h-11 rounded-xl border border-line bg-paper px-3" autoComplete="username" />
        </label>
        <label className="grid gap-1 text-sm">
          密碼 PIN
          <input name="pin" className="min-h-11 rounded-xl border border-line bg-paper px-3" type="password" autoComplete="current-password" />
        </label>
        {error && <p className="text-sm text-seal">{error}</p>}
        <button className="min-h-11 rounded-full bg-teal px-5 py-3 font-medium text-card disabled:opacity-60" type="submit" disabled={pending}>
          {pending ? "登入中" : "登入"}
        </button>
      </form>
    </section>
  );
}
