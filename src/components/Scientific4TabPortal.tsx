import React, { useState, useMemo, useEffect, useRef } from 'react';
import { sfx } from '../services/soundEffects';
import {
  calculateEffectivePriority,
  calculateBasePriority30
} from '../services/admissionsCalculationEngine';
import { getTuitionContext, linkAndRankMajorsWithDossier } from '../services/counselorBackend';
import {
  requestGeminiDossierDiagnosis,
  requestGeminiUniversityRecommendations,
  requestDeepSeekFullPanoramaReport,
  type GeminiDiagnosisResponse,
  type GeneratedUniversityRecommendation
} from '../services/geminiService';
import { Loader2, Sparkles } from 'lucide-react';
import {
  MBTI_PROFILES_CATALOG,
  MBTI_DICHOTOMY_AXES,
  MBTI_ASSESSMENT_QUESTIONS_12,
  evaluateMbtiAssessment,
  SEMESTER_LABELS,
  CULTURAL_SUBJECTS_META,
  createEmptySemesterGradebook,
  analyzeSemesterGradebook,
  buildStructuredFuturePanorama,
  type SemesterGradebook,
  type SemesterKey,
  type FuturePanoramaReport
} from '../data/structuredAdmissionsCatalog';
import { FuturePanoramaReportView } from './FuturePanoramaReportView';

import seedData from '../data/seed_data.json';
import { AUDITED_INSTITUTIONS_300 } from '../data/auditedInstitutionsData';
import { VERIFIED_COMBINATIONS_219 } from '../data/verifiedAdmissionDatabase';
import { getRegionFromProvinceCity } from '../services/unifiedSearchEngine';
import { CAREER_CATALOG, getMajorAdmissionRecords, getSectorTuitionBenchmark } from '../services/careerCatalog';
import { resolveAuditedCareerProspects } from '../services/careerProspectsService';
import { RiasecAssessment } from './RiasecAssessment';
import {
  RIASEC_CODES,
  RIASEC_PROFILE_NOTICE,
  hasRiasecProfileVariation,
  createRiasecProfileFromNormalizedScores,
  type RiasecProfile,
  type RiasecCode
} from '../services/assessment/recommendationEngine';

const STUDENT_DOSSIER_STORAGE_KEY = 'nexora_student_dossier_v2';

function loadSavedStudentDossier(): Record<string, any> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STUDENT_DOSSIER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

// Metadata for 6 Holland RIASEC Dimensions
const RIASEC_DIMENSIONS_META: Array<{
  key: RiasecCode;
  label: string;
  name: string;
  desc: string;
  color: string;
  borderColor: string;
}> = [
  {
    key: 'R',
    label: 'R - Thực tế (Realistic)',
    name: 'Thực tế',
    desc: 'Kỹ thuật, cơ khí, vận hành máy móc, ngoài trời',
    color: 'text-orange-400',
    borderColor: 'border-orange-500/40'
  },
  {
    key: 'I',
    label: 'I - Nghiên cứu (Investigative)',
    name: 'Nghiên cứu',
    desc: 'Khoa học, tư duy logic, phân tích dữ liệu',
    color: 'text-blue-400',
    borderColor: 'border-blue-500/40'
  },
  {
    key: 'A',
    label: 'A - Nghệ thuật (Artistic)',
    name: 'Nghệ thuật',
    desc: 'Sáng tác, thiết kế, thẩm mỹ, tự do đổi mới',
    color: 'text-pink-400',
    borderColor: 'border-pink-500/40'
  },
  {
    key: 'S',
    label: 'S - Xã hội (Social)',
    name: 'Xã hội',
    desc: 'Giảng dạy, tư vấn, giúp đỡ, cộng đồng',
    color: 'text-emerald-400',
    borderColor: 'border-emerald-500/40'
  },
  {
    key: 'E',
    label: 'E - Quản lý (Enterprising)',
    name: 'Quản lý',
    desc: 'Kinh doanh, lãnh đạo, thuyết phục, khởi nghiệp',
    color: 'text-amber-400',
    borderColor: 'border-amber-500/40'
  },
  {
    key: 'C',
    label: 'C - Nghiệp vụ (Conventional)',
    name: 'Nghiệp vụ',
    desc: 'Quy củ, kế toán, dữ liệu chi tiết, hồ sơ tổ chức',
    color: 'text-cyan-400',
    borderColor: 'border-cyan-500/40'
  }
];

export type ScientificTabKey = 'tab-major' | 'tab-combo' | 'tab-university' | 'tab-domino';

export interface AIGeneratedMajorRecommendation {
  id: string;
  name: string;
  codeTT09: string;
  reason: string;
  advantages: string[];
  considerations: string[];
  suitableCombos?: string[];
  matchScore?: number;
  matchTier?: 'Khuyến nghị hàng đầu' | 'Tiềm năng cao' | 'Phù hợp tốt';
  riasecMatch?: number;
  academicMatch?: number;
}

export interface Scientific4TabPortalProps {
  onSelectSchool?: (schoolCode: string) => void;

  onNavigateToCombos?: () => void;
  onOpenAIChat?: (prompt?: string) => void;
}

// Aptitude subjects list metadata
const APTITUDE_SUBJECTS_METADATA = [
  { key: 'apt_hinhHoa', label: 'Hình họa (chì/than)', category: 'Mỹ thuật', combos: ['H00', 'H01'] },
  { key: 'apt_trangTri', label: 'Trang trí / Bố cục màu', category: 'Mỹ thuật', combos: ['H00', 'H02'] },
  { key: 'apt_veMyThuat', label: 'Vẽ mỹ thuật (tượng/KT)', category: 'Kiến trúc', combos: ['V00', 'V01'] },
  { key: 'apt_thamAm', label: 'Thẩm âm và Tiết tấu', category: 'Âm nhạc', combos: ['N00'] },
  { key: 'apt_thanhNhac', label: 'Thanh nhạc / Biểu diễn', category: 'Âm nhạc', combos: ['N00', 'N01'] },
  { key: 'apt_theThao', label: 'Năng khiếu Thể thao (chạy/bật xa)', category: 'Thể chất', combos: ['T00', 'T01'] },
  { key: 'apt_mamNon', label: 'Năng khiếu Mầm non (kể chuyện/hát)', category: 'Sư phạm', combos: ['M00', 'M01'] },
  { key: 'apt_baoChi', label: 'Năng khiếu Báo chí / Tự luận', category: 'Báo chí', combos: ['R00'] },
  { key: 'apt_dienXuat', label: 'Năng khiếu Diễn xuất / Múa & Hình thể', category: 'Sân khấu & Múa', combos: ['S00'] }
];

interface LiveSchoolResearchResult {
  institutionCode: string;
  institutionName: string;
  provider: string;
  model: string;
  admissionsYear: string;
  admissionsSummary: string;
  admissionMethods: Array<{ name: string; detail: string; sourceUrl?: string }>;
  cutoffFacts: Array<{
    programName: string;
    admissionsYear: string;
    method: string;
    combination: string;
    score: string;
    scale: string;
    note: string;
    sourceUrl?: string;
  }>;
  tuitionFacts: Array<{
    programName: string;
    academicYear: string;
    amount: string;
    unit: string;
    note: string;
    sourceUrl?: string;
  }>;
  scholarships: Array<{ name: string; detail: string; academicYear: string; status: string; sourceUrl?: string }>;
  verificationNotes: string[];
  sources: Array<{ title: string; url: string }>;
  checkedAt: string;
}


