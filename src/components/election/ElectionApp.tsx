import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import QRCode from "qrcode";
import { ArrowLeft, Check, ShieldCheck, Vote as VoteIcon } from "lucide-react";
import {
  DISTRICTS,
  constituenciesIn,
  constituencyById,
  districtById,
  formatWhen,
  maskHkid,
  maskMobile,
  personById,
  windowState,
  countdown,
  type Person,
} from "@/lib/election/model";
import { createLogin, pollLogin, lanAddress } from "@/lib/election/login-api";
import { loadOfficer } from "@/lib/election/poll-api";
import { useElection } from "@/lib/election/store";

export function ElectionApp() {
  const raw = useElection((s) => s.stage);
  const stage = raw === "officer" ? "home" : raw;
  const refreshSchedules = useElection((s) => s.refreshSchedules);
  useEffect(() => {
    void refreshSchedules();
  }, [refreshSchedules]);
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6 sm:px-6 sm:py-10">
      <Header />
      <div className="mt-6 flex flex-1 flex-col">
        {stage === "qr" && <QrWait />}
        {stage === "consent" && <Consent />}
        {(stage === "stopped" || stage === "refused") && <Stopped />}
        {stage === "ballot" && <Ballot />}
        {stage === "receipt" && <Receipt />}
        {stage === "home" && <Home />}
      </div>
      <ResetBar />
    </main>
  );
}

function Header() {
  return (
    <header className="border-b border-line pb-5">
      <h1 className="text-3xl text-ink sm:text-4xl">香港特別行政區 • 區議會地方選區投票系統</h1>
      <p className="mt-2 text-muted">
        Hong Kong Special Administrative Region • District Council Geographical Constituency Voting System
      </p>
    </header>
  );
}

function ResetBar() {
  return (
    <footer className="mt-16 pb-2">
      <Link to="/officer" className="text-xs text-muted">
        選舉主任
        <span className="block">Election officer</span>
      </Link>
    </footer>
  );
}

