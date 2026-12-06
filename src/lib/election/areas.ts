export type Area = { code: string; id: string; districtId: string; zh: string; en: string; address: string };
export const AREA_ROWS: Area[] = [
  { code: 'A1', id: 'a1', districtId: 'central', zh: '中區', en: 'Central', address: "香港中環皇后大道中10號3樓A室\nFlat A, 3/F, 10 Queen's Road Central, Central, Hong Kong" },
  { code: 'A2', id: 'a2', districtId: 'central', zh: '西區', en: 'Western', address: '香港西營盤德輔道西120號6樓B室\nFlat B, 6/F, 120 Des Voeux Road West, Sai Ying Pun, Hong Kong' },
  { code: 'B1', id: 'b1', districtId: 'wanchai', zh: '灣仔', en: 'Wan Chai', address: '香港灣仔莊士敦道88號6樓C室\nFlat C, 6/F, 88 Johnston Road, Wan Chai, Hong Kong' },
  { code: 'C1', id: 'c1', districtId: 'eastern', zh: '太北', en: 'Tai Pak', address: '香港北角渣華道18號15樓D室\nFlat D, 15/F, 18 Java Road, North Point, Hong Kong' },
  { code: 'C2', id: 'c2', districtId: 'eastern', zh: '康灣', en: 'Hong Wan', address: '香港西灣河筲箕灣道111號8樓A室\nFlat A, 8/F, 111 Shau Kei Wan Road, Sai Wan Ho, Hong Kong' },
  { code: 'C3', id: 'c3', districtId: 'eastern', zh: '柴灣', en: 'Chai Wan', address: '香港柴灣柴灣道238號2座12樓B室\nFlat B, 12/F, Block 2, 238 Chai Wan Road, Chai Wan, Hong Kong' },
  { code: 'D1', id: 'd1', districtId: 'southern', zh: '南區東南', en: 'Southern District Southeast', address: '香港鴨脷洲海怡路12號海怡半島3座18樓C室\nFlat C, 18/F, Block 3, South Horizons, 12 South Horizons Drive, Ap Lei Chau, Hong Kong' },
  { code: 'D2', id: 'd2', districtId: 'southern', zh: '南區西北', en: 'Southern District Northwest', address: '香港香港仔香港仔大道38號5樓D室\nFlat D, 5/F, 38 Aberdeen Main Road, Aberdeen, Hong Kong' },
  { code: 'E1', id: 'e1', districtId: 'yautsimmong', zh: '油尖旺南', en: 'Yau Tsim Mong South', address: '香港油麻地彌敦道388號8樓B室\nFlat B, 8/F, 388 Nathan Road, Yau Ma Tei, Kowloon' },
  { code: 'E2', id: 'e2', districtId: 'yautsimmong', zh: '油尖旺北', en: 'Yau Tsim Mong North', address: '香港太子彌敦道750號4樓A室\nFlat A, 4/F, 750 Nathan Road, Prince Edward, Kowloon' },
  { code: 'F1', id: 'f1', districtId: 'shamshuipo', zh: '深水埗西', en: 'Sham Shui Po West', address: '香港深水埗桂林街55號4樓A室\nFlat A, 4/F, 55 Kweilin Street, Sham Shui Po, Kowloon' },
  { code: 'F2', id: 'f2', districtId: 'shamshuipo', zh: '深水埗東', en: 'Sham Shui Po East', address: '香港石硤尾南昌街200號6樓C室\nFlat C, 6/F, 200 Nam Cheong Street, Shek Kip Mei, Kowloon' },
  { code: 'G1', id: 'g1', districtId: 'kowlooncity', zh: '九龍城北', en: 'Kowloon City North', address: '香港九龍城衙前圍道80號6樓C室\nFlat C, 6/F, 80 Nga Tsin Wai Road, Kowloon City, Kowloon' },
  { code: 'G2', id: 'g2', districtId: 'kowlooncity', zh: '九龍城南', en: 'Kowloon City South', address: '香港紅磡馬頭圍道21號9樓B室\nFlat B, 9/F, 21 Ma Tau Wai Road, Hung Hom, Kowloon' },
  { code: 'H1', id: 'h1', districtId: 'wongtaisin', zh: '黃大仙東', en: 'Wong Tai Sin East', address: '香港黃大仙正德街12號黃大仙下邨龍興樓10樓D室\nFlat D, 10/F, Lung Hing House, Lower Wong Tai Sin Estate, 12 Ching Tak Street, Wong Tai Sin, Kowloon' },
  { code: 'H2', id: 'h2', districtId: 'wongtaisin', zh: '黃大仙西', en: 'Wong Tai Sin West', address: '香港橫頭磡富美街2號富美樓7樓A室\nFlat A, 7/F, Fu Mei House, 2 Fu Mei Street, Wang Tau Hom, Kowloon' },
  { code: 'J1', id: 'j1', districtId: 'kwuntong', zh: '觀塘東南', en: 'Kwun Tong Southeast', address: '香港藍田啟田道50號啟田邨啟仁樓11樓B室\nFlat B, 11/F, Kai Yan House, Kai Tin Estate, 50 Kai Tin Road, Lam Tin, Kowloon' },
  { code: 'J2', id: 'j2', districtId: 'kwuntong', zh: '觀塘中', en: 'Kwun Tong Central', address: '香港觀塘物華街8號6樓E室\nFlat E, 6/F, 8 Mut Wah Street, Kwun Tong, Kowloon' },
  { code: 'J3', id: 'j3', districtId: 'kwuntong', zh: '觀塘北', en: 'Kwun Tong North', address: '香港牛頭角道77號5樓C室\nFlat C, 5/F, 77 Ngau Tau Kok Road, Ngau Tau Kok, Kowloon' },
  { code: 'J4', id: 'j4', districtId: 'kwuntong', zh: '觀塘西', en: 'Kwun Tong West', address: '香港九龍灣宏開道8號3樓A室\nFlat A, 3/F, 8 Wang Hoi Road, Kowloon Bay, Kowloon' },
  { code: 'K1', id: 'k1', districtId: 'tsuenwan', zh: '荃灣西北', en: 'Tsuen Wan Northwest', address: '香港荃灣青山公路荃灣段388號5座15樓A室\nFlat A, 15/F, Tower 5, 388 Castle Peak Road, Tsuen Wan, New Territories' },
  { code: 'K2', id: 'k2', districtId: 'tsuenwan', zh: '荃灣東南', en: 'Tsuen Wan Southeast', address: '香港荃灣永順街38號海濱花園5座10樓B室\nFlat B, 10/F, Tower 5, Riviera Gardens, 38 Wing Shun Street, Tsuen Wan, New Territories' },
  { code: 'L1', id: 'l1', districtId: 'tuenmun', zh: '屯門東', en: 'Tuen Mun East', address: '香港屯門屯門鄉事會路83號2座11樓B室\nFlat B, 11/F, Tower 2, 83 Tuen Mun Heung Sze Wui Road, Tuen Mun, New Territories' },
  { code: 'L2', id: 'l2', districtId: 'tuenmun', zh: '屯門西', en: 'Tuen Mun West', address: '香港屯門湖翠路蝴蝶邨蝶聚樓8樓C室\nFlat C, 8/F, Tip Chui House, Butterfly Estate, Wu Chui Road, Tuen Mun, New Territories' },
  { code: 'L3', id: 'l3', districtId: 'tuenmun', zh: '屯門北', en: 'Tuen Mun North', address: '香港屯門兆康站屯門醫院路12號6樓A室\nFlat A, 6/F, 12 Tuen Mun Heung Sze Wui Road, Tuen Mun North, New Territories' },
  { code: 'M1', id: 'm1', districtId: 'yuenlong', zh: '元朗市中心', en: 'Yuen Long Town Centre', address: '香港元朗教育路18號6樓C室\nFlat C, 6/F, 18 Kau Yuk Road, Yuen Long, New Territories' },
  { code: 'M2', id: 'm2', districtId: 'yuenlong', zh: '元朗鄉郊東', en: 'Yuen Long Rural East', address: '香港元朗十八鄉大棠路88號2樓A室\nFlat A, 2/F, 88 Tai Tong Road, Shap Pat Heung, Yuen Long, New Territories' },
  { code: 'M3', id: 'm3', districtId: 'yuenlong', zh: '天水圍南及屏廈', en: 'Tin Shui Wai South and Ping Ha', address: '香港天水圍天恩邨恩福樓9樓D室\nFlat D, 9/F, Yan Fuk House, Tin Yan Estate, Tin Shui Wai, New Territories' },
  { code: 'M4', id: 'm4', districtId: 'yuenlong', zh: '天水圍北', en: 'Tin Shui Wai North', address: '香港天水圍天瑞邨瑞龍樓14樓B室\nFlat B, 14/F, Shui Lung House, Tin Shui Estate, Tin Shui Wai, New Territories' },
  { code: 'N1', id: 'n1', districtId: 'north', zh: '蝴蝶山', en: 'Wu Tip Shan', address: '香港粉嶺一鳴路23號1座7樓A室\nFlat A, 7/F, Tower 1, 23 Yat Ming Road, Fanling, New Territories' },
  { code: 'N2', id: 'n2', districtId: 'north', zh: '紅花嶺', en: "Robin's Nest", address: '香港上水新豐路88號5樓D室\nFlat D, 5/F, 88 San Fung Avenue, Sheung Shui, New Territories' },
  { code: 'P1', id: 'p1', districtId: 'taipo', zh: '大埔南', en: 'Tai Po South', address: '香港大埔廣福道33號7樓E室\nFlat E, 7/F, 33 Kwong Fuk Road, Tai Po, New Territories' },
  { code: 'P2', id: 'p2', districtId: 'taipo', zh: '大埔北', en: 'Tai Po North', address: '香港大埔太和路12號太和邨福和樓6樓B室\nFlat B, 6/F, Fook Wo House, Tai Wo Estate, 12 Tai Wo Road, Tai Po, New Territories' },
  { code: 'Q1', id: 'q1', districtId: 'saikung', zh: '西貢及坑口', en: 'Sai Kung and Hang Hau', address: '香港坑口銀澳路1號蔚藍灣畔2座16樓A室\nFlat A, 16/F, Tower 2, Residence Oasis, 1 O King Road, Hang Hau, New Territories' },
  { code: 'Q2', id: 'q2', districtId: 'saikung', zh: '將軍澳南', en: 'Tseung Kwan O South', address: '香港將軍澳唐俊街28號3座16樓B室\nFlat B, 16/F, Tower 3, 28 Tong Chun Street, Tseung Kwan O, New Territories' },
  { code: 'Q3', id: 'q3', districtId: 'saikung', zh: '將軍澳北', en: 'Tseung Kwan O North', address: '香港將軍澳寶琳貿業路8號寶林邨寶智樓10樓C室\nFlat C, 10/F, Po Chi House, Po Lam Estate, 8 Mau Yip Road, Tseung Kwan O, New Territories' },
  { code: 'R1', id: 'r1', districtId: 'shatin', zh: '沙田西', en: 'Sha Tin West', address: '香港沙田沙田第一城50座8樓A室\nFlat A, 8/F, Block 50, City One Shatin, Sha Tin, New Territories' },
  { code: 'R2', id: 'r2', districtId: 'shatin', zh: '沙田東', en: 'Sha Tin East', address: '香港沙田石門安群街3號京瑞廣場1座12樓B室\nFlat B, 12/F, Tower 1, Kings Wing Plaza, 3 On Kwan Street, Shek Mun, Sha Tin, New Territories' },
  { code: 'R3', id: 'r3', districtId: 'shatin', zh: '沙田南', en: 'Sha Tin South', address: '香港沙田乙明邨明恩樓5樓C室\nFlat C, 5/F, Ming Yan House, Jat Min Chuen, Sha Tin, New Territories' },
  { code: 'R4', id: 'r4', districtId: 'shatin', zh: '沙田北', en: 'Sha Tin North', address: '香港馬鞍山恆明街2號聽濤雅苑3座9樓A室\nFlat A, 9/F, Tower 3, Vista Paradiso, 2 Hang Ming Street, Ma On Shan, New Territories' },
  { code: 'S1', id: 's1', districtId: 'kwaitsing', zh: '青衣', en: 'Tsing Yi', address: '香港青衣青綠街7號青衣邨青槐樓8樓B室\nFlat B, 8/F, Tsing Wai House, Tsing Yi Estate, 7 Tsing Luk Street, Tsing Yi, New Territories' },
  { code: 'S2', id: 's2', districtId: 'kwaitsing', zh: '葵涌東', en: 'Kwai Chung East', address: '香港葵涌葵盛圍葵盛東邨盛安樓7樓F室\nFlat F, 7/F, Shing On House, Kwai Shing East Estate, Kwai Shing Circuit, Kwai Chung, New Territories' },
  { code: 'S3', id: 's3', districtId: 'kwaitsing', zh: '葵涌西', en: 'Kwai Chung West', address: '香港葵芳興芳路223號新都會廣場1座11樓A室\nFlat A, 11/F, Tower 1, Metroplaza, 223 Hing Fong Road, Kwai Fong, New Territories' },
  { code: 'T1', id: 't1', districtId: 'islands', zh: '離島', en: 'Islands', address: '香港大嶼山東涌健東路1號映灣園1座20樓C室\nFlat C, 20/F, Tower 1, Caribbean Coast, 1 Kin Tung Road, Tung Chung, Lantau Island' },
];
export const DISTRICT_ROWS = [
  ["central", "中西區", "Central and Western"],
  ["wanchai", "灣仔", "Wan Chai"],
  ["eastern", "東區", "Eastern"],
  ["southern", "南區", "Southern"],
  ["yautsimmong", "油尖旺", "Yau Tsim Mong"],
  ["shamshuipo", "深水埗", "Sham Shui Po"],
  ["kowlooncity", "九龍城", "Kowloon City"],
  ["wongtaisin", "黃大仙", "Wong Tai Sin"],
  ["kwuntong", "觀塘", "Kwun Tong"],
  ["tsuenwan", "荃灣", "Tsuen Wan"],
  ["tuenmun", "屯門", "Tuen Mun"],
  ["yuenlong", "元朗", "Yuen Long"],
  ["north", "北區", "North"],
  ["taipo", "大埔", "Tai Po"],
  ["saikung", "西貢", "Sai Kung"],
  ["shatin", "沙田", "Sha Tin"],
  ["kwaitsing", "葵青", "Kwai Tsing"],
  ["islands", "離島", "Islands"],
] as const;

