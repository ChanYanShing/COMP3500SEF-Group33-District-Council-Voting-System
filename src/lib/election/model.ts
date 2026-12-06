import { AREA_ROWS, CANDIDATE_NOTES, DISTRICT_ROWS, composedName, personName } from "./areas.ts";

export type Person = {
  no: number;
  id: string;
  chineseName: string;
  englishName: string;
  sex: string;
  birthDate: string;
  hkid: string;
  mobile: string;
  address: string;
  districtId: string;
  constituencyId: string;
};

export type RegisterEntry = {
  hkid: string;
  chineseName: string;
  englishName: string;
  address: string;
  districtId: string;
  constituencyId: string;
};

export type Candidate = {
  id: string;
  chineseName: string;
  englishName: string;
  note: string;
};

export type District = {
  id: string;
  zh: string;
  en: string;
};

export type Constituency = {
  id: string;
  code: string;
  zh: string;
  en: string;
  districtId: string;
  seats: number;
  candidates: Candidate[];
};

export type Vote = {
  voterId: string;
  districtId: string;
  candidateId: string;
  reference: string;
  at: string;
};

export type Schedule = {
  openAt: string;
  closeAt: string;
};

export const OFFICER = {
  account: "officer",
  pin: "3500",
};

export const DISTRICTS: District[] = DISTRICT_ROWS.map(([id, zh, en]) => ({ id, zh, en }));