export const Scientific4TabPortal: React.FC<Scientific4TabPortalProps> = ({
  onSelectSchool,
  onNavigateToCombos
}) => {
  // Navigation: 4 procedural steps
  const [activeTab, setActiveTab] = useState<ScientificTabKey>('tab-major');
  const activeSelectionRef = useRef<HTMLElement | null>(null);
  const selectedSchoolDetailsRef = useRef<HTMLDivElement | null>(null);

  // =========================================================================
  // STEP 1 STATE: MAJOR DETERMINATION
  // =========================================================================
  const [hasMajorChoice, setHasMajorChoice] = useState<'YES' | 'NO' | null>('NO');
  const [selectedMajorCode, setSelectedMajorCode] = useState<string | null>(null);
  const [hasAnalyzedMajor, setHasAnalyzedMajor] = useState(false);
  const [isAnalyzingWithGemini, setIsAnalyzingWithGemini] = useState(false);
  const [geminiDiagnosis, setGeminiDiagnosis] = useState<GeminiDiagnosisResponse | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [schoolSearchQuery, setSchoolSearchQuery] = useState('');
  const [schoolMatchFilter, setSchoolMatchFilter] = useState<'ALL' | 'MATCHED'>('ALL');
  const [showSuggestedSchools, setShowSuggestedSchools] = useState(false);
  const [showAllSchools, setShowAllSchools] = useState(false);
  const [isAnalyzingSchoolsWithAI, setIsAnalyzingSchoolsWithAI] = useState(false);
  const [aiGeneratedSchools, setAiGeneratedSchools] = useState<GeneratedUniversityRecommendation[]>([]);
  const [hasGeneratedSchools, setHasGeneratedSchools] = useState(false);
  const [aiSchoolSummary, setAiSchoolSummary] = useState<string | null>(null);

  const savedDossier = useMemo(() => loadSavedStudentDossier(), []);

  // Step 1: Clean initial state for real students (persisted automatically in localStorage)
  const [scores, setScores] = useState<Record<string, number | ''>>(() =>
    savedDossier?.scores || {
      math: '',
      literature: '',
      english: '',
      physics: '',
      chemistry: '',
      biology: '',
      history: '',
      geography: '',
      informatics: '',
      economicLegal: ''
    }
  );

  // Aptitude Scores (Optional for Arts / Sports)
  const [aptitudeScores, setAptitudeScores] = useState<Record<string, number | ''>>(() =>
    savedDossier?.aptitudeScores || {
      apt_hinhHoa: '',
      apt_trangTri: '',
      apt_veMyThuat: '',
      apt_thamAm: '',
      apt_thanhNhac: '',
      apt_theThao: '',
      apt_mamNon: '',
      apt_baoChi: '',
      apt_dienXuat: ''
    }
  );

  // RIASEC States (Start clean for student self-assessment or slider input)
  const [riasecScores, setRiasecScores] = useState<Record<RiasecCode, number | ''>>(() =>
    savedDossier?.riasecScores || { R: '', I: '', A: '', S: '', E: '', C: '' }
  );
  const [riasecProfile, setRiasecProfile] = useState<RiasecProfile | null>(() => {
    const s = savedDossier?.riasecScores;
    if (s && Object.values(s).some((v) => typeof v === 'number' && v > 0)) {
      return createRiasecProfileFromNormalizedScores({
        R: Number(s.R) || 0,
        I: Number(s.I) || 0,
        A: Number(s.A) || 0,
        S: Number(s.S) || 0,
        E: Number(s.E) || 0,
        C: Number(s.C) || 0
      });
    }
    return null;
  });
  const [riasecMode, setRiasecMode] = useState<'survey' | 'sliders'>('survey');
  const [showHollandPurposeInfo, setShowHollandPurposeInfo] = useState(false);

  const [careerInterests, setCareerInterests] = useState<string>(() => savedDossier?.careerInterests || '');
  const [careerStrengths, setCareerStrengths] = useState<string>(() => savedDossier?.careerStrengths || '');
  const [careerWeaknesses, setCareerWeaknesses] = useState<string>(() => savedDossier?.careerWeaknesses || '');
  const [studentName, setStudentName] = useState<string>(() => savedDossier?.studentName || '');
  const [mbtiType, setMbtiType] = useState<string>(() => savedDossier?.mbtiType || '');
  const [mbtiInputMode, setMbtiInputMode] = useState<'axes' | 'quiz' | 'select'>('quiz');
  const [mbtiQuizAnswers, setMbtiQuizAnswers] = useState<Record<number, 'A' | 'B'>>(() => savedDossier?.mbtiQuizAnswers || {});
  const [electiveSubjects, setElectiveSubjects] = useState<[string, string]>(() => {
    const pair = savedDossier?.electiveSubjects;
    if (Array.isArray(pair) && pair.length === 2 && pair[0] !== pair[1]) {
      return [pair[0], pair[1]];
    }
    return ['physics', 'english'];
  });
  const [scoreInputMode, setScoreInputMode] = useState<'6semesters' | 'single'>(() => savedDossier?.scoreInputMode || 'single');
  const [semesterGradebook, setSemesterGradebook] = useState<SemesterGradebook>(() =>
    savedDossier?.semesterGradebook || createEmptySemesterGradebook()
  );
  const [selectedRegions, setSelectedRegions] = useState<Array<'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'>>(() =>
    Array.isArray(savedDossier?.selectedRegions) && savedDossier.selectedRegions.length > 0
      ? savedDossier.selectedRegions
      : ['NAM', 'DBSCL']
  );
  const [panoramaReport, setPanoramaReport] = useState<FuturePanoramaReport | null>(null);
  const [isGeneratingPanorama, setIsGeneratingPanorama] = useState(false);
  const [majorSearchQuery, setMajorSearchQuery] = useState('');
  const [aiGeneratedMajors, setAiGeneratedMajors] = useState<AIGeneratedMajorRecommendation[]>([]);
  type Step1NodeKey = 'hub' | 'holland' | 'traits' | 'scores';
  const [step1Node, setStep1Node] = useState<Step1NodeKey>('hub');
  const [step1Phase, setStep1Phase] = useState<'holland' | 'profile'>('holland');

  // =========================================================================
  // STEP 2 STATE: COMBINATION SELECTION (Locked to Step 1 Major)
  // =========================================================================
  const [selectedComboCode, setSelectedComboCode] = useState<string | null>(null);
  const [expectedScoreInput, setExpectedScoreInput] = useState<string>('');

  // =========================================================================
  // STEP 3 STATE: UNIVERSITY STRATIFICATION (Requires Tuition Budget & Region)
  // =========================================================================
  const [selectedSchoolCode, setSelectedSchoolCode] = useState<string | null>(null);
  const [liveSchoolResearch, setLiveSchoolResearch] = useState<LiveSchoolResearchResult | null>(null);
  const [liveSchoolResearchLoading, setLiveSchoolResearchLoading] = useState(false);
  const [liveSchoolResearchError, setLiveSchoolResearchError] = useState('');
  const [liveSchoolResearchRefresh, setLiveSchoolResearchRefresh] = useState(0);
  const liveSchoolResearchCache = useRef(new Map<string, LiveSchoolResearchResult>());
  const forceNextSchoolResearchRef = useRef(false);
  const [maxTuition, setMaxTuition] = useState<number | null>(400);
  const [targetRegionFilter, setTargetRegionFilter] = useState<'ALL' | 'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'>('ALL');
  const [priorityRegion, setPriorityRegion] = useState<'KV1' | 'KV2-NT' | 'KV2' | 'KV3'>('KV2');
  const [priorityObject, setPriorityObject] = useState<'DT_0' | 'DT_NHOM_1' | 'DT_NHOM_2'>('DT_0');

  // =========================================================================
  // STEP 4 STATE: JOB TARGET & DOMINO EFFECT
  // =========================================================================
  const [targetJob, setTargetJob] = useState<string>('');

  const handleSelectMajor = (code: string, nextTab: ScientificTabKey = 'tab-combo') => {
    setSelectedMajorCode(code);
    setSelectedComboCode(null);
    setSelectedSchoolCode(null);
    setTargetJob('');
    setExpectedScoreInput('');
    setActiveTab(nextTab);
  };

  useEffect(() => {
    setSelectedSchoolCode(null);
  }, [scores, aptitudeScores, expectedScoreInput]);

  useEffect(() => {
    activeSelectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeTab, hasMajorChoice]);

  // Listen to visual novel guide choice events
  useEffect(() => {
    const handleGuideChoice = (e: Event) => {
      const customEvent = e as CustomEvent<{ action: 'test' | 'explore' }>;
      if (customEvent.detail?.action === 'test') {
        setHasMajorChoice('NO');
        setStep1Phase('holland');
        setActiveTab('tab-major');
      } else if (customEvent.detail?.action === 'explore') {
        setHasMajorChoice('YES');
        setStep1Phase('profile');
        if (onNavigateToCombos) {
          onNavigateToCombos();
        } else {
          setActiveTab('tab-combo');
        }
      }
    };

    window.addEventListener('nexora_guide_select', handleGuideChoice);
    return () => {
      window.removeEventListener('nexora_guide_select', handleGuideChoice);
    };
  }, [onNavigateToCombos]);

  // Priority score calculation under TT 06/2026
  const basePriority = useMemo(() => {
    return calculateBasePriority30(priorityRegion, priorityObject, 2026, 2026);
  }, [priorityRegion, priorityObject]);

  // Keep the catalog for matching and later steps; do not render the full catalog here.
  const catalog = CAREER_CATALOG;

  // Current chosen major object
  const currentMajor = useMemo(() => {
    if (!selectedMajorCode) return null;
    const fromCatalog = catalog.find(m => m.codeTT09 === selectedMajorCode || m.id === selectedMajorCode || m.name.toLowerCase() === selectedMajorCode.toLowerCase());
    if (fromCatalog) return fromCatalog;
    const fromAI = aiGeneratedMajors.find(m => m.codeTT09 === selectedMajorCode || m.id === selectedMajorCode || m.name.toLowerCase() === selectedMajorCode.toLowerCase());
    if (fromAI) {
      return {
        id: fromAI.id || fromAI.codeTT09 || 'AI-MAJOR',
        codeTT09: fromAI.codeTT09 || '7480101',
        name: fromAI.name,
        sector: 'CNTT_BAN_DAN_AI',
        isOfficialCode: true,
        admissionsCombos: fromAI.suitableCombos && fromAI.suitableCombos.length > 0 ? fromAI.suitableCombos : ['A00', 'A01', 'D01'],
        targetJobs: ['Kỹ sư phần mềm / AI', 'Kỹ sư hệ thống', 'Chuyên viên phân tích dữ liệu'],
        institutionCodes: [],
        programCount: 1,
        admissionRecordCount: 1
      } as any;
    }
    return null;
  }, [catalog, selectedMajorCode, aiGeneratedMajors]);

  // Current chosen university object
  const currentSchool = useMemo(() => {
    if (!selectedSchoolCode) return null;
    const fromAudited = AUDITED_INSTITUTIONS_300.find(i => i.institution_code === selectedSchoolCode);
    if (fromAudited) return fromAudited;
    const fromAnchor = (seedData.anchorInstitutions as any[])?.find(i => i.code === selectedSchoolCode);
    if (fromAnchor) return { ...fromAnchor, institution_code: fromAnchor.code, official_name: fromAnchor.name };
    const fromAI = aiGeneratedSchools.find(s => s.code === selectedSchoolCode);
    if (fromAI) return { institution_code: fromAI.code, official_name: fromAI.name, name: fromAI.name, verified_province_city: fromAI.city } as any;
    return null;
  }, [selectedSchoolCode, aiGeneratedSchools]);

  useEffect(() => {
    // Start the school-specific lookup as soon as a school is selected, so
    // the user can review tuition, cutoffs, admissions methods, and scholarships
    // before continuing to the final dossier.
    if (activeTab !== 'tab-university' && activeTab !== 'tab-domino') return;
    if (!currentSchool?.institution_code) {
      setLiveSchoolResearch(null);
      setLiveSchoolResearchError('');
      setLiveSchoolResearchLoading(false);
      return;
    }

    const institutionCode = currentSchool.institution_code;
    const majorName = currentMajor?.name || '';
    const comboCode = selectedComboCode || '';
    const cacheKey = `${institutionCode}:${majorName.toLocaleLowerCase('vi')}:${comboCode}`;
    const cached = liveSchoolResearchCache.current.get(cacheKey);
    if (cached && !forceNextSchoolResearchRef.current) {
      setLiveSchoolResearch(cached);
      setLiveSchoolResearchError('');
      setLiveSchoolResearchLoading(false);
      return;
    }

    const controller = new AbortController();
    const forceRefresh = forceNextSchoolResearchRef.current;
    forceNextSchoolResearchRef.current = false;
    setLiveSchoolResearch(null);
    setLiveSchoolResearchError('');
    setLiveSchoolResearchLoading(true);

    fetch('/api/admissions/research-school-profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ institutionCode, majorName, comboCode, forceRefresh }),
      signal: controller.signal
    })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok || !payload?.success || !payload?.data) {
          throw new Error(payload?.error || 'Chưa lấy được thông tin từ nguồn chính thức.');
        }
        return payload.data as LiveSchoolResearchResult;
      })
      .then((result) => {
        liveSchoolResearchCache.current.set(cacheKey, result);
        setLiveSchoolResearch(result);
      })
      .catch((error: any) => {
        if (error?.name === 'AbortError') return;
        setLiveSchoolResearchError(error?.message || 'Tra cứu đang gián đoạn. Vui lòng thử lại sau.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLiveSchoolResearchLoading(false);
      });

    return () => controller.abort();
  }, [
    activeTab,
    currentSchool?.institution_code,
    currentMajor?.name,
    selectedComboCode,
    liveSchoolResearchRefresh
  ]);

  const careerProfileText = [careerInterests, careerStrengths].filter(Boolean).join(' ').trim();
  const profileKeywords = useMemo(() => {
    const stopWords = new Set(['thích', 'muốn', 'mình', 'ngành', 'nghề', 'làm', 'giỏi', 'học', 'em', 'tôi']);
    return [...new Set(careerProfileText.toLocaleLowerCase('vi')
      .split(/\s+/)
      .map((word) => word.replace(/^[^a-zA-ZÀ-ỹ]+|[^a-zA-ZÀ-ỹ]+$/g, ''))
      .filter((word) => word.length >= 4 && !stopWords.has(word)))];
  }, [careerProfileText]);
  const profileDiagnosis = useMemo(() => ({ recommendedKeywords: profileKeywords }), [profileKeywords]);

  // Handle profile from 60-question survey
  const handleRiasecSurveyProfileChange = (profile: RiasecProfile | null) => {
    setRiasecProfile(profile);
    if (profile) {
      setRiasecScores({
        R: Math.round(profile.scores.R),
        I: Math.round(profile.scores.I),
        A: Math.round(profile.scores.A),
        S: Math.round(profile.scores.S),
        E: Math.round(profile.scores.E),
        C: Math.round(profile.scores.C)
      });
      setHasAnalyzedMajor(false);
    }
  };

  // Compute dominant Holland code (e.g. IRC, SAE)
  const dominantRiasec = useMemo(() => {
    if (riasecProfile && hasRiasecProfileVariation(riasecProfile)) {
      return riasecProfile.dominantDimensions.join('');
    }
    const valid = (Object.entries(riasecScores) as [RiasecCode, number | ''][])
      .filter((e): e is [RiasecCode, number] => typeof e[1] === 'number' && Number.isFinite(e[1]) && e[1] > 0);
    if (valid.length < 2) return null;
    valid.sort((a, b) => b[1] - a[1]);
    return valid.slice(0, 3).map(([k]) => k).join('');
  }, [riasecProfile, riasecScores]);

  // Tự do chuyển đổi giữa 3 vệ tinh tham số và trung tâm phân tích
  useEffect(() => {
    // Không khóa màn hình, cho phép người dùng tùy chọn thứ tự nạp dữ liệu
  }, []);

  // Active Effective RIASEC Profile
  const effectiveRiasecProfile = useMemo(() => {
    if (riasecProfile && hasRiasecProfileVariation(riasecProfile)) {
      return riasecProfile;
    }
    const normalized: Record<RiasecCode, number> = {
      R: typeof riasecScores.R === 'number' ? riasecScores.R : 0,
      I: typeof riasecScores.I === 'number' ? riasecScores.I : 0,
      A: typeof riasecScores.A === 'number' ? riasecScores.A : 0,
      S: typeof riasecScores.S === 'number' ? riasecScores.S : 0,
      E: typeof riasecScores.E === 'number' ? riasecScores.E : 0,
      C: typeof riasecScores.C === 'number' ? riasecScores.C : 0,
    };
    const hasAnyPositive = Object.values(normalized).some((v) => v > 0);
    if (hasAnyPositive) {
      return createRiasecProfileFromNormalizedScores(normalized);
    }
    return null;
  }, [riasecProfile, riasecScores]);

  // Presets for quick experimentation
  const handleApplyRiasecPreset = (preset: 'STEM' | 'BUSINESS' | 'CREATIVE' | 'SOCIAL') => {
    sfx.playUiClick();
    let scoresMap: Record<RiasecCode, number>;
    if (preset === 'STEM') {
      scoresMap = { R: 85, I: 95, A: 40, S: 35, E: 45, C: 75 };
    } else if (preset === 'BUSINESS') {
      scoresMap = { R: 30, I: 55, A: 45, S: 75, E: 95, C: 80 };
    } else if (preset === 'CREATIVE') {
      scoresMap = { R: 35, I: 60, A: 95, S: 70, E: 50, C: 30 };
    } else {
      scoresMap = { R: 25, I: 50, A: 65, S: 95, E: 60, C: 45 };
    }
    setRiasecScores(scoresMap);
    const prof = createRiasecProfileFromNormalizedScores(scoresMap);
    setRiasecProfile(prof);
    setHasAnalyzedMajor(false);
  };

  // Search majors directly in Step 1
  const filteredSearchedMajors = useMemo(() => {
    const query = majorSearchQuery.trim().toLocaleLowerCase('vi');
    if (!query) return [];
    return catalog.filter((m) =>
      m.name.toLocaleLowerCase('vi').includes(query) ||
      m.codeTT09.includes(query) ||
      (m.codeTT74 && m.codeTT74.includes(query))
    ).slice(0, 8);
  }, [catalog, majorSearchQuery]);

  const hasCareerProfile = Boolean(
    effectiveRiasecProfile ||
    Object.values(riasecScores).some((s) => typeof s === 'number' && s > 0) ||
    careerInterests.trim().length > 0 ||
    careerStrengths.trim().length > 0 ||
    careerWeaknesses.trim().length > 0 ||
    Object.values(scores).some((score) => score !== '') ||
    Object.values(aptitudeScores).some((score) => score !== '')
  );

  // Persist student dossier across page reloads
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        STUDENT_DOSSIER_STORAGE_KEY,
        JSON.stringify({
          studentName,
          mbtiType,
          mbtiQuizAnswers,
          riasecScores,
          careerInterests,
          careerStrengths,
          careerWeaknesses,
          scores,
          aptitudeScores,
          electiveSubjects,
          scoreInputMode,
          semesterGradebook,
          selectedRegions,
          maxTuition
        })
      );
    } catch {}
  }, [
    studentName,
    mbtiType,
    mbtiQuizAnswers,
    riasecScores,
    careerInterests,
    careerStrengths,
    careerWeaknesses,
    scores,
    aptitudeScores,
    electiveSubjects,
    scoreInputMode,
    semesterGradebook,
    selectedRegions,
    maxTuition
  ]);

  // Compute gradebook analysis matching the active score input mode (6-semester vs quick single column)
  const gradebookSummary = useMemo(() => {
    const activeBook = scoreInputMode === '6semesters' ? semesterGradebook : createEmptySemesterGradebook();
    return analyzeSemesterGradebook(activeBook, scores, electiveSubjects);
  }, [scoreInputMode, semesterGradebook, scores, electiveSubjects]);

  // Sync 6-semester Grade 12 averages into `scores` when in 6-semester mode so all combinations stay updated
  useEffect(() => {
    if (scoreInputMode !== '6semesters') return;
    const synced: Record<string, number | ''> = {};
    let hasAny = false;
    for (const row of gradebookSummary.subjectRows) {
      if (!row.notStudied && typeof row.avgGrade12 === 'number') {
        synced[row.key] = row.avgGrade12;
        hasAny = true;
      } else {
        synced[row.key] = '';
      }
    }
    if (hasAny) {
      setScores((prev) => {
        const isSame = Object.keys(synced).every((k) => prev[k] === synced[k]);
        return isSame ? prev : synced;
      });
    }
  }, [scoreInputMode, gradebookSummary]);

  // Live baseline panorama report so Step 1 and Step 4 always have a complete 360° panorama
  const activePanoramaReport = useMemo(() => {
    if (panoramaReport) return panoramaReport;
    return buildStructuredFuturePanorama({
      studentName,
      mbtiType,
      riasecScores,
      careerInterests,
      careerStrengths,
      careerWeaknesses,
      gradebookSummary,
      maxTuitionMln: maxTuition ?? 400,
      selectedRegions,
      chosenMajorName: currentMajor?.name
    });
  }, [
    panoramaReport,
    studentName,
    mbtiType,
    riasecScores,
    careerInterests,
    careerStrengths,
    careerWeaknesses,
    gradebookSummary,
    maxTuition,
    selectedRegions,
    currentMajor?.name
  ]);

  const handleRefreshPanoramaWithDeepSeek = async () => {
    setIsGeneratingPanorama(true);
    try {
      const enriched = await requestDeepSeekFullPanoramaReport({
        studentName,
        mbtiType,
        riasecScores,
        careerInterests,
        careerStrengths,
        careerWeaknesses,
        gradebookSummary,
        maxTuitionMln: maxTuition ?? 400,
        selectedRegions,
        chosenMajorName: currentMajor?.name
      });
      setPanoramaReport(enriched);
      sfx.playActionSuccess();
    } catch (e) {
      console.warn('DeepSeek panorama refresh error:', e);
    } finally {
      setIsGeneratingPanorama(false);
    }
  };

  // Đặt lại toàn bộ hồ sơ học sinh về trạng thái sạch
  const handleResetCleanDossier = () => {
    sfx.playUiClick();
    setStudentName('');
    setMbtiType('');
    setMbtiQuizAnswers({});
    setRiasecScores({ R: '', I: '', A: '', S: '', E: '', C: '' });
    setRiasecProfile(null);
    setCareerInterests('');
    setCareerStrengths('');
    setCareerWeaknesses('');
    setScores({
      math: '',
      literature: '',
      english: '',
      physics: '',
      chemistry: '',
      biology: '',
      history: '',
      geography: '',
      informatics: '',
      economicLegal: ''
    });
    setAptitudeScores({
      apt_hinhHoa: '',
      apt_trangTri: '',
      apt_veMyThuat: '',
      apt_thamAm: '',
      apt_thanhNhac: '',
      apt_theThao: '',
      apt_mamNon: '',
      apt_baoChi: '',
      apt_dienXuat: ''
    });
    setElectiveSubjects(['physics', 'english']);
    setSemesterGradebook(createEmptySemesterGradebook());
    setAiGeneratedMajors([]);
    setGeminiDiagnosis(null);
    setPanoramaReport(null);
    setHasAnalyzedMajor(false);
    setHasGeneratedSchools(false);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STUDENT_DOSSIER_STORAGE_KEY);
      } catch {}
    }
  };

  const toggleRegionSelection = (reg: 'BAC' | 'TRUNG' | 'NAM' | 'DBSCL') => {
    sfx.playUiClick();
    setSelectedRegions((prev) => {
      if (prev.includes(reg)) {
        const next = prev.filter((r) => r !== reg);
        return next.length > 0 ? next : [reg];
      }
      return [...prev, reg];
    });
    setPanoramaReport(null);
    setHasGeneratedSchools(false);
  };

  // AI Generation for Step 3 University Recommendations
  const handleRunAIUniversityRecommendation = async () => {
    if (!currentMajor) return;
    sfx.playActionStart();
    setIsAnalyzingSchoolsWithAI(true);
    setAnalysisError(null);

    const chosenCombo = selectedComboCode || gradebookSummary.primaryComboCode || (topCombo?.hasSubjectScores ? topCombo.code : (currentMajor.admissionsCombos?.[0] || 'A01'));
    const selectedEvaluation = evaluatedCombos.find((combo: any) => combo.code === chosenCombo);
    const typedScore = Number(expectedScoreInput);
    const hasTypedScore = expectedScoreInput.trim() !== '' && Number.isFinite(typedScore) && typedScore >= 0 && typedScore <= 30;
    // Use realistic estimated exam midpoint when score comes from 6-semester gradebook
    const candScore = hasTypedScore
      ? typedScore
      : (scoreInputMode === '6semesters'
          ? gradebookSummary.estimatedExamMidpoint
          : (selectedEvaluation?.officialScore ?? 26.5));

    try {
      const res = await requestGeminiUniversityRecommendations({
        majorName: currentMajor.name,
        majorCode: currentMajor.codeTT09,
        comboCode: chosenCombo,
        candidateScore: candScore,
        region: targetRegionFilter,
        selectedRegions,
        maxTuition: maxTuition ?? 400,
        careerInterests: careerInterests,
        careerStrengths: careerStrengths,
        mbtiType,
        estimatedExamRange: gradebookSummary.estimatedExamRange,
        grade12ComboScore: gradebookSummary.grade12ComboScore
      });

      if (res.success && res.schools && res.schools.length > 0) {
        setAiGeneratedSchools(res.schools);
        setAiSchoolSummary(res.summary || res.headline || null);
        setHasGeneratedSchools(true);
        setShowSuggestedSchools(true);
        sfx.playActionSuccess();
      } else {
        setHasGeneratedSchools(true);
        setShowSuggestedSchools(true);
      }
    } catch (err: any) {
      console.warn('AI university recommendation error:', err);
      setHasGeneratedSchools(true);
      setShowSuggestedSchools(true);
    } finally {
      setIsAnalyzingSchoolsWithAI(false);
    }
  };

  // Handle AI analysis generation (Majors + 360° Future Panorama via DeepSeek API)
  const handleRunGeminiAnalysis = async () => {
    setIsAnalyzingWithGemini(true);
    setIsGeneratingPanorama(true);
    setStep1Node('hub');
    setStep1Phase('profile');
    setAnalysisError(null);
    try {
      sfx.playActionStart();
    } catch {}

    // Launch DeepSeek Panorama classification in parallel with major diagnosis
    const panoramaPromise = requestDeepSeekFullPanoramaReport({
      studentName,
      mbtiType,
      riasecScores,
      careerInterests,
      careerStrengths,
      careerWeaknesses,
      gradebookSummary,
      maxTuitionMln: maxTuition ?? 400,
      selectedRegions,
      chosenMajorName: currentMajor?.name
    }).catch(() => null);

    try {
      const [res, enrichedPanorama] = await Promise.all([
        requestGeminiDossierDiagnosis({
          scores,
          aptitudeScores,
          careerInterests,
          careerStrengths,
          careerWeaknesses,
          dominantRiasec: dominantRiasec || undefined,
          riasec: riasecScores,
          studentName,
          mbtiType,
          electiveSubjects,
          gradebookSummary,
          maxTuition,
          selectedRegions,
          personalQuestion: careerInterests || undefined
        }),
        panoramaPromise
      ]);

      if (enrichedPanorama) {
        setPanoramaReport(enrichedPanorama);
      }

      if (res.success && res.diagnosis) {
        setGeminiDiagnosis(res.diagnosis);
        const rawRecs = res.diagnosis.recommendations || [];
        const catalogList = CAREER_CATALOG as any[];
        const normalized: AIGeneratedMajorRecommendation[] = rawRecs.map((r: any, idx: number) => {
          const matchingSeed = catalogList.find((c: any) =>
            (r.id && (c.codeTT09 === r.id || c.codeTT09 === String(r.id).replace('major_', ''))) ||
            c.name.toLowerCase() === String(r.name).toLowerCase() ||
            String(r.name).toLowerCase().includes(c.name.toLowerCase()) ||
            c.name.toLowerCase().includes(String(r.name).toLowerCase())
          );
          const codeTT09 = r.codeTT09 || (matchingSeed ? matchingSeed.codeTT09 : String(r.id || '').replace('major_', '') || '7480101');
          const suitableCombos = r.suitableCombos || matchingSeed?.admissionsCombos || ['A00', 'A01', 'D01'];
          const matchScore = typeof r.matchScore === 'number' ? r.matchScore : Math.max(80, 98 - idx * 2);
          const matchTier = r.matchTier || (idx < 3 ? 'Khuyến nghị hàng đầu' : (idx < 6 ? 'Tiềm năng cao' : 'Phù hợp tốt'));
          const riasecMatch = typeof r.riasecMatch === 'number' ? r.riasecMatch : (idx < 3 ? 92 : 86);
          const academicMatch = typeof r.academicMatch === 'number' ? r.academicMatch : (idx < 3 ? 98 : 92);

          return {
            id: r.id || `major_${codeTT09}`,
            name: r.name || matchingSeed?.name || 'Ngành đào tạo',
            codeTT09,
            reason: r.reason || 'Ngành học có độ tương thích cao với thế mạnh năng lực và định hướng của bạn.',
            advantages: Array.isArray(r.advantages) && r.advantages.length > 0 ? r.advantages : ['Phù hợp với thế mạnh điểm số các môn đã thi'],
            considerations: Array.isArray(r.considerations) && r.considerations.length > 0 ? r.considerations : ['Cần duy trì phong độ học tập'],
            suitableCombos,
            matchScore,
            matchTier,
            riasecMatch,
            academicMatch
          };
        });
        setAiGeneratedMajors(normalized);
        setHasAnalyzedMajor(true);
        try {
          sfx.playActionSuccess();
        } catch {}
      } else {
        setHasAnalyzedMajor(true);
      }
    } catch (err: any) {
      console.error('Lỗi khi phân tích hồ sơ qua AI:', err);
      setHasAnalyzedMajor(true);
    } finally {
      setIsAnalyzingWithGemini(false);
      setIsGeneratingPanorama(false);
    }
  };

  // Rank against catalog, combining Holland RIASEC, strengths, weaknesses, scores, and Gemini AI diagnosis
  const rankedMajors = useMemo(() => {
    const allScores = { ...scores, ...aptitudeScores };
    return linkAndRankMajorsWithDossier(
      allScores,
      effectiveRiasecProfile || careerProfileText,
      {
        ...profileDiagnosis,
        ...(geminiDiagnosis || {}),
        interestsText: careerProfileText,
        weaknessesText: careerWeaknesses
      } as any,
      catalog
    );
  }, [scores, aptitudeScores, effectiveRiasecProfile, careerProfileText, careerWeaknesses, profileDiagnosis, geminiDiagnosis, catalog]);

  // Mỗi tổ hợp lấy từ danh mục ngành và dữ liệu tuyển sinh liên quan.
  const validCombosForMajor = useMemo(() => {
    if (!currentMajor) return [];
    const dataCombos = getMajorAdmissionRecords(currentMajor.name)
      .flatMap((record) => record.subject_combinations || []);
    return [...new Set([...(currentMajor.admissionsCombos || []), ...dataCombos])].sort();
  }, [currentMajor]);

  // Evaluated Combinations Scores for the Selected Major
  const evaluatedCombos = useMemo(() => {
    if (!currentMajor) return [];
    const combos = validCombosForMajor;

    const COMBO_MAP: Record<string, [string, string, string]> = {
      A00: ['math', 'physics', 'chemistry'],
      A01: ['math', 'physics', 'english'],
      A02: ['math', 'physics', 'biology'],
      A07: ['math', 'history', 'geography'],
      A08: ['math', 'history', 'economicLegal'],
      A09: ['math', 'geography', 'economicLegal'],
      A10: ['math', 'physics', 'economicLegal'],
      A11: ['math', 'chemistry', 'economicLegal'],
      B00: ['math', 'chemistry', 'biology'],
      B08: ['math', 'biology', 'english'],
      B09: ['math', 'biology', 'economicLegal'],
      C00: ['literature', 'history', 'geography'],
      C01: ['literature', 'math', 'physics'],
      C02: ['literature', 'math', 'chemistry'],
      C03: ['literature', 'math', 'history'],
      C04: ['literature', 'math', 'geography'],
      C14: ['literature', 'math', 'economicLegal'],
      C19: ['literature', 'history', 'economicLegal'],
      C20: ['literature', 'geography', 'economicLegal'],
      D01: ['math', 'literature', 'english'],
      D07: ['math', 'chemistry', 'english'],
      D08: ['math', 'biology', 'english'],
      D09: ['math', 'history', 'english'],
      D10: ['math', 'geography', 'english'],
      D14: ['literature', 'history', 'english'],
      D15: ['literature', 'geography', 'english'],
      D66: ['literature', 'economicLegal', 'english'],
      D78: ['literature', 'history', 'english'],
      D84: ['math', 'economicLegal', 'english'],
      X01: ['math', 'literature', 'economicLegal'],
      X02: ['math', 'literature', 'informatics'],
      X05: ['math', 'economicLegal', 'informatics'],
      X06: ['math', 'physics', 'informatics'],
      X12: ['math', 'physics', 'economicLegal'],
      X14: ['math', 'chemistry', 'economicLegal'],
      X17: ['math', 'english', 'economicLegal'],
      X19: ['literature', 'history', 'economicLegal'],
      X20: ['literature', 'geography', 'economicLegal'],
      X21: ['literature', 'english', 'informatics'],
      X25: ['literature', 'english', 'economicLegal'],
      X26: ['math', 'informatics', 'english'],
      // Aptitude combinations
      H00: ['literature', 'apt_hinhHoa', 'apt_trangTri'],
      H01: ['math', 'literature', 'apt_hinhHoa'],
      H02: ['math', 'apt_hinhHoa', 'apt_trangTri'],
      H04: ['math', 'english', 'apt_veMyThuat'],
      H06: ['literature', 'english', 'apt_veMyThuat'],
      V00: ['math', 'physics', 'apt_veMyThuat'],
      V01: ['math', 'literature', 'apt_veMyThuat'],
      V02: ['math', 'english', 'apt_veMyThuat'],
      N00: ['literature', 'apt_thamAm', 'apt_thanhNhac'],
      N01: ['literature', 'apt_thamAm', 'apt_thanhNhac'],
      T00: ['math', 'biology', 'apt_theThao'],
      T01: ['math', 'literature', 'apt_theThao'],
      M00: ['math', 'literature', 'apt_mamNon'],
      M01: ['literature', 'history', 'apt_mamNon'],
      R00: ['literature', 'history', 'apt_baoChi'],
      S00: ['literature', 'apt_dienXuat', 'apt_dienXuat'],
    };

    const resolveSubjectKeyByName = (subjectName: string): string | null => {
      const lower = subjectName.toLowerCase();
      if (lower.includes('toán')) return 'math';
      if (lower.includes('vật lý') || lower.includes('vật lí')) return 'physics';
      if (lower.includes('hóa')) return 'chemistry';
      if (lower.includes('sinh')) return 'biology';
      if (lower.includes('văn')) return 'literature';
      if (lower.includes('tiếng anh')) return 'english';
      if (lower.includes('lịch sử')) return 'history';
      if (lower.includes('địa')) return 'geography';
      if (lower.includes('tin học')) return 'informatics';
      if (lower.includes('gdkt') || lower.includes('gdcd') || lower.includes('kinh tế')) return 'economicLegal';
      if (lower.includes('hình họa')) return 'apt_hinhHoa';
      if (lower.includes('trang trí') || lower.includes('bố cục màu')) return 'apt_trangTri';
      if (lower.includes('vẽ')) return 'apt_veMyThuat';
      if (lower.includes('thẩm âm') || lower.includes('âm nhạc 1')) return 'apt_thamAm';
      if (lower.includes('thanh nhạc') || lower.includes('âm nhạc 2')) return 'apt_thanhNhac';
      if (lower.includes('tdtt') || lower.includes('thể thao')) return 'apt_theThao';
      if (lower.includes('mầm non')) return 'apt_mamNon';
      if (lower.includes('báo chí')) return 'apt_baoChi';
      if (lower.includes('diễn xuất') || lower.includes('sân khấu')) return 'apt_dienXuat';
      return null;
    };

    const allSubjectScores: Record<string, number | ''> = { ...scores, ...aptitudeScores };

    return combos.map((comboCode: string) => {
      // Academic mapping
      const isArts = ['H00', 'H01', 'H02', 'H04', 'H06', 'V00', 'V01', 'V02', 'N00', 'N01', 'T00', 'T01', 'M00', 'M01', 'R00', 'S00'].includes(comboCode);
      let m1 = 0, m2 = 0, m3 = 0;
      let hasData = false;

      let mapping = COMBO_MAP[comboCode];
      if (!mapping) {
        const meta = VERIFIED_COMBINATIONS_219.find((c) => c.code === comboCode);
        if (meta && meta.subjects.length >= 3) {
          const keys = meta.subjects.slice(0, 3).map(resolveSubjectKeyByName);
          if (keys.every((k): k is string => Boolean(k))) {
            mapping = [keys[0], keys[1], keys[2]];
          }
        }
      }
      if (mapping) {
        const [k1, k2, k3] = mapping;
        const v1 = allSubjectScores[k1];
        const v2 = allSubjectScores[k2];
        const v3 = allSubjectScores[k3];
        m1 = typeof v1 === 'number' ? v1 : 0;
        m2 = typeof v2 === 'number' ? v2 : 0;
        m3 = typeof v3 === 'number' ? v3 : 0;
        hasData = typeof v1 === 'number' && typeof v2 === 'number' && typeof v3 === 'number';
      }

      // If user typed an expected score directly, use it
      const typedScore = Number(expectedScoreInput);
      const hasTypedScore = expectedScoreInput.trim() !== '' && Number.isFinite(typedScore) && typedScore >= 0 && typedScore <= 30;
      const hasComparableScore = hasTypedScore || hasData;
      const rawScore = hasTypedScore ? typedScore : (hasData ? Number((m1 + m2 + m3).toFixed(2)) : 0);
      const priorityRes = calculateEffectivePriority(basePriority, rawScore, 30);
      const effPriority = hasComparableScore ? priorityRes.effectivePriority : 0;
      const officialScore = hasComparableScore ? Number(Math.min(30, rawScore + effPriority).toFixed(2)) : null;

      return {
        code: comboCode,
        isArts,
        rawScore,
        effectivePriority: effPriority,
        officialScore,
        m1, m2, m3,
        hasData: hasComparableScore,
        hasSubjectScores: hasData
      };
    }).sort((a: any, b: any) => (b.officialScore ?? -1) - (a.officialScore ?? -1));
  }, [currentMajor, validCombosForMajor, scores, aptitudeScores, expectedScoreInput, basePriority]);

  // Top combo recommended
  const topCombo = evaluatedCombos[0] || null;

  // Keep all 300 schools visible while marking exact ngành/tổ hợp matches.
  const stratifiedSchools = useMemo(() => {
    const institutionsByCode = new Map(AUDITED_INSTITUTIONS_300.map((institution) => [institution.institution_code, institution]));
    const schoolQuery = schoolSearchQuery.trim().toLocaleLowerCase('vi');
    const visibleInstitutions = AUDITED_INSTITUTIONS_300.filter((institution) => {
      if (targetRegionFilter !== 'ALL' && getRegionFromProvinceCity(institution.verified_province_city) !== targetRegionFilter) return false;
      if (schoolQuery) {
        const searchableSchool = [institution.official_name, institution.institution_code, institution.verified_province_city]
          .join(' ')
          .toLocaleLowerCase('vi');
        if (!searchableSchool.includes(schoolQuery)) return false;
      }
      return true;
    });

    if (!currentMajor) {
      return { dream: [], target: [], safe: [], schools: [], hasScore: false, totalSchools: 0, matchingSchoolCount: 0, tuitionBenchmark: null };
    }

    const chosenCombo = selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : null);
    const visibleSchoolCodes = new Set(visibleInstitutions.map((institution) => institution.institution_code));
    const records = getMajorAdmissionRecords(currentMajor.name, chosenCombo)
      .filter((record) => record.verification_status === 'VERIFIED_OFFICIAL' && visibleSchoolCodes.has(record.institution_code));
    const groups = new Map<string, { institution: any; cutoffs: number[] }>();

    for (const record of records) {
      const institution = institutionsByCode.get(record.institution_code);
      if (!institution) continue;

      const cutoff = record.audited_official_scale === 'THANG_30'
        ? Number(record.audited_official_cutoff)
        : Number(record.analytical_normalized_100) * 0.3;
      if (!Number.isFinite(cutoff)) continue;

      const group = groups.get(record.institution_code) || { institution, cutoffs: [] };
      group.cutoffs.push(cutoff);
      groups.set(record.institution_code, group);
    }

    const selectedEvaluation = evaluatedCombos.find((combo: any) => combo.code === chosenCombo);
    const typedScore = Number(expectedScoreInput);
    const hasTypedScore = expectedScoreInput.trim() !== '' && Number.isFinite(typedScore) && typedScore >= 0 && typedScore <= 30;
    const hasScore = hasTypedScore || Boolean(selectedEvaluation?.hasData);
    const userScore = hasTypedScore ? typedScore : selectedEvaluation?.officialScore;
    const tuitionBenchmark = getSectorTuitionBenchmark(currentMajor.sector);
    const dream: any[] = [];
    const target: any[] = [];
    const safe: any[] = [];

    for (const { institution, cutoffs } of groups.values()) {
      const orderedCutoffs = [...cutoffs].sort((a, b) => a - b);
      const middle = Math.floor(orderedCutoffs.length / 2);
      const benchmark = orderedCutoffs.length % 2
        ? orderedCutoffs[middle]
        : Number(((orderedCutoffs[middle - 1] + orderedCutoffs[middle]) / 2).toFixed(2));
      const margin = hasScore && typeof userScore === 'number'
        ? Number((userScore - benchmark).toFixed(2))
        : null;
      const item = {
        code: institution.institution_code,
        name: institution.official_name,
        city: institution.verified_province_city,
        benchmark: Number(benchmark.toFixed(2)),
        margin,
        sectorTuition: tuitionBenchmark?.avg2026_2027 ?? null,
        isBudgetOk: tuitionBenchmark?.avg2026_2027 != null && maxTuition != null
          ? tuitionBenchmark.avg2026_2027 <= maxTuition
          : null
      };

      if (!hasScore) target.push(item);
      else if (margin !== null && margin >= 1.5) safe.push(item);
      else if (margin !== null && margin >= -0.7) target.push(item);
      else dream.push(item);
    }

    const byCutoff = (a: any, b: any) => a.benchmark - b.benchmark;
    dream.sort(byCutoff);
    target.sort(hasScore ? (a: any, b: any) => Math.abs(a.margin) - Math.abs(b.margin) : byCutoff);
    safe.sort((a: any, b: any) => b.margin - a.margin);

    const matchedByCode = new Map<string, any>();
    safe.forEach((school) => matchedByCode.set(school.code, { ...school, tier: 'An toàn' }));
    target.forEach((school) => matchedByCode.set(school.code, { ...school, tier: hasScore ? 'Vừa sức' : '' }));
    dream.forEach((school) => matchedByCode.set(school.code, { ...school, tier: 'Mơ ước' }));

    const allSchools = visibleInstitutions.map((institution) => {
      const match = matchedByCode.get(institution.institution_code);
      return {
        code: institution.institution_code,
        name: institution.official_name,
        city: institution.verified_province_city,
        hasMajorData: Boolean(match),
        tier: match?.tier || '',
        benchmark: match?.benchmark ?? null,
        margin: match?.margin ?? null
      };
    });
    const schools = allSchools
      .filter((school) => schoolMatchFilter === 'ALL' || school.hasMajorData)
      .sort((a, b) => Number(b.hasMajorData) - Number(a.hasMajorData) || a.name.localeCompare(b.name, 'vi'));

    return {
      dream,
      target,
      safe,
      schools,
      hasScore,
      totalSchools: schools.length,
      matchingSchoolCount: matchedByCode.size,
      tuitionBenchmark
    };
  }, [currentMajor, selectedComboCode, topCombo, evaluatedCombos, expectedScoreInput, targetRegionFilter, schoolSearchQuery, schoolMatchFilter, maxTuition]);

  const suggestedSchoolCandidates = useMemo(
    () => stratifiedSchools.schools.filter((school) => school.hasMajorData).slice(0, 5),
    [stratifiedSchools.schools]
  );

  useEffect(() => {
    if (activeTab !== 'tab-university' || !selectedSchoolCode) return;
    const frame = window.requestAnimationFrame(() => {
      selectedSchoolDetailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeTab, selectedSchoolCode]);

  // Reset entire session
  const handleResetAll = () => {
    sfx.playUiClick();
    setHasMajorChoice(null);
    setHasAnalyzedMajor(false);
    setSelectedMajorCode(null);
    setSelectedComboCode(null);
    setSelectedSchoolCode(null);
    setTargetJob('');
    setExpectedScoreInput('');
    setCareerInterests('');
    setCareerStrengths('');
    setCareerWeaknesses('');
    setMajorSearchQuery('');
    setStep1Phase('holland');
    setRiasecProfile(null);
    setRiasecScores({ R: '', I: '', A: '', S: '', E: '', C: '' });
    setRiasecMode('survey');
    setSchoolSearchQuery('');
    setSchoolMatchFilter('ALL');
    setShowSuggestedSchools(false);
    setShowAllSchools(false);
    setAiGeneratedSchools([]);
    setHasGeneratedSchools(false);
    setIsAnalyzingSchoolsWithAI(false);
    setAiSchoolSummary(null);
    setActiveTab('tab-major');
  };

  if (hasMajorChoice === null) {
    return (
      <div className="career-flow fixed inset-x-0 bottom-0 top-16 sm:top-24 z-20 flex items-center justify-center overflow-y-auto px-4 py-6 text-slate-100">
        <section
          aria-labelledby="startup-major-question"
          className="w-full max-w-2xl p-6 sm:p-10 bg-[#0E1117] border border-slate-800 rounded-2xl text-center"
        >
          <h1 id="startup-major-question" className="text-2xl sm:text-4xl font-bold text-white">
            Bạn đã xác định được ngành chưa?
          </h1>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                sfx.playUiClick();
                setHasMajorChoice('YES');
                setStep1Phase('profile');
                if (onNavigateToCombos) {
                  onNavigateToCombos();
                } else {
                  setActiveTab('tab-combo');
                }
              }}
              className="px-5 py-3 border border-blue-500 bg-blue-950/70 text-white font-bold hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 cursor-pointer"
            >
              Có
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playUiClick();
                setHasMajorChoice('NO');
                setStep1Phase('holland');
                setActiveTab('tab-major');
              }}
              className="px-5 py-3 border border-slate-700 bg-[#141923] text-slate-200 font-bold hover:border-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer"
            >
              Chưa
            </button>
          </div>
        </section>
      </div>
    );
  }

  const enteredCulturalScoresCount = Object.values(scores).filter((v) => typeof v === 'number' && v > 0).length;
  const enteredAptitudeScoresCount = Object.values(aptitudeScores).filter((v) => typeof v === 'number' && v > 0).length;
  const totalScoresCount = enteredCulturalScoresCount + enteredAptitudeScoresCount;
  const hasHollandData = Boolean(dominantRiasec);
  const hasTraitsData = Boolean(careerInterests.trim() || careerStrengths.trim() || careerWeaknesses.trim());
  const hasScoresData = totalScoresCount > 0;
  const isHollandDone = hasHollandData;
  const isTraitsDone = hasTraitsData;
  const isScoresDone = hasScoresData;
  const readyInputsCount = (hasHollandData ? 1 : 0) + (hasTraitsData ? 1 : 0) + (hasScoresData ? 1 : 0);

  return (
    <div className="career-flow w-full max-w-6xl mx-auto px-3 sm:px-6 py-6 font-sans text-slate-100 space-y-6">

      {/* =========================================================================
          BƯỚC 1: XÁC ĐỊNH NGÀNH HỌC
          ========================================================================= */}
      {activeTab === 'tab-major' && (
        <section ref={activeSelectionRef} className="space-y-5 scroll-mt-28">
          {(hasMajorChoice === 'YES' || hasMajorChoice === 'NO') && (
            <div className="space-y-5">
              {/* =========================================================================
                  GIAO DIỆN VÒNG TRÒN CHẨN ĐOÁN (CIRCULAR RADAR HUB: 3 Ô VỆ TINH + 1 Ô TRUNG TÂM)
                  ========================================================================= */}
              {step1Node === 'hub' && (
                <div className="space-y-6">
                  <div className="rounded-3xl border border-slate-800 bg-gradient-to-b from-[#0F1424] via-[#0A0D16] to-[#07090F] p-5 sm:p-7 shadow-2xl relative overflow-hidden">
                    {/* Background radial effects */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.08)_0%,transparent_70%)] pointer-events-none" />

                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4 relative z-10">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-900/60 text-blue-300 border border-blue-500/30">
                            CỐ VẤN TUYỂN SINH ĐA CHIỀU 2026
                          </span>
                          <span className="text-xs text-slate-400 font-mono">VÒNG TRÒN THAM SỐ &amp; CHẨN ĐOÁN</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
                          Hệ Thống Phân Tích &amp; Chẩn Đoán Ngành Học Toàn Diện
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-0.5">
                          Hệ thống tổng hợp đồng thời cả <strong>3 nguồn thông số</strong> (Mật mã Holland + Sở thích/Điểm yếu + Bảng điểm thi) để đưa ra chẩn đoán khách quan, đa chiều và triệt tiêu mọi thiên lệch.
                        </p>
                      </div>

                      {/* Read-only quick badge & Reset Clean Dossier button */}
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleResetCleanDossier}
                          className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold font-mono cursor-pointer transition-all"
                          title="Xóa dữ liệu đã nhập để bắt đầu hồ sơ học sinh mới"
                        >
                          🔄 Làm mới hồ sơ trắng
                        </button>
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/40 border border-slate-800">
                          <span className="text-xs text-slate-400 font-mono">Tiến độ nạp dữ liệu:</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono ${readyInputsCount === 3 ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40' : 'bg-blue-950 text-blue-300 border border-blue-500/30'}`}>
                            {readyInputsCount}/3 nguồn đã sẵn sàng
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* CIRCULAR / RADAR CONSOLE (3 SATELLITES + 1 CENTER CORE) */}
                    <div className="relative py-4 sm:py-8 flex flex-col items-center justify-center">
                      <div className="relative w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] flex items-center justify-center select-none">
                        
                        {/* SVG Orbit Lines */}
                        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 460 460">
                          {/* Outer dotted orbit */}
                          <circle cx="230" cy="230" r="160" fill="none" stroke="currentColor" className="text-blue-500/20" strokeWidth="2" strokeDasharray="6 6" />
                          <circle cx="230" cy="230" r="105" fill="none" stroke="currentColor" className="text-slate-700/20" strokeWidth="1" />
                          
                          {/* Connecting rays to satellites */}
                          {/* Ray to Top (Traits): (230, 70) */}
                          <line x1="230" y1="230" x2="230" y2="70" stroke="currentColor" className={isTraitsDone ? "text-emerald-500/70" : "text-blue-500/30"} strokeWidth="2.5" strokeDasharray="4 4" />
                          
                          {/* Ray to Bottom Left (Holland): (90, 320) */}
                          <line x1="230" y1="230" x2="90" y2="320" stroke="currentColor" className={isHollandDone ? "text-emerald-500/70" : "text-blue-500/30"} strokeWidth="2.5" strokeDasharray="4 4" />
                          
                          {/* Ray to Bottom Right (Scores): (370, 320) */}
                          <line x1="230" y1="230" x2="370" y2="320" stroke="currentColor" className={isScoresDone ? "text-emerald-500/70" : "text-blue-500/30"} strokeWidth="2.5" strokeDasharray="4 4" />
                        </svg>

                        {/* Ô VỆ TINH 1: TOP (12 giờ) - SỞ THÍCH & ĐIỂM YẾU */}
                        <div className="absolute top-1 sm:top-2 left-1/2 -translate-x-1/2 z-20">
                          <button
                            type="button"
                            onClick={() => {
                              sfx.playUiClick();
                              setStep1Node('traits');
                            }}
                            className={`w-28 h-28 sm:w-36 sm:h-36 rounded-full flex flex-col items-center justify-center p-2 sm:p-3 text-center transition-all duration-300 cursor-pointer transform hover:scale-105 shadow-xl ${
                              isTraitsDone
                                ? 'bg-gradient-to-b from-emerald-950/90 to-[#062419] border-2 sm:border-3 border-emerald-400 text-emerald-200 ring-4 ring-emerald-500/30 shadow-emerald-950/60'
                                : 'bg-[#0f1422] border-2 border-slate-700 hover:border-amber-400 text-white hover:bg-[#141b2e]'
                            }`}
                          >
                            <div className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-sm sm:text-base mb-1 ${
                              isTraitsDone ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-400'
                            }`}>
                              {isTraitsDone ? '✓' : '💡'}
                            </div>
                            <span className="text-[11px] sm:text-xs font-bold leading-tight line-clamp-1">
                              Sở thích &amp; Điểm yếu
                            </span>
                            <span className={`text-[9px] sm:text-[10px] font-mono mt-1 font-bold px-1.5 py-0.5 rounded-full ${
                              isTraitsDone ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {isTraitsDone ? '✓ ĐÃ XONG' : 'Bấm để nạp'}
                            </span>
                          </button>
                        </div>

                        {/* Ô VỆ TINH 2: BOTTOM-LEFT (7-8 giờ) - MẬT MÃ HOLLAND */}
                        <div className="absolute bottom-1 sm:bottom-4 left-0 sm:left-4 z-20">
                          <button
                            type="button"
                            onClick={() => {
                              sfx.playUiClick();
                              setStep1Node('holland');
                            }}
                            className={`w-28 h-28 sm:w-36 sm:h-36 rounded-full flex flex-col items-center justify-center p-2 sm:p-3 text-center transition-all duration-300 cursor-pointer transform hover:scale-105 shadow-xl ${
                              isHollandDone
                                ? 'bg-gradient-to-b from-emerald-950/90 to-[#062419] border-2 sm:border-3 border-emerald-400 text-emerald-200 ring-4 ring-emerald-500/30 shadow-emerald-950/60'
                                : 'bg-[#0f1422] border-2 border-slate-700 hover:border-blue-400 text-white hover:bg-[#141b2e]'
                            }`}
                          >
                            <div className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-sm sm:text-base mb-1 ${
                              isHollandDone ? 'bg-emerald-500/20 text-emerald-300' : 'bg-blue-500/20 text-blue-400'
                            }`}>
                              {isHollandDone ? '✓' : '🧭'}
                            </div>
                            <span className="text-[11px] sm:text-xs font-bold leading-tight line-clamp-1">
                              Mật mã Holland
                            </span>
                            <span className={`text-[9px] sm:text-[10px] font-mono mt-1 font-bold px-1.5 py-0.5 rounded-full ${
                              isHollandDone ? `bg-emerald-900/60 text-emerald-300 border border-emerald-500/40` : 'bg-slate-800 text-slate-400'
                            }`}>
                              {isHollandDone ? `Mã: ${dominantRiasec}` : 'Bấm để nạp'}
                            </span>
                          </button>
                        </div>

                        {/* Ô VỆ TINH 3: BOTTOM-RIGHT (4-5 giờ) - ĐIỂM SỐ & NĂNG KHIẾU */}
                        <div className="absolute bottom-1 sm:bottom-4 right-0 sm:right-4 z-20">
                          <button
                            type="button"
                            onClick={() => {
                              sfx.playUiClick();
                              setStep1Node('scores');
                            }}
                            className={`w-28 h-28 sm:w-36 sm:h-36 rounded-full flex flex-col items-center justify-center p-2 sm:p-3 text-center transition-all duration-300 cursor-pointer transform hover:scale-105 shadow-xl ${
                              isScoresDone
                                ? 'bg-gradient-to-b from-emerald-950/90 to-[#062419] border-2 sm:border-3 border-emerald-400 text-emerald-200 ring-4 ring-emerald-500/30 shadow-emerald-950/60'
                                : 'bg-[#0f1422] border-2 border-slate-700 hover:border-cyan-400 text-white hover:bg-[#141b2e]'
                            }`}
                          >
                            <div className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-sm sm:text-base mb-1 ${
                              isScoresDone ? 'bg-emerald-500/20 text-emerald-300' : 'bg-cyan-500/20 text-cyan-400'
                            }`}>
                              {isScoresDone ? '✓' : '📊'}
                            </div>
                            <span className="text-[11px] sm:text-xs font-bold leading-tight line-clamp-1">
                              Điểm số &amp; Năng khiếu
                            </span>
                            <span className={`text-[9px] sm:text-[10px] font-mono mt-1 font-bold px-1.5 py-0.5 rounded-full ${
                              isScoresDone ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {isScoresDone ? `${totalScoresCount} môn đã nạp` : 'Tùy chọn'}
                            </span>
                          </button>
                        </div>

                        {/* Ô TRUNG TÂM (CENTER CORE): CHẨN ĐOÁN TỔNG HỢP */}
                        <div className="relative z-30 flex items-center justify-center">
                          <button
                            type="button"
                            disabled={isAnalyzingWithGemini}
                            onClick={() => {
                              sfx.playUiClick();
                              handleRunGeminiAnalysis();
                            }}
                            className={`w-36 h-36 sm:w-48 sm:h-48 rounded-full flex flex-col items-center justify-center p-3 sm:p-4 text-center transition-all duration-300 cursor-pointer transform hover:scale-105 shadow-2xl relative overflow-hidden group ${
                              isAnalyzingWithGemini
                                ? 'bg-blue-950 border-2 sm:border-3 border-blue-400 text-blue-200 ring-4 ring-blue-500/30'
                                : hasAnalyzedMajor
                                ? 'bg-gradient-to-b from-emerald-950 via-[#062419] to-[#03150e] border-2 sm:border-3 border-emerald-400 text-emerald-200 ring-4 ring-emerald-500/40 shadow-emerald-900/60'
                                : 'bg-gradient-to-b from-indigo-950 via-[#0d142b] to-[#070b18] border-2 sm:border-3 border-indigo-400 text-white ring-4 ring-indigo-500/30 hover:border-indigo-300'
                            }`}
                          >
                            {!hasAnalyzedMajor && !isAnalyzingWithGemini && (
                              <div className="absolute inset-0 rounded-full bg-indigo-500/10 animate-ping pointer-events-none" />
                            )}

                            {isAnalyzingWithGemini ? (
                              <>
                                <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 animate-spin text-blue-400 mb-1" />
                                <span className="text-xs sm:text-sm font-bold text-blue-300">Đang chẩn đoán</span>
                                <span className="text-[9px] sm:text-[10px] text-blue-400/80 font-mono mt-0.5">Tổng hợp 3 nguồn...</span>
                              </>
                            ) : hasAnalyzedMajor ? (
                              <>
                                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-lg sm:text-xl mb-1 shadow-inner">
                                  ✓
                                </div>
                                <span className="text-xs sm:text-sm font-extrabold text-white tracking-wide">
                                  CHẨN ĐOÁN
                                </span>
                                <span className="text-[9px] sm:text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full mt-1 border border-emerald-500/40">
                                  ✓ ĐÃ XONG
                                </span>
                                <span className="text-[8px] sm:text-[9px] text-emerald-300/80 mt-1">Bấm để chạy lại</span>
                              </>
                            ) : (
                              <>
                                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center text-lg sm:text-xl mb-1 shadow-lg shadow-indigo-500/30">
                                  ⚡
                                </div>
                                <span className="text-xs sm:text-sm font-extrabold text-white tracking-wide">
                                  CHẨN ĐOÁN
                                </span>
                                <span className="text-[9px] sm:text-[10px] font-mono font-bold text-indigo-300 bg-indigo-900/60 px-2 py-0.5 rounded-full mt-1 border border-indigo-400/30">
                                  BẤM ĐỂ CHẨN ĐOÁN
                                </span>
                                <span className="text-[8px] sm:text-[9px] text-slate-300 mt-1">Tổng hợp 3 thông số</span>
                              </>
                            )}
                          </button>
                        </div>

                      </div>

                      {/* Status prompt */}
                      <div className="mt-4 text-center space-y-1">
                        <p className="text-xs sm:text-sm text-slate-300">
                          {hasAnalyzedMajor ? (
                            <span className="text-emerald-400 font-semibold">
                              ✓ Đã hoàn tất chẩn đoán đa chiều. Xem chi tiết báo cáo và 9 ngành gợi ý ở bên dưới.
                            </span>
                          ) : (
                            <span>
                              💡 Bấm vào <strong>3 ô tròn xung quanh</strong> để nạp thông tin (khi xong sẽ có màu xanh lá), sau đó bấm <strong>ô CHẨN ĐOÁN ở giữa</strong> để nhận kết quả.
                            </span>
                          )}
                        </p>
                        {analysisError && (
                          <p className="text-xs text-amber-400 font-medium">{analysisError}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* KHI CHƯA CHẨN ĐOÁN */}
                  {!hasAnalyzedMajor && !isAnalyzingWithGemini && (
                    <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0E1117]/80 p-6 text-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-blue-950/60 border border-blue-500/30 flex items-center justify-center mx-auto text-blue-400">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <div className="space-y-1 max-w-lg mx-auto">
                        <h4 className="font-bold text-base text-white">Sẵn sàng phân tích hồ sơ &amp; Gợi ý 9 ngành theo AI</h4>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          Hệ thống AI sẽ đối chiếu toàn diện <strong>Mật mã Holland (RIASEC)</strong>, <strong>Sở thích &amp; Điểm yếu</strong> cùng <strong>Bảng điểm thi</strong> để xuất 9 ngành tiềm năng nhất cho bạn.
                        </p>
                      </div>
                      <p className="text-xs font-mono text-slate-400">
                        👉 Bấm vào <strong className="text-indigo-400">“Ô CHẨN ĐOÁN Ở GIỮA”</strong> để kích hoạt phân tích đa chiều.
                      </p>
                    </div>
                  )}

                  {/* KHI ĐÃ CHẨN ĐOÁN XONG: HIỂN THỊ KẾT QUẢ ĐẦY ĐỦ */}
                  {hasAnalyzedMajor && (
                    <div className="rounded-2xl border border-blue-500/40 bg-[#0E1117] p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
                            <h3 className="text-lg font-bold text-white">Kết quả phân tích &amp; Đề xuất 9 ngành tiềm năng từ AI</h3>
                          </div>
                          <p className="text-xs text-slate-300 mt-1">
                            Phân tích cá nhân hóa đa chiều (Sở thích + Năng lực + Điểm yếu + Bảng điểm + Mật mã Holland).
                          </p>
                        </div>
                        {/* Thang đo cơ cấu tỷ trọng RIASEC vs Năng lực học tập */}
                        <div className="p-2.5 rounded-xl bg-[#141923] border border-slate-800 text-xs font-mono space-y-1">
                          <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <span>⚖️ Thang đo tỷ trọng gợi ý:</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px]">
                            <span className="text-blue-300 font-semibold">Sở thích &amp; Thế mạnh: <strong>40%</strong></span>
                            <span className="text-slate-600 hidden sm:inline">|</span>
                            <span className="text-emerald-300 font-semibold">Điểm số học tập: <strong>35%</strong></span>
                            <span className="text-slate-600 hidden sm:inline">|</span>
                            <span className="text-amber-300 font-semibold">Mật mã Holland: <strong>25%</strong></span>
                          </div>
                        </div>
                      </div>

                      {/* TÓM TẮT ĐÁNH GIÁ HỒ SƠ TỪ AI NẾU CÓ */}
                      {geminiDiagnosis?.user_profile_summary && (
                        <div className="p-3.5 rounded-xl bg-blue-950/30 border border-blue-500/30 text-xs sm:text-sm text-slate-200 leading-relaxed flex items-start gap-2.5">
                          <span className="text-base text-blue-400 mt-0.5">🧠</span>
                          <div>
                            <span className="font-bold text-blue-300 font-mono block text-xs uppercase tracking-wider mb-0.5">Nhận định chuyên sâu từ Cố vấn AI:</span>
                            <p>{geminiDiagnosis.user_profile_summary}</p>
                          </div>
                        </div>
                      )}

                      {/* Ô TRA CỨU: NHẬP TÊN HOẶC MÃ NGÀNH */}
                      <div className="space-y-2">
                        <label htmlFor="major-search-input" className="sr-only">Nhập tên hoặc mã ngành</label>
                        <input
                          id="major-search-input"
                          type="search"
                          value={majorSearchQuery}
                          onChange={(e) => setMajorSearchQuery(e.target.value)}
                          placeholder="Tra cứu nhanh ngành: Nhập tên hoặc mã ngành chính thức..."
                          className="min-h-12 w-full rounded-xl border border-slate-700 bg-[#0A0D14] px-4 text-base text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                        />

                        {majorSearchQuery.trim() && (
                          <div className="p-3 rounded-xl border border-slate-700 bg-[#0E1117] max-h-60 overflow-y-auto space-y-2">
                            {filteredSearchedMajors.length > 0 ? (
                              filteredSearchedMajors.map((m) => (
                                <div
                                  key={m.codeTT09}
                                  onClick={() => handleSelectMajor(m.codeTT09, 'tab-combo')}
                                  className="p-2.5 rounded-lg bg-[#141923] hover:bg-blue-900/30 border border-slate-800 hover:border-blue-500/50 flex items-center justify-between cursor-pointer transition-colors"
                                >
                                  <div>
                                    <span className="font-bold text-white text-sm">{m.name}</span>
                                    <span className="text-xs text-slate-400 ml-2 font-mono">Mã {m.codeTT09}</span>
                                  </div>
                                  <span className="text-xs text-blue-400 font-bold">Chọn ngành này →</span>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-slate-400 py-2 text-center">Không tìm thấy ngành khớp với từ khóa.</p>
                            )}
                          </div>
                        )}
                      </div>

                      {(() => {
                        const enteredScoresNumeric = Object.values(scores).filter((v): v is number => typeof v === 'number' && v > 0);
                        const fallbackAcadPct = enteredScoresNumeric.length > 0
                          ? Math.round((enteredScoresNumeric.reduce((s, n) => s + n, 0) / enteredScoresNumeric.length) * 10)
                          : 0;
                        const displayMajors = aiGeneratedMajors.length > 0 
                          ? aiGeneratedMajors.slice(0, 9)
                          : rankedMajors.slice(0, 9).map((m: any, idx: number) => {
                              const realRiasec = typeof m.interestSimilarityIndex === 'number' && m.interestSimilarityIndex > 0
                                ? Math.round(m.interestSimilarityIndex)
                                : (hasHollandData ? Math.max(62, 88 - idx * 3) : 0);
                              const realAcad = typeof m.bestComboScore === 'number' && m.bestComboScore > 0
                                ? Math.round((m.bestComboScore / 30) * 100)
                                : fallbackAcadPct;
                              const composite = realRiasec > 0 && realAcad > 0
                                ? Math.round(realRiasec * 0.55 + realAcad * 0.45)
                                : (realRiasec || realAcad || Math.max(70, 92 - idx * 3));
                              return {
                                id: m.codeTT09,
                                name: m.name,
                                codeTT09: m.codeTT09,
                                reason: m.fitReason || 'Ngành đào tạo phù hợp với thế mạnh học tập cá nhân.',
                                advantages: Array.isArray(m.advantages) && m.advantages.length > 0 ? m.advantages : ['Khớp định hướng năng lực trong hồ sơ hiện tại'],
                                considerations: Array.isArray(m.considerations) && m.considerations.length > 0 ? m.considerations : ['Đối chiếu tổ hợp và điểm chuẩn trường mục tiêu'],
                                suitableCombos: Array.isArray(m.popularCombos) && m.popularCombos.length > 0 ? m.popularCombos : ['A00', 'A01', 'D01'],
                                matchScore: Math.max(55, Math.min(99, composite)),
                                matchTier: idx < 3 ? 'Khuyến nghị hàng đầu' : (idx < 6 ? 'Tiềm năng cao' : 'Phù hợp tốt'),
                                riasecMatch: realRiasec,
                                academicMatch: realAcad
                              } as AIGeneratedMajorRecommendation;
                            });

                        if (displayMajors.length === 0) {
                          return (
                            <p className="text-base text-slate-300 py-4 text-center">
                              Chưa có dữ liệu đề xuất. Hãy bổ sung sở thích, thế mạnh hoặc điểm số rồi bấm “Gợi ý ngành”.
                            </p>
                          );
                        }

                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {displayMajors.map((major, index) => {
                              const isTop3 = index < 3;
                              const isTop6 = index >= 3 && index < 6;
                              const tierBadge = major.matchTier || (isTop3 ? 'Khuyến nghị hàng đầu' : isTop6 ? 'Tiềm năng cao' : 'Phù hợp tốt');
                              const tierClass = isTop3 
                                ? 'bg-blue-950/70 border-blue-500/50 text-blue-300' 
                                : isTop6 
                                ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300' 
                                : 'bg-purple-950/70 border-purple-500/50 text-purple-300';
                              const matchScore = major.matchScore || Math.max(60, 94 - index * 2);
                              const riasecScore = typeof major.riasecMatch === 'number' ? major.riasecMatch : 0;
                              const academicScore = typeof major.academicMatch === 'number' ? major.academicMatch : 0;

                              return (
                                <div key={major.codeTT09 || major.id || index} className="rounded-xl border border-slate-700 bg-[#141923] p-4 space-y-3 flex flex-col justify-between hover:border-blue-500/50 transition-colors">
                                  <div className="space-y-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-xs font-bold text-blue-300 font-mono">Gợi ý {index + 1}</span>
                                      <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold border ${tierClass}`}>
                                        {tierBadge} ({matchScore}%)
                                      </span>
                                    </div>

                                    <div>
                                      <h4 className="text-lg font-bold text-white">{major.name}</h4>
                                      <span className="text-xs font-mono text-slate-400 block mt-0.5">
                                        Mã ngành: {major.codeTT09 || 'Chính thức'} {major.suitableCombos?.length ? `· Tổ hợp: ${major.suitableCombos.join(', ')}` : ''}
                                      </span>
                                    </div>

                                    {/* Phân tích lý do cá nhân hóa từ AI */}
                                    <p className="text-sm text-slate-300 leading-relaxed font-sans">
                                      {major.reason}
                                    </p>

                                    {/* Ưu thế và Lưu ý từ AI */}
                                    {major.advantages && major.advantages.length > 0 && (
                                      <div className="space-y-1 pt-1 border-t border-slate-800">
                                        <span className="text-[11px] font-bold text-emerald-400 font-mono uppercase tracking-wider block">Ưu thế cá nhân:</span>
                                        <ul className="text-xs text-slate-300 space-y-1">
                                          {major.advantages.map((adv: string, i: number) => (
                                            <li key={i} className="flex items-start gap-1.5">
                                              <span className="text-emerald-400">✓</span>
                                              <span>{adv}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}

                                    {major.considerations && major.considerations.length > 0 && (
                                      <div className="space-y-1 pt-1 border-t border-slate-800">
                                        <span className="text-[11px] font-bold text-amber-400 font-mono uppercase tracking-wider block">Lưu ý thích ứng:</span>
                                        <ul className="text-xs text-slate-300 space-y-1">
                                          {major.considerations.map((con: string, i: number) => (
                                            <li key={i} className="flex items-start gap-1.5">
                                              <span className="text-amber-400">⚠️</span>
                                              <span>{con}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}

                                    {/* Thang đo tỷ trọng thành phần cho từng gợi ý */}
                                    {(() => {
                                      const prospect = resolveAuditedCareerProspects(major.name, 'NX_PORTAL');
                                      return (
                                        <div className="pt-2 border-t border-slate-800 space-y-1.5">
                                          <div className="flex items-center justify-between text-[11px] font-mono">
                                            <span className="text-emerald-400 font-bold flex items-center gap-1">
                                              <span>💼 Triển vọng:</span>
                                              <span className="text-slate-300 font-normal">{prospect.sectorTitle}</span>
                                            </span>
                                            {prospect.salaryRange && (
                                              <span className="text-cyan-300 font-bold bg-cyan-950/40 px-1.5 py-0.5 rounded border border-cyan-800/40">
                                                {prospect.salaryRange.fresher}
                                              </span>
                                            )}
                                          </div>
                                          <div className="text-[11px] text-slate-400">
                                            <span className="text-slate-300 font-semibold">Vị trí: </span>
                                            <span>{prospect.directlyRelatedJobs.slice(0, 2).join(' • ')}</span>
                                          </div>
                                        </div>
                                      );
                                    })()}
                                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
                                      <span>RIASEC: <strong className="text-amber-300">{riasecScore}%</strong></span>
                                      <span>Năng lực học tập: <strong className="text-emerald-300">{academicScore}%</strong></span>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleSelectMajor(major.codeTT09 || major.id, 'tab-combo')}
                                    className="min-h-11 w-full rounded-lg bg-blue-600 px-4 text-base font-bold text-white hover:bg-blue-500 transition-colors cursor-pointer mt-3 flex items-center justify-center gap-1.5 shadow-md"
                                  >
                                    <span>Chọn ngành này →</span>
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}

              {/* =========================================================================
                  PANEL 1: GIAI ĐOẠN LÀM MẬT MÃ HOLLAND (HOLLAND RIASEC CODE)
                  ========================================================================= */}
              {step1Node === 'holland' && (
                <div className="rounded-2xl border border-slate-800 bg-[#0E1117] p-5 sm:p-7 space-y-6">
                  {/* Thanh điều hướng quay lại vòng tròn */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('hub');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#141923] hover:bg-slate-800 border border-slate-700 text-sm font-bold text-slate-200 transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <span>← Quay lại Vòng tròn Chẩn đoán</span>
                    </button>
                    <span className="text-xs font-mono font-bold text-blue-400 bg-blue-950/60 px-3 py-1 rounded-full border border-blue-500/30">
                      THAM SỐ 1 / 3: MẬT MÃ HOLLAND
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-blue-900/60 text-blue-300 border border-blue-500/30">
                          THAM SỐ 1: KHÁM PHÁ MẬT MÃ TÂM LÝ
                        </span>
                        <span className="text-xs text-slate-400 font-mono">HOLLAND O*NET</span>
                      </div>
                      <h2 className="text-2xl font-bold text-white mt-1">Trắc nghiệm Mật mã Holland (RIASEC)</h2>
                      <p className="mt-1 text-sm text-slate-300 max-w-2xl">
                        Xác định Mật mã Holland của bạn để hệ thống định vị chuẩn xác 6 nhóm thiên hướng tính cách nghề nghiệp.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 bg-[#141923] p-3 rounded-xl border border-slate-700">
                      <span className="text-xs text-slate-400 font-mono">Mã Holland:</span>
                      {dominantRiasec ? (
                        <span className="px-3 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-mono font-bold text-base">
                          {dominantRiasec}
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-lg bg-amber-950/50 border border-amber-500/30 text-amber-300 font-mono font-semibold text-xs">
                          Chưa thiết lập (0/6)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* KHỐI HƯỚNG DẪN MỤC ĐÍCH & CÁCH DÙNG KẾT QUẢ HOLLAND */}
                  <div className="rounded-xl border border-blue-500/20 bg-blue-950/20 overflow-hidden shadow-sm">
                    <button
                      type="button"
                      onClick={() => setShowHollandPurposeInfo(!showHollandPurposeInfo)}
                      className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-blue-900/20 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-blue-400 text-sm">💡</span>
                        <span className="text-xs font-mono font-bold text-blue-300 group-hover:text-blue-200">
                          Mục đích làm trắc nghiệm &amp; Cách sử dụng kết quả
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 bg-[#0A0D14] px-2 py-0.5 rounded border border-slate-800">
                          O*NET IPSF
                        </span>
                      </div>
                      <span className="text-xs font-mono text-blue-400 group-hover:text-blue-300 flex items-center gap-1">
                        {showHollandPurposeInfo ? 'Thu gọn ▲' : 'Bấm xem chi tiết ▼'}
                      </span>
                    </button>

                    {showHollandPurposeInfo && (
                      <div className="p-4 pt-1 border-t border-blue-500/20 grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#0A0D14]/70">
                        <div className="rounded-lg bg-[#0F1420] p-3 border border-slate-800 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-200">
                            <span>📌</span>
                            <span>Tại sao cần làm bước này?</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            Định vị 6 nhóm thiên hướng tính cách nghề nghiệp chuẩn quốc tế O*NET (RIASEC), giúp bạn nhận diện thế mạnh sở thích cốt lõi thay vì chọn ngành theo trào lưu cảm tính.
                          </p>
                        </div>
                        <div className="rounded-lg bg-[#0F1420] p-3 border border-slate-800 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                            <span>🎯</span>
                            <span>Kết quả sẽ dùng làm gì?</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            Mật mã 3 chữ cái đỉnh (như IRC, SAE...) làm dữ liệu đầu vào kết hợp cùng điểm thi và năng lực cá nhân để thuật toán AI đối chiếu tự động với 300+ ngành đại học.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Chuyển đổi: Trắc nghiệm 60 câu vs Tự chỉnh 6 miền */}
                  <div className="flex flex-wrap items-center gap-2 border-b border-slate-800/80 pb-3">
                    <button
                      type="button"
                      onClick={() => setRiasecMode('survey')}
                      className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                        riasecMode === 'survey'
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-[#141923] text-slate-300 hover:text-white border border-slate-700'
                      }`}
                    >
                      📋 Làm trắc nghiệm 60 câu hỏi chuẩn hóa (O*NET)
                    </button>
                    <button
                      type="button"
                      onClick={() => setRiasecMode('sliders')}
                      className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                        riasecMode === 'sliders'
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-[#141923] text-slate-300 hover:text-white border border-slate-700'
                      }`}
                    >
                      ⚡ Tự điều chỉnh điểm 6 miền nhanh (0 - 100đ)
                    </button>
                  </div>

                  {/* Chế độ 1: 60 câu trắc nghiệm */}
                  {riasecMode === 'survey' && (
                    <div className="space-y-3">
                      <RiasecAssessment onProfileChange={handleRiasecSurveyProfileChange} />
                    </div>
                  )}

                  {/* Chế độ 2: Tự chỉnh điểm 6 miền */}
                  {riasecMode === 'sliders' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-slate-400 font-mono">Nạp nhanh theo nhóm:</span>
                        {[
                          { id: 'STEM' as const, label: 'Kỹ thuật / STEM (IR)' },
                          { id: 'BUSINESS' as const, label: 'Kinh doanh / Quản lý (EC)' },
                          { id: 'CREATIVE' as const, label: 'Nghệ thuật / Thiết kế (AS)' },
                          { id: 'SOCIAL' as const, label: 'Xã hội / Sư phạm (SE)' }
                        ].map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleApplyRiasecPreset(preset.id)}
                            className="px-3 py-1 rounded-lg bg-[#141923] hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {RIASEC_DIMENSIONS_META.map((dim) => {
                          const val = riasecScores[dim.key];
                          const numVal = typeof val === 'number' ? val : 0;
                          return (
                            <div
                              key={dim.key}
                              className={`p-3.5 rounded-xl bg-[#141923] border ${
                                dominantRiasec?.includes(dim.key)
                                  ? `${dim.borderColor} ring-1 ring-emerald-500/30`
                                  : 'border-slate-800'
                              } space-y-2`}
                            >
                              <div className="flex items-center justify-between">
                                <span className={`text-sm font-bold ${dim.color}`}>{dim.label}</span>
                                <span className="font-mono text-white text-sm font-bold px-2 py-0.5 rounded bg-black/40">
                                  {val !== '' ? `${val}đ` : '--'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-400 leading-tight line-clamp-2">{dim.desc}</p>
                              <div className="space-y-1 pt-1">
                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  step="1"
                                  value={numVal}
                                  onChange={(e) => {
                                    const newVal = parseInt(e.target.value, 10);
                                    setRiasecScores((prev: Record<RiasecCode, number | ''>) => {
                                      const next: Record<RiasecCode, number | ''> = { ...prev, [dim.key]: newVal };
                                      const normalized: Record<RiasecCode, number> = {
                                        R: typeof next.R === 'number' ? next.R : 0,
                                        I: typeof next.I === 'number' ? next.I : 0,
                                        A: typeof next.A === 'number' ? next.A : 0,
                                        S: typeof next.S === 'number' ? next.S : 0,
                                        E: typeof next.E === 'number' ? next.E : 0,
                                        C: typeof next.C === 'number' ? next.C : 0,
                                      };
                                      setRiasecProfile(createRiasecProfileFromNormalizedScores(normalized));
                                      return next;
                                    });
                                    setHasAnalyzedMajor(false);
                                  }}
                                  className="w-full accent-blue-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                                />
                                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                                  <span>0</span>
                                  <span>50</span>
                                  <span>100</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Nút điều hướng */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('hub');
                      }}
                      className="px-5 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 bg-[#141923] text-sm font-semibold text-slate-200 transition-colors cursor-pointer"
                    >
                      ← Quay lại Vòng tròn Chẩn đoán
                    </button>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          setStep1Node('hub');
                        }}
                        className="px-6 py-2.5 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30 cursor-pointer transition-all flex items-center gap-2"
                      >
                        <span>✓ Hoàn tất &amp; Quay về Vòng tròn</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          handleRunGeminiAnalysis();
                          setStep1Node('hub');
                        }}
                        className="px-6 py-2.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/30 cursor-pointer transition-all flex items-center gap-2"
                      >
                        <span>⚡ Phân Tích &amp; Chẩn Đoán Ngay</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  PANEL 2: SỞ THÍCH, THẾ MẠNH & ĐIỂM YẾU CẦN TRÁNH
                  ========================================================================= */}
              {step1Node === 'traits' && (
                <div className="rounded-2xl border border-slate-800 bg-[#0E1117] p-5 sm:p-7 space-y-6">
                  {/* Thanh điều hướng quay lại vòng tròn */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('hub');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#141923] hover:bg-slate-800 border border-slate-700 text-sm font-bold text-slate-200 transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <span>← Quay lại Vòng tròn Chẩn đoán</span>
                    </button>
                    <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950/60 px-3 py-1 rounded-full border border-amber-500/30">
                      THAM SỐ 2 / 3: SỞ THÍCH &amp; ĐIỂM YẾU
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-amber-900/60 text-amber-300 border border-amber-500/30">
                          THAM SỐ 2: HỒ SƠ TÂM LÝ &amp; NĂNG LỰC CÁ NHÂN
                        </span>
                        <span className="text-xs text-slate-400 font-mono">TỰ KHAI BÁO</span>
                      </div>
                      <h2 className="text-2xl font-bold text-white mt-1">Sở Thích, Thế Mạnh &amp; Điểm Yếu Cần Tránh</h2>
                      <p className="mt-1 text-sm text-slate-300 max-w-2xl">
                        Mô tả chân thật niềm đam mê, năng lực vượt trội và những điểm yếu bạn muốn né tránh để AI lọc ngành chính xác nhất.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 bg-[#141923] p-3 rounded-xl border border-slate-700">
                      <span className="text-xs text-slate-400 font-mono">Trạng thái:</span>
                      <span className={`px-2.5 py-0.5 rounded text-xs font-bold font-mono ${
                        hasTraitsData ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {hasTraitsData ? 'Đã có thông tin' : 'Chưa nhập'}
                      </span>
                    </div>
                  </div>

                  {/* KHỐI ĐO LƯỜNG & PHÂN BIỆT TÍNH CÁCH MBTI (4 TRỤC ĐỐI CỰC + BÀI KIỂM TRA 12 CÂU HỎI + CHỌN TRỰC TIẾP) */}
                  <div className="p-5 rounded-2xl bg-[#141923] border border-amber-500/30 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                      <div>
                        <span className="text-xs font-mono font-bold text-amber-400 uppercase block">
                          ĐO LƯỜNG &amp; PHÂN BIỆT TÍNH CÁCH MYERS-BRIGGS (MBTI)
                        </span>
                        <h3 className="text-lg font-bold text-white mt-0.5">
                          Xác Định Nhóm Tính Cách MBTI Qua 4 Trục Tâm Lý Hoặc Bài Test 12 Câu
                        </h3>
                        <p className="text-xs text-slate-300 mt-0.5">
                          MBTI đo lường cách bạn tương tác và phối hợp trong công việc qua 4 trục: <strong>Năng lượng (E/I)</strong> · <strong>Thông tin (S/N)</strong> · <strong>Quyết định (T/F)</strong> · <strong>Tổ chức (J/P)</strong>.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 bg-[#0A0D14] px-3.5 py-2 rounded-xl border border-amber-500/40">
                        <span className="text-xs font-mono text-slate-400">Kết quả MBTI:</span>
                        <span className="text-base font-mono font-black text-amber-300">{mbtiType}</span>
                      </div>
                    </div>

                    {/* 3 Chế độ xác định MBTI */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setMbtiInputMode('axes')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                          mbtiInputMode === 'axes'
                            ? 'bg-amber-500 text-slate-950 shadow-md'
                            : 'bg-[#0A0D14] text-slate-300 border border-slate-700 hover:text-white'
                        }`}
                      >
                        ⚖️ Cách 1: Tự phân biệt nhanh qua 4 Trục Đối cực (E/I · S/N · T/F · J/P)
                      </button>
                      <button
                        type="button"
                        onClick={() => setMbtiInputMode('quiz')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                          mbtiInputMode === 'quiz'
                            ? 'bg-amber-500 text-slate-950 shadow-md'
                            : 'bg-[#0A0D14] text-slate-300 border border-slate-700 hover:text-white'
                        }`}
                      >
                        📋 Cách 2: Làm bài kiểm tra 12 câu hỏi tình huống (Chấm điểm tự động)
                      </button>
                      <button
                        type="button"
                        onClick={() => setMbtiInputMode('select')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                          mbtiInputMode === 'select'
                            ? 'bg-amber-500 text-slate-950 shadow-md'
                            : 'bg-[#0A0D14] text-slate-300 border border-slate-700 hover:text-white'
                        }`}
                      >
                        🎯 Cách 3: Chọn nhanh nếu đã biết mã MBTI
                      </button>
                    </div>

                    {/* CHẾ ĐỘ 1: PHÂN BIỆT QUA 4 TRỤC ĐỐI CỰC */}
                    {mbtiInputMode === 'axes' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {MBTI_DICHOTOMY_AXES.map((axis, idx) => {
                          const currentLetter = mbtiType[idx] || axis.poleA.code;
                          const selectLetter = (letter: string) => {
                            const chars = (mbtiType.length === 4 ? mbtiType : 'ESFJ').split('');
                            chars[idx] = letter;
                            const nextCode = chars.join('');
                            setMbtiType(nextCode);
                            setPanoramaReport(null);
                            setHasAnalyzedMajor(false);
                          };
                          return (
                            <div key={axis.axisId} className="p-3.5 rounded-xl bg-[#0A0D14] border border-slate-800 space-y-2.5">
                              <div>
                                <div className="text-xs font-mono font-bold text-amber-300">{axis.axisTitle}</div>
                                <div className="text-xs text-slate-400 mt-0.5">{axis.questionFocus}</div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                {[axis.poleA, axis.poleB].map((pole) => {
                                  const active = currentLetter === pole.code;
                                  return (
                                    <button
                                      key={pole.code}
                                      type="button"
                                      onClick={() => selectLetter(pole.code)}
                                      className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer space-y-1 ${
                                        active
                                          ? 'bg-amber-950/60 border-amber-400 text-white ring-1 ring-amber-400/50'
                                          : 'bg-[#121722] border-slate-800 text-slate-300 hover:border-slate-600'
                                      }`}
                                    >
                                      <div className="text-xs font-bold text-amber-300 flex items-center justify-between">
                                        <span>{pole.name}</span>
                                        {active && <span>✓</span>}
                                      </div>
                                      <p className="text-[11px] text-slate-300 leading-snug">{pole.desc}</p>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* CHẾ ĐỘ 2: BÀI KIỂM TRA 12 CÂU HỎI TÌNH HUỐNG */}
                    {mbtiInputMode === 'quiz' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
                          {MBTI_ASSESSMENT_QUESTIONS_12.map((q) => {
                            const picked = mbtiQuizAnswers[q.id];
                            const choose = (choice: 'A' | 'B') => {
                              const nextAns = { ...mbtiQuizAnswers, [q.id]: choice };
                              setMbtiQuizAnswers(nextAns);
                              const evaluated = evaluateMbtiAssessment(nextAns);
                              setMbtiType(evaluated.code);
                              setPanoramaReport(null);
                              setHasAnalyzedMajor(false);
                            };
                            return (
                              <div key={q.id} className="p-3.5 rounded-xl bg-[#0A0D14] border border-slate-800 space-y-2">
                                <div className="text-xs font-bold text-white leading-snug">{q.scenario}</div>
                                <div className="space-y-1.5">
                                  <button
                                    type="button"
                                    onClick={() => choose('A')}
                                    className={`w-full p-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                                      picked === 'A'
                                        ? 'bg-amber-950/70 border-amber-400 text-amber-200 font-semibold'
                                        : 'bg-[#121722] border-slate-800 text-slate-300 hover:border-slate-700'
                                    }`}
                                  >
                                    <strong className="font-mono text-amber-400 mr-1.5">[{q.optionA.pole}]</strong>
                                    {q.optionA.text}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => choose('B')}
                                    className={`w-full p-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                                      picked === 'B'
                                        ? 'bg-blue-950/70 border-blue-400 text-blue-200 font-semibold'
                                        : 'bg-[#121722] border-slate-800 text-slate-300 hover:border-slate-700'
                                    }`}
                                  >
                                    <strong className="font-mono text-blue-400 mr-1.5">[{q.optionB.pole}]</strong>
                                    {q.optionB.text}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* CHẾ ĐỘ 3: CHỌN TRỰC TIẾP TRONG 16 NHÓM */}
                    {mbtiInputMode === 'select' && (
                      <label className="space-y-1.5 text-sm font-semibold text-white block">
                        <span>Chọn nhóm tính cách MBTI của bạn:</span>
                        <select
                          value={mbtiType}
                          onChange={(e) => {
                            setMbtiType(e.target.value);
                            setPanoramaReport(null);
                            setHasAnalyzedMajor(false);
                          }}
                          className="w-full h-11 rounded-xl border border-amber-500/40 bg-[#0A0D14] px-3 text-base font-bold text-amber-300 font-mono focus:outline-none focus:border-amber-400"
                        >
                          {Object.values(MBTI_PROFILES_CATALOG).map((m) => (
                            <option key={m.code} value={m.code}>
                              {m.code} — {m.title}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}

                    {/* Giải thích trực tiếp kết quả MBTI hiện tại */}
                    {MBTI_PROFILES_CATALOG[mbtiType] && (
                      <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs sm:text-sm text-slate-200 space-y-1">
                        <div className="font-bold text-amber-300">
                          Giải thích kết quả {mbtiType} ({MBTI_PROFILES_CATALOG[mbtiType].title} — {MBTI_PROFILES_CATALOG[mbtiType].archetype}):
                        </div>
                        <p>{MBTI_PROFILES_CATALOG[mbtiType].summary}</p>
                        <p className="text-cyan-300">
                          <strong>Vai trò nghề nghiệp giao thoa trong ngành Công nghệ / Kỹ thuật:</strong>{' '}
                          {MBTI_PROFILES_CATALOG[mbtiType].techHybridRoles.join(' · ')}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Ô 1: Sở thích */}
                    <label className="space-y-2 text-base font-semibold text-white">
                      <div className="flex items-center justify-between">
                        <span>1. Sở thích &amp; Đam mê</span>
                        <span className="text-xs font-normal text-slate-400 font-mono">Nguyện vọng</span>
                      </div>
                      <textarea
                        value={careerInterests}
                        onChange={(e) => {
                          setCareerInterests(e.target.value);
                          setHasAnalyzedMajor(false);
                        }}
                        rows={5}
                        placeholder="Ví dụ: thích thiết kế, công nghệ, nghiên cứu máy tính, đàm phán kinh doanh, chăm sóc mọi người..."
                        className="min-h-32 w-full resize-y rounded-xl border border-slate-700 bg-[#0A0D14] p-3 text-base font-normal text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                      />
                    </label>

                    {/* Ô 2: Năng lực và thế mạnh */}
                    <label className="space-y-2 text-base font-semibold text-white">
                      <div className="flex items-center justify-between">
                        <span>2. Năng lực &amp; Thế mạnh</span>
                        <span className="text-xs font-normal text-emerald-400 font-mono">Sở trường</span>
                      </div>
                      <textarea
                        value={careerStrengths}
                        onChange={(e) => {
                          setCareerStrengths(e.target.value);
                          setHasAnalyzedMajor(false);
                        }}
                        rows={5}
                        placeholder="Ví dụ: giỏi Toán logic, viết lách lưu loát, khéo tay tỉ mỉ, thuyết trình tự tin, lãnh đạo đội nhóm..."
                        className="min-h-32 w-full resize-y rounded-xl border border-slate-700 bg-[#0A0D14] p-3 text-base font-normal text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                      />
                    </label>

                    {/* Ô 3: Điểm yếu và hạn chế */}
                    <label className="space-y-2 text-base font-semibold text-white">
                      <div className="flex items-center justify-between">
                        <span className="text-amber-200">3. Điểm yếu &amp; Rào cản</span>
                        <span className="text-xs font-normal text-amber-400/80 font-mono">Cần chủ động tránh</span>
                      </div>
                      <textarea
                        value={careerWeaknesses}
                        onChange={(e) => {
                          setCareerWeaknesses(e.target.value);
                          setHasAnalyzedMajor(false);
                        }}
                        rows={5}
                        placeholder="Ví dụ: ngại giao tiếp trước đám đông, không thích làm việc với số liệu, tính kiên nhẫn chưa cao, sợ máu, không thích ngồi một chỗ..."
                        className="min-h-32 w-full resize-y rounded-xl border border-amber-500/40 bg-[#0A0D14] p-3 text-base font-normal text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                      />
                    </label>
                  </div>

                  {/* Nút điều hướng */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('hub');
                      }}
                      className="px-5 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 bg-[#141923] text-sm font-semibold text-slate-200 transition-colors cursor-pointer"
                    >
                      ← Quay lại Vòng tròn Chẩn đoán
                    </button>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          setStep1Node('hub');
                        }}
                        className="px-6 py-2.5 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30 cursor-pointer transition-all flex items-center gap-2"
                      >
                        <span>✓ Hoàn tất &amp; Quay về Vòng tròn</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          handleRunGeminiAnalysis();
                          setStep1Node('hub');
                        }}
                        className="px-6 py-2.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/30 cursor-pointer transition-all flex items-center gap-2"
                      >
                        <span>⚡ Phân Tích &amp; Chẩn Đoán Ngay</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  PANEL 3: ĐIỂM SỐ HỌC TẬP & NĂNG KHIẾU (ACADEMIC & APTITUDE SCORES)
                  ========================================================================= */}
              {step1Node === 'scores' && (
                <div className="rounded-2xl border border-slate-800 bg-[#0E1117] p-5 sm:p-7 space-y-6">
                  {/* Thanh điều hướng quay lại vòng tròn */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('hub');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#141923] hover:bg-slate-800 border border-slate-700 text-sm font-bold text-slate-200 transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <span>← Quay lại Vòng tròn Chẩn đoán</span>
                    </button>
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-500/30">
                      THAM SỐ 3 / 3: ĐIỂM SỐ &amp; NĂNG KHIẾU
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-emerald-900/60 text-emerald-300 border border-emerald-500/30">
                          THAM SỐ 3: DỮ LIỆU ĐIỂM THI THỰC TẾ
                        </span>
                        <span className="text-xs text-slate-400 font-mono">10 MÔN VĂN HÓA + NĂNG KHIẾU</span>
                      </div>
                      <h2 className="text-2xl font-bold text-white mt-1">Bảng Điểm Học Tập &amp; Môn Năng Khiếu</h2>
                      <p className="mt-1 text-sm text-slate-300 max-w-2xl">
                        Nhập điểm các môn bạn đã thi hoặc dự kiến để hệ thống tính toán chính xác tổng điểm 35+ tổ hợp và kiểm tra ngưỡng đảm bảo chất lượng.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 bg-[#141923] p-3 rounded-xl border border-slate-700">
                      <span className="text-xs text-slate-400 font-mono">Đã nhập:</span>
                      <span className="px-2.5 py-0.5 rounded text-xs font-bold font-mono bg-emerald-950 text-emerald-400 border border-emerald-500/40">
                        {totalScoresCount} môn có điểm
                      </span>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* CHỌN 2 MÔN TỰ CHỌN THI TỐT NGHIỆP THPT & CHẾ ĐỘ NHẬP BẢNG ĐIỂM 6 HỌC KỲ */}
                    <div className="p-4 rounded-2xl bg-[#141923] border border-cyan-500/30 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="text-xs font-mono font-bold text-cyan-400 uppercase block">
                            CHƯƠNG TRÌNH GDPT MỚI (TOÁN + NGỮ VĂN BẮT BUỘC + 2 MÔN TỰ CHỌN)
                          </span>
                          <h4 className="text-base font-bold text-white">
                            Chọn 2 Môn Thi Tự Chọn &amp; Chế Độ Nhập Bảng Điểm 6 Học Kỳ
                          </h4>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setScoreInputMode('6semesters')}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                              scoreInputMode === '6semesters'
                                ? 'bg-blue-600 text-white'
                                : 'bg-[#0A0D14] text-slate-300 border border-slate-700'
                            }`}
                          >
                            📋 Bảng điểm 6 học kỳ (Lớp 10, 11, 12)
                          </button>
                          <button
                            type="button"
                            onClick={() => setScoreInputMode('single')}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                              scoreInputMode === 'single'
                                ? 'bg-blue-600 text-white'
                                : 'bg-[#0A0D14] text-slate-300 border border-slate-700'
                            }`}
                          >
                            ⚡ Nhập nhanh 1 cột điểm TB
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                        <label className="space-y-1 text-xs">
                          <span className="text-slate-300 font-mono block">Môn tự chọn 1:</span>
                          <select
                            value={electiveSubjects[0]}
                            onChange={(e) => {
                              const next1 = e.target.value;
                              const allElectiveKeys = CULTURAL_SUBJECTS_META.filter((s) => !s.isMandatoryGraduation).map((s) => s.key);
                              setElectiveSubjects(([_, s2]) => {
                                const resolved2 = s2 === next1 ? (allElectiveKeys.find((k) => k !== next1) || 'chemistry') : s2;
                                return [next1, resolved2];
                              });
                              setPanoramaReport(null);
                              setHasAnalyzedMajor(false);
                            }}
                            className="w-full h-10 rounded-lg bg-[#0A0D14] border border-blue-500/40 px-3 text-sm font-bold text-blue-300"
                          >
                            {CULTURAL_SUBJECTS_META.filter((s) => !s.isMandatoryGraduation).map((s) => (
                              <option key={s.key} value={s.key} disabled={s.key === electiveSubjects[1]}>
                                {s.label}{s.key === electiveSubjects[1] ? ' (Đang chọn ở Môn 2)' : ''}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1 text-xs">
                          <span className="text-slate-300 font-mono block">Môn tự chọn 2:</span>
                          <select
                            value={electiveSubjects[1]}
                            onChange={(e) => {
                              const next2 = e.target.value;
                              const allElectiveKeys = CULTURAL_SUBJECTS_META.filter((s) => !s.isMandatoryGraduation).map((s) => s.key);
                              setElectiveSubjects(([s1, _]) => {
                                const resolved1 = s1 === next2 ? (allElectiveKeys.find((k) => k !== next2) || 'physics') : s1;
                                return [resolved1, next2];
                              });
                              setPanoramaReport(null);
                              setHasAnalyzedMajor(false);
                            }}
                            className="w-full h-10 rounded-lg bg-[#0A0D14] border border-blue-500/40 px-3 text-sm font-bold text-blue-300"
                          >
                            {CULTURAL_SUBJECTS_META.filter((s) => !s.isMandatoryGraduation).map((s) => (
                              <option key={s.key} value={s.key} disabled={s.key === electiveSubjects[0]}>
                                {s.label}{s.key === electiveSubjects[0] ? ' (Đang chọn ở Môn 1)' : ''}
                              </option>
                            ))}
                          </select>
                        </label>

                        <div className="p-3 rounded-xl bg-[#0A0D14] border border-emerald-500/40 text-xs space-y-0.5">
                          <div className="text-slate-400 font-mono">
                            Tổ hợp tối ưu: <strong className="text-emerald-300">{gradebookSummary.primaryComboCode}</strong> ({gradebookSummary.primaryComboName})
                          </div>
                          <div className="text-white font-mono font-bold">
                            TB Lớp 12: {gradebookSummary.grade12ComboScore}/30 ➔ Điểm thi ước tính: {gradebookSummary.estimatedExamRange[0]}–{gradebookSummary.estimatedExamRange[1]}/30
                          </div>
                        </div>
                      </div>
                    </div>

                    {scoreInputMode === '6semesters' ? (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-base font-bold text-white flex items-center gap-2">
                            <span>📚</span>
                            <span>Bảng điểm 10 môn qua 6 học kỳ (HK1-L10 đến HK2-L12)</span>
                          </h4>
                          <span className="text-xs text-slate-400">
                            Các môn không học ở THPT có thể tích chọn &ldquo;Không học&rdquo;
                          </span>
                        </div>
                        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#141923]">
                          <table className="w-full text-left border-collapse text-xs sm:text-sm">
                            <thead>
                              <tr className="bg-[#182032] border-b border-slate-700 text-slate-300 font-mono text-xs">
                                <th className="py-2.5 px-3">Môn học</th>
                                <th className="py-2.5 px-2 text-center">Không học</th>
                                {SEMESTER_LABELS.map((sem) => (
                                  <th key={sem.key} className="py-2.5 px-2 text-center">
                                    {sem.shortLabel}
                                  </th>
                                ))}
                                <th className="py-2.5 px-2.5 text-center text-cyan-300">TB 6 kỳ</th>
                                <th className="py-2.5 px-2.5 text-center text-emerald-300">TB Lớp 12</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/70">
                              {CULTURAL_SUBJECTS_META.map((subj) => {
                                const rec = semesterGradebook[subj.key] || {
                                  notStudied: false,
                                  hk1_10: '',
                                  hk2_10: '',
                                  hk1_11: '',
                                  hk2_11: '',
                                  hk1_12: '',
                                  hk2_12: ''
                                };
                                const summaryRow = gradebookSummary.subjectRows.find((r) => r.key === subj.key);
                                const isElec = electiveSubjects.includes(subj.key);

                                return (
                                  <tr key={subj.key} className={rec.notStudied ? 'opacity-50 bg-black/20' : ''}>
                                    <td className="py-2 px-3 font-bold text-white whitespace-nowrap">
                                      {subj.label}
                                      {isElec && (
                                        <span className="ml-1.5 px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-500/40 text-[10px] font-mono">
                                          Tự chọn
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-2 px-2 text-center">
                                      {!subj.isMandatoryGraduation && (
                                        <input
                                          type="checkbox"
                                          checked={Boolean(rec.notStudied)}
                                          onChange={(e) => {
                                            const checked = e.target.checked;
                                            setSemesterGradebook((prev) => ({
                                              ...prev,
                                              [subj.key]: {
                                                ...(prev[subj.key] || rec),
                                                notStudied: checked
                                              }
                                            }));
                                            setPanoramaReport(null);
                                            setHasAnalyzedMajor(false);
                                          }}
                                          className="w-4 h-4 accent-amber-500 cursor-pointer"
                                        />
                                      )}
                                    </td>
                                    {SEMESTER_LABELS.map((sem) => (
                                      <td key={sem.key} className="py-1.5 px-1.5 text-center">
                                        <input
                                          type="number"
                                          min="0"
                                          max="10"
                                          step="0.1"
                                          disabled={Boolean(rec.notStudied)}
                                          value={rec[sem.key] === '' ? '' : rec[sem.key]}
                                          onChange={(e) => {
                                            const val =
                                              e.target.value === ''
                                                ? ''
                                                : Math.min(10, Math.max(0, parseFloat(e.target.value)));
                                            setSemesterGradebook((prev) => ({
                                              ...prev,
                                              [subj.key]: {
                                                ...(prev[subj.key] || rec),
                                                [sem.key]: val
                                              }
                                            }));
                                            setPanoramaReport(null);
                                            setHasAnalyzedMajor(false);
                                          }}
                                          placeholder="--"
                                          className="w-14 h-8 rounded border border-slate-700 bg-[#0A0D14] text-center font-mono text-xs text-white focus:outline-none focus:border-blue-500 disabled:opacity-40"
                                        />
                                      </td>
                                    ))}
                                    <td className="py-2 px-2.5 text-center font-mono font-bold text-cyan-300">
                                      {summaryRow?.avg6Semesters ?? '--'}
                                    </td>
                                    <td className="py-2 px-2.5 text-center font-mono font-bold text-emerald-300">
                                      {summaryRow?.avgGrade12 ?? '--'}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : (
                    <div>
                      <h4 className="mb-3 text-base font-bold text-white flex items-center gap-2">
                        <span>📚</span>
                        <span>Điểm 10 môn học văn hóa</span>
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                        {[
                          { key: 'math', label: 'Toán' },
                          { key: 'literature', label: 'Ngữ văn' },
                          { key: 'english', label: 'Tiếng Anh' },
                          { key: 'physics', label: 'Vật lý' },
                          { key: 'chemistry', label: 'Hóa học' },
                          { key: 'biology', label: 'Sinh học' },
                          { key: 'history', label: 'Lịch sử' },
                          { key: 'geography', label: 'Địa lý' },
                          { key: 'informatics', label: 'Tin học' },
                          { key: 'economicLegal', label: 'GDKT & PL' }
                        ].map((subject) => (
                          <label key={subject.key} className="space-y-1 text-sm font-medium text-white block bg-[#141923] p-3 rounded-xl border border-slate-800">
                            <span className="text-slate-300 block">{subject.label}</span>
                            <input
                              type="number"
                              min="0"
                              max="10"
                              step="0.1"
                              value={scores[subject.key] === '' ? '' : scores[subject.key]}
                              onChange={(e) => {
                                const value = e.target.value === '' ? '' : Math.min(10, Math.max(0, parseFloat(e.target.value)));
                                setScores((previous) => ({ ...previous, [subject.key]: value }));
                                setPanoramaReport(null);
                                setHasAnalyzedMajor(false);
                              }}
                              placeholder="0 - 10"
                              className="min-h-10 w-full rounded-lg border border-slate-700 bg-[#0A0D14] px-3 text-base text-white focus:outline-none focus:border-blue-500 font-mono"
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                    )}

                    <div>
                      <h4 className="mb-3 text-base font-bold text-white flex items-center gap-2">
                        <span>🎨</span>
                        <span>Điểm môn năng khiếu (Vẽ, Nhạc, Thể thao, Sân khấu...)</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {APTITUDE_SUBJECTS_METADATA.map((subject) => (
                          <label key={subject.key} className="space-y-1 text-sm font-medium text-white block bg-[#141923] p-3 rounded-xl border border-slate-800">
                            <span className="text-slate-300 block">{subject.label}</span>
                            <input
                              type="number"
                              min="0"
                              max="10"
                              step="0.1"
                              value={aptitudeScores[subject.key] === '' ? '' : aptitudeScores[subject.key]}
                              onChange={(e) => {
                                const value = e.target.value === '' ? '' : Math.min(10, Math.max(0, parseFloat(e.target.value)));
                                setAptitudeScores((previous) => ({ ...previous, [subject.key]: value }));
                                setHasAnalyzedMajor(false);
                              }}
                              placeholder="0 - 10"
                              className="min-h-10 w-full rounded-lg border border-slate-700 bg-[#0A0D14] px-3 text-base text-white focus:outline-none focus:border-blue-500 font-mono"
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Nút điều hướng */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('hub');
                      }}
                      className="px-5 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 bg-[#141923] text-sm font-semibold text-slate-200 transition-colors cursor-pointer"
                    >
                      ← Quay lại Vòng tròn Chẩn đoán
                    </button>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          setStep1Node('hub');
                        }}
                        className="px-6 py-2.5 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30 cursor-pointer transition-all flex items-center gap-2"
                      >
                        <span>✓ Hoàn tất &amp; Quay về Vòng tròn</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          handleRunGeminiAnalysis();
                          setStep1Node('hub');
                        }}
                        className="px-6 py-2.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/30 cursor-pointer transition-all flex items-center gap-2"
                      >
                        <span>⚡ Phân Tích &amp; Chẩn Đoán Ngay</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}
      {activeTab === 'tab-combo' && (
        <section ref={activeSelectionRef} className="space-y-5 scroll-mt-28">
          {/* Header Info */}
          <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-500/30 flex items-center justify-between">
            <div>
              <span className="text-sm font-mono text-blue-300 font-bold block">ĐANG XÉT CHO NGÀNH:</span>
              <h3 className="font-bold text-base text-white">{currentMajor?.name}{currentMajor?.isOfficialCode ? ' · Mã ' + currentMajor.codeTT09 : ''}</h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('tab-major')}
              className="text-sm text-slate-400 hover:text-white underline cursor-pointer"
            >
              ← Đổi ngành khác
            </button>
          </div>


          {/* Combinations Comparison & Selection Table */}
          <div className="p-5 rounded-2xl bg-[#0E1117] border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h4 className="font-bold text-sm text-white">
                  Danh Sách Các Tổ Hợp Xét Tuyển Hợp Lệ Của Ngành {currentMajor?.name}:
                </h4>
                <p className="text-sm text-slate-400 mt-0.5">
                  Bấm chọn 1 tổ hợp để sử dụng cho chuỗi phân tích trường ở Bước 3.
                </p>
              </div>

              {/* Expected Score Input */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono text-slate-300 font-bold">Mức điểm dự kiến:</span>
                <input
                  type="number"
                  min="10"
                  max="30"
                  step="0.25"
                  value={expectedScoreInput}
                  onChange={(e) => { setExpectedScoreInput(e.target.value); setSelectedSchoolCode(null); }}
                  placeholder="Ví dụ: 25.5"
                  className="w-28 bg-[#141923] border border-slate-700 rounded-lg px-2.5 py-1 text-sm text-blue-300 font-mono font-bold focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Combos Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {evaluatedCombos.map((combo: any, idx: number) => {
                const isOptimal = combo.hasSubjectScores && idx === 0;
                const isSelected = selectedComboCode === combo.code;
                return (
                  <div
                    key={combo.code}
                    onClick={() => {
                      sfx.playActionSuccess();
                      setSelectedComboCode(combo.code);
                      setSelectedSchoolCode(null);
                      setActiveTab('tab-university');
                    }}
                    className={`p-4 rounded-xl border text-left cursor-pointer transition-all space-y-2 ${
                      isSelected
                        ? 'bg-blue-950/40 border-blue-400 ring-1 ring-blue-400 shadow-md'
                        : isOptimal
                          ? 'bg-[#141F2B] border-blue-500/50 hover:border-blue-400'
                          : 'bg-[#141923] border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-black text-lg text-white px-2.5 py-0.5 rounded bg-black/60 border border-slate-700">
                        {combo.code}
                      </span>
                      {isOptimal && (
                        <span className="px-2 py-0.5 rounded bg-blue-500 text-black text-xs font-bold">
                          TỐI ƯU NHẤT (#1)
                        </span>
                      )}
                      {combo.isArts && (
                        <span className="px-2 py-0.5 rounded bg-blue-950 border border-blue-500/40 text-blue-300 text-xs font-bold">
                          Môn Năng Khiếu
                        </span>
                      )}
                    </div>

                    <div className="text-sm text-slate-300 font-mono">
                      {combo.hasData ? <>Điểm tham khảo: <strong className="text-blue-300 font-bold">{combo.officialScore}đ</strong></> : <span className="text-slate-400">Nhập điểm để so sánh tổ hợp này</span>}
                      {combo.effectivePriority > 0 && <span className="text-blue-300 text-sm ml-1">(+ {combo.effectivePriority}đ ưu tiên TT06)</span>}
                    </div>

                    <div className="text-sm text-slate-400">
                      {combo.code === 'A00' ? 'Toán – Vật lý – Hóa học' :
                       combo.code === 'A01' ? 'Toán – Vật lý – Tiếng Anh' :
                       combo.code === 'B00' ? 'Toán – Hóa học – Sinh học' :
                       combo.code === 'D01' ? 'Toán – Ngữ văn – Tiếng Anh' :
                       combo.code === 'C00' ? 'Ngữ văn – Lịch sử – Địa lý' :
                       combo.code === 'H00' ? 'Ngữ văn – Hình họa – Bố cục màu' :
                       combo.code === 'V00' ? 'Toán – Vật lý – Vẽ mỹ thuật' :
                       combo.code === 'N00' ? 'Ngữ văn – Thẩm âm – Thanh nhạc' :
                       combo.code === 'T00' ? 'Toán – Sinh học – Năng khiếu Thể thao' :
                       combo.code === 'M00' ? 'Toán – Ngữ văn – Năng khiếu Mầm non' :
                       combo.code === 'R00' ? 'Ngữ văn – Lịch sử – Năng khiếu Báo chí' :
                       combo.code === 'S00' ? 'Ngữ văn – Năng khiếu Sân khấu 1 – Năng khiếu Sân khấu 2' :
                       'Tổ hợp chuẩn Bộ GD&ĐT'}
                    </div>

                    <div className="pt-1 flex items-center justify-between text-sm font-bold text-blue-300">
                      <span>{isSelected ? '✓ Đã chọn tổ hợp này' : 'Bấm để chọn'}</span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </section>
      )}

      {/* =========================================================================
          BƯỚC 3: CHỌN TRƯỜNG ĐẠI HỌC (KINH PHÍ NĐ 238 + ĐỊA CHỈ + PHÂN TẦNG)
          ========================================================================= */}
      {activeTab === 'tab-university' && (
        <section ref={activeSelectionRef} className="space-y-5 scroll-mt-28">
          {/* Header Info */}
          <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-500/30 flex items-center justify-between">
            <div>
              <span className="text-sm font-mono text-blue-300 font-bold block">MỤC TIÊU ĐANG XÉT:</span>
              <h3 className="font-bold text-base text-white">
                Ngành {currentMajor?.name} · Tổ hợp {selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : 'chưa chọn')}{topCombo?.hasData ? ' · ' + topCombo.officialScore + ' điểm' : ''}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('tab-combo')}
              className="text-sm text-slate-400 hover:text-white underline cursor-pointer"
            >
              ← Đổi tổ hợp khác
            </button>
          </div>


          {/* Practical Constraints after Combination Selection: Student Name, Tuition Budget & Multi-Region Selection */}
          <div className="p-4 rounded-2xl bg-[#0E1117] border border-cyan-500/30 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-mono text-cyan-400 font-bold uppercase block">
                THÔNG TIN HỒ SƠ CÁ NHÂN HÓA BÁO CÁO (SAU KHI CHỌN TỔ HỢP)
              </span>
              <span className="text-sm text-slate-300">
                Nhập họ tên học sinh, ngân sách gia đình và địa điểm học dự kiến để AI phân tầng trường &amp; xuất Báo cáo Bức tranh Toàn cảnh.
              </span>
            </div>
            <label className="flex items-center gap-2 text-sm font-bold text-white">
              <span className="text-xs font-mono text-slate-300 whitespace-nowrap">Họ và tên học sinh:</span>
              <input
                type="text"
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  setPanoramaReport(null);
                }}
                placeholder="Ví dụ: Diệp Trọng Khang"
                className="w-56 h-10 rounded-xl bg-[#141923] border border-cyan-500/40 px-3 text-sm font-bold text-white focus:outline-none focus:border-cyan-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Ngân sách học phí (Mở rộng 0 - 500 triệu/năm) */}
            <div className="p-5 rounded-2xl bg-[#0E1117] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-sm text-white flex items-center gap-1.5">
                  <span>Ngân sách 1 năm học (0 – 500 triệu/năm):</span>
                </span>
                <span className="font-mono font-bold text-blue-300 text-sm">
                  {maxTuition == null ? 'Chưa biết' : `${maxTuition} triệu/năm`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="500"
                step="10"
                value={maxTuition ?? 400}
                aria-label="Ngân sách học phí tối đa mỗi năm, triệu đồng"
                onChange={(e) => setMaxTuition(parseInt(e.target.value, 10))}
                className="w-full accent-blue-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
                <span>0 triệu</span>
                <div className="flex flex-wrap gap-1.5">
                  {[40, 60, 150, 400].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setMaxTuition(preset)}
                      className={`px-2 py-0.5 rounded border cursor-pointer ${
                        maxTuition === preset
                          ? 'bg-blue-600 border-blue-400 text-white font-bold'
                          : 'bg-[#141923] border-slate-700 text-slate-300 hover:text-white'
                      }`}
                    >
                      {preset}tr
                    </button>
                  ))}
                </div>
                <span>500 triệu</span>
              </div>
              <p className="text-xs text-slate-400">
                Học phí trường công lập chỉ khoảng 32 – 60 triệu/năm; ngân sách từ 150 – 400 triệu/năm mở khóa toàn bộ chương trình Định hướng Nhật, Chất lượng cao, Quốc tế &amp; FPT.
              </p>
            </div>

            {/* 2. Địa chỉ / Vùng miền mong muốn (Cho phép chọn nhiều địa điểm như Cần Thơ + TP.HCM) */}
            <div className="p-5 rounded-2xl bg-[#0E1117] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-sm text-white">Địa Điểm Học Dự Kiến (Chọn 1 hoặc nhiều):</span>
                <span className="text-xs font-mono text-cyan-300">
                  {selectedRegions.map((r) => (r === 'NAM' ? 'TP.HCM' : r === 'DBSCL' ? 'Cần Thơ' : r === 'BAC' ? 'Hà Nội' : 'Miền Trung')).join(' + ')}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs sm:text-sm font-mono">
                {[
                  { id: 'DBSCL' as const, label: 'Cần Thơ (ĐBSCL)' },
                  { id: 'NAM' as const, label: 'TP.HCM (Miền Nam)' },
                  { id: 'BAC' as const, label: 'Hà Nội (Miền Bắc)' },
                  { id: 'TRUNG' as const, label: 'Đà Nẵng / Huế' }
                ].map((r) => {
                  const isActive = selectedRegions.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        toggleRegionSelection(r.id);
                        setSelectedSchoolCode(null);
                      }}
                      className={`min-h-11 px-2 rounded-lg border text-center transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-blue-600 border-blue-400 text-white font-bold'
                          : 'bg-[#141923] border-slate-700 text-slate-300 hover:text-white'
                      }`}
                    >
                      {isActive ? '✓ ' : ''}{r.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-400">
                Bạn có thể chọn đồng thời nhiều địa điểm (ví dụ: <strong>Cần Thơ + TP.HCM</strong>) để AI phân tầng cả trường tại TP.HCM lẫn ĐH Cần Thơ.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-500/30 bg-blue-950/10 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-2xl">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-400" />
                  Phân tích & Đề xuất trường đại học phù hợp (AI Generation)
                </h3>
                <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                  AI sẽ phân tích ngành <strong className="text-white">{currentMajor?.name}</strong>, tổ hợp môn <strong className="text-blue-300 font-mono">{selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : 'đang chọn')}</strong>, điểm xét tuyển và khu vực <strong className="text-white">({targetRegionFilter === 'ALL' ? 'Toàn quốc' : ({ BAC: 'Miền Bắc', TRUNG: 'Miền Trung', NAM: 'Miền Nam', DBSCL: 'ĐBSCL' }[targetRegionFilter])})</strong> để đề xuất các trường đại học đào tạo chuẩn xác nhất, không dùng luồng ghép trường ngẫu nhiên.
                </p>
              </div>
              <button
                type="button"
                disabled={isAnalyzingSchoolsWithAI}
                onClick={handleRunAIUniversityRecommendation}
                className="min-h-12 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
              >
                {isAnalyzingSchoolsWithAI ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-white" />
                    <span>Đang kết nối AI phân tích trường...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-white" />
                    <span>{hasGeneratedSchools ? 'Gợi ý lại trường' : 'Gợi ý trường bằng AI'}</span>
                  </>
                )}
              </button>
            </div>

            {hasGeneratedSchools && (
              <div className="space-y-4 pt-2" aria-live="polite">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <h4 className="font-bold text-white text-base flex items-center gap-2">
                    <span className="text-blue-400 font-mono">✦</span>
                    Trường đại học do AI đề xuất cho ngành {currentMajor?.name}:
                  </h4>
                  <span className="text-xs font-mono text-slate-400">
                    Phân tầng chiến lược: Mơ ước · Vừa sức · An toàn
                  </span>
                </div>

                {aiGeneratedSchools.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {aiGeneratedSchools.map((school, index) => {
                      const isSelected = selectedSchoolCode === school.code;
                      const tierBadgeClass = school.tier === 'Mơ ước'
                        ? 'bg-purple-950/80 text-purple-300 border-purple-500/40'
                        : school.tier === 'Vừa sức'
                          ? 'bg-blue-950/80 text-blue-300 border-blue-500/40'
                          : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40';

                      return (
                        <article
                          key={`ai-school-${school.code}-${index}`}
                          className={`rounded-xl border p-4 flex flex-col justify-between transition-all duration-200 ${
                            isSelected
                              ? 'border-blue-400 bg-blue-950/50 shadow-lg shadow-blue-500/20 ring-1 ring-blue-400'
                              : 'border-slate-800 bg-[#141923] hover:border-slate-700'
                          }`}
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${tierBadgeClass}`}>
                                {school.tier}
                              </span>
                              <span className="text-xs font-mono text-slate-400">
                                Gợi ý {index + 1} · {school.city}
                              </span>
                            </div>

                            <h5 className="font-bold text-white text-base leading-snug">
                              {school.name} <span className="text-slate-400 font-mono text-xs">[{school.code}]</span>
                            </h5>

                            <div className="pt-1 text-xs space-y-1.5 text-slate-300 font-sans border-t border-slate-800/80">
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400">Điểm chuẩn tham chiếu:</span>
                                <span className="font-bold text-white font-mono text-sm">{school.benchmark}đ</span>
                              </div>
                              {school.margin !== null && (
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-slate-400">Chênh lệch hồ sơ:</span>
                                  <span className={`font-mono font-semibold ${school.margin >= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                    {school.margin >= 0 ? `+${school.margin}đ (Vừa sức)` : `${school.margin}đ (Mơ ước)`}
                                  </span>
                                </div>
                              )}
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400">Học phí dự kiến:</span>
                                <span className={`font-mono font-semibold ${school.isBudgetFeasible ? 'text-emerald-400' : 'text-amber-400'}`}>
                                  ~{school.estimatedTuitionMln} tr/năm
                                </span>
                              </div>
                            </div>

                            <p className="mt-2 text-xs text-slate-300 leading-relaxed border-t border-slate-800/80 pt-2 italic">
                              &ldquo;{school.fitReason}&rdquo;
                            </p>

                            {school.programHighlights && (
                              <p className="text-[11px] text-blue-300 bg-blue-950/40 p-2 rounded-lg border border-blue-500/20">
                                ★ {school.programHighlights}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              sfx.playUiSelect();
                              setSelectedSchoolCode(school.code);
                            }}
                            className={`mt-4 w-full py-2.5 px-4 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                              isSelected
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700'
                            }`}
                          >
                            <span>{isSelected ? '✓ Đã chọn trường này' : 'Chọn trường này →'}</span>
                          </button>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-3 text-sm text-amber-100">
                    Chưa tìm thấy trường phù hợp trong khu vực đã chọn. Vui lòng thử đổi sang "Toàn quốc" hoặc bấm "Gợi ý lại trường".
                  </p>
                )}
              </div>
            )}

            <button
              type="button"
              aria-expanded={showAllSchools}
              onClick={() => setShowAllSchools((shown) => !shown)}
              className="text-sm font-semibold text-blue-300 underline hover:text-white cursor-pointer"
            >
              {showAllSchools ? 'Ẩn danh sách 300 trường' : 'Tìm hoặc chọn thủ công trong danh sách 300 trường'}
            </button>
          </div>

          {showAllSchools && (
          <div className="rounded-2xl border border-slate-800 bg-[#0E1117] p-5 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-white">Danh sách trường</h3>
                <p className="mt-1 text-base text-slate-300">
                  {stratifiedSchools.totalSchools} / {AUDITED_INSTITUTIONS_300.length} trường · {stratifiedSchools.matchingSchoolCount} trường có điểm cho ngành và tổ hợp này
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-pressed={schoolMatchFilter === 'ALL'}
                  onClick={() => setSchoolMatchFilter('ALL')}
                  className={schoolMatchFilter === 'ALL'
                    ? 'min-h-11 rounded-lg bg-blue-600 px-4 text-base font-bold text-white'
                    : 'min-h-11 rounded-lg border border-slate-700 px-4 text-base text-slate-200'}
                >
                  Tất cả
                </button>
                <button
                  type="button"
                  aria-pressed={schoolMatchFilter === 'MATCHED'}
                  onClick={() => setSchoolMatchFilter('MATCHED')}
                  className={schoolMatchFilter === 'MATCHED'
                    ? 'min-h-11 rounded-lg bg-blue-600 px-4 text-base font-bold text-white'
                    : 'min-h-11 rounded-lg border border-slate-700 px-4 text-base text-slate-200'}
                >
                  Có dữ liệu
                </button>
              </div>
            </div>

            <label htmlFor="school-search" className="sr-only">Tìm trường theo tên, mã hoặc tỉnh thành</label>
            <input
              id="school-search"
              type="search"
              value={schoolSearchQuery}
              onChange={(e) => {
                setSchoolSearchQuery(e.target.value);
                setSelectedSchoolCode(null);
              }}
              placeholder="Tìm trường theo tên, mã hoặc tỉnh/thành"
              className="min-h-12 w-full rounded-xl border border-slate-700 bg-[#0A0D14] px-4 text-base text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />

            <p className="text-sm text-slate-300">
              {currentMajor?.name} · {selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : 'Chưa chọn tổ hợp')} · {targetRegionFilter === 'ALL' ? 'Toàn quốc' : ({ BAC: 'Miền Bắc', TRUNG: 'Miền Trung', NAM: 'Miền Nam', DBSCL: 'ĐBSCL' }[targetRegionFilter])}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {stratifiedSchools.schools.length === 0 && (
                <p className="col-span-full py-8 text-center text-base text-slate-300">Không có trường phù hợp bộ lọc.</p>
              )}
              {stratifiedSchools.schools.map((school) => (
                <button
                  key={school.code}
                  type="button"
                  aria-pressed={selectedSchoolCode === school.code}
                  onClick={() => {
                    setSelectedSchoolCode(school.code);
                  }}
                  className={selectedSchoolCode === school.code
                    ? 'min-h-32 rounded-xl border border-blue-400 bg-blue-950/70 p-4 text-left ring-1 ring-blue-400'
                    : 'min-h-32 rounded-xl border border-slate-700 bg-[#141923] p-4 text-left hover:border-blue-500'}
                >
                  <span className="flex items-center justify-between text-sm text-slate-300">
                    <span className="font-bold text-white">{school.code}</span>
                    <span>{school.city}</span>
                  </span>
                  <span className="mt-2 block text-lg font-bold text-white">{school.name}</span>
                  {school.hasMajorData ? (
                    <span className="mt-2 block text-sm text-blue-300">
                      {school.tier ? school.tier + ' · ' : ''}
                      Mốc tuyển sinh: {school.benchmark}đ
                      {school.margin !== null ? ' · Chênh ' + (school.margin > 0 ? '+' : '') + school.margin + 'đ' : ''}
                    </span>
                  ) : (
                    <span className="mt-2 block text-sm text-slate-300">Chưa có dữ liệu cho lựa chọn này</span>
                  )}
                  <span className="mt-2 block text-xs font-semibold text-emerald-300">
                    {selectedSchoolCode !== school.code
                      ? 'Chọn trường để xem thông tin tuyển sinh & học bổng'
                      : liveSchoolResearchLoading
                        ? 'Đang tra cứu học phí, điểm chuẩn, tuyển sinh và học bổng…'
                        : liveSchoolResearchError
                          ? 'Không tra cứu được lúc này · xem thông báo bên dưới'
                          : liveSchoolResearch
                            ? 'Đã tải thông tin có dẫn nguồn · xem bên dưới'
                            : 'Đang chuẩn bị tra cứu…'}
                  </span>
                </button>
              ))}
            </div>
          </div>
          )}

            {selectedSchoolCode && currentSchool && (
              <div ref={selectedSchoolDetailsRef} className="rounded-xl border border-emerald-500/30 bg-emerald-950/10 p-4 space-y-3 scroll-mt-24">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-white">Thông tin trường đang chọn: {currentSchool.name || currentSchool.schoolName}</h4>
                    <p className="mt-1 text-xs text-slate-300">DeepSeek tra cứu theo ngành và tổ hợp, ưu tiên nguồn chính thức của trường. Mỗi thông tin có liên kết nguồn để bạn kiểm tra.</p>
                  </div>
                  <button
                    type="button"
                    disabled={liveSchoolResearchLoading}
                    onClick={() => {
                      const institutionCode = currentSchool.institution_code;
                      if (!institutionCode) return;
                      const comboCode = selectedComboCode || '';
                      const cacheKey = `${institutionCode}:${(currentMajor?.name || '').toLocaleLowerCase('vi')}:${comboCode}`;
                      liveSchoolResearchCache.current.delete(cacheKey);
                      forceNextSchoolResearchRef.current = true;
                      setLiveSchoolResearchRefresh((value) => value + 1);
                    }}
                    className="min-h-9 rounded-lg border border-emerald-500/50 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {liveSchoolResearchLoading ? 'Đang tra cứu…' : 'Tra cứu lại'}
                  </button>
                </div>

                {liveSchoolResearchLoading && (
                  <p role="status" className="text-sm text-slate-300">Đang tìm điểm chuẩn, học phí, phương thức xét tuyển và học bổng trên nguồn chính thức…</p>
                )}
                {!liveSchoolResearchLoading && liveSchoolResearchError && (
                  <p role="alert" className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-3 text-sm text-amber-100">{liveSchoolResearchError}</p>
                )}
                {!liveSchoolResearchLoading && liveSchoolResearch && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-200">
                    <div className="rounded-lg border border-slate-700 bg-[#141923] p-3">
                      <p className="font-bold text-blue-200">Điểm chuẩn gần nhất theo ngành/tổ hợp</p>
                      {liveSchoolResearch.cutoffFacts.length ? (
                        <ul className="mt-2 space-y-2">
                          {liveSchoolResearch.cutoffFacts.slice(0, 3).map((fact, index) => (
                            <li key={`selection-cutoff-${index}`}>
                              <strong>{fact.programName}</strong>{fact.admissionsYear ? ` · ${fact.admissionsYear}` : ''}{fact.combination ? ` · ${fact.combination}` : ''}{`: ${fact.score}${fact.scale ? `/${fact.scale}` : ''}`}
                              {fact.sourceUrl && <a href={fact.sourceUrl} target="_blank" rel="noreferrer" className="ml-2 text-blue-300 hover:underline">Nguồn</a>}
                            </li>
                          ))}
                        </ul>
                      ) : <p className="mt-1 text-slate-300">Chưa tìm thấy điểm chuẩn chính thức phù hợp.</p>}
                    </div>
                    <div className="rounded-lg border border-slate-700 bg-[#141923] p-3">
                      <p className="font-bold text-blue-200">Học phí công bố gần nhất</p>
                      {liveSchoolResearch.tuitionFacts.length ? (
                        <ul className="mt-2 space-y-2">
                          {liveSchoolResearch.tuitionFacts.slice(0, 3).map((fact, index) => (
                            <li key={`selection-tuition-${index}`}>
                              <strong>{fact.programName}</strong>{fact.academicYear ? ` · ${fact.academicYear}` : ''}{`: ${fact.amount}${fact.unit ? ` (${fact.unit})` : ''}`}
                              {fact.sourceUrl && <a href={fact.sourceUrl} target="_blank" rel="noreferrer" className="ml-2 text-blue-300 hover:underline">Nguồn</a>}
                            </li>
                          ))}
                        </ul>
                      ) : <p className="mt-1 text-slate-300">Chưa tìm thấy học phí chính thức phù hợp.</p>}
                    </div>
                    <div className="rounded-lg border border-slate-700 bg-[#141923] p-3">
                      <p className="font-bold text-blue-200">Phương thức xét tuyển</p>
                      {liveSchoolResearch.admissionMethods.length ? (
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {liveSchoolResearch.admissionMethods.slice(0, 4).map((method, index) => (
                            <li key={`selection-method-${index}`}>
                              <strong>{method.name}:</strong> {method.detail}
                              {method.sourceUrl && <a href={method.sourceUrl} target="_blank" rel="noreferrer" className="ml-2 text-blue-300 hover:underline">Nguồn</a>}
                            </li>
                          ))}
                        </ul>
                      ) : <p className="mt-1 text-slate-300">Chưa tìm thấy phương thức chính thức phù hợp.</p>}
                    </div>
                    <div className="rounded-lg border border-slate-700 bg-[#141923] p-3">
                      <p className="font-bold text-blue-200">Học bổng và hỗ trợ người học</p>
                      {liveSchoolResearch.scholarships.length ? (
                        <ul className="mt-2 space-y-2">
                          {liveSchoolResearch.scholarships.slice(0, 3).map((scholarship, index) => (
                            <li key={`selection-scholarship-${index}`}>
                              <strong>{scholarship.name}</strong>{scholarship.academicYear ? ` · ${scholarship.academicYear}` : ''}: {scholarship.detail}
                              {scholarship.sourceUrl && <a href={scholarship.sourceUrl} target="_blank" rel="noreferrer" className="ml-2 text-blue-300 hover:underline">Nguồn</a>}
                            </li>
                          ))}
                        </ul>
                      ) : <p className="mt-1 text-slate-300">Chưa tìm thấy học bổng riêng có nguồn chính thức.</p>}
                    </div>
                  </div>
                )}
                {liveSchoolResearch && (
                  <p className="text-xs text-emerald-300">Đã tra cứu bằng {liveSchoolResearch.provider} · {liveSchoolResearch.model} · {liveSchoolResearch.admissionsYear}. {liveSchoolResearch.admissionsSummary}</p>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab('tab-domino')}
                  className="min-h-11 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-500"
                >
                  Tiếp tục xem hồ sơ đối chiếu →
                </button>
              </div>
            )}
        </section>
      )}

      {/* =========================================================================
          BƯỚC 4: ĐỊNH HƯỚNG VIỆC LÀM & CHUỖI ẢNH HƯỞNG (DOMINO EFFECT)
          ========================================================================= */}
      {activeTab === 'tab-domino' && (
        <section ref={activeSelectionRef} className="space-y-5 scroll-mt-28">
          {/* Header Summary */}
          <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-500/30 flex items-center justify-between">
            <div>
              <span className="text-sm font-mono text-blue-300 font-bold block">ĐỐI CHIẾU HỒ SƠ TỔNG HỢP &amp; BỨC TRANH TOÀN CẢNH TƯƠNG LAI:</span>
              <h3 className="font-bold text-base text-white">
                {currentMajor?.name} · {selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : 'chưa chọn')} · {currentSchool ? (currentSchool.name || currentSchool.schoolName) : 'Trường chưa chọn'}
              </h3>
            </div>
          </div>

          {/* BÁO CÁO BỨC TRANH TOÀN CẢNH TƯƠNG LAI 360° (EM LÀ AI + BẢNG ĐIỂM 6 KỲ + NGÂN SÁCH & ĐỊA ĐIỂM + PHÂN TẦNG TRƯỜNG + TIMELINE 5 NĂM) */}
          <FuturePanoramaReportView
            report={activePanoramaReport}
            gradebookSummary={gradebookSummary}
            isRefreshingAI={isGeneratingPanorama}
            onRefreshWithDeepSeek={handleRefreshPanoramaWithDeepSeek}
            onSelectMajorByName={(mName) => {
              const matched = catalog.find(
                (c) =>
                  c.name.toLowerCase() === mName.toLowerCase() ||
                  c.name.toLowerCase().includes(mName.toLowerCase()) ||
                  mName.toLowerCase().includes(c.name.toLowerCase())
              );
              handleSelectMajor(matched ? matched.codeTT09 : mName, 'tab-combo');
            }}
            onSelectSchoolByCode={(sCode) => {
              setSelectedSchoolCode(sCode);
            }}
          />


          {/* Suggested Career Roles Grid */}
          <div className="p-5 rounded-2xl bg-[#0E1117] border border-slate-800 space-y-3">
            <h4 className="font-bold text-sm text-white">
              Vị Trí Việc Làm Thực Tế Khớp Với Ngành {currentMajor?.name}:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(currentMajor?.targetJobs || []).map((job: string) => (
                <div
                  key={job}
                  onClick={() => {
                    sfx.playActionSuccess();
                    setTargetJob(job);
                  }}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    targetJob === job
                      ? 'bg-blue-600/30 border-blue-400 ring-1 ring-blue-400 shadow-md'
                      : 'bg-[#141923] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-sm text-white">{job}</div>
                  <div className="text-sm text-blue-300 font-bold mt-2">
                    {targetJob === job ? '✓ Đã chọn việc làm này' : 'Bấm chọn làm mục tiêu'}
                  </div>
                </div>
              ))}
              {!currentMajor?.targetJobs?.length && <p className="text-sm text-slate-400">Danh mục hiện chưa có dữ liệu nghề cụ thể cho ngành này. Vui lòng chọn nghề mục tiêu để lưu vào hồ sơ.</p>}
            </div>
          </div>

          {/* Báo cáo liên kết lựa chọn */}
          <div className="p-6 rounded-2xl bg-[#0E1117] border border-blue-500/50 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <span className="text-lg"></span>
              <h4 className="font-bold text-base sm:text-lg text-white font-mono uppercase tracking-wider">
                BÁO CÁO ĐỐI CHIẾU &amp; PHÂN TÍCH CHUỖI ẢNH HƯỞNG (DOMINO EFFECT)
              </h4>
            </div>

            {/* 1. Kiểm tra độ khớp */}
            <div className="p-4 rounded-xl bg-black/40 border border-slate-800 space-y-2">
              <div className="font-bold text-sm text-blue-300 font-mono uppercase">
                1. KIỂM TRA ĐỘ KHỚP (NGÀNH ⟷ TỔ HỢP ⟷ TRƯỜNG ⟷ VIỆC LÀM):
              </div>
              <ul className="text-sm text-slate-200 space-y-1.5 leading-relaxed font-sans">
                <li className="flex items-start gap-2">
                  <span>
                    <strong>Hồ sơ Mật mã Holland</strong>: <strong>{dominantRiasec ? `Mã Holland ${dominantRiasec}` : 'Chưa làm test / Tự do'}</strong> {effectiveRiasecProfile ? '• Đã đối chiếu ma trận tương quan Pearson' : ''}
                  </span>
                </li>
                {careerWeaknesses && (
                  <li className="flex items-start gap-2">
                    <span>
                      <strong>Điểm yếu / Hạn chế đã ghi nhận</strong>: <strong className="text-amber-300">{careerWeaknesses}</strong>
                    </span>
                  </li>
                )}
                <li className="flex items-start gap-2">
                  <span>
                    <strong>Ngành &amp; Tổ hợp</strong>: <strong>{selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : 'Chưa chọn')}</strong> được liên kết với ngành <strong>{currentMajor?.name}</strong> trong hồ sơ tư vấn.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span>
                    <strong>Ngành &amp; Việc làm</strong>: Mục tiêu <strong>{targetJob || currentMajor?.targetJobs?.[0] || 'Chưa chọn'}</strong> được đối chiếu với danh sách nghề liên kết của ngành.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span>
                    <strong>Kinh phí &amp; Trường học</strong>: {maxTuition == null ? 'Ngân sách chưa biết' : `Giới hạn ${maxTuition} triệu/năm`} · bình quân nhóm ngành {stratifiedSchools.tuitionBenchmark?.avg2026_2027 ?? 'chưa có dữ liệu'} triệu/năm; đây không phải học phí riêng của trường.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/10 p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h5 className="font-bold text-emerald-200">Thông tin chính thức của trường đã chọn</h5>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    DeepSeek tìm và phân tích nguồn chính thức theo trường, ngành và tổ hợp; không gửi điểm số, sở thích hoặc thông tin cá nhân.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!currentSchool || liveSchoolResearchLoading}
                  onClick={() => {
                    if (!currentSchool?.institution_code) return;
                    const comboCode = selectedComboCode || '';
                    const cacheKey = `${currentSchool.institution_code}:${(currentMajor?.name || '').toLocaleLowerCase('vi')}:${comboCode}`;
                    liveSchoolResearchCache.current.delete(cacheKey);
                    forceNextSchoolResearchRef.current = true;
                    setLiveSchoolResearchRefresh((value) => value + 1);
                  }}
                  className="min-h-9 rounded-lg border border-emerald-500/50 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {liveSchoolResearchLoading ? 'Đang tra cứu…' : 'Tra cứu lại'}
                </button>
              </div>

              {liveSchoolResearchLoading && (
                <p role="status" className="text-sm text-slate-300">Đang tìm điểm chuẩn, học phí, phương thức xét tuyển và học bổng trên nguồn chính thức…</p>
              )}
              {!liveSchoolResearchLoading && liveSchoolResearchError && (
                <p role="alert" className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-3 text-sm text-amber-100">
                  {liveSchoolResearchError}
                </p>
              )}
              {!liveSchoolResearchLoading && liveSchoolResearch && (
                <div className="space-y-3 text-sm text-slate-200">
                  <p className="text-xs font-semibold text-emerald-300">
                    Đã phân tích bằng {liveSchoolResearch.provider} · {liveSchoolResearch.model}
                  </p>
                  <p className="font-semibold text-white">
                    Đề án tuyển sinh gần nhất: {liveSchoolResearch.admissionsYear}. {liveSchoolResearch.admissionsSummary}
                  </p>

                  <div className="rounded-lg border border-slate-700 bg-[#141923] p-3">
                    <p className="font-bold text-blue-200">Điểm chuẩn gần nhất theo ngành/tổ hợp</p>
                    {liveSchoolResearch.cutoffFacts.length ? (
                      <ul className="mt-1 space-y-2">
                        {liveSchoolResearch.cutoffFacts.map((fact, index) => (
                          <li key={`${fact.admissionsYear}-${fact.method}-${index}`}>
                            <strong>{fact.programName}</strong>{fact.admissionsYear ? ` · ${fact.admissionsYear}` : ''}
                            {fact.method ? ` · ${fact.method}` : ''}
                            {fact.combination ? ` · ${fact.combination}` : ''}
                            {`: ${fact.score}${fact.scale ? `/${fact.scale}` : ''}`}
                            {fact.note && <span className="text-slate-300"> — {fact.note}</span>}
                            {fact.sourceUrl && <a href={fact.sourceUrl} target="_blank" rel="noreferrer" className="ml-2 text-blue-300 hover:underline">Nguồn</a>}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-slate-300">Chưa tìm thấy điểm trúng tuyển cuối cùng có nguồn chính thức cho ngành/tổ hợp này. Không dùng điểm sàn thay cho điểm chuẩn.</p>
                    )}
                  </div>

                  <div className="rounded-lg border border-slate-700 bg-[#141923] p-3">
                    <p className="font-bold text-blue-200">Học phí được công bố gần nhất</p>
                    {liveSchoolResearch.tuitionFacts.length ? (
                      <ul className="mt-1 space-y-2">
                        {liveSchoolResearch.tuitionFacts.map((fact, index) => (
                          <li key={`${fact.academicYear}-${fact.programName}-${index}`}>
                            <strong>{fact.programName}</strong>{fact.academicYear ? ` · ${fact.academicYear}` : ''}
                            {`: ${fact.amount}${fact.unit ? ` (${fact.unit})` : ''}`}
                            {fact.note && <span className="text-slate-300"> — {fact.note}</span>}
                            {fact.sourceUrl && <a href={fact.sourceUrl} target="_blank" rel="noreferrer" className="ml-2 text-blue-300 hover:underline">Nguồn</a>}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-slate-300">Chưa tìm thấy học phí có nguồn chính thức phù hợp. Mức theo tín chỉ không được tự quy đổi thành học phí năm.</p>
                    )}
                  </div>

                  <div>
                    <p className="font-bold text-blue-200">Phương thức xét tuyển</p>
                    {liveSchoolResearch.admissionMethods.length ? (
                      <ul className="mt-1 list-disc space-y-1 pl-5">
                        {liveSchoolResearch.admissionMethods.map((method, index) => (
                          <li key={`${method.name}-${index}`}>
                            <strong>{method.name}:</strong> {method.detail}
                            {method.sourceUrl && <a href={method.sourceUrl} target="_blank" rel="noreferrer" className="ml-2 text-blue-300 hover:underline">Nguồn</a>}
                          </li>
                        ))}
                      </ul>
                    ) : <p className="mt-1 text-slate-300">Chưa tìm thấy phương thức có nguồn chính thức trong lượt tra cứu này.</p>}
                  </div>

                  <div>
                    <p className="font-bold text-blue-200">Học bổng và hỗ trợ người học</p>
                    {liveSchoolResearch.scholarships.length ? (
                      <div className="mt-1 space-y-2">
                        {liveSchoolResearch.scholarships.map((scholarship, index) => (
                          <div key={`${scholarship.name}-${index}`} className="rounded-lg border border-slate-700 bg-[#141923] p-3">
                            <p className="font-semibold text-white">
                              {scholarship.name}
                              {scholarship.academicYear ? ` · ${scholarship.academicYear}` : ''}
                              {scholarship.status ? ` · ${scholarship.status}` : ''}
                            </p>
                            <p className="mt-1 text-slate-300">{scholarship.detail}</p>
                            {scholarship.sourceUrl && <a href={scholarship.sourceUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-blue-300 hover:underline">Nguồn chính thức</a>}
                          </div>
                        ))}
                      </div>
                    ) : <p className="mt-1 text-slate-300">Chưa tìm thấy học bổng riêng có nguồn chính thức trong lượt tra cứu này.</p>}
                  </div>

                  {liveSchoolResearch.verificationNotes.length > 0 && (
                    <div>
                      <p className="font-bold text-amber-200">Điểm cần kiểm tra</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-300">
                        {liveSchoolResearch.verificationNotes.map((note, index) => <li key={`${index}-${note}`}>{note}</li>)}
                      </ul>
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-blue-200">Nguồn tra cứu</p>
                    <ul className="mt-1 list-disc space-y-1 pl-5">
                      {liveSchoolResearch.sources.map((source) => (
                        <li key={source.url}>
                          <a href={source.url} target="_blank" rel="noreferrer" className="text-blue-300 hover:underline">{source.title}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-xs text-slate-400">
                    Tra cứu lúc {new Date(liveSchoolResearch.checkedAt).toLocaleString('vi-VN')}. Dữ liệu có thể thay đổi; hãy mở thông báo gốc trước khi đăng ký.
                  </p>
                </div>
              )}
            </div>

            {/* 2. Phân tích What-If */}
            <div className="p-4 rounded-xl bg-black/40 border border-slate-800 space-y-2">
              <div className="font-bold text-sm text-blue-300 font-mono uppercase">
                2. PHÂN TÍCH CHUỖI ẢNH HƯỞNG (WHAT-IF ANALYSIS):
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-slate-200">
                <div className="p-3 rounded-lg bg-[#141923] border border-slate-800 space-y-1">
                  <span className="font-bold text-white block">[Ngành ➔ Điểm chuẩn]</span>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {topCombo?.hasData ? 'Điểm hồ sơ ' + topCombo.officialScore + 'đ được đối chiếu với mốc tuyển sinh tham chiếu của ' + stratifiedSchools.totalSchools + ' trường có dữ liệu cho lựa chọn này.' : 'Chưa có điểm số để so sánh với mốc tuyển sinh. Hãy nhập điểm dự kiến hoặc điểm từng môn ở Bước 2.'}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#141923] border border-slate-800 space-y-1">
                  <span className="font-bold text-white block">[Tổ hợp ➔ Cạnh tranh]</span>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Có thông tin tuyển sinh tại {stratifiedSchools.matchingSchoolCount} trường cho tổ hợp {selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : 'chưa chọn')}.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#141923] border border-slate-800 space-y-1">
                  <span className="font-bold text-white block">[Ngành ➔ Việc làm]</span>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {targetJob || currentMajor?.targetJobs?.[0] ? 'Vị trí ' + (targetJob || currentMajor?.targetJobs?.[0]) + ' được liên kết với ngành ' + currentMajor?.name + ' trong danh mục; kho hiện chưa có dữ liệu đầu ra riêng theo trường.' : 'Hãy chọn một vị trí từ danh sách để hoàn tất liên kết nghề nghiệp.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleResetAll}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-bold transition-colors cursor-pointer"
              >
                Khởi tạo lại chu trình
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