export const CANDIDATE_NOTES = ["地區事務 District affairs", "社區服務 Community services", "環境衛生 Environmental hygiene"] as const;

const SURNAMES = [["陳","Chan"],["黃","Wong"],["李","Lee"],["張","Cheung"],["劉","Lau"],["王","Wong"],["楊","Yeung"],["吳","Ng"],["周","Chow"],["徐","Tsui"],["孫","Sun"],["馬","Ma"],["朱","Chu"],["胡","Wu"],["郭","Kwok"],["何","Ho"],["高","Ko"],["林","Lam"],["羅","Law"],["鄭","Cheng"],["梁","Leung"],["謝","Tse"],["蔡","Choi"],["潘","Poon"],["許","Hui"],["鄧","Tang"],["馮","Fung"],["曾","Tsang"],["蕭","Siu"],["葉","Yip"]] as const;
const GIVEN = [["俊傑","Chun Kit"],["詠晴","Wing Ching"],["家輝","Ka Fai"],["嘉欣","Ka Yan"],["子朗","Tsz Long"],["曉彤","Hiu Tung"],["柏然","Pak Yin"],["芷晴","Tsz Ching"],["志遠","Chi Yuen"],["美儀","Mei Yee"],["子豪","Tsz Ho"],["麗華","Lai Wa"],["偉明","Wai Ming"],["啟安","Kai On"],["家樂","Ka Lok"],["曉雯","Hiu Man"],["俊軒","Chun Hin"],["詠琳","Wing Lam"],["志強","Chi Keung"],["嘉怡","Ka Yee"]] as const;

export function composedName(surnameIndex: number, givenIndex: number) {
  const sur = SURNAMES[surnameIndex % SURNAMES.length];
  const given = GIVEN[givenIndex % GIVEN.length];
  return { zh: sur[0] + given[0], en: `${sur[1]} ${given[1]}` };
}

export function personName(n: number) {
  const sur = SURNAMES[n % SURNAMES.length];
  const given = GIVEN[(n * 7) % GIVEN.length];
  return { zh: sur[0] + given[0], en: `${sur[1]} ${given[1]}` };
}