const REAL_CANDIDATES: Record<string, Array<[string, string]>> = {
  A1: [["施永泰", "Shih Jan Noel"], ["馮家亮", "Fung Kar Leung"], ["郭杰駿", "Kwok Kit Chun"]],
  A2: [["劉天正", "Lau Tin Ching"], ["王倩雯", "Wong Sin Man"], ["吳家超", "Ng Ka Chiu"]],
  B1: [["李碧儀", "Lee Pik Yee"], ["穆家駿", "Muk Ka Chun"], ["宋芝齡", "Sung Chih Ling"]],
  C1: [["丁江浩", "Ting Kong Ho"], ["阮建中", "Yuen Kin Chung"], ["蘇嘉樂", "So Ka Lok"]],
  C2: [["李清霞", "Lee Ching Har"], ["吳清清", "Ng Ching Ching"], ["林梓鴻", "Lam Tsz Hung"]],
  C3: [["植潔鈴", "Chik Kit Ling"], ["何毅淦", "Ho Ngai Kam"], ["周卓然", "Chau Cheuk Yin"]],
  D1: [["陳榮恩", "Chan Wing Yan"], ["梁進", "Leung Chun"], ["林浩瑋", "Lam Ho Wai"]],
  D2: [["林詠欣", "Lam Wing Yan"], ["張偉楠", "Cheung Wai Nam"], ["吳日峰", "Ng Yat Fung"]],
  E1: [["葉傲冬", "Ip Ngo Tung"], ["關煒曦", "Guan Weixi"], ["陶淳潁", "To Shun Wing"]],
  E2: [["李家軒", "Lee Ka Hin"], ["李思敏", "Li Sze Man"], ["黎懿霆", "Lai Yee Ting"]],
  F1: [["何坤洲", "Ho Kwan Chau"], ["胡詩韻", "Wu Sze Wan"], ["鍾宇軒", "Chung Yu Hin"]],
  F2: [["林偉文", "Lam Wai Man"], ["陳國偉", "Chan Kwok Wai"], ["張瑩瑩", "Cheung Ying Ying"]],
  G1: [["林博", "Lam Pok"], ["關浩洋", "Kwan Ho Yeung"], ["鄧巧彤", "Tang Hou Tong"]],
  G2: [["李超宇", "Lee Chiu Yu"], ["吳寶強", "Ng Po Keung"], ["謝敏婷", "Tse Man Ting"]],
  H1: [["譚美普", "Tam Mei Po"], ["越毅強", "Yuet Ngai Keung"], ["莫嘉傑", "Mok Ka Kit"]],
  H2: [["潘卓斌", "Poon Cheuk Bun"], ["楊諾軒", "Yeung Nok Hin"], ["黃樂妍", "Wong Lok Yin"]],
  J1: [["簡銘東", "Kan Ming Tung"], ["龐智笙", "Pang Chi Sang"], ["陳嘉文", "Chan Ka Man"]],
  J2: [["馬軼超", "Ma Yat Chiu"], ["柯創盛", "Or Chong Shing"], ["張洛淋", "Cheung Lok Lam"]],
  J3: [["張培剛", "Cheung Pui Kong"], ["符碧珍", "Fu Pik Chun"], ["黃曉東", "Wong Hiu Tung"]],
  J4: [["李嘉恒", "Lee Ka Hang"], ["譚肇卓", "Tam Siu Cheuk"], ["許民楓", "Hui Man Fung"]],
  K1: [["葛兆源", "Kot Siu Yuen"], ["黃啟進", "Wong Kai Chun"], ["黃超華", "Wong Chiu Wah"]],
  K2: [["馮卓森", "Fung Cheuk Sum"], ["伍俊瑜", "Ng Chun Yu"], ["何義強", "Ho Yee Keung"]],
  L1: [["馮沛賢", "Fung Pui Yin"], ["葉文斌", "Yip Man Pan"], ["陳智敏", "Chan Chi Man"]],
  L2: [["鍾健峰", "Chung Kin Fung"], ["徐帆", "Tsui Fan"], ["鄧德成", "Tang Tak Shing"]],
  L3: [["賴嘉汶", "Lai Ka Man"], ["蘇嘉雯", "So Ka Man"], ["陳萬聯應", "Chan Man Luen Ying"]],
  M1: [["施駿興", "Sei Chun Hing"], ["李啟立", "Li Kai Lap"], ["陳子忠", "Chan Chie Chung"]],
  M2: [["梁明堅", "Leung Ming Kin"], ["徐君紹", "Chui Kwan Siu"], ["張弓發", "Cheung Kung Fat"]],
  M3: [["陳燕君", "Chan Yin Kwan"], ["蘇淵", "So Yuen"], ["鄧偉健", "Tang Wai Kin"]],
  M4: [["姚國威", "Yiu Kwok Wai"], ["賴玥均", "Lai Yuet Kwan"], ["陶皜訊", "To Ho Shun"]],
  N1: [["姚銘", "Yiu Ming"], ["宋冰冰", "Sung Ping Ping"], ["胡玉貞", "Wu Yuk Ching"]],
  N2: [["高維基", "Ko Wai Kei"], ["曾勁聰", "Tsang King Chung"], ["李雅芝", "Lee Nga Chee"]],
  P1: [["黃碧嬌", "Wong Pik Kiu"], ["羅曉楓", "Lo Hiu Fung"], ["張育文", "Cheung Yuk Man"]],
  P2: [["駱小鸞", "Lok Siu Luen"], ["胡綽謙", "Wu Cheuk Him"], ["劉文杰", "Lau Man Kit"]],
  Q1: [["方國珊", "Fong Kwok Shan"], ["邱浩麟", "Yau Ho Lun"], ["吳有根", "Ng Yau Kan"]],
  Q2: [["施彬彬", "Sze Pan Pan"], ["黃遠康", "Wong Yuen Hong"], ["李思朗", "Lee Sze Long"]],
  Q3: [["溫啟明", "Wan Kai Ming"], ["陳志豪", "Chan Chi Ho"], ["陸秀貞", "Luk Sau Ching"]],
  R1: [["鄧肇峰", "Tang Siu Fung"], ["陳壇丹", "Chan Tan Tan"], ["黃卓謙", "Wong Cheuk Him"]],
  R2: [["姚嘉俊", "Yiu Ka Chun"], ["朱煥釗", "Chu Wun Chiu"], ["周秉謙", "Chau Ping Him"]],
  R3: [["古偉冰", "Ku Wai Ping"], ["林宇星", "Lam Yu Sing"], ["蔡偉浩", "Choi Wai Ho"]],
  R4: [["羅伊琳", "Law Yi Lam"], ["蔡惠誠", "Choi Wai Shing"], ["方浩良", "Fang Hao Liang"]],
  S1: [["彭熠銘", "Pang Yap Ming"], ["盧婉婷", "Lo Yuen Ting"], ["萬子殷", "Man Tsz Yan"]],
  S2: [["周潔瑩", "Chau Kit Ying"], ["郭芙蓉", "Kwok Fu Yung"], ["余靖浵", "Yu Ching Tong"]],
  S3: [["陳安妮", "Chan On Ni"], ["黃俊揚", "Wong Chun Yeung"], ["朱江", "Zhu Jiang"]],
  T1: [["葉培基", "Yip Pui Kei"], ["劉展鵬", "Lau Chin Pang"], ["鍾美慧", "Chung Mei Wai"]],
};

