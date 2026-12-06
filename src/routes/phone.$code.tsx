import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DISTRICTS, PEOPLE, constituenciesIn, registerByHkid, type Person } from "@/lib/election/model";
import { claimLogin } from "@/lib/election/login-api";

export const Route = createFileRoute("/phone/$code")({
  component: PhoneLogin,
});

function exceptionNote(person: Person) {
  const record = registerByHkid(person.hkid);
  if (!record) return "不在登記冊";
  if (record.constituencyId !== person.constituencyId) return "選區不符";
  return null;
}

function PhoneLogin() {
  const { code } = Route.useParams();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function choose(voterNo: number) {
    setError(null);
    const result = await claimLogin({ data: { id: code, voterNo } });
    if (!result.ok) {
      setError("登入碼已失效，請重新掃描。 The sign-in code has expired. Scan the QR code again.");
      return;
    }
    setDone(true);
  }

  const exceptions = PEOPLE.filter((person) => exceptionNote(person));

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col bg-paper px-4 py-8 text-ink">
      <div className="flex-1">
        <p className="text-sm font-medium text-teal">智方便</p>
        <h1 className="mt-2 text-3xl">確認登入</h1>
        {done ? (
          <p className="mt-6 text-muted">已確認。請返回投票頁面。</p>
        ) : (
          <div className="mt-6 space-y-3">
            <section className="rounded-2xl border border-line bg-card px-4 py-3">
              <h2 className="text-sm font-medium">其他測試</h2>
              <ul className="mt-2 space-y-2">
                {exceptions.map((person) => (
                  <li key={person.no}>
                    <VoterButton personNo={person.no} name={person.chineseName} note={exceptionNote(person) ?? undefined} onChoose={choose} />
                  </li>
                ))}
              </ul>
            </section>
            {DISTRICTS.map((district) => (
              <details key={district.id} className="rounded-2xl border border-line bg-card">
                <summary className="cursor-pointer px-4 py-3 font-medium">{district.zh}</summary>
                <div className="space-y-4 px-4 pb-4">
                  {constituenciesIn(district.id).map((area) => {
                    const voters = PEOPLE.filter((person) => person.constituencyId === area.id && !exceptionNote(person));
                    return (
                      <section key={area.id}>
                        <h3 className="text-sm text-teal">{area.zh}</h3>
                        <ul className="mt-2 space-y-2">
                          {voters.map((person) => (
                            <li key={person.no}>
                              <VoterButton personNo={person.no} name={person.chineseName} onChoose={choose} />
                            </li>
                          ))}
                        </ul>
                      </section>
                    );
                  })}
                </div>
              </details>
            ))}
          </div>
        )}
        {error && <p className="mt-4 text-sm text-seal">{error}</p>}
      </div>
    </main>
  );
}

function VoterButton({
  personNo,
  name,
  note,
  onChoose,
}: {
  personNo: number;
  name: string;
  note?: string;
  onChoose: (voterNo: number) => void;
}) {
  return (
    <button
      className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-line bg-paper px-3 text-left"
      onClick={() => onChoose(personNo)}
    >
      <span className="w-8 text-sm text-muted">{personNo}</span>
      <span>{name}</span>
      {note && <span className="ml-auto text-xs text-muted">{note}</span>}
    </button>
  );
}
