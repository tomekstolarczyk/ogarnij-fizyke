// Official physics exam sheets since 2014: only links, we don't copy the PDFs.
// CKE's site keeps the May and mock exams; the June ones are on arkusze.pl.
// To add a new sheet: put one line at the top of `exams`.

// What kind of session the sheet comes from
export type ExamKind =
  | "main" // the May exam
  | "additional" // June or July, for people who couldn't come in May
  | "mock" // CKE's trial exam
  | "sample"; // sample sheet for a new exam formula

export type Exam = {
  slug: string; // "2025-maj"
  kind: ExamKind;
  formula: 2015 | 2023; // "formuła" of the exam: the rules it was written for
  sheetUrl: string;
  answersUrl: string; // official marking rules
};

// Newest first
export const exams: Exam[] = [
  { slug: "2026-czerwiec", kind: "additional", formula: 2023, sheetUrl: "https://arkusze.pl/maturalne/fizyka-2026-czerwiec-matura-rozszerzona.pdf", answersUrl: "https://arkusze.pl/maturalne/fizyka-2026-czerwiec-matura-rozszerzona-odpowiedzi.pdf" },
  { slug: "2026-maj", kind: "main", formula: 2023, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/Arkusze_egzaminacyjne/2026/Fizyka/MFAP-R0-100-A-2605-arkusz.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/Arkusze_egzaminacyjne/2026/Fizyka/MFAP-R0-100-2605-zasady.pdf" },
  { slug: "2026-styczen", kind: "mock", formula: 2023, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/probny_egzamin/2026_styczen/Fizyka/MFAP-R0-100-A-2601-arkusz.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/probny_egzamin/2026_styczen/Fizyka/MFAP-R0-100-2601-zasady.pdf" },
  { slug: "2025-czerwiec", kind: "additional", formula: 2023, sheetUrl: "https://arkusze.pl/maturalne/fizyka-2025-czerwiec-matura-rozszerzona.pdf", answersUrl: "https://arkusze.pl/maturalne/fizyka-2025-czerwiec-matura-rozszerzona-odpowiedzi.pdf" },
  { slug: "2025-maj", kind: "main", formula: 2023, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/Arkusze_egzaminacyjne/2025/Fizyka/MFAP-R0-100-A-2505-arkusz.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/Arkusze_egzaminacyjne/2025/zasady_oceniania/MFAP-R0-100-2505-zasady.pdf" },
  { slug: "2024-grudzien", kind: "mock", formula: 2023, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2024/Fizyka/MFAP-R0-100-A-2412-arkusz.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2024/Fizyka/MFAP-R0-100-200-300-400-700-2412-zasady.pdf" },
  { slug: "2024-czerwiec", kind: "additional", formula: 2023, sheetUrl: "https://arkusze.pl/maturalne/fizyka-2024-czerwiec-matura-rozszerzona.pdf", answersUrl: "https://arkusze.pl/maturalne/fizyka-2024-czerwiec-matura-rozszerzona-odpowiedzi.pdf" },
  { slug: "2024-maj", kind: "main", formula: 2023, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/Arkusze_egzaminacyjne/2024/Fizyka/MFAP-R0-100-A-2405-arkusz.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/Arkusze_egzaminacyjne/2024/Fizyka/MFAP-R0-100-2405-zasady.pdf" },
  { slug: "2023-czerwiec", kind: "additional", formula: 2023, sheetUrl: "https://arkusze.pl/maturalne/fizyka-2023-czerwiec-matura-rozszerzona.pdf", answersUrl: "https://arkusze.pl/maturalne/fizyka-2023-czerwiec-matura-rozszerzona-odpowiedzi.pdf" },
  { slug: "2023-maj", kind: "main", formula: 2023, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/Arkusze_egzaminacyjne/2023/Fizyka/MFAP-R0-100-2305.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/Arkusze_egzaminacyjne/2023/Fizyka/MFAP-R0-100-2305-zasady.pdf" },
  { slug: "2022-grudzien", kind: "mock", formula: 2023, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/diagnostyczne_12/fizyka/MFAP-R0-100-2212.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/diagnostyczne_12/fizyka/MFAP-R0-100-200-300-700-Z00-2212-zasady.pdf" },
  { slug: "2022-czerwiec", kind: "additional", formula: 2015, sheetUrl: "https://arkusze.pl/maturalne/fizyka-2022-czerwiec-matura-rozszerzona.pdf", answersUrl: "https://arkusze.pl/maturalne/fizyka-2022-czerwiec-matura-rozszerzona-odpowiedzi.pdf" },
  { slug: "2022-maj", kind: "main", formula: 2015, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2022/Fizyka/poziom_rozszerzony/EFAP-R0-100-2205.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2022/Zasady_oceniania/EFAP-R0-100-2205-zasady.pdf" },
  { slug: "2022-marzec", kind: "sample", formula: 2023, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/pokazowe/Fizyka/MFAP-R0-100-2203.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/pokazowe/Fizyka/MFAP-R0-100-200-300-700-2203-zasady.pdf" },
  { slug: "2021-czerwiec", kind: "additional", formula: 2015, sheetUrl: "https://arkusze.pl/maturalne/fizyka-2021-czerwiec-matura-rozszerzona.pdf", answersUrl: "https://arkusze.pl/maturalne/fizyka-2021-czerwiec-matura-rozszerzona-odpowiedzi.pdf" },
  { slug: "2021-maj", kind: "main", formula: 2015, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2021/Fizyka/poziom_rozszerzony/EFAP-R0-100-2105.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2021/Zasady_Oceniania/EFAP-R0-100-2105-zasady.pdf" },
  { slug: "2021-marzec", kind: "mock", formula: 2015, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2021/EFAP-R0-100-2103.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2021/EFAP-R0-100-2103-zasady.pdf" },
  { slug: "2020-lipiec", kind: "additional", formula: 2015, sheetUrl: "https://arkusze.pl/maturalne/fizyka-2020-lipiec-matura-rozszerzona.pdf", answersUrl: "https://arkusze.pl/maturalne/fizyka-2020-lipiec-matura-rozszerzona-odpowiedzi.pdf" },
  { slug: "2020-czerwiec", kind: "main", formula: 2015, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2020/formula_od_2015/fizyka/MFA-R1_1P-202.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2020/formula_od_2015/Zasady_oceniania/MFA-PR-202_zasady.pdf" },
  { slug: "2020-kwiecien", kind: "mock", formula: 2015, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2020/MFA-R1_1P.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2020/MFA-R1_1P-zasady.pdf" },
  { slug: "2019-czerwiec", kind: "additional", formula: 2015, sheetUrl: "https://arkusze.pl/maturalne/fizyka-2019-czerwiec-matura-rozszerzona.pdf", answersUrl: "https://arkusze.pl/maturalne/fizyka-2019-czerwiec-matura-rozszerzona-odpowiedzi.pdf" },
  { slug: "2019-maj", kind: "main", formula: 2015, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2019/formula_od_2015/fizyka/MFA-R1_1P-192.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2019/formula_od_2015/Zasady_oceniania/MFA-R1_1P-192_model.pdf" },
  { slug: "2018-czerwiec", kind: "additional", formula: 2015, sheetUrl: "https://arkusze.pl/maturalne/fizyka-2018-czerwiec-matura-rozszerzona.pdf", answersUrl: "https://arkusze.pl/maturalne/fizyka-2018-czerwiec-matura-rozszerzona-odpowiedzi.pdf" },
  { slug: "2018-maj", kind: "main", formula: 2015, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2018/formula_od_2015/fizyka/MFA-R1_1P-182.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2018/formula_od_2015/Zasady_oceniania/MFA-R1_1P-182_zasady_oceniania.pdf" },
  { slug: "2017-czerwiec", kind: "additional", formula: 2015, sheetUrl: "https://arkusze.pl/maturalne/fizyka-2017-czerwiec-matura-rozszerzona.pdf", answersUrl: "https://arkusze.pl/maturalne/fizyka-2017-czerwiec-matura-rozszerzona-odpowiedzi.pdf" },
  { slug: "2017-maj", kind: "main", formula: 2015, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2017/formula_od_2015/fizyka/MFA-R1_1P-172.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2017/formula_od_2015/zasady_oceniania/MFA-R1-N.pdf" },
  { slug: "2016-czerwiec", kind: "additional", formula: 2015, sheetUrl: "https://arkusze.pl/maturalne/fizyka-2016-czerwiec-matura-rozszerzona.pdf", answersUrl: "https://arkusze.pl/maturalne/fizyka-2016-czerwiec-matura-rozszerzona-odpowiedzi.pdf" },
  { slug: "2016-maj", kind: "main", formula: 2015, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2016/formula_od_2015/MFA-R1_1P-162.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2016/formula_od_2015/zasady_oceniania/MFA-R1-N.pdf" },
  { slug: "2015-czerwiec", kind: "additional", formula: 2015, sheetUrl: "https://arkusze.pl/maturalne/fizyka-2015-czerwiec-matura-rozszerzona.pdf", answersUrl: "https://arkusze.pl/maturalne/fizyka-2015-czerwiec-matura-rozszerzona-odpowiedzi.pdf" },
  { slug: "2015-maj", kind: "main", formula: 2015, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2015/formula_od_2015/MFA-R1_1P-152.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2015/formula_od_2015/odpowiedzi/MFA-R1-N.pdf" },
  { slug: "2014-grudzien", kind: "mock", formula: 2015, sheetUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/egzamin_probny_2015/fizyka_pr/A1Fizyka_PR_arkusz.pdf", answersUrl: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/egzamin_probny_2015/fizyka_pr/A1A2A3A4A7Fizyka_PR_model_odpowiedzi.pdf" },
];

// CKE's collection of sample tasks, not an exam
export const examGuideUrl =
  "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/Informatory/2024/Informator_EM2024_fizyka.pdf";

// Exam tasks solved on the channel. The link opens the official PDF on `page`.
export type SolvedTask = {
  exam: string; // slug of the exam, or "informator"
  task: string;
  page: number;
  youtubeId: string;
};

export const solvedTasks: SolvedTask[] = [
  { exam: "2025-maj", task: "2", page: 6, youtubeId: "4cTyG7IOJsE" },
  { exam: "2024-czerwiec", task: "2", page: 6, youtubeId: "sbiPdYHTkFE" },
  { exam: "2024-maj", task: "1", page: 4, youtubeId: "VL0ktZrZCaM" },
  { exam: "2024-maj", task: "2", page: 7, youtubeId: "sbiPdYHTkFE" },
  { exam: "2023-czerwiec", task: "2", page: 7, youtubeId: "qmllRemBauk" },
  { exam: "2023-maj", task: "1", page: 4, youtubeId: "RPp1po3lH2M" },
  { exam: "2023-maj", task: "3", page: 8, youtubeId: "1C7oP2eAJfA" },
  { exam: "2023-maj", task: "3", page: 8, youtubeId: "02SWAOP_8Lc" },
  { exam: "2022-grudzien", task: "1", page: 4, youtubeId: "1jgJNuaSyac" },
  { exam: "2022-czerwiec", task: "4", page: 7, youtubeId: "wGpHZm9qLR8" },
  { exam: "2022-czerwiec", task: "5", page: 8, youtubeId: "Olh1ZZVOPyw" },
  { exam: "2022-maj", task: "2", page: 4, youtubeId: "uRzwc-8qe28" },
  { exam: "2021-czerwiec", task: "1", page: 2, youtubeId: "kUNOSIuS_O8" },
  { exam: "2021-maj", task: "1", page: 2, youtubeId: "GUNk_yFQnpY" },
  { exam: "2021-marzec", task: "2", page: 4, youtubeId: "Jm1XXt3Nc9g" },
  { exam: "2020-lipiec", task: "1", page: 2, youtubeId: "RC1OYYi0ZlE" },
  { exam: "2020-czerwiec", task: "1", page: 2, youtubeId: "nmx9e6CnHWk" },
  { exam: "2020-kwiecien", task: "5", page: 6, youtubeId: "Olh1ZZVOPyw" },
  { exam: "informator", task: "1", page: 12, youtubeId: "ffps5y-09qY" },
  { exam: "informator", task: "2", page: 15, youtubeId: "rC9cmGRD3D8" },
  { exam: "informator", task: "4", page: 24, youtubeId: "4cTyG7IOJsE" },
];