function Home() {
  const startQr = useElection((s) => s.startQr);
  const [busy, setBusy] = useState(false);

  async function begin() {
    setBusy(true);
    const { id } = await createLogin();
    startQr(id);
    setBusy(false);
  }

  return (
    <section className="grid flex-1 content-center gap-8 rounded-card border border-line bg-card px-6 py-8 sm:px-10 lg:grid-cols-2 lg:gap-12 lg:py-10">
      <div>
        <p className="text-sm font-medium text-teal">選民 Elector</p>
        <h2 className="mt-3 text-4xl sm:text-5xl">以智方便登入</h2>
        <p className="mt-2 text-lg text-muted">Sign in with iAM Smart</p>
        <p className="mt-5 max-w-md">本系統只供名列選民登記冊的選民使用。</p>
        <p className="mt-2 max-w-md text-sm text-muted">
          This system is only for electors whose names are on the electoral register.
        </p>
        <button
          className="mt-8 inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-teal px-6 py-3 font-medium text-card disabled:opacity-50"
          disabled={busy}
          onClick={() => void begin()}
        >
          <ShieldCheck className="size-5" />
          <span className="text-left leading-tight">
            開始登入
            <span className="block text-sm font-normal">Start sign-in</span>
          </span>
        </button>
      </div>
      <div>
        <h3 className="text-xl">按「開始登入」之後</h3>
        <p className="mt-1 text-sm text-muted">After you press “Start sign-in”</p>
        <ol className="mt-5 space-y-4">
          {STEPS.map((step) => (
            <li key={step.n} className="flex gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-paper text-sm font-medium text-teal">
                {step.n}
              </span>
              <span>
                <span className="block">{step.zh}</span>
                <span className="block text-sm text-muted">{step.en}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const STEPS = [
  {
    n: "1",
    zh: "以智方便完成身份認證。",
    en: "Authenticate with iAM Smart.",
  },
  {
    n: "2",
    zh: "授權核對資格所需的資料。拒絕授權就不能投票。",
    en: "Authorise the data needed to check eligibility. A refusal opens no ballot.",
  },
  {
    n: "3",
    zh: "在所屬地方選區選擇一名候選人。每個選區選出兩名議員。",
    en: "Choose one candidate in your constituency. Each constituency returns two members.",
  },
];

function QrWait() {
  const loginId = useElection((s) => s.loginId);
  const acceptVoter = useElection((s) => s.acceptVoter);
  const cancelAuth = useElection((s) => s.cancelAuth);
  const [base, setBase] = useState<string | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const url = loginId && base ? `${base}/phone/${loginId}` : "";

  useEffect(() => {
    const host = window.location.hostname;
    if (host !== "localhost" && host !== "127.0.0.1" && host !== "[::1]") {
      setBase(window.location.origin);
      return;
    }
    const port = window.location.port || "80";
    void lanAddress().then(({ address }) => {
      setBase(address ? `http://${address}:${port}` : window.location.origin);
    });
  }, []);

  useEffect(() => {
    if (!url) return;
    void QRCode.toDataURL(url, { margin: 1, width: 320, color: { dark: "#1c2430", light: "#fffcf7" } }).then(setSrc);
  }, [url]);

  useEffect(() => {
    if (!loginId) return;
    let stop = false;
    const tick = async () => {
      const result = await pollLogin({ data: { id: loginId } });
      if (stop) return;
      if (result.voterNo) acceptVoter(result.voterNo);
    };
    const timer = window.setInterval(() => void tick(), 1000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, [loginId, acceptVoter]);

  return (
    <section className="mx-auto my-auto w-full max-w-sm rounded-card border border-line bg-card px-5 py-5 text-center">
      <p className="text-sm font-medium text-teal">智方便</p>
      <h2 className="mt-1 text-2xl">請確認登入</h2>
      <div className="mx-auto mt-4 aspect-square w-full max-w-64">
        {src ? <img src={src} alt="" className="h-full w-full" /> : null}
      </div>
      <button className="mt-4 min-h-11 rounded-full border border-line px-5 py-2" onClick={cancelAuth}>
        取消
      </button>
    </section>
  );
}

function Consent() {
  const person = usePerson();
  const authorise = useElection((s) => s.authorise);
  const refuse = useElection((s) => s.refuseConsent);
  if (!person) return null;
  const area = constituencyById(person.constituencyId);
  const district = area ? districtById(area.districtId) : null;
  const rows = [
    ["中文姓名 Chinese name", person.chineseName],
    ["英文姓名 English name", person.englishName],
    ["香港身份證號碼 Hong Kong identity card", person.hkid ?? "未提供 Not provided"],
    ["手提電話 Mobile number", person.mobile],
    ["居住地址 Residential address", person.address],
  ];
  return (
    <section className="rounded-card border border-line bg-card p-6">
      <p className="text-sm text-teal">
        {person.chineseName} {person.englishName}
      </p>
      <h2 className="mt-2 text-2xl">授權個人資料</h2>
      <p className="mt-2 text-muted">請授權以下資料。</p>
      <p className="text-sm text-muted">Please authorise the following data.</p>
      {area && district && (
        <p className="mt-4 rounded-2xl bg-paper px-4 py-3 text-sm">
          住址所屬選區：{area.zh}（{district.zh}） {area.en}
        </p>
      )}
      <dl className="mt-4 divide-y divide-line border-y border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 py-3 sm:grid-cols-3">
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="whitespace-pre-line sm:col-span-2">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button className="min-h-11 rounded-full bg-teal px-5 py-3 font-medium text-card" onClick={authorise}>
          授權並繼續
        </button>
        <button className="min-h-11 rounded-full border border-line px-5 py-3" onClick={refuse}>
          拒絕
        </button>
      </div>
    </section>
  );
}

function Stopped() {
  const note = useElection((s) => s.stopNote);
  const stage = useElection((s) => s.stage);
  const person = usePerson();
  const go = useElection((s) => s.go);
  const area = person ? constituencyById(person.constituencyId) : null;
  const district = area ? districtById(area.districtId) : null;
  return (
    <section className="rounded-card border border-line bg-card p-6">
      <h2 className="text-2xl">{stage === "refused" ? "未能投票" : "已停止"}</h2>
      {area && district && person && (
        <p className="mt-3 text-muted">
          根據住址，所屬選區是{area.zh}（{district.zh}）。
        </p>
      )}
      <p className="mt-3 max-w-2xl">{note}</p>
      <button className="mt-6 min-h-11 rounded-full bg-teal px-5 py-3 font-medium text-card" onClick={() => go("home")}>
        返回
      </button>
    </section>
  );
}

function Ballot() {
  const person = usePerson();
  const schedules = useElection((s) => s.schedules);
  const closedIds = useElection((s) => s.closedConstituencies);
  const refreshSchedules = useElection((s) => s.refreshSchedules);
  const cast = useElection((s) => s.cast);
  const go = useElection((s) => s.go);
  const [choice, setChoice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const area = person ? constituencyById(person.constituencyId) : null;
  const schedule = area ? schedules[area.districtId] : undefined;
  const closedEarly = Boolean(area && closedIds.includes(area.id) && windowState(schedule) === "open");
  const state = closedEarly ? "closed" : windowState(schedule);
  useEffect(() => {
    const timer = window.setInterval(() => void refreshSchedules(), 3000);
    return () => window.clearInterval(timer);
  }, [refreshSchedules]);
  useEffect(() => {
    setError(null);
  }, [state]);
  if (!person || !area) return null;
  const district = districtById(area.districtId);
  return (
    <section className="rounded-card border border-line bg-card p-6">
      <p className="text-sm text-teal">
        {person.chineseName} · {maskHkid(person.hkid)}
      </p>
      <h2 className="mt-2 text-2xl">{area.zh}</h2>
      <p className="mt-2 text-muted">
        已核對智方便授權資料及選民登記冊。你正在參與{district?.zh}{area.zh}（{area.en}）區議會地方選區選舉。每個選區選出兩名議員，你只可投一名候選人。
      </p>
      <p className="text-sm text-muted">
        iAM Smart and the electoral register both match.
      </p>
      <p className="mt-2 text-sm text-muted">
        {state === "open" && "投票現正開放。每位選民只可投一次。"}
        {state === "pending" && schedule && `尚未開始。開始時間 ${formatWhen(schedule.openAt)}。`}
        {closedEarly && "此選區選舉已關閉。"}
        {state === "closed" && !closedEarly && schedule && `已經結束。結束時間 ${formatWhen(schedule.closeAt)}。`}
        {state === "unset" && "此選舉尚未開放。"}
      </p>
      <fieldset className="mt-5 space-y-3" disabled={state !== "open"}>
        <legend className="sr-only">Candidates</legend>
        {area.candidates.map((c) => (
          <label key={c.id} className="flex min-h-11 items-center gap-3 rounded-2xl border border-line px-4 py-3">
            <input type="radio" name="candidate" className="size-4" checked={choice === c.id} onChange={() => setChoice(c.id)} />
            <span>
              <span className="block font-medium">
                {c.chineseName} {c.englishName}
              </span>
              <span className="text-sm text-muted">{c.note}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {error && <p className="mt-3 text-sm text-seal">{error}</p>}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-teal px-5 py-3 font-medium text-card disabled:opacity-50"
          disabled={state !== "open"}
          onClick={() => {
            void cast(choice).then((message) => setError(message));
          }}
        >
          <VoteIcon className="size-4" />
          提交
        </button>
        <button className="min-h-11 rounded-full border border-line px-5 py-3" onClick={() => go("home")}>
          離開
        </button>
      </div>
    </section>
  );
}

function Receipt() {
  const person = usePerson();
  const reference = useElection((s) => s.reference);
  const go = useElection((s) => s.go);
  if (!person) return null;
  const area = constituencyById(person.constituencyId);
  const district = area ? districtById(area.districtId) : null;
  return (
    <section className="rounded-card border border-line bg-card p-6">
      <div className="flex items-center gap-2 text-teal">
        <Check className="size-5" />
        <p className="text-sm font-medium">已接納</p>
      </div>
      <h2 className="mt-2 text-2xl">參考編號 {reference ?? "—"}</h2>
      <p className="mt-3 text-muted">
        {district?.zh}
        {area?.zh}區議會地方選區
      </p>
      <p className="text-sm text-muted">{area?.en}</p>
      <div className="mt-5 rounded-2xl border border-line bg-paper px-4 py-3 text-sm">
        <p className="font-medium">模擬通知</p>
        <p className="mt-1 text-muted">此階段不會真正發送到 {maskMobile(person.mobile)}。</p>
        <p className="mt-3">你已完成投票。參考編號 {reference ?? "—"}。</p>
        <p className="text-muted">You have voted. Reference {reference ?? "—"}.</p>
      </div>
      <button className="mt-6 min-h-11 rounded-full bg-teal px-5 py-3 font-medium text-card" onClick={() => go("home")}>
        完成
      </button>
    </section>
  );
}

export function Officer() {
  const saveSchedule = useElection((s) => s.saveSchedule);
  const closeOne = useElection((s) => s.closeConstituency);
  const signOutOfficer = useElection((s) => s.signOutOfficer);
  const navigate = useNavigate();
  const now = useClock();
  const [rows, setRows] = useState<
    Array<{
      id: string;
      openAt: string;
      closeAt: string;
      constituencies: Array<{ id: string; closed: boolean; counts: Array<{ candidateId: string; count: number; elected: boolean }> | null }> | null;
    }>
  >([]);
  const [openAt, setOpenAt] = useState("");
  const [closeAt, setCloseAt] = useState("");
  const [filled, setFilled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [closing, setClosing] = useState<string | null>(null);
  useEffect(() => {
    let stop = false;
    const pull = () =>
      void loadOfficer().then((result) => {
        if (!stop) setRows(result.rows);
      });
    pull();
    const timer = window.setInterval(pull, 3000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    if (filled || rows.length === 0) return;
    const timed = rows.filter((row) => row.openAt && row.closeAt);
    const first = timed[0];
    const same = timed.length === rows.length && timed.every((row) => row.openAt === first.openAt && row.closeAt === first.closeAt);
    if (same && first) {
      setOpenAt(first.openAt);
      setCloseAt(first.closeAt);
    }
    setFilled(true);
  }, [rows, filled]);
  const saved = rows.find((row) => row.openAt && row.closeAt);
  const clock = countdown(saved ? { openAt: saved.openAt, closeAt: saved.closeAt } : undefined, now);
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl">各區選舉</h2>
        </div>
        <button
          className="inline-flex min-h-11 items-center gap-2 text-sm text-muted"
          onClick={() => {
            signOutOfficer();
            void navigate({ to: "/" });
          }}
        >
          <ArrowLeft className="size-4" />
          登出
        </button>
      </div>
      <form
        className="rounded-card border border-line bg-card p-5"
        onSubmit={(event) => {
          event.preventDefault();
          void saveSchedule(openAt, closeAt).then(async (message) => {
            setError(message);
            if (!message) {
              const result = await loadOfficer();
              setRows(result.rows);
            }
          });
        }}
      >
        <h3 className="text-xl">全部選區</h3>
        <p className="mt-1 text-sm text-muted">開啟和關閉時間會同時套用到十八區。</p>
        {clock && (
          <p className="mt-4 text-sm">
            <span className="text-muted">{clock.phase === "pending" ? "距離開始" : "距離結束"}</span>
            <span className="ml-3 text-2xl font-medium tabular-nums">{formatRemain(clock.remaining)}</span>
          </p>
        )}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            開啟日期時間
            <input className="min-h-11 rounded-xl border border-line bg-paper px-3" type="datetime-local" value={toLocal(openAt)} onChange={(e) => setOpenAt(e.target.value)} />
          </label>
          <label className="grid gap-1 text-sm">
            關閉日期時間
            <input className="min-h-11 rounded-xl border border-line bg-paper px-3" type="datetime-local" value={toLocal(closeAt)} onChange={(e) => setCloseAt(e.target.value)} />
          </label>
        </div>
        {error && <p className="mt-2 text-sm text-seal">{error}</p>}
        <button className="mt-3 min-h-11 rounded-full bg-teal px-5 py-2 font-medium text-card" type="submit">
          儲存時間
        </button>
      </form>
      <div className="grid gap-4 lg:grid-cols-2">
        {DISTRICTS.map((d) => {
          const row = rows.find((item) => item.id === d.id);
          return (
            <DistrictCard
              key={`${d.id}:${row?.openAt ?? ""}:${row?.closeAt ?? ""}`}
              districtId={d.id}
              schedule={row?.openAt && row.closeAt ? { openAt: row.openAt, closeAt: row.closeAt } : undefined}
              counts={row?.constituencies ?? null}
              closing={closing}
              onClose={(id) => {
                setClosing(id);
                void closeOne(id).then(async (message) => {
                  setClosing(null);
                  if (message) {
                    setError(message);
                    return;
                  }
                  const result = await loadOfficer();
                  setRows(result.rows);
                });
              }}
            />
          );
        })}
      </div>
    </section>
  );
}

function DistrictCard({
  districtId,
  schedule,
  counts,
  closing,
  onClose,
}: {
  districtId: string;
  schedule?: { openAt: string; closeAt: string };
  counts: Array<{ id: string; closed: boolean; counts: Array<{ candidateId: string; count: number; elected: boolean }> | null }> | null;
  closing: string | null;
  onClose: (constituencyId: string) => void;
}) {
  const district = districtById(districtId)!;
  const areas = constituenciesIn(districtId);
  const state = windowState(schedule);
  const label = state === "open" ? "開放中" : state === "pending" ? "未開始" : state === "closed" ? "已結束" : "未設定";
  const [ask, setAsk] = useState<string | null>(null);
  return (
    <article className="rounded-card border border-line bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xl">
          {district.zh} · {district.en}
        </h3>
        <p className="text-sm text-teal">{label}</p>
      </div>
      <p className="mt-1 text-sm text-muted">{areas.map((area) => area.zh).join("、")}</p>
      {counts ? (
        <div className="mt-4 space-y-3">
          {areas.map((area) => {
            const block = counts.find((item) => item.id === area.id);
            const closed = Boolean(block?.closed);
            const electedCount = block?.counts?.filter((item) => item.elected).length ?? 0;
            return (
              <div key={area.id} className="rounded-2xl border border-line bg-paper px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">
                    {area.code} {area.zh}
                    <span className="ml-2 text-sm font-normal text-muted">{area.en}</span>
                  </p>
                  {state === "open" && !closed && ask !== area.id && (
                    <button type="button" className="min-h-11 shrink-0 rounded-full border border-line px-3 text-sm" disabled={closing === area.id} onClick={() => setAsk(area.id)}>
                      關閉選舉
                    </button>
                  )}
                  {state === "open" && !closed && ask === area.id && (
                    <span className="flex shrink-0 gap-2">
                      <button type="button" className="min-h-11 rounded-full bg-teal px-3 text-sm text-card" disabled={Boolean(closing)} onClick={() => onClose(area.id)}>
                        確定
                      </button>
                      <button type="button" className="min-h-11 rounded-full border border-line px-3 text-sm" onClick={() => setAsk(null)}>
                        取消
                      </button>
                    </span>
                  )}
                  {closed && (
                    <p className="shrink-0 text-xs text-teal">
                      {state === "open" ? "已關閉" : electedCount > 0 ? `當選 ${electedCount} 名` : "無人當選"}
                    </p>
                  )}
                </div>
                {closed && (
                  <ul className="mt-2">
                    {area.candidates.map((candidate, index) => {
                      const row = block?.counts?.find((item) => item.candidateId === candidate.id);
                      const elected = Boolean(row?.elected);
                      return (
                        <li key={candidate.id} className={index === 0 ? "flex items-center justify-between gap-3 py-2" : "flex items-center justify-between gap-3 border-t border-line py-2"}>
                          <span className="min-w-0">
                            <span className="block font-medium">{candidate.chineseName}</span>
                            <span className="block text-xs text-muted">{candidate.englishName}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-3">
                            <span className={elected ? "text-xs text-teal" : "text-xs text-transparent"}>當選</span>
                            <span className="w-6 text-right text-base font-medium tabular-nums">{row?.count ?? 0}</span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted">票數在關閉時間之前不會公布。每個地方選區選出兩名議員。</p>
      )}
    </article>
  );
}

function useClock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function formatRemain(ms: number) {
  const total = Math.floor(ms / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

function usePerson(): Person | null {
  const id = useElection((s) => s.personId);
  return id ? personById(id) : null;
}

function toLocal(value: string) {
  if (!value) return "";
  if (value.length === 16) return value;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
