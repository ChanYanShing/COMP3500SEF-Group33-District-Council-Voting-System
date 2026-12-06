import { create } from "zustand";
import { persist } from "zustand/middleware";
import { eligibilityReason, personById, personByNo, type Schedule } from "./model";
import { castBallot, checkVoter, closeConstituency as closeConstituencyApi, loadSchedules, resetDatabase, saveWindow, signOfficer } from "./poll-api";

export type Stage = "home" | "qr" | "consent" | "stopped" | "refused" | "ballot" | "receipt" | "officer";

type State = {
  schedules: Record<string, Schedule>;
  closedConstituencies: string[];
  stage: Stage;
  personId: string | null;
  loginId: string | null;
  stopNote: string | null;
  officerIn: boolean;
  officerToken: string | null;
  reference: string | null;
  go: (stage: Stage) => void;
  startQr: (loginId: string) => void;
  acceptVoter: (voterNo: number) => void;
  cancelAuth: () => void;
  refuseConsent: () => void;
  authorise: () => Promise<void>;
  cast: (candidateId: string | null) => Promise<string | null>;
  signInOfficer: (account: string, pin: string) => Promise<boolean>;
  signOutOfficer: () => void;
  saveSchedule: (openAt: string, closeAt: string) => Promise<string | null>;
  closeConstituency: (constituencyId: string) => Promise<string | null>;
  refreshSchedules: () => Promise<void>;
  reset: () => Promise<string | null>;
};

const empty = {
  schedules: {} as Record<string, Schedule>,
  closedConstituencies: [] as string[],
  stage: "home" as Stage,
  personId: null as string | null,
  loginId: null as string | null,
  stopNote: null as string | null,
  officerIn: false,
  officerToken: null as string | null,
  reference: null as string | null,
};

export const useElection = create<State>()(
  persist(
    (set, get) => ({
      ...empty,
      go: (stage) => set({ stage, stopNote: stage === "stopped" || stage === "refused" ? get().stopNote : null }),
      startQr: (loginId) => set({ loginId, stage: "qr", personId: null, stopNote: null, reference: null }),
      acceptVoter: (voterNo) => {
        const person = personByNo(voterNo);
        if (!person) return;
        set({ personId: person.id, stage: "consent", stopNote: null });
      },
      cancelAuth: () =>
        set({
          stage: "stopped",
          personId: null,
          loginId: null,
          stopNote: "已取消認證。沒有開放選票，也沒有保留個人資料。 Authentication was cancelled. No ballot was opened, and no personal data was kept.",
        }),
      refuseConsent: () =>
        set({
          stage: "stopped",
          personId: null,
          loginId: null,
          stopNote: "已拒絕授權。操作已停止，未保留被拒絕的資料。 Authorisation was refused. The session has stopped, and the refused data was not kept.",
        }),
      refreshSchedules: async () => {
        const { schedules, closed } = await loadSchedules();
        set({ schedules, closedConstituencies: closed });
      },
      authorise: async () => {
        const person = personById(get().personId ?? "");
        if (!person) return;
        const local = eligibilityReason(person);
        if (local) {
          set({ stage: "refused", stopNote: local });
          return;
        }
        const result = await checkVoter({ data: { hkid: person.hkid, constituencyId: person.constituencyId } });
        if (!result.ok) {
          set({ stage: "refused", stopNote: result.reason });
          return;
        }
        if (result.already) {
          set({ stage: "refused", stopNote: "已經投過票。不能再次投票。 A second vote is rejected. The count is unchanged." });
          return;
        }
        await get().refreshSchedules();
        set({ stage: "ballot", stopNote: null });
      },
      cast: async (candidateId) => {
        const person = personById(get().personId ?? "");
        if (!person) return "請重新登入。 Sign in again.";
        if (eligibilityReason(person)) return "請重新登入。 Sign in again.";
        if (!candidateId) return "請選擇一名候選人。 Select one candidate.";
        const result = await castBallot({ data: { hkid: person.hkid, constituencyId: person.constituencyId, candidateId } });
        if (!result.ok) return result.message;
        set({ stage: "receipt", reference: result.reference, stopNote: null });
        return null;
      },
      signInOfficer: async (account, pin) => {
        const result = await signOfficer({ data: { account, pin } });
        if (!result.ok || !result.token) return false;
        set({ officerIn: true, officerToken: result.token, stage: "officer", stopNote: null });
        return true;
      },
      signOutOfficer: () => set({ officerIn: false, officerToken: null, stage: "home" }),
      saveSchedule: async (openAt, closeAt) => {
        const token = get().officerToken;
        if (!token) return "請重新登入。 Sign in again.";
        const result = await saveWindow({ data: { token, openAt, closeAt } });
        if (!result.ok) return result.message;
        await get().refreshSchedules();
        return null;
      },
      closeConstituency: async (constituencyId) => {
        const token = get().officerToken;
        if (!token) return "請重新登入。 Sign in again.";
        const result = await closeConstituencyApi({ data: { token, constituencyId } });
        if (!result.ok) return result.message;
        await get().refreshSchedules();
        return null;
      },
      reset: async () => {
        const token = get().officerToken;
        if (!token) return "請重新登入。 Sign in again.";
        const result = await resetDatabase({ data: { token } });
        if (!result.ok) return "還原失敗。請重新登入後再試。 Reset failed. Sign in again.";
        set({ ...empty });
        return null;
      },
    }),
    {
      name: "district-ballot-v3",
      partialize: (s) => ({
        schedules: s.schedules,
        closedConstituencies: s.closedConstituencies,
        stage: s.stage === "officer" ? "home" : s.stage,
        personId: s.personId,
        loginId: s.loginId,
        stopNote: s.stopNote,
        reference: s.reference,
        officerIn: s.officerIn,
        officerToken: s.officerToken,
      }),
    },
  ),
);