export const CONSTITUENCIES: Constituency[] = AREA_ROWS.map((area) => ({
  id: area.id,
  code: area.code,
  zh: area.zh,
  en: area.en,
  districtId: area.districtId,
  seats: 2,
  candidates: REAL_CANDIDATES[area.code].map(([chineseName, englishName], slot) => ({
    id: `${area.id}-${slot + 1}`,
    chineseName,
    englishName,
    note: CANDIDATE_NOTES[slot],
  })),
}));

const registerRows: RegisterEntry[] = [];

function elector(
  no: number,
  area: (typeof AREA_ROWS)[number],
  onRegister: boolean,
  registerArea: (typeof AREA_ROWS)[number] = area,
  name = personName(no + 200),
): Person {
  const hkid = `${String.fromCharCode(65 + (no % 26))}${String(100000 + no * 17).slice(0, 6)}(${no % 10})`;
  const person: Person = {
    no,
    id: `p${no}`,
    chineseName: name.zh,
    englishName: name.en,
    sex: no % 2 === 0 ? "F" : "M",
    birthDate: `${1978 + (no % 20)}-${String((no % 12) + 1).padStart(2, "0")}-${String((no % 27) + 1).padStart(2, "0")}`,
    hkid,
    mobile: `9${String(1000000 + no * 137).slice(0, 7)}`.replace(/(\d{4})(\d{4})/, "$1 $2"),
    address: area.address,
    districtId: area.districtId,
    constituencyId: area.id,
  };
  if (onRegister) {
    registerRows.push({
      hkid,
      chineseName: name.zh,
      englishName: name.en,
      address: registerArea.address,
      districtId: registerArea.districtId,
      constituencyId: registerArea.id,
    });
  }
  return person;
}

const mismatchAddress = AREA_ROWS.find((area) => area.id === "b1")!;
const mismatchRegister = AREA_ROWS.find((area) => area.id === "d1")!;
const absentAddress = AREA_ROWS.find((area) => area.id === "d2")!;

const firstNames = AREA_ROWS.map((_, index) => personName(index + 201));
const reservedNames = [personName(245), personName(246)];
const usedNames = new Set([
  ...firstNames.map((name) => name.zh),
  ...reservedNames.map((name) => name.zh),
  ...CONSTITUENCIES.flatMap((area) => area.candidates.map((candidate) => candidate.chineseName)),
]);
const secondNames = AREA_ROWS.map((_, index) => {
  let name = composedName(index + 3, index + 9);
  for (let step = 1; usedNames.has(name.zh); step += 1) {
    name = composedName(index + 3 + step, index + 9 + step * 3);
  }
  usedNames.add(name.zh);
  return name;
});

export const PEOPLE: Person[] = [
  ...AREA_ROWS.flatMap((area, index) => [
    elector(index * 2 + 1, area, true, area, firstNames[index]),
    elector(index * 2 + 2, area, true, area, secondNames[index]),
  ]),
  elector(89, mismatchAddress, true, mismatchRegister, reservedNames[0]),
  elector(90, absentAddress, false, absentAddress, reservedNames[1]),
];

export const REGISTER: RegisterEntry[] = registerRows;

export function registerByHkid(hkid: string | null) {
  if (!hkid) return null;
  return REGISTER.find((entry) => entry.hkid === hkid) ?? null;
}

export function personById(id: string) {
  return PEOPLE.find((p) => p.id === id) ?? null;
}

export function personByNo(no: number) {
  return PEOPLE.find((p) => p.no === no) ?? null;
}

export function districtById(id: string) {
  return DISTRICTS.find((d) => d.id === id) ?? null;
}

export function constituencyById(id: string) {
  return CONSTITUENCIES.find((area) => area.id === id) ?? null;
}

export function constituenciesIn(districtId: string) {
  return CONSTITUENCIES.filter((area) => area.districtId === districtId);
}

export function maskMobile(mobile: string) {
  const digits = mobile.replace(/\s/g, "");
  return `•••• ${digits.slice(-4)}`;
}

export function maskHkid(hkid: string | null) {
  if (!hkid) return "未提供 Not provided";
  return `${hkid.slice(0, 1)}••••${hkid.slice(-3)}`;
}

export function eligibilityReason(p: Person): string | null {
  const authorised = constituencyById(p.constituencyId);
  if (!authorised) {
    return "智方便授權的住址不屬於今次投票的選區。 The residential address authorised through iAM Smart is not in a constituency for this poll.";
  }
  const record = registerByHkid(p.hkid);
  if (!record) {
    return "香港身份證號碼不在該次投票的現行選民登記冊內。 The identity card number is not on the register in force for this poll.";
  }
  if (record.constituencyId !== p.constituencyId) {
    const registered = constituencyById(record.constituencyId);
    return `智方便授權的住址屬於${authorised.zh}，選民登記冊上的主要住址屬於${registered?.zh ?? "另一選區"}，不能投票。 The address authorised through iAM Smart and the principal address on the electoral register are not in the same constituency.`;
  }
  return null;
}

export type WindowState = "unset" | "pending" | "open" | "closed";

function hongKongTime(value: string) {
  if (/[zZ]|[+-]\d{2}:\d{2}$/.test(value)) return new Date(value).getTime();
  const withSeconds = value.length === 16 ? `${value}:00` : value;
  return new Date(`${withSeconds}+08:00`).getTime();
}

export function windowState(schedule: Schedule | undefined, now = Date.now()): WindowState {
  if (!schedule?.openAt || !schedule?.closeAt) return "unset";
  const open = hongKongTime(schedule.openAt);
  const close = hongKongTime(schedule.closeAt);
  if (Number.isNaN(open) || Number.isNaN(close) || close <= open) return "unset";
  if (now < open) return "pending";
  if (now >= close) return "closed";
  return "open";
}

export function countdown(schedule: Schedule | undefined, now = Date.now()) {
  const state = windowState(schedule, now);
  if (!schedule || state === "unset" || state === "closed") return null;
  const target = state === "pending" ? hongKongTime(schedule.openAt) : hongKongTime(schedule.closeAt);
  return { phase: state, remaining: Math.max(0, target - now) };
}

export function tally(area: Constituency, votes: Vote[]) {
  return area.candidates.map((candidate) => ({
    candidate,
    count: votes.filter((v) => v.candidateId === candidate.id).length,
  }));
}

export function makeReference(at: string, voterId: string) {
  let h = 0;
  const s = `${at}:${voterId}`;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return `EMV-2026-${(Math.abs(h) % 9000) + 1000}`;
}

export function formatWhen(value: string) {
  const time = hongKongTime(value);
  if (Number.isNaN(time)) return value;
  return new Date(time).toLocaleString("en-HK", {
    hour12: false,
    timeZone: "Asia/Hong_Kong",
    dateStyle: "medium",
    timeStyle: "short",
  });
}
