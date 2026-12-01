/**
 * NEXORA STRUCTURED ADMISSIONS & 360° FUTURE PANORAMA CATALOG (2026-2027)
 *
 * Tổ chức lại dữ liệu chuẩn hóa phục vụ Động cơ Phân loại AI DeepSeek & Báo cáo Bức tranh Toàn cảnh:
 * 1. Từ điển 16 nhóm tính cách MBTI & Ma trận giao thoa MBTI × Holland (RIASEC) -> Vai trò nghề nghiệp cụ thể.
 * 2. Mô hình Bảng điểm học bạ 6 học kỳ (Lớp 10, 11, 12) + 2 môn tự chọn Tốt nghiệp THPT (Chương trình GDPT 2018).
 * 3. Kho dữ liệu Chương trình Đào tạo – Trường – Điểm chuẩn (Thang 30 & Thang 100 ĐGNL) – Học phí thực tế theo từng khu vực (TP.HCM, Cần Thơ, Hà Nội, Đà Nẵng, Huế).
 * 4. Bộ khung Hướng dẫn Chuyên gia (System Instruction) gửi kèm Bảng Hồ sơ Học sinh cho DeepSeek API để phân loại Ngành – Tổ hợp – Trường (4 tầng: An toàn, Vừa sức, Thử sức, Cảnh báo tránh) & Lộ trình Tương lai.
 */

export type SemesterKey = 'hk1_10' | 'hk2_10' | 'hk1_11' | 'hk2_11' | 'hk1_12' | 'hk2_12';

export const SEMESTER_LABELS: Array<{ key: SemesterKey; shortLabel: string; fullLabel: string }> = [
  { key: 'hk1_10', shortLabel: 'HK1-L10', fullLabel: 'Học kì 1 Lớp 10' },
  { key: 'hk2_10', shortLabel: 'HK2-L10', fullLabel: 'Học kì 2 Lớp 10' },
  { key: 'hk1_11', shortLabel: 'HK1-L11', fullLabel: 'Học kì 1 Lớp 11' },
  { key: 'hk2_11', shortLabel: 'HK2-L11', fullLabel: 'Học kì 2 Lớp 11' },
  { key: 'hk1_12', shortLabel: 'HK1-L12', fullLabel: 'Học kì 1 Lớp 12' },
  { key: 'hk2_12', shortLabel: 'HK2-L12', fullLabel: 'Học kì 2 Lớp 12' }
];

export interface SubjectSemesterRecord {
  notStudied?: boolean;
  hk1_10: number | '';
  hk2_10: number | '';
  hk1_11: number | '';
  hk2_11: number | '';
  hk1_12: number | '';
  hk2_12: number | '';
}

export type SemesterGradebook = Record<string, SubjectSemesterRecord>;

export const CULTURAL_SUBJECTS_META: Array<{
  key: string;
  label: string;
  isMandatoryGraduation?: boolean;
}> = [
  { key: 'math', label: 'Toán', isMandatoryGraduation: true },
  { key: 'literature', label: 'Ngữ văn', isMandatoryGraduation: true },
  { key: 'english', label: 'Tiếng Anh' },
  { key: 'physics', label: 'Vật lý' },
  { key: 'chemistry', label: 'Hóa học' },
  { key: 'biology', label: 'Sinh học' },
  { key: 'history', label: 'Lịch sử' },
  { key: 'geography', label: 'Địa lý' },
  { key: 'informatics', label: 'Tin học' },
  { key: 'economicLegal', label: 'GDKT & PL' }
];

export interface MBTIProfileMeta {
  code: string;
  title: string;
  archetype: string;
  summary: string;
  coreTraits: string[];
  workplaceStrengths: string[];
  blindspots: string;
  generalFitCareers: string[];
  techHybridRoles: string[];
  businessHybridRoles: string[];
  communicationAdvice: string;
}

export const MBTI_PROFILES_CATALOG: Record<string, MBTIProfileMeta> = {
  ESFJ: {
    code: 'ESFJ',
    title: 'Người Quan Tâm & Kết Nối Tập Thể (The Consul)',
    archetype: 'Hướng ngoại · Thực tế · Cảm xúc · Nguyên tắc',
    summary:
      'ESFJ là người hướng ngoại, ấm áp, chu đáo, có trách nhiệm và thích môi trường ổn định, rõ vai trò. Người ESFJ coi trọng sự hòa hợp trong tập thể, làm việc nhóm tốt, có tổ chức và thường là "chất keo" gắn kết mọi người.',
    coreTraits: [
      'Ấm áp, có trách nhiệm cao, luôn quan tâm hỗ trợ đồng đội',
      'Làm việc có tổ chức, tôn trọng quy trình và cam kết tiến độ',
      'Giỏi phối hợp nhóm, điều phối nguồn lực và lắng nghe nhu cầu người dùng'
    ],
    workplaceStrengths: ['Kết nối con người với kỹ thuật', 'Quản lý tiến độ & phối hợp đội nhóm', 'Thấu hiểu khách hàng/người dùng cuối'],
    blindspots: 'Đôi khi ngại xung đột, dễ tự tạo áp lực khi bị phê bình hoặc khi phải làm việc cô lập một mình quá lâu.',
    generalFitCareers: ['Giáo dục & Đào tạo', 'Y tế & Chăm sóc sức khỏe', 'Quản trị Nhân sự', 'Quản lý Dự án', 'Tổ chức Sự kiện & Chăm sóc khách hàng'],
    techHybridRoles: [
      'Business Analyst (BA - Phân tích nghiệp vụ phần mềm)',
      'Quản lý dự án CNTT (IT Project Manager / Scrum Master)',
      'Kỹ sư Giải pháp & Tư vấn Kỹ thuật (Solution Engineer / Pre-sales)',
      'Kỹ sư Đảm bảo Chất lượng & Kiểm thử (QA / QC Lead)'
    ],
    businessHybridRoles: ['Customer Success Manager', 'Project Coordinator', 'HR Tech Specialist', 'Operations Manager'],
    communicationAdvice:
      'Người có nền tảng ESFJ vốn có sự chân thành và tinh thần trách nhiệm rất cao. Nếu hiện tại em còn ngại giao tiếp, đó chỉ là thiếu môi trường cọ xát chứ không phải rào cản bẩm sinh — em sẽ tiến bộ rất nhanh thông qua đồ án nhóm, câu lạc bộ học thuật và thuyết trình chuyên đề.'
  },
  ENFJ: {
    code: 'ENFJ',
    title: 'Người Truyền Cảm Hứng & Dẫn Dắt (The Protagonist)',
    archetype: 'Hướng ngoại · Trực giác · Cảm xúc · Nguyên tắc',
    summary: 'ENFJ có tầm nhìn xa, khả năng thấu cảm mạnh mẽ và năng lượng dẫn dắt đội nhóm hướng tới mục tiêu chung.',
    coreTraits: ['Truyền cảm hứng và dẫn dắt tự nhiên', 'Nhạy bén với tiềm năng của người khác', 'Tư duy chiến lược gắn với giá trị con người'],
    workplaceStrengths: ['Lãnh đạo đội nhóm', 'Đào tạo & phát triển sản phẩm hướng người dùng', 'Đàm phán đối tác'],
    blindspots: 'Dễ ôm đồm quá nhiều trách nhiệm của tập thể và nhạy cảm với sự bất hòa.',
    generalFitCareers: ['Quản trị & Lãnh đạo', 'Truyền thông & PR', 'Giáo dục', 'Tư vấn Chiến lược'],
    techHybridRoles: ['Product Manager (PM)', 'Engineering Manager', 'AI Ethics & Product Strategist', 'Business Analyst'],
    businessHybridRoles: ['Brand Manager', 'Corporate Communications Lead', 'Management Consultant'],
    communicationAdvice: 'Hãy kết hợp khả năng truyền đạt tự nhiên với số liệu logic để thuyết phục các bên liên quan hiệu quả nhất.'
  },
  ESTJ: {
    code: 'ESTJ',
    title: 'Nhà Quản Lý Thực Thi (The Executive)',
    archetype: 'Hướng ngoại · Thực tế · Lý trí · Nguyên tắc',
    summary: 'ESTJ quyết đoán, thực tế, yêu thích trật tự, quy chuẩn rõ ràng và luôn hướng tới hiệu suất thực thi cao nhất.',
    coreTraits: ['Tổ chức hệ thống chặt chẽ', 'Quyết đoán, rõ ràng, trọng kết quả', 'Kỷ luật và đáng tin cậy'],
    workplaceStrengths: ['Quản trị vận hành', 'Kiểm soát chất lượng & rủi ro', 'Điều hành dự án quy mô lớn'],
    blindspots: 'Đôi khi hơi cứng nhắc với quy trình cũ và thiếu kiên nhẫn với những ý tưởng trừu tượng.',
    generalFitCareers: ['Quản trị Kinh doanh', 'Tài chính - Ngân hàng', 'Logistics & Chuỗi cung ứng', 'Kỹ thuật Hệ thống'],
    techHybridRoles: ['Technical Project Manager', 'DevOps / SRE Lead', 'System Architect', 'IT Operations Director'],
    businessHybridRoles: ['Supply Chain Manager', 'Financial Controller', 'Operations Director'],
    communicationAdvice: 'Rèn luyện kỹ năng lắng nghe chủ động để kết hợp sự quyết đoán với sự linh hoạt trong làm việc nhóm.'
  },
  ENTJ: {
    code: 'ENTJ',
    title: 'Nhà Chỉ Huy Chiến Lược (The Commander)',
    archetype: 'Hướng ngoại · Trực giác · Lý trí · Nguyên tắc',
    summary: 'ENTJ có tư duy hệ thống sắc bén, tầm nhìn dài hạn và khát vọng giải quyết các bài toán quy mô lớn.',
    coreTraits: ['Tư duy chiến lược và tối ưu hóa hệ thống', 'Quyết đoán, tự tin trước thử thách khó', 'Khả năng tổ chức nguồn lực xuất sắc'],
    workplaceStrengths: ['Kiến trúc hệ thống lớn', 'Chiến lược sản phẩm công nghệ', 'Khởi nghiệp & Quản trị'],
    blindspots: 'Có thể đặt tiêu chuẩn quá cao và vô tình gây áp lực cho đồng đội.',
    generalFitCareers: ['Giám đốc Công nghệ (CTO)', 'Quản trị Chiến lược', 'Đầu tư & Tài chính', 'Kỹ sư Hệ thống AI'],
    techHybridRoles: ['AI/System Architect', 'Technical Product Director', 'Data Science Lead', 'Tech Founder'],
    businessHybridRoles: ['Strategy Consultant', 'Investment Analyst', 'Product Director'],
    communicationAdvice: 'Lắng nghe phản hồi từ các thành viên thực thi sẽ giúp chiến lược của bạn bền vững và gắn kết hơn.'
  },
  INTJ: {
    code: 'INTJ',
    title: 'Kiến Trúc Sư Tư Duy (The Architect)',
    archetype: 'Hướng nội · Trực giác · Lý trí · Nguyên tắc',
    summary: 'INTJ độc lập, sâu sắc, yêu thích phân tích bản chất nguyên lý và thiết kế các hệ thống phức tạp tối ưu.',
    coreTraits: ['Tư duy logic trừu tượng và chiều sâu học thuật', 'Làm việc độc lập với độ tập trung cực cao', 'Luôn tìm cách cải tiến và tự động hóa'],
    workplaceStrengths: ['Nghiên cứu thuật toán & AI', 'Thiết kế kiến trúc phần mềm/vi mạch', 'Phân tích dữ liệu chuyên sâu'],
    blindspots: 'Không thích các hoạt động xã giao bề nổi, dễ khép mình khi làm việc nhóm đông người.',
    generalFitCareers: ['Khoa học Máy tính & AI', 'Khoa học Dữ liệu', 'Thiết kế Vi mạch', 'Nghiên cứu Khoa học'],
    techHybridRoles: ['AI Research Engineer', 'Backend / Distributed Systems Architect', 'Data Scientist', 'Security Architect'],
    businessHybridRoles: ['Quantitative Analyst (Quant)', 'Business Intelligence Architect', 'Strategic Planner'],
    communicationAdvice: 'Tập thói quen viết tài liệu kỹ thuật rõ ràng và chia sẻ ý tưởng theo cấu trúc ngắn gọn trong các buổi họp nhóm.'
  },
  INTP: {
    code: 'INTP',
    title: 'Nhà Tư Duy Logic (The Logician)',
    archetype: 'Hướng nội · Trực giác · Lý trí · Linh hoạt',
    summary: 'INTP đam mê khám phá lý thuyết, thuật toán, giải mã các bài toán hóc búa bằng tư duy phân tích độc창.',
    coreTraits: ['Tò mò tri thức và khả năng tự học vượt trội', 'Phân tích logic khách quan', 'Sáng tạo giải pháp kỹ thuật đột phá'],
    workplaceStrengths: ['Nghiên cứu R&D', 'Lập trình thuật toán & AI/ML', 'An toàn thông tin'],
    blindspots: 'Dễ mải mê nghiên cứu ý tưởng mới mà xao nhãng việc hoàn thiện chi tiết hành chính.',
    generalFitCareers: ['Khoa học Máy tính', 'Trí tuệ Nhân tạo', 'Kỹ thuật Phần mềm', 'Toán Ứng dụng'],
    techHybridRoles: ['Machine Learning Engineer', 'Core Algorithm Developer', 'Cybersecurity Researcher', 'R&D Engineer'],
    businessHybridRoles: ['Data Analyst', 'Fintech Quant Researcher', 'Market Systems Analyst'],
    communicationAdvice: 'Luyện kỹ năng trình bày giải pháp kỹ thuật bằng ngôn ngữ đơn giản thông qua các buổi seminar và đồ án nhóm.'
  },
  ISTJ: {
    code: 'ISTJ',
    title: 'Chuyên Gia Chuẩn Mực & Tin Cậy (The Logistician)',
    archetype: 'Hướng nội · Thực tế · Lý trí · Nguyên tắc',
    summary: 'ISTJ cẩn trọng, chính xác, làm việc có quy trình rõ ràng và cực kỳ đáng tin cậy trong các hệ thống đòi hỏi độ chuẩn xác cao.',
    coreTraits: ['Tỉ mỉ, chính xác đến từng chi tiết', 'Kiên trì, có kỷ luật tự giác cao', 'Tôn trọng dữ liệu thực chứng'],
    workplaceStrengths: ['Phát triển hệ thống lõi ổn định', 'Kiểm thử & Bảo mật hệ thống', 'Quản trị cơ sở dữ liệu'],
    blindspots: 'Cần thời gian để thích nghi khi yêu cầu thay đổi đột ngột.',
    generalFitCareers: ['Kỹ thuật Phần mềm', 'An toàn Thông tin', 'Kiểm toán & Tài chính', 'Kỹ thuật Điện - Vi mạch'],
    techHybridRoles: ['Database / Cloud Engineer', 'Cybersecurity Specialist', 'Embedded / IC Verification Engineer', 'QA Automation Engineer'],
    businessHybridRoles: ['Auditor', 'Risk Compliance Specialist', 'Supply Chain Analyst'],
    communicationAdvice: 'Giao tiếp qua báo cáo số liệu, checklist và quy trình rõ ràng chính là thế mạnh lớn nhất của bạn.'
  },
  ISFJ: {
    code: 'ISFJ',
    title: 'Người Bảo Vệ Tận Tâm (The Defender)',
    archetype: 'Hướng nội · Thực tế · Cảm xúc · Nguyên tắc',
    summary: 'ISFJ chu đáo, kiên nhẫn, tỉ mỉ và luôn âm thầm đảm bảo mọi khâu trong dự án vận hành trơn tru, hỗ trợ tốt nhất cho người dùng.',
    coreTraits: ['Chu đáo, cẩn thận và đáng tin cậy', 'Lắng nghe sâu và thấu hiểu người khác', 'Làm việc bền bỉ, có trách nhiệm'],
    workplaceStrengths: ['Đảm bảo chất lượng sản phẩm (QA)', 'Phân tích trải nghiệm & hỗ trợ người dùng', 'Quản lý tài liệu & quy trình'],
    blindspots: 'Hay ngại từ chối và ít khi chủ động thể hiện công sức của bản thân trước đám đông.',
    generalFitCareers: ['Y Dược & Chăm sóc sức khỏe', 'Giáo dục', 'Hệ thống Thông tin', 'Đảm bảo Chất lượng Phần mềm'],
    techHybridRoles: ['Business Analyst (BA)', 'UX Researcher / UI Designer', 'QA / Test Engineer', 'Customer Solutions Specialist'],
    businessHybridRoles: ['HR Specialist', 'Healthcare Administrator', 'Operations Coordinator'],
    communicationAdvice: 'Tham gia các nhóm đồ án nhỏ 3–5 người sẽ giúp bạn tự tin phát biểu và phát huy sự sâu sắc của mình.'
  },
  ENTP: {
    code: 'ENTP',
    title: 'Nhà Cách Tân Sáng Tạo (The Debater)',
    archetype: 'Hướng ngoại · Trực giác · Lý trí · Linh hoạt',
    summary: 'ENTP nhạy bén, giàu ý tưởng đột phá, thích thử thách các giới hạn cũ và kết nối đa lĩnh vực.',
    coreTraits: ['Tư duy phản biện và sáng tạo nhanh', 'Thích nghi linh hoạt với công nghệ mới', 'Khả năng thuyết trình, tranh biện tốt'],
    workplaceStrengths: ['Khởi nghiệp công nghệ', 'Thiết kế giải pháp mới', 'Tư vấn chuyển đổi số'],
    blindspots: 'Dễ chán các công việc lặp đi lặp lại hoặc bảo trì hệ thống cũ.',
    generalFitCareers: ['Khởi nghiệp Công nghệ', 'Trí tuệ Nhân tạo Ứng dụng', 'Marketing Số', 'Kinh doanh Quốc tế'],
    techHybridRoles: ['AI Solutions Architect', 'Product Owner / Growth PM', 'Full-stack Prototyping Engineer', 'Tech Evangelist'],
    businessHybridRoles: ['Growth Hacker', 'Venture Capital Analyst', 'Digital Transformation Consultant'],
    communicationAdvice: 'Kết hợp khả năng nói lưu loát với kỷ luật theo đuổi dự án đến đích cuối cùng.'
  },
  ENFP: {
    code: 'ENFP',
    title: 'Người Truyền Lửa Sáng Tạo (The Campaigner)',
    archetype: 'Hướng ngoại · Trực giác · Cảm xúc · Linh hoạt',
    summary: 'ENFP nhiệt huyết, giàu trí tưởng tượng, kết nối con người xuất sắc và luôn mang lại năng lượng tích cực cho đội nhóm.',
    coreTraits: ['Sáng tạo và giàu cảm xúc', 'Kết nối giao tiếp tự nhiên', 'Nhạy bén với xu hướng xã hội'],
    workplaceStrengths: ['Thiết kế trải nghiệm người dùng', 'Sáng tạo sản phẩm số', 'Truyền thông công nghệ'],
    blindspots: 'Dễ phân tán sự tập trung khi có quá nhiều ý tưởng cùng lúc.',
    generalFitCareers: ['Truyền thông Đa phương tiện', 'Thiết kế UI/UX', 'Marketing', 'Quản lý Sản phẩm'],
    techHybridRoles: ['UI/UX Product Designer', 'Creative Technologist', 'Product Marketing Manager', 'Agile Coach / Scrum Master'],
    businessHybridRoles: ['Creative Director', 'Community & Brand Manager', 'Digital Marketer'],
    communicationAdvice: 'Sử dụng công cụ quản lý tiến độ để biến sự nhiệt huyết thành kết quả cụ thể.'
  },
  INFJ: {
    code: 'INFJ',
    title: 'Người Cố Vấn Sâu Sắc (The Advocate)',
    archetype: 'Hướng nội · Trực giác · Cảm xúc · Nguyên tắc',
    summary: 'INFJ có chiều sâu nội tâm, tầm nhìn nhân văn và mong muốn dùng tri thức/công nghệ để tạo ra giá trị ý nghĩa cho xã hội.',
    coreTraits: ['Tư duy sâu sắc và thấu cảm cao', 'Làm việc có mục đích và lý tưởng rõ ràng', 'Kết hợp trực giác với sự chuẩn bị kỹ lưỡng'],
    workplaceStrengths: ['Nghiên cứu hành vi người dùng', 'Thiết kế sản phẩm giáo dục/y tế số', 'Phân tích dữ liệu xã hội'],
    blindspots: 'Cầu toàn và dễ kiệt sức nếu môi trường làm việc quá cạnh tranh gay gắt.',
    generalFitCareers: ['Tâm lý học', 'Công nghệ Giáo dục (EdTech)', 'Khoa học Dữ liệu Nhân văn', 'Thiết kế Sản phẩm'],
    techHybridRoles: ['UX Researcher', 'Human-Centered AI Designer', 'Business Analyst', 'Data Storyteller'],
    businessHybridRoles: ['CSR & Sustainability Specialist', 'Organizational Development', 'Content Strategist'],
    communicationAdvice: 'Bạn giao tiếp cực tốt trong các cuộc trao đổi 1-1 hoặc nhóm nhỏ chuyên sâu; hãy phát huy thế mạnh đó.'
  },
  INFP: {
    code: 'INFP',
    title: 'Người Kiến Tạo Giá Trị (The Mediator)',
    archetype: 'Hướng nội · Trực giác · Cảm xúc · Linh hoạt',
    summary: 'INFP giàu trí tưởng tượng, tinh tế, yêu thích sự sáng tạo độc lập và những công việc mang đậm dấu ấn cá nhân.',
    coreTraits: ['Sáng tạo nội dung và thẩm mỹ tinh tế', 'Thấu cảm với trải nghiệm con người', 'Trung thành với giá trị cốt lõi'],
    workplaceStrengths: ['Thiết kế giao diện & đồ họa', 'Phát triển game & nội dung số', 'Nghiên cứu trải nghiệm'],
    blindspots: 'Ngại môi trường hành chính cứng nhắc hoặc áp lực doanh số thuần túy.',
    generalFitCareers: ['Thiết kế Đồ họa & Mỹ thuật số', 'Phát triển Game', 'Truyền thông', 'Tâm lý & Giáo dục'],
    techHybridRoles: ['Game Developer / Technical Artist', 'Frontend & UI/UX Engineer', 'Creative AI Specialist', 'Technical Writer'],
    businessHybridRoles: ['Content Creator', 'Brand Storyteller', 'User Community Specialist'],
    communicationAdvice: 'Thể hiện ý tưởng qua sản phẩm demo trực quan hoặc bài viết sẽ giúp bạn tự tin hơn khi thuyết trình.'
  },
  ISTP: {
    code: 'ISTP',
    title: 'Kỹ Sư Thực Chiến (The Virtuoso)',
    archetype: 'Hướng nội · Thực tế · Lý trí · Linh hoạt',
    summary: 'ISTP thực tế, bình tĩnh, cực giỏi tìm hiểu cơ chế vận hành của máy móc, phần cứng, mã nguồn và xử lý sự cố tức thời.',
    coreTraits: ['Tư duy kỹ thuật thực hành sắc bén', 'Giải quyết sự cố nhanh gọn, thực tế', 'Thích làm việc với công cụ, phần cứng, code'],
    workplaceStrengths: ['Kỹ thuật phần cứng, IoT & Vi mạch', 'An ninh mạng & Pentest', 'Tối ưu hóa hiệu năng hệ thống'],
    blindspots: 'Ít nói và không thích các cuộc họp dài dòng nhiều thủ tục.',
    generalFitCareers: ['Kỹ thuật Máy tính & Vi mạch', 'An toàn Thông tin', 'Tự động hóa & Robot', 'Kỹ thuật Phần mềm'],
    techHybridRoles: ['Embedded & IoT Engineer', 'Cybersecurity / Penetration Tester', 'DevOps & Infrastructure Engineer', 'IC Design Engineer'],
    businessHybridRoles: ['Technical Support Lead', 'Logistics Operations Engineer', ' Quantitative Trader'],
    communicationAdvice: 'Rèn kỹ năng báo cáo ngắn gọn tiến độ dự án để đồng đội dễ dàng phối hợp cùng bạn.'
  },
  ISFP: {
    code: 'ISFP',
    title: 'Nghệ Sĩ Thực Hành (The Adventurer)',
    archetype: 'Hướng nội · Thực tế · Cảm xúc · Linh hoạt',
    summary: 'ISFP có gu thẩm mỹ thực tế, khéo léo, thích tạo ra những sản phẩm trực quan sinh động và trải nghiệm tinh tế.',
    coreTraits: ['Thẩm mỹ thị giác và thực hành tốt', 'Linh hoạt, cởi mở với trải nghiệm mới', 'Khiêm tốn, hòa đồng'],
    workplaceStrengths: ['Thiết kế giao diện Web/Mobile', 'Đồ họa 3D & Đa phương tiện', 'Thiết kế sản phẩm công nghiệp'],
    blindspots: 'Không thích bị bó buộc trong các lý thuyết khô khan thiếu tính ứng dụng.',
    generalFitCareers: ['Thiết kế Đồ họa', 'Kiến trúc', 'Công nghệ Đa phương tiện', 'Frontend Development'],
    techHybridRoles: ['Frontend / Creative Developer', 'UI/UX & Motion Designer', '3D / AR-VR Developer', 'Product Tester'],
    businessHybridRoles: ['Visual Merchandiser', 'Digital Media Producer', 'Event Experience Designer'],
    communicationAdvice: 'Dùng portfolio sản phẩm thực tế làm cầu nối giao tiếp với giảng viên và nhà tuyển dụng.'
  },
  ESTP: {
    code: 'ESTP',
    title: 'Người Tiên Phong Hành Động (The Entrepreneur)',
    archetype: 'Hướng ngoại · Thực tế · Lý trí · Linh hoạt',
    summary: 'ESTP năng động, quyết đoán, nhạy bén với cơ hội thực tế và cực giỏi ứng biến trong môi trường tốc độ cao.',
    coreTraits: ['Hành động nhanh, thực tế', 'Giao tiếp trực diện, thuyết phục', 'Bình tĩnh xử lý khủng hoảng'],
    workplaceStrengths: ['Phát triển kinh doanh công nghệ', 'Triển khai giải pháp hiện trường', 'Quản lý vận hành nhanh'],
    blindspots: 'Đôi khi thiếu kiên nhẫn với các giai đoạn nghiên cứu lý thuyết kéo dài.',
    generalFitCareers: ['Thương mại Điện tử', 'Fintech', 'Kỹ sư Giải pháp (Sales Engineer)', 'Logistics'],
    techHybridRoles: ['Sales / Solution Engineer', 'Product Launch Manager', 'Technical Account Manager', 'Field Application Engineer'],
    businessHybridRoles: ['Business Development Manager', 'E-commerce Operations Lead', 'Startup Founder'],
    communicationAdvice: 'Kết hợp sự nhạy bén thực chiến với việc phân tích dữ liệu sâu sẽ tạo nên lợi thế cạnh tranh vượt trội.'
  },
  ESFP: {
    code: 'ESFP',
    title: 'Người Kết Nối Năng Động (The Entertainer)',
    archetype: 'Hướng ngoại · Thực tế · Cảm xúc · Linh hoạt',
    summary: 'ESFP cởi mở, thân thiện, thực tế và luôn tạo bầu không khí hào hứng, gắn kết mọi người trong tập thể.',
    coreTraits: ['Giao tiếp tự nhiên, giàu năng lượng', 'Thực tế và nhạy bén với cảm xúc người đối diện', 'Hợp tác nhóm tích cực'],
    workplaceStrengths: ['Trải nghiệm khách hàng', 'Tổ chức sự kiện & truyền thông sản phẩm', 'Điều phối đội nhóm'],
    blindspots: 'Dễ giảm hứng thú nếu phải ngồi làm việc độc lập với dữ liệu khô khan nhiều giờ liền.',
    generalFitCareers: ['Truyền thông & Sự kiện', 'Marketing', 'Thương mại Điện tử', 'Tư vấn Giải pháp'],
    techHybridRoles: ['IT Business Analyst', 'Customer Success & Onboarding Lead', 'Scrum Master', 'Digital Product Coordinator'],
    businessHybridRoles: ['PR & Event Manager', 'Account Executive', 'Hospitality & Service Manager'],
    communicationAdvice: 'Phát huy sự nhiệt tình của bạn trong các buổi thuyết trình nhóm, đồng thời rèn thêm tính kỷ luật với số liệu.'
  }
};

export interface GradebookAnalysisSummary {
  subjectRows: Array<{
    key: string;
    label: string;
    notStudied: boolean;
    isElective: boolean;
    semesters: Record<SemesterKey, number | null>;
    avg6Semesters: number | null;
    avgGrade12: number | null;
    trendLabel: string;
  }>;
  electiveSubjects: [string, string];
  primaryComboCode: string;
  primaryComboName: string;
  grade12ComboScore: number;
  avg6SemComboScore: number;
  estimatedExamRange: [number, number];
  estimatedExamMidpoint: number;
  strongestSubjects: string[];
  seniorGrowthNote: string;
  weakestMandatoryNote: string;
}

const ELECTIVE_COMBO_MAPPING: Array<{
  code: string;
  name: string;
  subjects: [string, string, string];
}> = [
  { code: 'A01', name: 'Toán – Vật lý – Tiếng Anh', subjects: ['math', 'physics', 'english'] },
  { code: 'A00', name: 'Toán – Vật lý – Hóa học', subjects: ['math', 'physics', 'chemistry'] },
  { code: 'D01', name: 'Toán – Ngữ văn – Tiếng Anh', subjects: ['math', 'literature', 'english'] },
  { code: 'D07', name: 'Toán – Hóa học – Tiếng Anh', subjects: ['math', 'chemistry', 'english'] },
  { code: 'X06', name: 'Toán – Vật lý – Tin học', subjects: ['math', 'physics', 'informatics'] },
  { code: 'X26', name: 'Toán – Tin học – Tiếng Anh', subjects: ['math', 'informatics', 'english'] },
  { code: 'X01', name: 'Toán – Ngữ văn – GDKT&PL', subjects: ['math', 'literature', 'economicLegal'] },
  { code: 'X02', name: 'Toán – Ngữ văn – Tin học', subjects: ['math', 'literature', 'informatics'] },
  { code: 'X05', name: 'Toán – GDKT&PL – Tin học', subjects: ['math', 'economicLegal', 'informatics'] },
  { code: 'X12', name: 'Toán – Vật lý – GDKT&PL', subjects: ['math', 'physics', 'economicLegal'] },
  { code: 'X14', name: 'Toán – Hóa học – GDKT&PL', subjects: ['math', 'chemistry', 'economicLegal'] },
  { code: 'X17', name: 'Toán – Tiếng Anh – GDKT&PL', subjects: ['math', 'english', 'economicLegal'] },
  { code: 'X19', name: 'Ngữ văn – Lịch sử – GDKT&PL', subjects: ['literature', 'history', 'economicLegal'] },
  { code: 'X20', name: 'Ngữ văn – Địa lý – GDKT&PL', subjects: ['literature', 'geography', 'economicLegal'] },
  { code: 'X21', name: 'Ngữ văn – Tiếng Anh – Tin học', subjects: ['literature', 'english', 'informatics'] },
  { code: 'X25', name: 'Ngữ văn – Tiếng Anh – GDKT&PL', subjects: ['literature', 'english', 'economicLegal'] },
  { code: 'B00', name: 'Toán – Hóa học – Sinh học', subjects: ['math', 'chemistry', 'biology'] },
  { code: 'B08', name: 'Toán – Sinh học – Tiếng Anh', subjects: ['math', 'biology', 'english'] },
  { code: 'B09', name: 'Toán – Sinh học – GDKT&PL', subjects: ['math', 'biology', 'economicLegal'] },
  { code: 'A07', name: 'Toán – Lịch sử – Địa lý', subjects: ['math', 'history', 'geography'] },
  { code: 'C01', name: 'Ngữ văn – Toán – Vật lý', subjects: ['literature', 'math', 'physics'] },
  { code: 'C02', name: 'Ngữ văn – Toán – Hóa học', subjects: ['literature', 'math', 'chemistry'] },
  { code: 'C03', name: 'Ngữ văn – Toán – Lịch sử', subjects: ['literature', 'math', 'history'] },
  { code: 'C04', name: 'Ngữ văn – Toán – Địa lý', subjects: ['literature', 'math', 'geography'] },
  { code: 'C14', name: 'Ngữ văn – Toán – GDKT&PL', subjects: ['literature', 'math', 'economicLegal'] },
  { code: 'D09', name: 'Toán – Lịch sử – Tiếng Anh', subjects: ['math', 'history', 'english'] },
  { code: 'D10', name: 'Toán – Địa lý – Tiếng Anh', subjects: ['math', 'geography', 'english'] },
  { code: 'D14', name: 'Ngữ văn – Lịch sử – Tiếng Anh', subjects: ['literature', 'history', 'english'] },
  { code: 'D15', name: 'Ngữ văn – Địa lý – Tiếng Anh', subjects: ['literature', 'geography', 'english'] },
  { code: 'D66', name: 'Ngữ văn – GDKT&PL – Tiếng Anh', subjects: ['literature', 'economicLegal', 'english'] },
  { code: 'D84', name: 'Toán – GDKT&PL – Tiếng Anh', subjects: ['math', 'economicLegal', 'english'] },
  { code: 'C00', name: 'Ngữ văn – Lịch sử – Địa lý', subjects: ['literature', 'history', 'geography'] }
];

export function createEmptySemesterGradebook(): SemesterGradebook {
  const book: SemesterGradebook = {};
  for (const subj of CULTURAL_SUBJECTS_META) {
    book[subj.key] = {
      notStudied: false,
      hk1_10: '',
      hk2_10: '',
      hk1_11: '',
      hk2_11: '',
      hk1_12: '',
      hk2_12: ''
    };
  }
  return book;
}

/**
 * Hồ sơ mẫu thực tế từ buổi thuyết trình: Học sinh Diệp Trọng Khang
 * (ESFJ | Holland R:86 I:82 A:19 S:31 E:50 C:25 | KHMT | Tư duy logic | Giao tiếp | 400 triệu/năm | Cần Thơ hoặc TP.HCM)
 */
export const SAMPLE_DIEP_TRONG_KHANG_PROFILE = {
  studentName: 'Diệp Trọng Khang',
  mbtiType: 'ESFJ',
  riasecScores: { R: 86, I: 82, A: 19, S: 31, E: 50, C: 25 },
  careerInterests: 'Khoa học máy tính',
  careerStrengths: 'Tư duy logic',
  careerWeaknesses: 'Khả năng giao tiếp',
  electiveSubjects: ['english', 'physics'] as [string, string],
  maxTuition: 400,
  selectedLocations: ['NAM', 'DBSCL'] as Array<'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'>,
  gradebook: {
    math: { notStudied: false, hk1_10: 8.5, hk2_10: 8.7, hk1_11: 9.0, hk2_11: 8.5, hk1_12: 9.5, hk2_12: 9.5 },
    literature: { notStudied: false, hk1_10: 8.0, hk2_10: 8.1, hk1_11: 7.5, hk2_11: 8.5, hk1_12: 7.5, hk2_12: 8.5 },
    english: { notStudied: false, hk1_10: 9.5, hk2_10: 8.7, hk1_11: 9.0, hk2_11: 8.5, hk1_12: 9.2, hk2_12: 9.5 },
    physics: { notStudied: false, hk1_10: 7.5, hk2_10: 8.7, hk1_11: 7.0, hk2_11: 8.5, hk1_12: 9.0, hk2_12: 9.5 },
    chemistry: { notStudied: false, hk1_10: 8.5, hk2_10: 8.7, hk1_11: 7.0, hk2_11: 8.5, hk1_12: 9.5, hk2_12: 9.5 },
    biology: { notStudied: false, hk1_10: 7.5, hk2_10: 7.7, hk1_11: 8.0, hk2_11: 8.5, hk1_12: 7.5, hk2_12: 7.5 },
    history: { notStudied: false, hk1_10: 6.5, hk2_10: 7.7, hk1_11: 9.0, hk2_11: 8.5, hk1_12: 8.5, hk2_12: 8.5 },
    geography: { notStudied: true, hk1_10: '', hk2_10: '', hk1_11: '', hk2_11: '', hk1_12: '', hk2_12: '' },
    informatics: { notStudied: false, hk1_10: 9.5, hk2_10: 9.7, hk1_11: 9.0, hk2_11: 9.5, hk1_12: 9.2, hk2_12: 9.5 },
    economicLegal: { notStudied: true, hk1_10: '', hk2_10: '', hk1_11: '', hk2_11: '', hk1_12: '', hk2_12: '' }
  } as SemesterGradebook
};

export function analyzeSemesterGradebook(
  gradebook: SemesterGradebook,
  singleScoresFallback: Record<string, number | ''>,
  electiveSubjects: [string, string]
): GradebookAnalysisSummary {
  const rows: GradebookAnalysisSummary['subjectRows'] = [];
  const grade12Map: Record<string, number> = {};
  const avg6Map: Record<string, number> = {};

  for (const meta of CULTURAL_SUBJECTS_META) {
    const rec = gradebook[meta.key];
    const notStudied = Boolean(rec?.notStudied);
    const semesters: Record<SemesterKey, number | null> = {
      hk1_10: null,
      hk2_10: null,
      hk1_11: null,
      hk2_11: null,
      hk1_12: null,
      hk2_12: null
    };

    const validAll: number[] = [];
    const valid10_11: number[] = [];
    const valid12: number[] = [];

    if (!notStudied && rec) {
      for (const sem of SEMESTER_LABELS) {
        const v = rec[sem.key];
        if (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 10) {
          semesters[sem.key] = Number(v.toFixed(2));
          validAll.push(v);
          if (sem.key === 'hk1_12' || sem.key === 'hk2_12') {
            valid12.push(v);
          } else {
            valid10_11.push(v);
          }
        }
      }
    }

    // Fallback to single score input if 6-semester cells were not filled
    const fallbackSingle = singleScoresFallback[meta.key];
    if (!notStudied && validAll.length === 0 && typeof fallbackSingle === 'number' && Number.isFinite(fallbackSingle) && fallbackSingle > 0) {
      validAll.push(fallbackSingle);
      valid12.push(fallbackSingle);
      semesters.hk1_12 = fallbackSingle;
      semesters.hk2_12 = fallbackSingle;
    }

    const avg6 = validAll.length > 0 ? Number((validAll.reduce((a, b) => a + b, 0) / validAll.length).toFixed(2)) : null;
    const avg12 = valid12.length > 0 ? Number((valid12.reduce((a, b) => a + b, 0) / valid12.length).toFixed(2)) : avg6;
    const avg10_11 = valid10_11.length > 0 ? valid10_11.reduce((a, b) => a + b, 0) / valid10_11.length : null;

    if (avg12 !== null) grade12Map[meta.key] = avg12;
    if (avg6 !== null) avg6Map[meta.key] = avg6;

    let trendLabel = 'Ổn định';
    if (notStudied) {
      trendLabel = 'Không học';
    } else if (avg12 !== null && avg10_11 !== null) {
      const diff = avg12 - avg10_11;
      if (diff >= 0.45) trendLabel = 'Tăng mạnh ở lớp 12 (+' + diff.toFixed(2) + ')';
      else if (diff >= 0.15) trendLabel = 'Tiến bộ ở lớp 12';
      else if (diff <= -0.4) trendLabel = 'Giảm nhẹ ở lớp 12';
    }

    rows.push({
      key: meta.key,
      label: meta.label,
      notStudied,
      isElective: electiveSubjects.includes(meta.key),
      semesters,
      avg6Semesters: avg6,
      avgGrade12: avg12,
      trendLabel
    });
  }

  // Determine optimal combo formed by Math + Literature + 2 Electives
  const graduationPool = new Set(['math', 'literature', electiveSubjects[0], electiveSubjects[1]].filter(Boolean));
  const candidateCombos = ELECTIVE_COMBO_MAPPING.filter(c =>
    c.subjects.every(s => graduationPool.has(s) && typeof grade12Map[s] === 'number')
  );

  // If math + 2 electives forms a combo (like A01 = math + physics + english), prioritize it first when its score is highest
  let chosenCombo = candidateCombos[0] || ELECTIVE_COMBO_MAPPING[0];
  let best12Score = -1;
  for (const combo of (candidateCombos.length > 0 ? candidateCombos : ELECTIVE_COMBO_MAPPING)) {
    const [s1, s2, s3] = combo.subjects;
    if (typeof grade12Map[s1] === 'number' && typeof grade12Map[s2] === 'number' && typeof grade12Map[s3] === 'number') {
      const sum12 = Number((grade12Map[s1] + grade12Map[s2] + grade12Map[s3]).toFixed(2));
      if (sum12 > best12Score) {
        best12Score = sum12;
        chosenCombo = combo;
      }
    }
  }

  const [c1, c2, c3] = chosenCombo.subjects;
  const grade12ComboScore = best12Score > 0
    ? best12Score
    : Number(((grade12Map[c1] || 8.5) + (grade12Map[c2] || 8.5) + (grade12Map[c3] || 8.5)).toFixed(2));
  const avg6SemComboScore = Number(((avg6Map[c1] || grade12Map[c1] || 8.3) + (avg6Map[c2] || grade12Map[c2] || 8.3) + (avg6Map[c3] || grade12Map[c3] || 8.3)).toFixed(2));

  // Realistic National Graduation Exam estimation from transcript score:
  // Transcript 28.1/30 -> Real exam typically 25.5 - 27.5/30 (deflation of ~0.6 to 2.6 pts due to exam differentiation)
  const estLow = Number(Math.max(15, Math.min(29.0, grade12ComboScore - 2.6)).toFixed(2));
  const estHigh = Number(Math.max(estLow + 0.5, Math.min(29.5, grade12ComboScore - 0.6)).toFixed(2));
  const estMid = Number(((estLow + estHigh) / 2).toFixed(2));

  const strongestSubjects = [...rows]
    .filter(r => !r.notStudied && r.avgGrade12 !== null)
    .sort((a, b) => (b.avgGrade12 || 0) - (a.avgGrade12 || 0))
    .slice(0, 4)
    .map(r => `${r.label} (${r.avgGrade12})`);

  const risingSubjects = rows.filter(r => r.trendLabel.startsWith('Tăng mạnh')).map(r => r.label);
  const seniorGrowthNote = risingSubjects.length > 0
    ? `Điểm các môn ${risingSubjects.join(', ')} tăng rõ rệt ở lớp 12, cho thấy đà bứt phá rất tốt trước kỳ thi.`
    : 'Phong độ học tập duy trì ổn định qua cả 3 năm THPT.';

  const litRow = rows.find(r => r.key === 'literature');
  const mathRow = rows.find(r => r.key === 'math');
  const weakestMandatoryNote = (litRow?.avgGrade12 ?? 8) < (mathRow?.avgGrade12 ?? 8.5)
    ? `Ngữ văn (TB lớp 12: ${litRow?.avgGrade12 ?? 8.0}) thấp hơn nhóm môn tự nhiên; vì Văn là môn thi bắt buộc của kỳ thi tốt nghiệp THPT nên em cần giữ mức ổn định từ 7.5–8.0 trở lên.`
    : 'Các môn bắt buộc (Toán, Ngữ văn) đều đạt nền tảng an toàn cao.';

  return {
    subjectRows: rows,
    electiveSubjects,
    primaryComboCode: chosenCombo.code,
    primaryComboName: chosenCombo.name,
    grade12ComboScore,
    avg6SemComboScore,
    estimatedExamRange: [estLow, estHigh],
    estimatedExamMidpoint: estMid,
    strongestSubjects,
    seniorGrowthNote,
    weakestMandatoryNote
  };
}

// ============================================================================
// 3. KHO DỮ LIỆU CHƯƠNG TRÌNH ĐÀO TẠO & TRƯỜNG ĐẠI HỌC ĐÃ TỔ CHỨC LẠI (2026)
// ============================================================================

export interface CuratedUniversityProgram {
  id: string;
  schoolCode: string;
  schoolName: string;
  city: string;
  region: 'BAC' | 'TRUNG' | 'NAM' | 'DBSCL';
  domain: 'IT_CS_AI' | 'ENGINEERING_SEMI' | 'BUSINESS_ECONOMICS' | 'MEDICAL_PHARMA' | 'LAW_SOCIAL_MEDIA' | 'PEDAGOGY' | 'ARTS_ARCHITECTURE';
  programName: string;
  programType: 'CHUAN' | 'CLC_TIEN_TIEN' | 'QUOC_TE_LIEN_KET';
  benchmarkDisplay: string;
  benchmarkScale30Equiv: number;
  tuitionPerYearMln: number;
  tuitionDisplay: string;
  admissionMethodNote: string;
  strategicNote: string;
  isExtremeCutoffWarning?: boolean;
}

export const CURATED_UNIVERSITY_PROGRAMS_2026: CuratedUniversityProgram[] = [
  // --- ĐẠI HỌC CẦN THƠ (CẦN THƠ - ĐBSCL) ---
  {
    id: 'ctu_cntt_chuan',
    schoolCode: 'TCT',
    schoolName: 'ĐH Cần Thơ',
    city: 'Cần Thơ',
    region: 'DBSCL',
    domain: 'IT_CS_AI',
    programName: 'Công nghệ thông tin (Chương trình chuẩn)',
    programType: 'CHUAN',
    benchmarkDisplay: '24.78 / 30 (2025)',
    benchmarkScale30Equiv: 24.78,
    tuitionPerYearMln: 37,
    tuitionDisplay: 'Khóa 52 khoảng 966.000đ/tín chỉ (~150 triệu cả khóa, khoảng 37 triệu/năm)',
    admissionMethodNote: 'Xét điểm thi THPT & Học bạ (A00, A01)',
    strategicNote: 'Trường trọng điểm quốc gia số 1 vùng ĐBSCL, nguyện vọng an toàn rất vững chắc.'
  },
  {
    id: 'ctu_khmt_chuan',
    schoolCode: 'TCT',
    schoolName: 'ĐH Cần Thơ',
    city: 'Cần Thơ',
    region: 'DBSCL',
    domain: 'IT_CS_AI',
    programName: 'Khoa học máy tính',
    programType: 'CHUAN',
    benchmarkDisplay: '23.07 / 30 (2025)',
    benchmarkScale30Equiv: 23.07,
    tuitionPerYearMln: 37,
    tuitionDisplay: 'Khoảng 37 triệu/năm (~150 triệu cả khóa)',
    admissionMethodNote: 'Xét điểm thi THPT (A00, A01)',
    strategicNote: 'Đúng đam mê Khoa học máy tính, khả năng đậu rất cao với học lực khá giỏi.'
  },
  {
    id: 'ctu_ai_chuan',
    schoolCode: 'TCT',
    schoolName: 'ĐH Cần Thơ',
    city: 'Cần Thơ',
    region: 'DBSCL',
    domain: 'IT_CS_AI',
    programName: 'Trí tuệ nhân tạo',
    programType: 'CHUAN',
    benchmarkDisplay: '23.04 / 30 (2025)',
    benchmarkScale30Equiv: 23.04,
    tuitionPerYearMln: 37,
    tuitionDisplay: 'Khoảng 37 triệu/năm (~150 triệu cả khóa)',
    admissionMethodNote: 'Xét điểm thi THPT (A00, A01)',
    strategicNote: 'Ngành mũi nhọn hợp nhóm Holland I (Nghiên cứu), điểm chuẩn rất an toàn tại Cần Thơ.'
  },
  {
    id: 'ctu_cntt_clc',
    schoolCode: 'TCT',
    schoolName: 'ĐH Cần Thơ',
    city: 'Cần Thơ',
    region: 'DBSCL',
    domain: 'IT_CS_AI',
    programName: 'Công nghệ thông tin (Chương trình Chất lượng cao)',
    programType: 'CLC_TIEN_TIEN',
    benchmarkDisplay: '20.25 / 30',
    benchmarkScale30Equiv: 20.25,
    tuitionPerYearMln: 45,
    tuitionDisplay: 'Khoảng 42 – 48 triệu/năm (cao hơn chương trình chuẩn)',
    admissionMethodNote: 'Xét điểm thi THPT & V-SAT',
    strategicNote: 'Điểm chuẩn rất mềm (20.25đ), môi trường tiếng Anh tăng cường, hoàn toàn nằm trong ngân sách.'
  },

  // --- ĐH CÔNG NGHỆ KỸ THUẬT / SƯ PHẠM KỸ THUẬT TP.HCM (HCMUTE - TP.HCM) ---
  {
    id: 'hcmute_attt',
    schoolCode: 'SPK',
    schoolName: 'ĐH Sư phạm Kỹ thuật / Công nghệ Kỹ thuật TP.HCM',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'An toàn thông tin',
    programType: 'CHUAN',
    benchmarkDisplay: '24.20 / 30 (2026)',
    benchmarkScale30Equiv: 24.2,
    tuitionPerYearMln: 42,
    tuitionDisplay: 'Khoảng 32,6 – 58 triệu/năm tùy chương trình',
    admissionMethodNote: 'Điểm thi THPT, ĐGNL ĐHQG-HCM, Học bạ',
    strategicNote: 'Trường kỹ thuật thực hành hàng đầu tại TP.HCM, điểm chuẩn vừa tầm an toàn.'
  },
  {
    id: 'hcmute_ktdl',
    schoolCode: 'SPK',
    schoolName: 'ĐH Sư phạm Kỹ thuật / Công nghệ Kỹ thuật TP.HCM',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Kỹ thuật dữ liệu',
    programType: 'CHUAN',
    benchmarkDisplay: '24.75 / 30 (2026)',
    benchmarkScale30Equiv: 24.75,
    tuitionPerYearMln: 42,
    tuitionDisplay: 'Khoảng 32,6 – 58 triệu/năm tùy chương trình',
    admissionMethodNote: 'Điểm thi THPT, ĐGNL ĐHQG-HCM',
    strategicNote: 'Cực hợp tư duy logic và mật mã Holland R-I, cơ hội thực tập doanh nghiệp rộng mở tại TP.HCM.'
  },
  {
    id: 'hcmute_cntt',
    schoolCode: 'SPK',
    schoolName: 'ĐH Sư phạm Kỹ thuật / Công nghệ Kỹ thuật TP.HCM',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Công nghệ thông tin',
    programType: 'CHUAN',
    benchmarkDisplay: '26.40 / 30 (2026)',
    benchmarkScale30Equiv: 26.4,
    tuitionPerYearMln: 42,
    tuitionDisplay: 'Khoảng 32,6 – 58 triệu/năm tùy chương trình',
    admissionMethodNote: 'Điểm thi THPT (A00, A01) & ĐGNL',
    strategicNote: 'Ngành mũi nhọn của trường, nằm đúng vùng điểm dự kiến 25.5–27.5 của học sinh giỏi.'
  },

  // --- ĐH CÔNG NGHIỆP TP.HCM (IUH - TP.HCM) ---
  {
    id: 'iuh_cntt_khmt',
    schoolCode: 'IUH',
    schoolName: 'ĐH Công nghiệp TP.HCM (IUH)',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Nhóm ngành CNTT, Khoa học máy tính, Kỹ thuật phần mềm',
    programType: 'CHUAN',
    benchmarkDisplay: '23.50 – 25.80 / 30 (Toàn trường 17–26đ)',
    benchmarkScale30Equiv: 24.5,
    tuitionPerYearMln: 34,
    tuitionDisplay: 'Khoảng 32 – 36 triệu/năm',
    admissionMethodNote: 'Điểm thi THPT, ĐGNL ĐHQG-HCM, Học bạ',
    strategicNote: 'Nguyện vọng giữa/an toàn rất tốt tại trung tâm TP.HCM, đào tạo gắn liền thực tiễn doanh nghiệp.'
  },

  // --- ĐH CÔNG NGHỆ THÔNG TIN - ĐHQG TP.HCM (UIT - TP.HCM) ---
  {
    id: 'uit_ktpm',
    schoolCode: 'QSC',
    schoolName: 'ĐH Công nghệ Thông tin – ĐHQG TP.HCM (UIT)',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Kỹ thuật phần mềm',
    programType: 'CHUAN',
    benchmarkDisplay: '76.0 / 100 (Xét tổng hợp, ~22.8–25.0/30)',
    benchmarkScale30Equiv: 25.2,
    tuitionPerYearMln: 37,
    tuitionDisplay: 'Khoảng 37 triệu/năm',
    admissionMethodNote: 'Phương thức xét tuyển tổng hợp Thang 100 (THPT + ĐGNL + Học bạ + Điểm cộng)',
    strategicNote: 'Trường chuyên CNTT hàng đầu ĐHQG-HCM; cần thi ĐGNL ĐHQG-HCM để tối ưu điểm xét tuyển tổng hợp.'
  },
  {
    id: 'uit_cntt',
    schoolCode: 'QSC',
    schoolName: 'ĐH Công nghệ Thông tin – ĐHQG TP.HCM (UIT)',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Công nghệ thông tin',
    programType: 'CHUAN',
    benchmarkDisplay: '84.2 / 100 (Xét tổng hợp, ~25.26/30)',
    benchmarkScale30Equiv: 25.8,
    tuitionPerYearMln: 37,
    tuitionDisplay: 'Khoảng 37 triệu/năm',
    admissionMethodNote: 'Phương thức tổng hợp Thang 100 (ĐGNL ĐHQG-HCM + THPT + IELTS)',
    strategicNote: 'Nhóm vừa sức trọng tâm nếu chuẩn bị tốt kỳ thi ĐGNL ĐHQG-HCM và chứng chỉ IELTS.'
  },
  {
    id: 'uit_ktmt',
    schoolCode: 'QSC',
    schoolName: 'ĐH Công nghệ Thông tin – ĐHQG TP.HCM (UIT)',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Kỹ thuật máy tính & Thiết kế Vi mạch',
    programType: 'CHUAN',
    benchmarkDisplay: '84.0 / 100 (Xét tổng hợp, ~25.20/30)',
    benchmarkScale30Equiv: 25.7,
    tuitionPerYearMln: 37,
    tuitionDisplay: 'Khoảng 37 triệu/năm',
    admissionMethodNote: 'Phương thức tổng hợp Thang 100',
    strategicNote: 'Rất hợp học sinh có điểm Vật lý, Toán, Hóa cao và nhóm Holland R (Kỹ thuật) nổi bật.'
  },
  {
    id: 'uit_khmt',
    schoolCode: 'QSC',
    schoolName: 'ĐH Công nghệ Thông tin – ĐHQG TP.HCM (UIT)',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Khoa học máy tính',
    programType: 'CHUAN',
    benchmarkDisplay: '88.5 / 100 (Xét tổng hợp, ~26.55/30)',
    benchmarkScale30Equiv: 26.7,
    tuitionPerYearMln: 37,
    tuitionDisplay: 'Khoảng 37 triệu/năm',
    admissionMethodNote: 'Phương thức tổng hợp Thang 100',
    strategicNote: 'Ngành mũi nhọn của UIT, khớp trực tiếp đam mê Khoa học máy tính.'
  },
  {
    id: 'uit_attt',
    schoolCode: 'QSC',
    schoolName: 'ĐH Công nghệ Thông tin – ĐHQG TP.HCM (UIT)',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'An toàn thông tin',
    programType: 'CHUAN',
    benchmarkDisplay: '88.7 / 100 (Xét tổng hợp, ~26.61/30)',
    benchmarkScale30Equiv: 26.75,
    tuitionPerYearMln: 37,
    tuitionDisplay: 'Khoảng 37 triệu/năm',
    admissionMethodNote: 'Phương thức tổng hợp Thang 100',
    strategicNote: 'Đào tạo chuyên gia bảo mật, kiểm thử xâm nhập và an ninh hệ thống hàng đầu miền Nam.'
  },
  {
    id: 'uit_khdl',
    schoolCode: 'QSC',
    schoolName: 'ĐH Công nghệ Thông tin – ĐHQG TP.HCM (UIT)',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Khoa học dữ liệu',
    programType: 'CHUAN',
    benchmarkDisplay: '91.7 / 100 (Mục tiêu cao, ~27.5/30)',
    benchmarkScale30Equiv: 27.6,
    tuitionPerYearMln: 37,
    tuitionDisplay: 'Khoảng 37 triệu/năm',
    admissionMethodNote: 'Phương thức tổng hợp Thang 100',
    strategicNote: 'Nhóm thử sức mục tiêu cao cho học sinh có điểm Toán, Tin, Anh xuất sắc.'
  },

  // --- ĐH BÁCH KHOA - ĐHQG TP.HCM (HCMUT / QSB - TP.HCM) ---
  {
    id: 'hcmut_khmt_chuan',
    schoolCode: 'QSB',
    schoolName: 'ĐH Bách khoa – ĐHQG TP.HCM',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Khoa học máy tính (Chương trình chuẩn)',
    programType: 'CHUAN',
    benchmarkDisplay: '84.23 – 85.45 / 100 (Thang tổng hợp Bách khoa)',
    benchmarkScale30Equiv: 27.5,
    tuitionPerYearMln: 33,
    tuitionDisplay: 'Khoảng 31,5 – 35 triệu/năm',
    admissionMethodNote: 'Xét tuyển tổng hợp ĐHBK (ĐGNL + THPT + Học bạ)',
    strategicNote: 'Mục tiêu thử sức danh giá nhất khối kỹ thuật miền Nam.'
  },
  {
    id: 'hcmut_khmt_nhat',
    schoolCode: 'QSB',
    schoolName: 'ĐH Bách khoa – ĐHQG TP.HCM',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Khoa học máy tính (Chương trình Định hướng Nhật Bản)',
    programType: 'CLC_TIEN_TIEN',
    benchmarkDisplay: '78.69 / 100 (Mềm hơn hệ chuẩn ~6 điểm)',
    benchmarkScale30Equiv: 26.2,
    tuitionPerYearMln: 65,
    tuitionDisplay: 'Khoảng 60 – 80 triệu/năm (Rất phù hợp ngân sách rộng)',
    admissionMethodNote: 'Xét tuyển tổng hợp ĐHBK',
    strategicNote: 'Cánh cửa chiến lược cực kỳ khôn ngoan để vào thẳng Khoa học máy tính Bách khoa với điểm chuẩn mềm hơn hệ chuẩn.'
  },
  {
    id: 'hcmut_khmt_qt',
    schoolCode: 'QSB',
    schoolName: 'ĐH Bách khoa – ĐHQG TP.HCM',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Khoa học máy tính (Chuyển tiếp Quốc tế Úc / New Zealand)',
    programType: 'QUOC_TE_LIEN_KET',
    benchmarkDisplay: '70.84 / 100 (Điểm chuẩn dễ thở nhất tại Bách khoa)',
    benchmarkScale30Equiv: 24.8,
    tuitionPerYearMln: 85,
    tuitionDisplay: 'Khoảng 80 – 90 triệu/năm tại VN (Du học chuyển tiếp 2 năm cuối)',
    admissionMethodNote: 'Xét tuyển tổng hợp + Tiếng Anh',
    strategicNote: 'Đặc biệt đáng cân nhắc khi gia đình có ngân sách lớn (như 400 triệu/năm) và học sinh giỏi Tiếng Anh (9.2–9.5).'
  },

  // --- ĐH FPT (TP.HCM & CẦN THƠ) ---
  {
    id: 'fpt_cntt_ai',
    schoolCode: 'FPT',
    schoolName: 'ĐH FPT (Cơ sở TP.HCM & Cần Thơ)',
    city: 'TP.HCM / Cần Thơ',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Kỹ thuật phần mềm, Trí tuệ nhân tạo & Hệ thống thông tin',
    programType: 'CLC_TIEN_TIEN',
    benchmarkDisplay: '21.00 / 30 (hoặc Top 50 SchoolRank)',
    benchmarkScale30Equiv: 21.5,
    tuitionPerYearMln: 57.4,
    tuitionDisplay: 'Khoảng 57,4 triệu/năm (chỉ chiếm ~14% ngân sách 400 triệu)',
    admissionMethodNote: 'Học bạ SchoolRank, Điểm thi THPT, Học bổng tài năng',
    strategicNote: 'Môi trường giàu hoạt động CLB, thuyết trình và thực tập doanh nghiệp OJT — giúp cải thiện giao tiếp rất nhanh.'
  },

  // --- CÁC CHƯƠNG TRÌNH ĐIỂM KỊCH TRẦN (CẢNH BÁO TRÁNH NẾU ĐIỂM DỰ KIẾN < 28.5) ---
  {
    id: 'uit_ai_extreme',
    schoolCode: 'QSC',
    schoolName: 'ĐH Công nghệ Thông tin – ĐHQG TP.HCM (UIT)',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Trí tuệ nhân tạo (UIT)',
    programType: 'CHUAN',
    benchmarkDisplay: '100 / 100 (Tương đương 30.0 / 30 tuyệt đối)',
    benchmarkScale30Equiv: 30.0,
    tuitionPerYearMln: 37,
    tuitionDisplay: 'Khoảng 37 triệu/năm',
    admissionMethodNote: 'Đòi hỏi giải Quốc gia / Điểm tuyệt đối',
    strategicNote: 'Điểm chuẩn kịch trần 30/30, vượt xa khả năng thi thông thường — nên tránh đặt làm nguyện vọng chính để không lãng phí cơ hội.',
    isExtremeCutoffWarning: true
  },
  {
    id: 'hcmus_khmt_tt_extreme',
    schoolCode: 'QST',
    schoolName: 'ĐH Khoa học Tự nhiên – ĐHQG TP.HCM (HCMUS)',
    city: 'TP.HCM',
    region: 'NAM',
    domain: 'IT_CS_AI',
    programName: 'Khoa học máy tính (Chương trình Tiên tiến) & Trí tuệ nhân tạo',
    programType: 'CLC_TIEN_TIEN',
    benchmarkDisplay: '29.32 / 30 (KHMT Tiên tiến) · 28.68 / 30 (AI)',
    benchmarkScale30Equiv: 29.32,
    tuitionPerYearMln: 55,
    tuitionDisplay: 'Khoảng 45 – 65 triệu/năm',
    admissionMethodNote: 'Điểm thi THPT & Ưu tiên xét tuyển ĐHQG',
    strategicNote: 'Mức điểm 28.68 – 29.32/30 quá rủi ro so với mức dự kiến 25.5–27.5/30; chỉ nên tham khảo, không nên dồn rủi ro vào đây.',
    isExtremeCutoffWarning: true
  },

  // --- MIỀN BẮC & MIỀN TRUNG (BỔ SUNG CHO HỆ THỐNG TOÀN QUỐC) ---
  {
    id: 'hust_it1',
    schoolCode: 'BKA',
    schoolName: 'ĐH Bách khoa Hà Nội',
    city: 'Hà Nội',
    region: 'BAC',
    domain: 'IT_CS_AI',
    programName: 'Khoa học máy tính (IT1) & Kỹ thuật máy tính (IT2)',
    programType: 'CHUAN',
    benchmarkDisplay: '28.50 – 29.27 / 30 (TSA: 83–85/100)',
    benchmarkScale30Equiv: 28.8,
    tuitionPerYearMln: 34,
    tuitionDisplay: 'Khoảng 30 – 38 triệu/năm',
    admissionMethodNote: 'Đánh giá tư duy TSA + Điểm thi THPT + Xét tuyển tài năng',
    strategicNote: 'Trường đầu tàu kỹ thuật miền Bắc; nếu điểm dự kiến < 27.5 nên chọn chương trình Việt-Nhật (IT-E6) hoặc Điện tử Viễn thông.'
  },
  {
    id: 'uet_cntt',
    schoolCode: 'QHI',
    schoolName: 'ĐH Công nghệ – ĐHQG Hà Nội (UET)',
    city: 'Hà Nội',
    region: 'BAC',
    domain: 'IT_CS_AI',
    programName: 'Công nghệ thông tin & Khoa học máy tính',
    programType: 'CHUAN',
    benchmarkDisplay: '26.80 – 27.80 / 30',
    benchmarkScale30Equiv: 27.1,
    tuitionPerYearMln: 38,
    tuitionDisplay: 'Khoảng 35 – 40 triệu/năm',
    admissionMethodNote: 'Điểm thi THPT, ĐGNL HSA, Chứng chỉ IELTS + Điểm thi',
    strategicNote: 'Trường trọng điểm CNTT của ĐHQGHN, ưu thế lớn nếu có IELTS từ 6.5 trở lên.'
  },
  {
    id: 'ptit_cntt',
    schoolCode: 'BVH',
    schoolName: 'Học viện Công nghệ Bưu chính Viễn thông (PTIT)',
    city: 'Hà Nội / TP.HCM',
    region: 'BAC',
    domain: 'IT_CS_AI',
    programName: 'Công nghệ thông tin & An toàn thông tin',
    programType: 'CHUAN',
    benchmarkDisplay: '25.40 – 26.40 / 30 (Cơ sở TP.HCM: 23.50 – 24.80)',
    benchmarkScale30Equiv: 25.6,
    tuitionPerYearMln: 35,
    tuitionDisplay: 'Khoảng 32 – 39 triệu/năm',
    admissionMethodNote: 'Điểm thi THPT, ĐGNL, Xét tuyển kết hợp IELTS',
    strategicNote: 'Nguyện vọng vừa sức và an toàn rất uy tín cho cả miền Bắc và miền Nam.'
  },
  {
    id: 'dut_cntt',
    schoolCode: 'DDK',
    schoolName: 'ĐH Bách khoa – ĐH Đà Nẵng',
    city: 'Đà Nẵng',
    region: 'TRUNG',
    domain: 'IT_CS_AI',
    programName: 'Công nghệ thông tin (Đặc thù & CLC Nhật)',
    programType: 'CHUAN',
    benchmarkDisplay: '26.20 – 27.10 / 30 (Hệ Nhật: 24.50/30)',
    benchmarkScale30Equiv: 26.2,
    tuitionPerYearMln: 30,
    tuitionDisplay: 'Khoảng 28 – 32 triệu/năm',
    admissionMethodNote: 'Điểm thi THPT, ĐGNL, Học bạ',
    strategicNote: 'Trường kỹ thuật số 1 miền Trung với mạng lưới doanh nghiệp công nghệ Nhật Bản rộng lớn.'
  },
  {
    id: 'vku_cntt',
    schoolCode: 'VKU',
    schoolName: 'ĐH CNTT & Truyền thông Việt - Hàn (ĐH Đà Nẵng)',
    city: 'Đà Nẵng',
    region: 'TRUNG',
    domain: 'IT_CS_AI',
    programName: 'Công nghệ thông tin, Trí tuệ nhân tạo & Thiết kế Vi mạch',
    programType: 'CHUAN',
    benchmarkDisplay: '23.00 – 24.50 / 30',
    benchmarkScale30Equiv: 23.8,
    tuitionPerYearMln: 18,
    tuitionDisplay: 'Khoảng 16 – 20 triệu/năm (Trường công lập ưu đãi)',
    admissionMethodNote: 'Điểm thi THPT & Học bạ',
    strategicNote: 'Nguyện vọng an toàn chất lượng cao tại miền Trung với học phí cực kỳ tiết kiệm.'
  },
  // --- NHÓM KINH TẾ, TÀI CHÍNH, KIỂM TOÁN & LOGISTICS (BẮC - TRUNG - NAM - ĐBSCL) ---
  {
    id: 'neu_ktqd_chuan',
    schoolCode: 'KHA',
    schoolName: 'ĐH Kinh tế Quốc dân (NEU)',
    city: 'Hà Nội',
    region: 'BAC',
    domain: 'BUSINESS_ECONOMICS',
    programName: 'Kiểm toán, Tài chính - Ngân hàng & Khoa học dữ liệu trong Kinh tế',
    programType: 'CHUAN',
    benchmarkDisplay: '26.50 – 28.40 / 30',
    benchmarkScale30Equiv: 27.4,
    tuitionPerYearMln: 28,
    tuitionDisplay: '24 – 35 triệu/năm (Hệ chuẩn); 45 – 65 triệu/năm (CLC/POHE)',
    admissionMethodNote: 'Điểm thi THPT (A00, A01, D01, D07) & Kết hợp IELTS/SAT/HSA',
    strategicNote: 'Đầu tàu khối ngành Kinh tế - Kiểm toán phía Bắc, kết nối trực tiếp Big4 kiểm toán.'
  },
  {
    id: 'ftu_ktdn',
    schoolCode: 'NTH',
    schoolName: 'Trường ĐH Ngoại thương (FTU)',
    city: 'Hà Nội',
    region: 'BAC',
    domain: 'BUSINESS_ECONOMICS',
    programName: 'Kinh tế đối ngoại, Kinh doanh quốc tế & Logistics',
    programType: 'CHUAN',
    benchmarkDisplay: '27.20 – 28.50 / 30',
    benchmarkScale30Equiv: 27.8,
    tuitionPerYearMln: 30,
    tuitionDisplay: '28 – 32 triệu/năm (Tiêu chuẩn); 50 – 88 triệu/năm (CLC & Tiên tiến)',
    admissionMethodNote: 'THPT & Xét tuyển kết hợp IELTS >= 6.5 / SAT',
    strategicNote: 'Mức điểm top đầu, yêu cầu năng lực ngoại ngữ vượt trội và tư duy toàn cầu.'
  },
  {
    id: 'aof_kiemtoan',
    schoolCode: 'HTC',
    schoolName: 'Học viện Tài chính (AOF)',
    city: 'Hà Nội',
    region: 'BAC',
    domain: 'BUSINESS_ECONOMICS',
    programName: 'Kế toán, Kiểm toán & Tài chính doanh nghiệp',
    programType: 'CHUAN',
    benchmarkDisplay: '25.80 – 26.80 / 30',
    benchmarkScale30Equiv: 26.2,
    tuitionPerYearMln: 26,
    tuitionDisplay: '25 – 28 triệu/năm (Chuẩn); 50 – 55 triệu/năm (CLC)',
    admissionMethodNote: 'Điểm thi THPT (A00, A01, D01, D07) & HSG Quốc gia/Tỉnh',
    strategicNote: 'Trường trọng điểm về Tài chính - Kế toán - Kiểm toán với chi phí rất hợp lý.'
  },
  {
    id: 'ueh_kiemtoan',
    schoolCode: 'KSA',
    schoolName: 'ĐH Kinh tế TP.HCM (UEH)',
    city: 'TP. Hồ Chí Minh',
    region: 'NAM',
    domain: 'BUSINESS_ECONOMICS',
    programName: 'Kiểm toán, Tài chính doanh nghiệp, Fintech & Logistics',
    programType: 'CHUAN',
    benchmarkDisplay: '25.50 – 27.20 / 30 (Phân hiệu Vĩnh Long: 19.00 – 22.00)',
    benchmarkScale30Equiv: 26.3,
    tuitionPerYearMln: 36,
    tuitionDisplay: '32 – 42 triệu/năm (Hệ chuẩn ~1,1 – 1,4 tr/tín chỉ)',
    admissionMethodNote: 'THPT (A00, A01, D01, D07), ĐGNL ĐHQG-HCM & Xét kết hợp IELTS',
    strategicNote: 'Thương hiệu số 1 miền Nam về Kiểm toán, Tài chính & Phân tích dữ liệu kinh doanh.'
  },
  {
    id: 'uel_luat_kt',
    schoolCode: 'QSK',
    schoolName: 'Trường ĐH Kinh tế - Luật (ĐHQG TP.HCM)',
    city: 'TP. Hồ Chí Minh',
    region: 'NAM',
    domain: 'BUSINESS_ECONOMICS',
    programName: 'Kiểm toán, Kinh tế học, Thương mại điện tử & Fintech',
    programType: 'CHUAN',
    benchmarkDisplay: '25.30 – 27.40 / 30 (ĐGNL: 850 – 930/1200)',
    benchmarkScale30Equiv: 26.4,
    tuitionPerYearMln: 30,
    tuitionDisplay: '27,5 – 32 triệu/năm (Hệ chuẩn); ~58 triệu/năm (Tiếng Anh)',
    admissionMethodNote: 'THPT, ĐGNL ĐHQG-HCM & IELTS >= 5.0',
    strategicNote: 'Môi trường ĐHQG-HCM danh giá với mức học phí chuẩn vô cùng cạnh tranh.'
  },
  {
    id: 'ctu_kiemtoan_dbscl',
    schoolCode: 'TCT',
    schoolName: 'Đại học Cần Thơ (CTU)',
    city: 'Cần Thơ',
    region: 'DBSCL',
    domain: 'BUSINESS_ECONOMICS',
    programName: 'Kiểm toán, Kế toán, Tài chính - Ngân hàng & Kinh doanh quốc tế',
    programType: 'CHUAN',
    benchmarkDisplay: '22.80 – 25.40 / 30',
    benchmarkScale30Equiv: 24.1,
    tuitionPerYearMln: 23,
    tuitionDisplay: '21 – 26 triệu/năm (Hệ chuẩn); 38 – 42 triệu/năm (CLC)',
    admissionMethodNote: 'Điểm thi THPT (A00, A01, D01, C00), V-SAT & Học bạ',
    strategicNote: 'Lựa chọn hàng đầu tại ĐBSCL với mức học phí tiết kiệm và cơ hội việc làm khu vực cao.'
  },
  {
    id: 'due_danang',
    schoolCode: 'DDQ',
    schoolName: 'Trường ĐH Kinh tế - ĐH Đà Nẵng',
    city: 'Đà Nẵng',
    region: 'TRUNG',
    domain: 'BUSINESS_ECONOMICS',
    programName: 'Kiểm toán, Marketing, Quản trị kinh doanh & Thương mại điện tử',
    programType: 'CHUAN',
    benchmarkDisplay: '24.00 – 26.50 / 30',
    benchmarkScale30Equiv: 25.1,
    tuitionPerYearMln: 24,
    tuitionDisplay: '22 – 28 triệu/năm (Hệ chuẩn)',
    admissionMethodNote: 'THPT, ĐGNL ĐHQG-HCM & Học bạ THPT',
    strategicNote: 'Trường đào tạo kinh tế - tài chính uy tín nhất khu vực Miền Trung.'
  },
  // --- NHÓM Y DƯỢC & KHOA HỌC SỨC KHỎE ---
  {
    id: 'hmu_ykhoa',
    schoolCode: 'YHB',
    schoolName: 'Trường ĐH Y Hà Nội (YHB)',
    city: 'Hà Nội',
    region: 'BAC',
    domain: 'MEDICAL_PHARMA',
    programName: 'Y khoa, Răng Hàm Mặt (B00)',
    programType: 'CHUAN',
    benchmarkDisplay: '27.60 – 28.30 / 30 (Phân hiệu Thanh Hóa: 25.8 – 26.5)',
    benchmarkScale30Equiv: 28.1,
    tuitionPerYearMln: 55,
    tuitionDisplay: '55,2 – 62,2 triệu/năm (Y khoa/RHM); 16,9 – 33 triệu/năm (Điều dưỡng/YTCC)',
    admissionMethodNote: 'Điểm thi THPT (B00) & Xét kết hợp IELTS/SAT',
    strategicNote: 'Đỉnh cao đào tạo Y khoa phía Bắc, yêu cầu mức điểm Toán-Hóa-Sinh rất cao.'
  },
  {
    id: 'yds_ykhoa',
    schoolCode: 'YDS',
    schoolName: 'Đại học Y Dược TP.HCM (UMP)',
    city: 'TP. Hồ Chí Minh',
    region: 'NAM',
    domain: 'MEDICAL_PHARMA',
    programName: 'Y khoa, Dược học & Điều dưỡng',
    programType: 'CHUAN',
    benchmarkDisplay: 'Y khoa: 27.3 – 27.8 | Dược: 25.2 | Điều dưỡng: 22.5 – 23.8 / 30',
    benchmarkScale30Equiv: 26.2,
    tuitionPerYearMln: 55,
    tuitionDisplay: '30 – 46 triệu/năm (Điều dưỡng/KTYH); 55 – 84,7 triệu/năm (Dược/RHM/Y khoa)',
    admissionMethodNote: 'THPT (B00, A00) & Kết hợp IELTS >= 6.0',
    strategicNote: 'Trường Y Dược hàng đầu phía Nam, thực hành lâm sàng tại các bệnh viện tuyến cuối.'
  },
  {
    id: 'yct_cantho',
    schoolCode: 'YCT',
    schoolName: 'Trường ĐH Y Dược Cần Thơ (CTUMP)',
    city: 'Cần Thơ',
    region: 'DBSCL',
    domain: 'MEDICAL_PHARMA',
    programName: 'Y khoa, Dược học & Kỹ thuật xét nghiệm y học',
    programType: 'CHUAN',
    benchmarkDisplay: '23.00 – 25.80 / 30',
    benchmarkScale30Equiv: 24.8,
    tuitionPerYearMln: 44,
    tuitionDisplay: '37 – 49 triệu/năm tùy ngành đào tạo',
    admissionMethodNote: 'Điểm thi THPT (B00, A00) & V-SAT',
    strategicNote: 'Trường Y Dược trọng điểm phục vụ y tế vùng ĐBSCL, điểm chuẩn vừa tầm hơn HMU/YDS.'
  },
  // --- NHÓM LUẬT, NGOẠI GIAO & TRUYỀN THÔNG ---
  {
    id: 'lph_luat',
    schoolCode: 'LPH',
    schoolName: 'Trường ĐH Luật Hà Nội (HLU)',
    city: 'Hà Nội',
    region: 'BAC',
    domain: 'LAW_SOCIAL_MEDIA',
    programName: 'Luật, Luật kinh tế & Luật thương mại quốc tế',
    programType: 'CHUAN',
    benchmarkDisplay: '25.80 – 28.80 / 30 (theo tổ hợp C00/D01/A01)',
    benchmarkScale30Equiv: 26.6,
    tuitionPerYearMln: 31,
    tuitionDisplay: '28 – 35 triệu/năm (Chuẩn); 55 – 62 triệu/năm (CLC)',
    admissionMethodNote: 'Điểm thi THPT (C00, D01, A01, A00, X19) & Học bạ',
    strategicNote: 'Cơ sở đào tạo pháp lý hàng đầu miền Bắc.'
  },
  {
    id: 'lps_luat_hcm',
    schoolCode: 'LPS',
    schoolName: 'Trường ĐH Luật TP.HCM (ULAW)',
    city: 'TP. Hồ Chí Minh',
    region: 'NAM',
    domain: 'LAW_SOCIAL_MEDIA',
    programName: 'Luật, Luật thương mại quốc tế & Quản trị - Luật',
    programType: 'CHUAN',
    benchmarkDisplay: '24.50 – 27.20 / 30',
    benchmarkScale30Equiv: 25.6,
    tuitionPerYearMln: 36,
    tuitionDisplay: '34 – 41 triệu/năm (Chuẩn); 68 – 78 triệu/năm (CLC)',
    admissionMethodNote: 'THPT (A00, A01, C00, D01, X19) & Xét kết hợp IELTS',
    strategicNote: 'Trường Luật uy tín số 1 khu vực phía Nam.'
  },
  {
    id: 'dav_ngoaigiao',
    schoolCode: 'HQT',
    schoolName: 'Học viện Ngoại giao (HQT)',
    city: 'Hà Nội',
    region: 'BAC',
    domain: 'LAW_SOCIAL_MEDIA',
    programName: 'Quan hệ quốc tế, Truyền thông quốc tế & Luật quốc tế',
    programType: 'CHUAN',
    benchmarkDisplay: '26.50 – 28.60 / 30',
    benchmarkScale30Equiv: 27.2,
    tuitionPerYearMln: 40,
    tuitionDisplay: '34 – 45 triệu/năm',
    admissionMethodNote: 'THPT & Xét tuyển kết hợp IELTS/SAT',
    strategicNote: 'Môi trường đa văn hóa hàng đầu cho Quan hệ quốc tế & Truyền thông.'
  },
  // --- NHÓM SƯ PHẠM & NGÔN NGỮ ---
  {
    id: 'sph_supham',
    schoolCode: 'SPH',
    schoolName: 'Trường ĐH Sư phạm Hà Nội (HNUE)',
    city: 'Hà Nội',
    region: 'BAC',
    domain: 'PEDAGOGY',
    programName: 'Sư phạm Toán, Ngữ văn, Tiếng Anh & Tin học',
    programType: 'CHUAN',
    benchmarkDisplay: '25.50 – 28.90 / 30',
    benchmarkScale30Equiv: 26.8,
    tuitionPerYearMln: 0,
    tuitionDisplay: 'Miễn 100% học phí + cấp 3,63 triệu/tháng (Nghị định 116)',
    admissionMethodNote: 'THPT & Kỳ thi ĐGNL SPT của ĐHSP Hà Nội',
    strategicNote: 'Chi phí bằng 0đ + hỗ trợ sinh hoạt phí suốt 4 năm học cho thí sinh sư phạm.'
  },
  {
    id: 'sps_supham_hcm',
    schoolCode: 'SPS',
    schoolName: 'Trường ĐH Sư phạm TP.HCM (HCMUE)',
    city: 'TP. Hồ Chí Minh',
    region: 'NAM',
    domain: 'PEDAGOGY',
    programName: 'Sư phạm Toán, Tiếng Anh, Ngữ văn & Giáo dục Tiểu học',
    programType: 'CHUAN',
    benchmarkDisplay: '24.80 – 28.60 / 30',
    benchmarkScale30Equiv: 26.2,
    tuitionPerYearMln: 0,
    tuitionDisplay: 'Miễn 100% học phí + cấp 3,63 triệu/tháng (Nghị định 116)',
    admissionMethodNote: 'THPT & Kỳ thi ĐGNL chuyên biệt H-SCA',
    strategicNote: 'Đào tạo giáo viên trọng điểm phía Nam, đầu ra ổn định và miễn học phí hoàn toàn.'
  },
  {
    id: 'ctu_supham_dbscl',
    schoolCode: 'TCT',
    schoolName: 'Đại học Cần Thơ (CTU)',
    city: 'Cần Thơ',
    region: 'DBSCL',
    domain: 'PEDAGOGY',
    programName: 'Sư phạm Toán, Ngữ văn, Tiếng Anh & Tin học',
    programType: 'CHUAN',
    benchmarkDisplay: '24.20 – 27.60 / 30',
    benchmarkScale30Equiv: 25.4,
    tuitionPerYearMln: 0,
    tuitionDisplay: 'Miễn 100% học phí + cấp 3,63 triệu/tháng (Nghị định 116)',
    admissionMethodNote: 'Điểm thi THPT & Xét kết hợp V-SAT',
    strategicNote: 'Phương án Sư phạm trọng điểm ĐBSCL với hỗ trợ tài chính tối đa.'
  },
  // --- NHÓM KỸ THUẬT CƠ ĐIỆN TỬ, BÁN DẪN & Ô TÔ ---
  {
    id: 'hust_vimach',
    schoolCode: 'BKA',
    schoolName: 'Đại học Bách khoa Hà Nội (HUST)',
    city: 'Hà Nội',
    region: 'BAC',
    domain: 'ENGINEERING_SEMI',
    programName: 'Kỹ thuật Vi điện tử - Công nghệ nano & Điều khiển Tự động hóa',
    programType: 'CHUAN',
    benchmarkDisplay: '26.50 – 28.10 / 30 (TSA: 70 – 78/100)',
    benchmarkScale30Equiv: 27.2,
    tuitionPerYearMln: 32,
    tuitionDisplay: '28 – 35 triệu/năm (Hệ chuẩn); 45 – 65 triệu/năm (ELITECH)',
    admissionMethodNote: 'Xét tuyển tài năng, Đánh giá tư duy TSA & THPT',
    strategicNote: 'Hạt nhân quốc gia đào tạo nhân lực Vi mạch bán dẫn và Tự động hóa.'
  },
  {
    id: 'hcmute_oto_cd',
    schoolCode: 'SPK',
    schoolName: 'Trường ĐH Sư phạm Kỹ thuật TP.HCM (HCMUTE)',
    city: 'TP. Hồ Chí Minh',
    region: 'NAM',
    domain: 'ENGINEERING_SEMI',
    programName: 'Công nghệ Kỹ thuật Ô tô, Cơ điện tử & Tự động hóa',
    programType: 'CHUAN',
    benchmarkDisplay: '24.50 – 26.20 / 30',
    benchmarkScale30Equiv: 25.2,
    tuitionPerYearMln: 31,
    tuitionDisplay: '29 – 34 triệu/năm (Hệ Đại trà)',
    admissionMethodNote: 'THPT, ĐGNL ĐHQG-HCM & Học bạ',
    strategicNote: 'Thế mạnh số 1 thực hành Ô tô - Cơ điện tử khu vực phía Nam.'
  }
];

// ============================================================================
// 4. CẤU TRÚC BỨC TRANH TOÀN CẢNH TƯƠNG LAI (360° FUTURE PANORAMA CONTRACT)
// ============================================================================

export interface MajorPriorityGroup {
  priorityLabel: string;
  badgeColor: 'blue' | 'emerald' | 'amber' | 'purple';
  majors: string[];
  whyFit: string;
}

export interface StratifiedProgramRecommendation {
  schoolName: string;
  schoolCode: string;
  city: string;
  programName: string;
  benchmarkDisplay: string;
  tuitionDisplay: string;
  whyFit: string;
}

export interface FuturePanoramaReport {
  generatedBy: string;
  studentName: string;
  reportDate: string;
  // 1. Em là ai?
  identitySection: {
    mbtiCode: string;
    mbtiTitle: string;
    mbtiExplanation: string;
    hollandCode: string;
    hollandBreakdown: Array<{ code: string; name: string; score: number; comment: string }>;
    hollandSummary: string;
    selfAssessment: {
      passion: string;
      strength: string;
      barrier: string;
    };
    synthesisInsight: string; // Nhận định giao thoa MBTI vs Holland + cách vượt qua rào cản
  };
  // 2. Nhóm ngành & Vai trò nghề nghiệp
  majorGroups: MajorPriorityGroup[];
  recommendedCareerRoles: Array<{
    roleTitle: string;
    whyMatchesPersonality: string;
    dailyWorkSnapshot: string;
    salaryProgression: string;
  }>;
  // 3. Phân tích Bảng điểm 6 học kỳ + 2 môn tự chọn
  academicSection: {
    comboCode: string;
    comboName: string;
    grade12ComboScore: number;
    estimatedExamRange: [number, number];
    strongestSubjectsNote: string;
    growthTrendNote: string;
    mandatorySubjectNote: string;
    examMethodAdvice: string;
  };
  // 4. Ngân sách & Địa điểm
  budgetLocationSection: {
    annualBudgetMln: number;
    locationNames: string;
    budgetEvaluation: string;
    locationComparison: string;
  };
  // 5. Phân tầng Trường, Ngành, Điểm chuẩn, Học phí (4 nhóm)
  universityTiers: {
    safeGroup: StratifiedProgramRecommendation[];
    targetGroup: StratifiedProgramRecommendation[];
    reachGroup: StratifiedProgramRecommendation[];
    avoidWarnings: Array<{ schoolAndProgram: string; benchmarkDisplay: string; reason: string }>;
  };
  // 6. Lộ trình xếp Nguyện vọng (NV1 -> NV4)
  preferenceRoadmap: Array<{
    order: number;
    targetProgram: string;
    tierLabel: string;
    rationale: string;
  }>;
  // 7. Bức tranh tương lai 5-10 năm & Việc cần làm ngay
  futureTimeline: Array<{
    phase: string;
    title: string;
    actions: string[];
    expectedOutcome: string;
  }>;
  immediateActions: string[];
}

/**
 * Xây dựng Bức tranh Toàn cảnh 360° (Deterministic + Enriched từ dữ liệu thật của học sinh),
 * đồng thời dùng làm baseline/fallback chuẩn xác 100% khi kết hợp với DeepSeek API.
 */
export function buildStructuredFuturePanorama(params: {
  studentName?: string;
  mbtiType?: string;
  riasecScores: Record<'R' | 'I' | 'A' | 'S' | 'E' | 'C', number | ''>;
  careerInterests: string;
  careerStrengths: string;
  careerWeaknesses: string;
  gradebookSummary: GradebookAnalysisSummary;
  maxTuitionMln: number;
  selectedRegions: Array<'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'>;
  chosenMajorName?: string;
}): FuturePanoramaReport {
  const name = (params.studentName || '').trim() || 'Học sinh NEXORA';
  const mbtiKey = (params.mbtiType || 'ESFJ').toUpperCase();
  const mbti = MBTI_PROFILES_CATALOG[mbtiKey] || MBTI_PROFILES_CATALOG.ESFJ;

  const rScore = typeof params.riasecScores.R === 'number' ? params.riasecScores.R : 0;
  const iScore = typeof params.riasecScores.I === 'number' ? params.riasecScores.I : 0;
  const aScore = typeof params.riasecScores.A === 'number' ? params.riasecScores.A : 0;
  const sScore = typeof params.riasecScores.S === 'number' ? params.riasecScores.S : 0;
  const eScore = typeof params.riasecScores.E === 'number' ? params.riasecScores.E : 0;
  const cScore = typeof params.riasecScores.C === 'number' ? params.riasecScores.C : 0;
  const hasRiasecInput = rScore + iScore + aScore + sScore + eScore + cScore > 0;

  const hollandItems = [
    { code: 'R', name: 'Kỹ thuật (Realistic)', score: rScore },
    { code: 'I', name: 'Nghiên cứu (Investigative)', score: iScore },
    { code: 'E', name: 'Quản lý (Enterprising)', score: eScore },
    { code: 'S', name: 'Xã hội (Social)', score: sScore },
    { code: 'C', name: 'Nghiệp vụ (Conventional)', score: cScore },
    { code: 'A', name: 'Nghệ thuật (Artistic)', score: aScore }
  ].sort((a, b) => b.score - a.score);

  const top2Holland = hasRiasecInput ? hollandItems.slice(0, 2).map(x => x.code).join('–') : 'Chưa đo';
  const hollandBreakdown = hollandItems.map(item => {
    let comment = !hasRiasecInput
      ? 'Chưa có dữ liệu — hãy làm bài trắc nghiệm Holland hoặc nhập điểm (0–100)'
      : 'Thấp: ít hứng thú với nhóm công việc này';
    if (hasRiasecInput && item.score >= 70) {
      comment = item.code === 'R'
        ? 'Rất cao: thích làm việc với hệ thống kỹ thuật, thiết bị, thực hành thực tế'
        : item.code === 'I'
          ? 'Rất cao: thích phân tích logic, nghiên cứu dữ liệu, tìm hiểu bản chất vấn đề'
          : item.code === 'E'
            ? 'Rất cao: nổi bật về kinh doanh, lãnh đạo, thương lượng và quản lý'
            : item.code === 'S'
              ? 'Rất cao: thích hỗ trợ, giảng dạy, chăm sóc con người và cộng đồng'
              : item.code === 'C'
                ? 'Rất cao: chính xác, kỷ luật, phù hợp tài chính, kiểm toán và số liệu'
                : 'Rất cao: giàu thẩm mỹ, sáng tạo thiết kế và ngôn ngữ nghệ thuật';
    } else if (hasRiasecInput && item.score >= 45) {
      comment = 'Trung bình khá: có thể kết hợp bổ trợ tốt cho vai trò phối hợp trong ngành';
    }
    return { ...item, comment };
  });

  const passion = params.careerInterests.trim() || 'Đang khám phá nhóm ngành phù hợp';
  const strength = params.careerStrengths.trim() || 'Chờ cập nhật thế mạnh học tập';
  const barrier = params.careerWeaknesses.trim() || 'Chưa ghi nhận rào cản cụ thể';

  const contextSignal = `${passion} ${strength} ${params.chosenMajorName || ''} ${params.gradebookSummary.primaryComboCode}`.toLowerCase();

  let detectedDomain: CuratedUniversityProgram['domain'] = 'IT_CS_AI';
  if (/(kiểm toán|kế toán|tài chính|ngân hàng|kinh tế|kinh doanh|thương mại|marketing|logistics|fintech|e0|c14|x17)/.test(contextSignal) || (cScore >= 60 && eScore >= 55 && cScore + eScore > rScore + iScore)) {
    detectedDomain = 'BUSINESS_ECONOMICS';
  } else if (/(y khoa|y dược|bác sĩ|dược|điều dưỡng|răng hàm|sức khỏe|y tế|b00|b08)/.test(contextSignal)) {
    detectedDomain = 'MEDICAL_PHARMA';
  } else if (/(luật|ngoại giao|quan hệ quốc tế|báo chí|truyền thông|tâm lý|xã hội|c00|d66|x25)/.test(contextSignal)) {
    detectedDomain = 'LAW_SOCIAL_MEDIA';
  } else if (/(sư phạm|giáo dục|giáo viên|ngôn ngữ|mầm non|tiểu học)/.test(contextSignal)) {
    detectedDomain = 'PEDAGOGY';
  } else if (/(cơ khí|điện tử|tự động hóa|ô tô|vi mạch|bán dẫn|cơ điện tử|xây dựng|kiến trúc)/.test(contextSignal)) {
    detectedDomain = 'ENGINEERING_SEMI';
  } else if (hasRiasecInput && eScore + cScore > rScore + iScore + 15) {
    detectedDomain = 'BUSINESS_ECONOMICS';
  } else if (hasRiasecInput && sScore > rScore + 15 && sScore > iScore + 10) {
    detectedDomain = /hóa|sinh/i.test(params.gradebookSummary.primaryComboName) ? 'MEDICAL_PHARMA' : 'PEDAGOGY';
  }

  const domainDisplayMap: Record<CuratedUniversityProgram['domain'], string> = {
    IT_CS_AI: 'Khoa học máy tính, Dữ liệu & Công nghệ thông tin',
    ENGINEERING_SEMI: 'Kỹ thuật Công nghiệp, Vi mạch Bán dẫn & Cơ điện tử',
    BUSINESS_ECONOMICS: 'Kinh tế, Kiểm toán, Tài chính & Quản trị Kinh doanh',
    MEDICAL_PHARMA: 'Y Dược & Khoa học Sức khỏe',
    LAW_SOCIAL_MEDIA: 'Luật, Quan hệ Quốc tế & Truyền thông Đa phương tiện',
    PEDAGOGY: 'Sư phạm & Khoa học Giáo dục / Ngôn ngữ',
    ARTS_ARCHITECTURE: 'Kiến trúc, Thiết kế & Nghệ thuật Sáng tạo'
  };
  const domainLabel = domainDisplayMap[detectedDomain];

  const synthesisInsight = `Kết hợp giữa tính cách ${mbti.code} (${mbti.title}), ${hasRiasecInput ? `mật mã Holland ${top2Holland}` : 'hồ sơ năng lực hiện tại'}, sở thích "${passion}" và tổ hợp học lực ${params.gradebookSummary.primaryComboCode} (${params.gradebookSummary.grade12ComboScore > 0 ? `${params.gradebookSummary.grade12ComboScore}/30` : 'chờ nhập điểm'}), hướng phát triển tối ưu nhất cho em là nhóm ngành ${domainLabel}. Trong đó, năng lực học tập và sở thích xác định LĨNH VỰC chuyên môn, còn tính cách ${mbti.code} định hình VAI TRÒ công việc giúp em phát huy thế mạnh "${strength}". Về rào cản "${barrier}", ${mbti.communicationAdvice}`;

  const domainMajorGroupsMap: Record<CuratedUniversityProgram['domain'], MajorPriorityGroup[]> = {
    BUSINESS_ECONOMICS: [
      { priorityLabel: 'Ưu tiên 1 (Khớp đam mê & nhu cầu cao nhất)', badgeColor: 'blue', majors: ['Kiểm toán', 'Tài chính - Ngân hàng', 'Kinh doanh quốc tế'], whyFit: `Phù hợp định hướng "${passion}" và nền tảng ${params.gradebookSummary.primaryComboCode}.` },
      { priorityLabel: 'Ưu tiên 2 (Phân tích & Kinh tế số)', badgeColor: 'emerald', majors: ['Khoa học dữ liệu trong Kinh tế', 'Công nghệ tài chính (Fintech)', 'Thương mại điện tử'], whyFit: `Kết hợp tư duy phân tích định lượng và xu hướng chuyển đổi số tài chính.` },
      { priorityLabel: 'Ưu tiên 3 (Chuỗi cung ứng & Quản trị)', badgeColor: 'amber', majors: ['Logistics & Quản lý chuỗi cung ứng', 'Quản trị kinh doanh', 'Marketing'], whyFit: `Mở rộng cơ hội việc làm tại các tập đoàn đa quốc gia và doanh nghiệp xuất nhập khẩu.` },
      { priorityLabel: `Giao thoa tính cách ${mbti.code} × Kinh tế`, badgeColor: 'purple', majors: ['Tư vấn Tài chính & Phân tích Nghiệp vụ (Financial BA)', 'Quản trị Nhân sự & Truyền thông Doanh nghiệp'], whyFit: `Phát huy bản năng tổ chức và kết nối đội nhóm đặc trưng của ${mbti.code}.` }
    ],
    MEDICAL_PHARMA: [
      { priorityLabel: 'Ưu tiên 1 (Lâm sàng & Điều trị)', badgeColor: 'blue', majors: ['Y khoa', 'Răng Hàm Mặt', 'Y học cổ truyền'], whyFit: `Định hướng nghề nghiệp chuyên sâu chăm sóc sức khỏe bền vững.` },
      { priorityLabel: 'Ưu tiên 2 (Dược phẩm & Xét nghiệm)', badgeColor: 'emerald', majors: ['Dược học', 'Kỹ thuật xét nghiệm y học', 'Kỹ thuật hình ảnh y học'], whyFit: `Phát huy thế mạnh Hóa – Sinh và tính cẩn trọng, chuẩn xác cao.` },
      { priorityLabel: 'Ưu tiên 3 (Chăm sóc & Y tế dự phòng)', badgeColor: 'amber', majors: ['Điều dưỡng', 'Dinh dưỡng', 'Y tế công cộng'], whyFit: `Điểm chuẩn mềm hơn nhưng nhu cầu tuyển dụng bệnh viện trong và ngoài nước rất cao.` },
      { priorityLabel: `Giao thoa tính cách ${mbti.code} × Y tế`, badgeColor: 'purple', majors: ['Bác sĩ tư vấn / Quản trị Bệnh viện', 'Điều dưỡng trưởng & Chăm sóc cộng đồng'], whyFit: `Kết hợp sự tận tâm, thấu cảm con người của ${mbti.code} với chuyên môn y khoa.` }
    ],
    LAW_SOCIAL_MEDIA: [
      { priorityLabel: 'Ưu tiên 1 (Pháp lý & Kinh doanh)', badgeColor: 'blue', majors: ['Luật kinh tế', 'Luật thương mại quốc tế', 'Luật học'], whyFit: `Khớp tư duy lập luận chặt chẽ và hiểu biết xã hội.` },
      { priorityLabel: 'Ưu tiên 2 (Đối ngoại & Truyền thông)', badgeColor: 'emerald', majors: ['Quan hệ quốc tế', 'Truyền thông đa phương tiện', 'Báo chí'], whyFit: `Phát huy khả năng ngôn ngữ, ngoại giao và kể chuyện truyền thông.` },
      { priorityLabel: 'Ưu tiên 3 (Tâm lý & Quản trị nhân lực)', badgeColor: 'amber', majors: ['Tâm lý học', 'Quan hệ công chúng (PR)', 'Quản trị nhân lực'], whyFit: `Gắn liền tương tác con người và quản trị tổ chức hiện đại.` },
      { priorityLabel: `Giao thoa tính cách ${mbti.code} × Xã hội`, badgeColor: 'purple', majors: ['Chuyên viên Pháp chế & Tuân thủ Doanh nghiệp', 'Trưởng nhóm Truyền thông / Thương hiệu'], whyFit: `Tối ưu khả năng kết nối và đàm phán của ${mbti.code}.` }
    ],
    PEDAGOGY: [
      { priorityLabel: 'Ưu tiên 1 (Sư phạm trọng điểm - Miễn học phí NĐ116)', badgeColor: 'blue', majors: ['Sư phạm Toán học', 'Sư phạm Tiếng Anh', 'Sư phạm Ngữ văn'], whyFit: `Miễn 100% học phí + hỗ trợ 3,63 triệu/tháng, đầu ra ổn định.` },
      { priorityLabel: 'Ưu tiên 2 (Giáo dục nền tảng & Công nghệ)', badgeColor: 'emerald', majors: ['Sư phạm Tin học', 'Giáo dục Tiểu học', 'Giáo dục Mầm non'], whyFit: `Nhu cầu giáo viên GDPT 2018 rất cao trên toàn quốc.` },
      { priorityLabel: 'Ưu tiên 3 (Ngôn ngữ & Đào tạo doanh nghiệp)', badgeColor: 'amber', majors: ['Ngôn ngữ Anh', 'Ngôn ngữ Trung / Nhật / Hàn', 'Công nghệ giáo dục'], whyFit: `Linh hoạt làm việc tại trường học, trung tâm hoặc doanh nghiệp FDI.` },
      { priorityLabel: `Giao thoa tính cách ${mbti.code} × Giáo dục`, badgeColor: 'purple', majors: ['Giảng dạy song ngữ & Cố vấn học tập', 'Thiết kế chương trình đào tạo (L&D)'], whyFit: `Khớp năng lực dẫn dắt, khích lệ người khác của ${mbti.code}.` }
    ],
    ENGINEERING_SEMI: [
      { priorityLabel: 'Ưu tiên 1 (Công nghệ phần cứng mũi nhọn)', badgeColor: 'blue', majors: ['Thiết kế Vi mạch Bán dẫn', 'Kỹ thuật Điều khiển & Tự động hóa', 'Cơ điện tử'], whyFit: `Làn sóng đầu tư bán dẫn & tự động hóa công nghiệp giai đoạn 2026–2035.` },
      { priorityLabel: 'Ưu tiên 2 (Cơ khí & Di chuyển xanh)', badgeColor: 'emerald', majors: ['Công nghệ Kỹ thuật Ô tô', 'Kỹ thuật Cơ khí', 'Kỹ thuật Hàng không'], whyFit: `Phát huy tư duy vật lý thực nghiệm và thiên hướng kỹ thuật thực hành.` },
      { priorityLabel: 'Ưu tiên 3 (Hạ tầng & Năng lượng)', badgeColor: 'amber', majors: ['Kỹ thuật Điện', 'Kỹ thuật Xây dựng', 'Quản lý Công nghiệp'], whyFit: `Nền tảng vững chắc cho các dự án hạ tầng và khu công nghiệp.` },
      { priorityLabel: `Giao thoa tính cách ${mbti.code} × Kỹ thuật`, badgeColor: 'purple', majors: ['Quản lý Sản xuất / QA Engineer', 'Kỹ sư Giải pháp Kỹ thuật (Sales Engineer)'], whyFit: `Cầu nối giữa xưởng/phòng lab kỹ thuật với khách hàng doanh nghiệp.` }
    ],
    ARTS_ARCHITECTURE: [
      { priorityLabel: 'Ưu tiên 1 (Không gian & Thiết kế số)', badgeColor: 'blue', majors: ['Kiến trúc', 'Thiết kế đồ họa', 'Thiết kế nội thất'], whyFit: `Phát huy óc thẩm mỹ và sáng tạo thị giác.` },
      { priorityLabel: 'Ưu tiên 2 (Truyền thông & Sản phẩm số)', badgeColor: 'emerald', majors: ['Thiết kế UI/UX & Mỹ thuật số', 'Truyền thông đa phương tiện'], whyFit: `Ứng dụng công nghệ vào thiết kế trải nghiệm người dùng hiện đại.` },
      { priorityLabel: 'Ưu tiên 3 (Quy hoạch & Công nghiệp)', badgeColor: 'amber', majors: ['Thiết kế công nghiệp', 'Quy hoạch vùng và đô thị'], whyFit: `Kết hợp nghệ thuật với kỹ thuật bền vững.` },
      { priorityLabel: `Giao thoa tính cách ${mbti.code} × Sáng tạo`, badgeColor: 'purple', majors: ['Art Director / Product Designer', 'Quản lý Dự án Sáng tạo'], whyFit: `Giúp kết nối khách hàng với đội ngũ thiết kế.` }
    ],
    IT_CS_AI: [
      { priorityLabel: 'Ưu tiên 1 (Khớp đam mê & học lực nhất)', badgeColor: 'blue', majors: ['Khoa học máy tính', 'Công nghệ thông tin', 'Kỹ thuật phần mềm'], whyFit: `Khớp trực tiếp định hướng "${passion}", mật mã ${top2Holland} và nền tảng ${params.gradebookSummary.primaryComboCode}.` },
      { priorityLabel: 'Ưu tiên 2 (Mũi nhọn nghiên cứu & logic)', badgeColor: 'emerald', majors: ['Khoa học dữ liệu', 'Trí tuệ nhân tạo (AI)', 'An toàn thông tin'], whyFit: `Phát huy tối đa chỉ số Nghiên cứu (I = ${iScore}) và thế mạnh "${strength}".` },
      { priorityLabel: 'Ưu tiên 3 (Kỹ thuật hệ thống & Phần cứng)', badgeColor: 'amber', majors: ['Hệ thống thông tin', 'Kỹ thuật máy tính', 'Thiết kế vi mạch bán dẫn'], whyFit: `Phù hợp chỉ số Kỹ thuật (R = ${rScore}) cùng nền tảng Toán - Lý/Tin.` },
      { priorityLabel: `Giao thoa tính cách ${mbti.code} × Công nghệ`, badgeColor: 'purple', majors: ['Hệ thống thông tin quản lý (MIS / Business Analyst)', 'Thương mại điện tử & Công nghệ số'], whyFit: `Cầu nối giữa nền tảng kỹ thuật máy tính với con người và doanh nghiệp theo thế mạnh ${mbti.code}.` }
    ]
  };
  const majorGroups = domainMajorGroupsMap[detectedDomain];

  const domainRolesMap: Record<CuratedUniversityProgram['domain'], FuturePanoramaReport['recommendedCareerRoles']> = {
    BUSINESS_ECONOMICS: [
      { roleTitle: 'Kiểm toán viên / Chuyên viên Tư vấn Tài chính (Auditor & Financial Advisor)', whyMatchesPersonality: `Kết hợp sự chuẩn xác số liệu với khả năng làm việc trực tiếp cùng doanh nghiệp khách hàng của ${mbti.code}.`, dailyWorkSnapshot: 'Kiểm tra báo cáo tài chính, đánh giá rủi ro kiểm soát nội bộ và tư vấn tuân thủ cho doanh nghiệp.', salaryProgression: 'Khởi điểm: 12 – 18 triệu/tháng ➔ 2–4 năm (Senior): 25 – 45 triệu/tháng ➔ Manager/Director: 55 – 100+ triệu/tháng' },
      { roleTitle: 'Chuyên viên Phân tích Kinh doanh & Dữ liệu (Business / Financial Analyst)', whyMatchesPersonality: `Vừa đọc số liệu tài chính sâu, vừa trình bày giải pháp trực quan cho ban điều hành.`, dailyWorkSnapshot: 'Xây dựng dashboard KPI doanh thu - chi phí, phân tích mô hình kinh doanh và dự báo tăng trưởng.', salaryProgression: 'Khởi điểm: 13 – 20 triệu/tháng ➔ 2–4 năm: 26 – 48 triệu/tháng ➔ Lead BA: 55 – 90+ triệu/tháng' },
      { roleTitle: 'Chuyên viên Xuất nhập khẩu & Quản trị Chuỗi cung ứng (Logistics Coordinator)', whyMatchesPersonality: `Phát huy bản năng điều phối, giữ tiến độ và xử lý tình huống liên phòng ban của ${mbti.code}.`, dailyWorkSnapshot: 'Điều phối vận tải quốc tế, làm thủ tục hải quan, tối ưu tồn kho và đàm phán với đối tác.', salaryProgression: 'Khởi điểm: 11 – 16 triệu/tháng ➔ 3–5 năm: 24 – 42 triệu/tháng ➔ Supply Chain Manager: 50 – 85 triệu/tháng' }
    ],
    MEDICAL_PHARMA: [
      { roleTitle: 'Bác sĩ Điều trị / Chuyên khoa Lâm sàng', whyMatchesPersonality: `Đặt y đức, sự tận tâm và giao tiếp thấu cảm với bệnh nhân lên hàng đầu.`, dailyWorkSnapshot: 'Khám sàng lọc, chẩn đoán bệnh học thực chứng, hội chẩn phác đồ và theo dõi phục hồi.', salaryProgression: 'Nội trú / Mới ra trường: 12 – 20 triệu/tháng ➔ Chuyên khoa I/II (4–7 năm): 30 – 65 triệu/tháng ➔ Trưởng khoa/Cố vấn: 70 – 120+ triệu/tháng' },
      { roleTitle: 'Dược sĩ Lâm sàng / Nghiên cứu & Kiểm nghiệm Dược phẩm', whyMatchesPersonality: `Phù hợp người tỉ mỉ, am hiểu hóa sinh và tuân thủ tiêu chuẩn nghiêm ngặt.`, dailyWorkSnapshot: 'Tư vấn tương tác thuốc, kiểm định chất lượng dược phẩm GMP hoặc phát triển công thức mới.', salaryProgression: 'Khởi điểm: 11 – 17 triệu/tháng ➔ 3–5 năm: 22 – 40 triệu/tháng ➔ QA/RA Manager: 45 – 85 triệu/tháng' },
      { roleTitle: 'Điều dưỡng Chuyên sâu / Quản lý Chăm sóc Y tế', whyMatchesPersonality: `Tỏa sáng khi chăm sóc trực tiếp và phối hợp nhịp nhàng cùng kíp bác sĩ.`, dailyWorkSnapshot: 'Chăm sóc hồi sức, quản lý hồ sơ bệnh án điện tử và điều phối quy trình buồng bệnh.', salaryProgression: 'Khởi điểm: 10 – 16 triệu/tháng ➔ Điều dưỡng trưởng / Làm việc tại Đức-Nhật: 28 – 60 triệu/tháng' }
    ],
    LAW_SOCIAL_MEDIA: [
      { roleTitle: 'Chuyên viên Pháp chế Doanh nghiệp / Luật sư Tư vấn (Legal Counsel)', whyMatchesPersonality: `Kết hợp lập luận sắc bén với kỹ năng thương lượng mềm dẻo của ${mbti.code}.`, dailyWorkSnapshot: 'Soạn thảo hợp đồng thương mại, rà soát rủi ro pháp lý đầu tư và giải quyết tranh chấp.', salaryProgression: 'Khởi điểm: 12 – 18 triệu/tháng ➔ Luật sư cộng sự: 28 – 55 triệu/tháng ➔ Partner/Legal Head: 70 – 150 triệu/tháng' },
      { roleTitle: 'Chuyên viên Truyền thông Chiến lược & Quan hệ Công chúng (PR / Comms)', whyMatchesPersonality: `Khai thác tối đa sự nhạy bén ngôn ngữ, văn hóa và khả năng kết nối cộng đồng.`, dailyWorkSnapshot: 'Xây dựng chiến dịch thương hiệu, quản trị khủng hoảng truyền thông và kết nối báo chí.', salaryProgression: 'Khởi điểm: 11 – 17 triệu/tháng ➔ Manager (3–5 năm): 25 – 48 triệu/tháng ➔ Head of Comms: 55 – 95 triệu/tháng' },
      { roleTitle: 'Chuyên viên Đối ngoại Quốc tế / Quản trị Nhân sự (HRBP)', whyMatchesPersonality: `Phát huy thế mạnh lắng nghe, đồng hành và điều phối văn hóa tổ chức.`, dailyWorkSnapshot: 'Kết nối hợp tác quốc tế hoặc phát triển nhân tài, tuyển dụng và đánh giá hiệu suất.', salaryProgression: 'Khởi điểm: 11 – 16 triệu/tháng ➔ 3–5 năm: 24 – 45 triệu/tháng ➔ HR Director: 55 – 90 triệu/tháng' }
    ],
    PEDAGOGY: [
      { roleTitle: 'Giáo viên Bộ môn Chuẩn GDPT 2018 / Giảng viên Trường Chuyên & Song ngữ', whyMatchesPersonality: `Truyền cảm hứng tri thức và đồng hành sự trưởng thành của học trò đúng bản chất ${mbti.code}.`, dailyWorkSnapshot: 'Thiết kế bài giảng tích hợp STEM/số hóa, cố vấn học tập và bồi dưỡng học sinh giỏi.', salaryProgression: 'Công lập mới ra trường + phụ cấp ưu đãi: 11 – 16 triệu/tháng ➔ Trường song ngữ/quốc tế: 22 – 45 triệu/tháng' },
      { roleTitle: 'Chuyên gia Thiết kế Chương trình & Công nghệ Giáo dục (EdTech / L&D)', whyMatchesPersonality: `Kết hợp tư duy sư phạm với công nghệ giảng dạy trực tuyến và đào tạo doanh nghiệp.`, dailyWorkSnapshot: 'Xây dựng lộ trình đào tạo, học liệu tương tác số và quản lý chất lượng đào tạo nội bộ.', salaryProgression: 'Khởi điểm: 12 – 18 triệu/tháng ➔ 3–5 năm: 25 – 45 triệu/tháng ➔ L&D Manager: 50 – 80 triệu/tháng' },
      { roleTitle: 'Biên dịch viên / Điều phối Dự án Ngôn ngữ & Hợp tác Quốc tế', whyMatchesPersonality: `Vận dụng ngoại ngữ thành thạo để làm cầu nối giữa đối tác trong và ngoài nước.`, dailyWorkSnapshot: 'Biên phiên dịch thương mại, quản lý dự án bản địa hóa hoặc tuyển sinh du học.', salaryProgression: 'Khởi điểm: 12 – 19 triệu/tháng ➔ 3–5 năm: 26 – 48 triệu/tháng ➔ Lead: 50+ triệu/tháng' }
    ],
    ENGINEERING_SEMI: [
      { roleTitle: 'Kỹ sư Thiết kế Vi mạch / Tự động hóa Công nghiệp (IC Design / Automation)', whyMatchesPersonality: `Phát huy nền tảng Toán - Lý vững chắc cùng tư duy giải quyết vấn đề thực tiễn.`, dailyWorkSnapshot: 'Thiết kế mạch tích hợp, lập trình PLC/Robot và tối ưu dây chuyền sản xuất thông minh.', salaryProgression: 'Khởi điểm: 15 – 24 triệu/tháng ➔ 3–5 năm: 32 – 60 triệu/tháng ➔ Principal Engineer: 70 – 130+ triệu/tháng' },
      { roleTitle: 'Kỹ sư Nghiên cứu & Phát triển Ô tô / Cơ điện tử (R&D Engineer)', whyMatchesPersonality: `Sáng tạo sản phẩm cơ khí thông minh gắn với chuyển dịch xe điện tại Việt Nam.`, dailyWorkSnapshot: 'Mô phỏng CAD/CAE, tích hợp cảm biến nhúng và kiểm thử hệ thống vận hành.', salaryProgression: 'Khởi điểm: 13 – 20 triệu/tháng ➔ 3–5 năm: 26 – 48 triệu/tháng ➔ Lead R&D: 55 – 95 triệu/tháng' },
      { roleTitle: 'Kỹ sư Quản lý Sản xuất & Giải pháp Kỹ thuật (Production / Sales Engineer)', whyMatchesPersonality: `Phối hợp tốt giữa hiểu biết máy móc kỹ thuật và điều hành con người theo ${mbti.code}.`, dailyWorkSnapshot: 'Quản lý chất lượng nhà máy, điều phối ca sản xuất hoặc tư vấn giải pháp công nghiệp B2B.', salaryProgression: 'Khởi điểm: 13 – 19 triệu/tháng ➔ 3–5 năm: 28 – 50 triệu/tháng ➔ Plant/Sales Manager: 60+ triệu/tháng' }
    ],
    ARTS_ARCHITECTURE: [
      { roleTitle: 'Kiến trúc sư Công trình / Thiết kế Nội thất (Architect & Interior Designer)', whyMatchesPersonality: `Biến ý tưởng thẩm mỹ không gian thành bản vẽ kỹ thuật và công trình thực tế.`, dailyWorkSnapshot: 'Lên concept 3D, triển khai hồ sơ BIM/CAD và giám sát thi công công trình.', salaryProgression: 'Khởi điểm: 11 – 18 triệu/tháng ➔ 3–5 năm: 25 – 48 triệu/tháng ➔ Lead Architect: 55 – 100+ triệu/tháng' },
      { roleTitle: 'Chuyên viên Thiết kế Trải nghiệm Số (UI/UX & Graphic Designer)', whyMatchesPersonality: `Kết hợp cảm thụ nghệ thuật với tư duy thấu hiểu hành vi người dùng.`, dailyWorkSnapshot: 'Thiết kế giao diện ứng dụng, hệ thống nhận diện thương hiệu và sản phẩm truyền thông số.', salaryProgression: 'Khởi điểm: 12 – 19 triệu/tháng ➔ Senior Product Designer: 28 – 55 triệu/tháng ➔ Design Lead: 60+ triệu/tháng' }
    ],
    IT_CS_AI: [
      { roleTitle: 'Kỹ sư Phần mềm / Kỹ sư Hệ thống AI (Software & AI Engineer)', whyMatchesPersonality: `Ứng dụng trực tiếp tư duy logic, thuật toán cùng mật mã ${top2Holland}.`, dailyWorkSnapshot: 'Thiết kế kiến trúc phần mềm, phát triển tính năng sản phẩm, làm việc theo mô hình Agile/Scrum cùng đội dự án.', salaryProgression: 'Khởi điểm (Fresher): 14 – 23 triệu/tháng ➔ 2–4 năm: 30 – 55 triệu/tháng ➔ Senior/Lead: 65 – 110+ triệu/tháng' },
      { roleTitle: 'Chuyên viên Phân tích Nghiệp vụ Phần mềm (IT Business Analyst - BA)', whyMatchesPersonality: `Vai trò kết nối lý tưởng giữa tư duy logic công nghệ và sự phối hợp con người của ${mbti.code}.`, dailyWorkSnapshot: 'Khảo sát bài toán doanh nghiệp, thiết kế luồng dữ liệu/tính năng, viết tài liệu đặc tả và điều phối team dev - test.', salaryProgression: 'Khởi điểm: 13 – 20 triệu/tháng ➔ 2–4 năm: 28 – 50 triệu/tháng ➔ Lead BA / Product Owner: 60 – 90+ triệu/tháng' },
      { roleTitle: 'Quản lý Dự án CNTT / Scrum Master (IT Project Manager)', whyMatchesPersonality: `Kết hợp chỉ số Quản lý (E = ${eScore}), nền tảng kỹ thuật vững và bản năng tổ chức tập thể của ${mbti.code}.`, dailyWorkSnapshot: 'Lập kế hoạch sprint, phân bổ nguồn lực kỹ thuật, tháo gỡ điểm nghẽn và đảm bảo dự án về đích đúng hạn.', salaryProgression: 'Giai đoạn Coordinator: 14 – 22 triệu/tháng ➔ PM/Scrum Master (3–5 năm): 35 – 65 triệu/tháng ➔ Director: 80+ triệu/tháng' },
      { roleTitle: 'Kỹ sư Giải pháp / Dữ liệu & Đảm bảo Chất lượng (Data / QA Engineer)', whyMatchesPersonality: 'Đòi hỏi sự tỉ mỉ, trách nhiệm cao, tư duy hệ thống chặt chẽ và phối hợp liên phòng ban.', dailyWorkSnapshot: 'Kiểm định chất lượng phần mềm, xây dựng đường ống dữ liệu và tư vấn giải pháp tối ưu.', salaryProgression: 'Khởi điểm: 13 – 20 triệu/tháng ➔ 2–5 năm: 28 – 52 triệu/tháng ➔ Chuyên gia: 65+ triệu/tháng' }
    ]
  };
  const recommendedCareerRoles = domainRolesMap[detectedDomain];

  const activeRegions: Array<'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'> =
    params.selectedRegions && params.selectedRegions.length > 0
      ? params.selectedRegions
      : ['NAM', 'DBSCL'];

  const regionAndDomainPrograms = CURATED_UNIVERSITY_PROGRAMS_2026.filter(
    p => activeRegions.includes(p.region) && p.domain === detectedDomain
  );
  const regionPrograms = CURATED_UNIVERSITY_PROGRAMS_2026.filter(p => activeRegions.includes(p.region));
  const domainPrograms = CURATED_UNIVERSITY_PROGRAMS_2026.filter(p => p.domain === detectedDomain);
  // Respect activeRegions strictly first: fill from regionPrograms before ever widening beyond selected region
  const pool = regionAndDomainPrograms.length >= 3
    ? regionAndDomainPrograms
    : regionPrograms.length > 0
      ? [...regionAndDomainPrograms, ...regionPrograms.filter(r => !regionAndDomainPrograms.some(x => x.id === r.id))]
      : domainPrograms.length > 0
        ? domainPrograms
        : CURATED_UNIVERSITY_PROGRAMS_2026;

  const estMid = params.gradebookSummary.estimatedExamMidpoint > 0
    ? params.gradebookSummary.estimatedExamMidpoint
    : 24.5;
  const budget = params.maxTuitionMln || 60;

  const safeGroup: StratifiedProgramRecommendation[] = [];
  const targetGroup: StratifiedProgramRecommendation[] = [];
  const reachGroup: StratifiedProgramRecommendation[] = [];
  const avoidWarnings: Array<{ schoolAndProgram: string; benchmarkDisplay: string; reason: string }> = [];

  for (const prog of pool) {
    if (prog.isExtremeCutoffWarning || prog.benchmarkScale30Equiv >= 28.6) {
      avoidWarnings.push({
        schoolAndProgram: `${prog.schoolName} — ${prog.programName}`,
        benchmarkDisplay: prog.benchmarkDisplay,
        reason: prog.strategicNote
      });
      continue;
    }

    const budgetNote = prog.tuitionPerYearMln > budget
      ? ` (Lưu ý: học phí ~${prog.tuitionPerYearMln} tr/năm nhỉnh hơn ngân sách ${budget} tr/năm — cân nhắc hệ Chuẩn/Học bổng)`
      : '';
    const item: StratifiedProgramRecommendation = {
      schoolName: prog.schoolName,
      schoolCode: prog.schoolCode,
      city: prog.city,
      programName: prog.programName,
      benchmarkDisplay: prog.benchmarkDisplay,
      tuitionDisplay: prog.tuitionDisplay,
      whyFit: prog.strategicNote + budgetNote
    };

    const diff = prog.benchmarkScale30Equiv - estMid;
    if (diff > 1.2) {
      reachGroup.push(item);
    } else if (diff >= -0.8) {
      targetGroup.push(item);
    } else {
      safeGroup.push(item);
    }
  }
  if (safeGroup.length === 0 && targetGroup.length > 1) {
    safeGroup.push(targetGroup.pop()!);
  }

  const locationNames = activeRegions
    .map(r => (r === 'NAM' ? 'TP.HCM (Miền Nam)' : r === 'DBSCL' ? 'Cần Thơ (ĐBSCL)' : r === 'BAC' ? 'Hà Nội (Miền Bắc)' : 'Đà Nẵng / Huế (Miền Trung)'))
    .join(' hoặc ');

  const budgetEvaluation =
    budget >= 100
      ? `Ngân sách ${budget} triệu đồng/năm là rất dồi dào: đáp ứng trọn vẹn cả hệ Chuẩn công lập (22 – 40 triệu/năm) lẫn chương trình Chất lượng cao / Tiên tiến (45 – 85 triệu/năm), giữ lại quỹ đầu tư ngoại ngữ IELTS, thiết bị học tập và kỹ năng mềm.`
      : budget >= 40
        ? `Ngân sách ${budget} triệu đồng/năm phù hợp tốt với phần lớn các chương trình Chuẩn đại học công lập trọng điểm (22 – 40 triệu/năm) và một số chương trình Chất lượng cao tầm trung.`
        : `Với ngân sách ${budget} triệu đồng/năm, chiến lược tối ưu nhất là ưu tiên hệ Chuẩn trường công lập (như ĐH Cần Thơ, ĐH Đà Nẵng, Sư phạm miễn học phí Nghị định 116 hoặc chương trình chuẩn ĐHQG).`;

  const locationComparison =
    activeRegions.includes('NAM') && activeRegions.includes('DBSCL')
      ? `So sánh TP.HCM và Cần Thơ: TP.HCM có mật độ doanh nghiệp, văn phòng đại diện và cơ hội thực tập sớm từ năm 2–3 vượt trội; trong khi Cần Thơ giúp tối ưu chi phí sinh hoạt (~3,5 – 4,5 tr/tháng) và giữ điểm chuẩn an toàn cao.`
      : `Khu vực ${locationNames} có hệ sinh thái đại học trọng điểm, kết nối trực tiếp các nhà tuyển dụng lớn trong khối ngành ${domainLabel}.`;

  const preferenceRoadmap = [
    ...(reachGroup.slice(0, 1).map(x => ({
      order: 1,
      targetProgram: `${x.schoolName}: ${x.programName}`,
      tierLabel: 'Nguyện vọng 1 (Thử sức / Mục tiêu cao)',
      rationale: `${x.benchmarkDisplay}. ${x.whyFit}`
    }))),
    ...(targetGroup.slice(0, 2).map((x, idx) => ({
      order: reachGroup.length > 0 ? idx + 2 : idx + 1,
      targetProgram: `${x.schoolName}: ${x.programName}`,
      tierLabel: `Nguyện vọng ${reachGroup.length > 0 ? idx + 2 : idx + 1} (Vừa sức trọng tâm)`,
      rationale: `${x.benchmarkDisplay}. ${x.whyFit}`
    }))),
    ...(safeGroup.slice(0, 2).map((x, idx) => ({
      order: (reachGroup.length > 0 ? 1 : 0) + Math.min(2, targetGroup.length) + idx + 1,
      targetProgram: `${x.schoolName}: ${x.programName}`,
      tierLabel: `Nguyện vọng An toàn (Chốt chặn chắc chắn)`,
      rationale: `${x.benchmarkDisplay}. ${x.whyFit}`
    })))
  ];

  const firstSafeSchool = safeGroup[0]?.schoolName || pool[pool.length - 1]?.schoolName || 'trường đại học mục tiêu';
  const firstTargetSchool = targetGroup[0]?.schoolName || pool[0]?.schoolName || 'trường vừa sức';

  const futureTimeline = [
    {
      phase: 'Giai đoạn 1: Từ nay đến kỳ thi THPT',
      title: 'Tối ưu điểm xét tuyển đa phương thức',
      actions: [
        `Tập trung giữ vững 3 môn tổ hợp mũi nhọn ${params.gradebookSummary.primaryComboCode} (${params.gradebookSummary.primaryComboName}).`,
        'Kết hợp thi Đánh giá năng lực (HSA / V-ACT / TSA hoặc V-SAT) và chứng chỉ tiếng Anh (IELTS 6.0+) để mở rộng cơ hội cộng điểm ưu tiên tại các trường top.',
        `Xây dựng danh sách nguyện vọng theo đúng 3 tầng: Thử sức ➔ Vừa sức (${firstTargetSchool}) ➔ An toàn (${firstSafeSchool}).`
      ],
      expectedOutcome: params.gradebookSummary.grade12ComboScore > 0
        ? `Đạt điểm thi THPT ước tính ${params.gradebookSummary.estimatedExamRange[0]} – ${params.gradebookSummary.estimatedExamRange[1]}/30.`
        : 'Hoàn thiện bảng điểm mục tiêu và khóa tổ hợp xét tuyển tối ưu.'
    },
    {
      phase: 'Giai đoạn 2: Năm 1 – Năm 2 Đại học',
      title: `Xây nền tảng ${domainLabel} & Rèn kỹ năng ${mbti.code}`,
      actions: [
        `Làm chủ các học phần cơ sở ngành của khối ${domainLabel} và tiếng Anh chuyên ngành.`,
        `Cải thiện rào cản "${barrier}": Tham gia Câu lạc bộ học thuật/chuyên ngành và chủ động nhận vai trò trình bày, điều phối nhóm trong đồ án môn học.`
      ],
      expectedOutcome: 'Vừa vững nền tảng chuyên môn, hình thành mạng lưới bạn học và tự tin thuyết trình.'
    },
    {
      phase: 'Giai đoạn 3: Năm 3 – Năm 4 Đại học',
      title: 'Thực tập doanh nghiệp & Định hình vị trí chuyên môn',
      actions: [
        `Đi thực tập sớm (Internship / Kiến tập) tại các doanh nghiệp/tổ chức uy tín thuộc khối ${domainLabel} tại ${locationNames}.`,
        'Hoàn thiện hồ sơ năng lực (Portfolio/Chứng chỉ nghề nghiệp) gắn với vai trò công việc phù hợp tính cách.'
      ],
      expectedOutcome: 'Có kinh nghiệm thực chiến trước khi tốt nghiệp và xác định rõ vị trí sự nghiệp đầu tiên.'
    },
    {
      phase: 'Giai đoạn 4: Sau tốt nghiệp (1 – 5 năm)',
      title: `Tăng tốc sự nghiệp trong nhóm ngành ${domainLabel}`,
      actions: [
        `Năm 1–2: Đảm nhận vị trí chuyên môn khởi đầu như ${recommendedCareerRoles[0]?.roleTitle || 'Chuyên viên chuyên ngành'}.`,
        `Năm 3–5: Phát huy ưu thế kép giữa chuyên môn vững và khả năng tổ chức con người (${mbti.code}) để vươn lên cấp Chuyên viên cao cấp / Quản lý dự án.`
      ],
      expectedOutcome: 'Lộ trình thu nhập tăng trưởng bền vững theo thâm niên và năng lực thực chiến.'
    }
  ];

  const immediateActions = [
    params.gradebookSummary.grade12ComboScore > 0
      ? `Kiểm tra lại điểm tổ hợp ${params.gradebookSummary.primaryComboCode} (${params.gradebookSummary.grade12ComboScore}/30 học bạ) và đăng ký luyện thi ĐGNL / IELTS để cộng hưởng đa phương thức.`
      : 'Nhập đầy đủ điểm các môn học và hoàn thành bài trắc nghiệm Holland RIASEC / MBTI để hệ thống tính toán ngưỡng trúng tuyển chính xác từng trường.',
    `Với rào cản "${barrier}", hãy bắt đầu tập trình bày ý tưởng theo cấu trúc 3 phút và chủ động nhận việc phối hợp nhóm ở lớp.`,
    `Đối chiếu mã ngành và đề án tuyển sinh chính thức của ${firstTargetSchool} và ${firstSafeSchool} trước khi chốt thứ tự nguyện vọng trên cổng Bộ GD&ĐT.`
  ];

  return {
    generatedBy: 'NEXORA 360° Career & Admissions Intelligence',
    studentName: name,
    reportDate: new Date().toLocaleDateString('vi-VN'),
    identitySection: {
      mbtiCode: mbti.code,
      mbtiTitle: mbti.title,
      mbtiExplanation: mbti.summary,
      hollandCode: top2Holland,
      hollandBreakdown,
      hollandSummary: hasRiasecInput
        ? `Mật mã nổi bật của em là ${top2Holland}. Thiên hướng này định vị rõ nhóm ngành ${domainLabel} phù hợp với năng lực tự nhiên của em.`
        : 'Chưa có điểm trắc nghiệm Holland RIASEC — hãy làm bài kiểm tra 18 câu bên dưới hoặc tự nhập 6 chỉ số R-I-A-S-E-C để nhận phân tích chính xác.',
      selfAssessment: {
        passion,
        strength,
        barrier
      },
      synthesisInsight
    },
    majorGroups,
    recommendedCareerRoles,
    academicSection: {
      comboCode: params.gradebookSummary.primaryComboCode,
      comboName: params.gradebookSummary.primaryComboName,
      grade12ComboScore: params.gradebookSummary.grade12ComboScore,
      estimatedExamRange: params.gradebookSummary.estimatedExamRange,
      strongestSubjectsNote: params.gradebookSummary.strongestSubjects.length > 0
        ? `Môn nổi bật trong hồ sơ hiện tại: ${params.gradebookSummary.strongestSubjects.join(', ')}.`
        : 'Chưa có dữ liệu điểm các môn học để xếp hạng môn thế mạnh.',
      growthTrendNote: params.gradebookSummary.seniorGrowthNote,
      mandatorySubjectNote: params.gradebookSummary.weakestMandatoryNote,
      examMethodAdvice: params.gradebookSummary.grade12ComboScore > 0
        ? `Hai môn tự chọn kết hợp môn bắt buộc tạo thành tổ hợp ${params.gradebookSummary.primaryComboCode} (${params.gradebookSummary.primaryComboName}) đạt ${params.gradebookSummary.grade12ComboScore}/30. Điểm thi THPT ước tính quy đổi thực tế vào khoảng ${params.gradebookSummary.estimatedExamRange[0]} – ${params.gradebookSummary.estimatedExamRange[1]}/30.`
        : 'Hãy nhập điểm các môn Toán, Ngữ văn và 2 môn tự chọn ở Tab 2 (Điểm số & Năng lực) để ước tính ngưỡng điểm thi THPT.'
    },
    budgetLocationSection: {
      annualBudgetMln: budget,
      locationNames,
      budgetEvaluation,
      locationComparison
    },
    universityTiers: {
      safeGroup,
      targetGroup,
      reachGroup,
      avoidWarnings
    },
    preferenceRoadmap,
    futureTimeline,
    immediateActions
  };
}

/**
 * Tạo Bảng Dữ Liệu Hồ Sơ Học Sinh + Bộ Hướng Dẫn Chuyên Gia Tuyển Sinh (Prompt)
 * để gửi cho DeepSeek API thực hiện phân loại & cá nhân hóa Bức tranh Toàn cảnh.
 */
export function buildDeepSeekClassificationPrompt(params: {
  studentName?: string;
  mbtiType?: string;
  riasecScores: Record<'R' | 'I' | 'A' | 'S' | 'E' | 'C', number | ''>;
  careerInterests: string;
  careerStrengths: string;
  careerWeaknesses: string;
  gradebookSummary: GradebookAnalysisSummary;
  maxTuitionMln: number;
  selectedRegions: Array<'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'>;
}): { systemInstruction: string; userDossierPrompt: string } {
  const gradeTableLines = params.gradebookSummary.subjectRows
    .map(r => {
      if (r.notStudied) return `- ${r.label}: Không học`;
      const s = r.semesters;
      const vals = [s.hk1_10, s.hk2_10, s.hk1_11, s.hk2_11, s.hk1_12, s.hk2_12].map(v => (v !== null ? v : '--')).join(' | ');
      return `- ${r.label}${r.isElective ? ' (Môn tự chọn)' : ''}: [${vals}] -> TB 6 kỳ: ${r.avg6Semesters ?? '--'} | TB Lớp 12: ${r.avgGrade12 ?? '--'} (${r.trendLabel})`;
    })
    .join('\n');

  const regionText = params.selectedRegions
    .map(r => (r === 'NAM' ? 'TP.HCM' : r === 'DBSCL' ? 'Cần Thơ (ĐBSCL)' : r === 'BAC' ? 'Hà Nội' : 'Đà Nẵng / Huế'))
    .join(' hoặc ');

  const systemInstruction = `Bạn là Hệ thống AI Chuyên gia Phân loại Hướng nghiệp & Chiến lược Tuyển sinh Đại học Việt Nam (NEXORA 2026-2027).
NHIỆM VỤ CỦA BẠN:
Nhận Bảng Hồ sơ Toàn diện của học sinh và thực hiện phân loại, đối chiếu theo 5 nguyên tắc khoa học nghiêm ngặt:
1. GIAO THOA TÍNH CÁCH (MBTI × HOLLAND RIASEC):
   - Giải thích rõ đặc điểm nhóm MBTI của học sinh.
   - Nếu MBTI thiên về con người/làm việc nhóm (như ESFJ, ENFJ...) mà Holland lại cao ở Kỹ thuật - Nghiên cứu (R - I), hãy ưu tiên chọn NGÀNH theo Holland + Đam mê + Điểm số (ví dụ: Khoa học máy tính, CNTT), rồi dùng MBTI để định vị VAI TRÒ trong ngành (ví dụ: Business Analyst, IT Project Manager/Scrum Master, Solution Engineer, QA/Tester) thay vì chỉ ngồi code cô lập một mình.
   - Phân tích điểm yếu (như giao tiếp) không phải rào cản cố định và chỉ rõ cách rèn luyện qua CLB, đồ án nhóm.
2. QUY ĐỔI ĐIỂM HỌC BẠ 6 HỌC KỲ SANG ĐIỂM THI THỰC TẾ:
   - Từ điểm TB lớp 12 của tổ hợp chính (ghép từ Toán/Văn + 2 môn tự chọn), hãy ước tính điểm thi tốt nghiệp THPT thực tế thấp hơn học bạ khoảng 0.6 – 2.5 điểm (ví dụ học bạ 28.1/30 -> điểm thi thực tế khoảng 25.5 – 27.5/30).
   - Khuyên học sinh kết hợp thi ĐGNL (ĐHQG-HCM / ĐHQG-HN) và chứng chỉ IELTS vì nhiều trường xét tuyển tổng hợp Thang 100.
3. PHÂN TẦNG TRƯỜNG & CHƯƠNG TRÌNH ĐÀO TẠO THÀNH 4 NHÓM RÕ RÀNG (DỰA ĐÚNG VÀO KHU VỰC VÀ NHÓM NGÀNH CỦA HỌC SINH):
   - Nhóm An toàn: Các trường đại học công lập uy tín có điểm chuẩn thấp hơn điểm dự kiến từ 1.5 – 3.5 điểm thuộc đúng vùng miền học sinh chọn.
   - Nhóm Vừa sức: Các trường trọng điểm có điểm chuẩn xấp xỉ ngưỡng năng lực học sinh (+/- 0.8 điểm).
   - Nhóm Thử sức: Các trường/chương trình top đầu (cao hơn 1.2 – 2.5 điểm) hoặc chương trình Tiên tiến/Quốc tế để bứt phá.
   - Nhóm Nên tránh / Vượt quá khả năng: cảnh báo các ngành điểm chuẩn cực đoan 28.8 – 30/30 nếu vượt quá xa ngưỡng hiện tại.
4. PHÂN TÍCH NGÂN SÁCH & ĐỊA ĐIỂM:
   - Đối chiếu học phí thực tế (hệ chuẩn công lập 20 – 40 triệu/năm, Sư phạm miễn học phí NĐ116, Y khoa 30 – 84,7 triệu/năm, CLC/FPT 45 – 85 triệu/năm) với ngân sách gia đình và so sánh ưu thế từng địa điểm.
5. TRẢ VỀ JSON HỢP LỆ để hệ thống hiển thị Bức tranh Toàn cảnh cho học sinh và phụ huynh.`;

  const userDossierPrompt = `BẢNG DỮ LIỆU HỒ SƠ HỌC SINH CẦN PHÂN LOẠI & LẬP BÁO CÁO BỨC TRANH TOÀN CẢNH:
- Họ và tên học sinh: ${params.studentName || 'Học sinh NEXORA'}
- Kết quả trắc nghiệm tính cách MBTI: ${params.mbtiType || 'Chưa chọn'}
- I. Kết quả Mô hình mật mã Holland (RIASEC):
  + Kỹ thuật – Realistic (R): ${params.riasecScores.R || 0}
  + Nghiên cứu – Investigative (I): ${params.riasecScores.I || 0}
  + Nghệ thuật – Artistic (A): ${params.riasecScores.A || 0}
  + Xã hội – Social (S): ${params.riasecScores.S || 0}
  + Quản lý – Enterprising (E): ${params.riasecScores.E || 0}
  + Nghiệp vụ – Conventional (C): ${params.riasecScores.C || 0}
- II. Đánh giá về bản thân:
  1. Sở thích & Đam mê: ${params.careerInterests || 'Chưa nhập'}
  2. Năng lực & Thế mạnh: ${params.careerStrengths || 'Chưa nhập'}
  3. Điểm yếu & Rào cản: ${params.careerWeaknesses || 'Chưa nhập'}
- III. Bảng điểm 6 học kỳ (HK1-L10 | HK2-L10 | HK1-L11 | HK2-L11 | HK1-L12 | HK2-L12):
${gradeTableLines}
  + Tổ hợp mũi nhọn từ 2 môn tự chọn: ${params.gradebookSummary.primaryComboCode} (${params.gradebookSummary.primaryComboName})
  + Điểm TB lớp 12 tổ hợp ${params.gradebookSummary.primaryComboCode}: ${params.gradebookSummary.grade12ComboScore}/30
  + Ước tính điểm thi THPT thực tế: ${params.gradebookSummary.estimatedExamRange[0]} – ${params.gradebookSummary.estimatedExamRange[1]}/30
- IV. Ngân sách 1 năm học: ${params.maxTuitionMln} triệu VNĐ/năm
- V. Địa điểm học dự kiến: ${regionText}

Hãy phân tích sâu sắc và trả về JSON theo cấu trúc:
{
  "synthesisInsight": "Nhận định giao thoa giữa MBTI, Holland, đam mê, điểm yếu và định hướng vai trò trong ngành (3-5 câu sâu sắc)",
  "budgetEvaluation": "Đánh giá ngân sách ${params.maxTuitionMln} triệu/năm so với học phí các trường công lập và chương trình CLC/Quốc tế",
  "locationComparison": "So sánh lợi thế môi trường học tập và thực tập tại ${regionText}",
  "examMethodAdvice": "Nhận xét điểm học bạ lớp 12, điểm thi ước tính thực tế và lời khuyên thi ĐGNL + IELTS",
  "immediateActions": ["Việc cần làm ngay 1", "Việc cần làm ngay 2", "Việc cần làm ngay 3"]
}`;

  return { systemInstruction, userDossierPrompt };
}

// ============================================================================
// 5. BÀI KIỂM TRA ĐO LƯỜNG & PHÂN BIỆT 4 TRỤC TÍNH CÁCH MBTI (12 CÂU HỎI CHUẨN)
// ============================================================================

export interface MbtiDichotomyAxis {
  axisId: 'EI' | 'SN' | 'TF' | 'JP';
  axisTitle: string;
  questionFocus: string;
  poleA: { code: 'E' | 'S' | 'T' | 'J'; name: string; desc: string };
  poleB: { code: 'I' | 'N' | 'F' | 'P'; name: string; desc: string };
}

export const MBTI_DICHOTOMY_AXES: MbtiDichotomyAxis[] = [
  {
    axisId: 'EI',
    axisTitle: 'Trục 1: Xu hướng Năng lượng (E ⟷ I)',
    questionFocus: 'Em nạp năng lượng và tương tác với thế giới xung quanh như thế nào?',
    poleA: {
      code: 'E',
      name: 'E – Hướng ngoại (Extraversion)',
      desc: 'Hào hứng khi trao đổi nhóm, thích môi trường sôi nổi, dễ bắt chuyện và nạp năng lượng từ tương tác với mọi người.'
    },
    poleB: {
      code: 'I',
      name: 'I – Hướng nội (Introversion)',
      desc: 'Tập trung sâu nhất khi làm việc độc lập, suy nghĩ kỹ trước khi nói, nạp năng lượng từ không gian yên tĩnh riêng tư.'
    }
  },
  {
    axisId: 'SN',
    axisTitle: 'Trục 2: Cách Tiếp nhận Thông tin (S ⟷ N)',
    questionFocus: 'Khi học một kiến thức mới, em chú ý vào điều gì trước tiên?',
    poleA: {
      code: 'S',
      name: 'S – Thực tế / Giác quan (Sensing)',
      desc: 'Tin vào dữ kiện cụ thể, ví dụ thực hành rõ ràng, làm từng bước chắc chắn và áp dụng được ngay vào thực tế.'
    },
    poleB: {
      code: 'N',
      name: 'N – Trực giác / Tổng thể (iNtuition)',
      desc: 'Thích nhìn bức tranh toàn cảnh, quy luật ngầm, các ý tưởng sáng tạo mới lạ và xu hướng tương lai.'
    }
  },
  {
    axisId: 'TF',
    axisTitle: 'Trục 3: Cách Ra Quyết định (T ⟷ F)',
    questionFocus: 'Khi phải đưa ra lựa chọn hoặc giải quyết bất đồng trong nhóm, em ưu tiên điều gì?',
    poleA: {
      code: 'T',
      name: 'T – Lý trí / Logic (Thinking)',
      desc: 'Đặt tính khách quan, đúng-sai, hiệu quả công việc và lập luận logic lên trên hết.'
    },
    poleB: {
      code: 'F',
      name: 'F – Cảm xúc / Con người (Feeling)',
      desc: 'Coi trọng sự hòa hợp của tập thể, cảm nhận của đồng đội, sự thấu cảm và giá trị nhân văn.'
    }
  },
  {
    axisId: 'JP',
    axisTitle: 'Trục 4: Phong cách Hành động & Tổ chức (J ⟷ P)',
    questionFocus: 'Em tổ chức việc học tập và đối diện với thời hạn (deadline) như thế nào?',
    poleA: {
      code: 'J',
      name: 'J – Nguyên tắc / Kế hoạch (Judging)',
      desc: 'Thích lập thời gian biểu rõ ràng, chốt kế hoạch sớm, hoàn thành từng mục có trật tự để không bị bị động.'
    },
    poleB: {
      code: 'P',
      name: 'P – Linh hoạt / Tự do (Perceiving)',
      desc: 'Thích để mở nhiều phương án, ứng biến linh hoạt theo tình huống và thường bùng nổ ý tưởng khi sát hạn.'
    }
  }
];

export interface MbtiAssessmentQuestion {
  id: number;
  axisId: 'EI' | 'SN' | 'TF' | 'JP';
  scenario: string;
  optionA: { pole: 'E' | 'S' | 'T' | 'J'; text: string };
  optionB: { pole: 'I' | 'N' | 'F' | 'P'; text: string };
}

export const MBTI_ASSESSMENT_QUESTIONS_12: MbtiAssessmentQuestion[] = [
  // Trục 1: E vs I (3 câu)
  {
    id: 1,
    axisId: 'EI',
    scenario: 'Câu 1/12 (Năng lượng): Khi bắt đầu một dự án hoặc bài tập lớn ở trường, em thường thích cách nào hơn?',
    optionA: { pole: 'E', text: 'Thảo luận ngay với nhóm bạn để cùng lên ý tưởng và chia việc sôi nổi.' },
    optionB: { pole: 'I', text: 'Tự đọc tài liệu và suy nghĩ độc lập một mình trước rồi mới trao đổi.' }
  },
  {
    id: 2,
    axisId: 'EI',
    scenario: 'Câu 2/12 (Năng lượng): Sau một tuần học tập và thi cử căng thẳng, cách nào giúp em hồi phục năng lượng tốt nhất?',
    optionA: { pole: 'E', text: 'Đi chơi, gặp gỡ bạn bè, tham gia câu lạc bộ hoặc hoạt động tập thể đông vui.' },
    optionB: { pole: 'I', text: 'Ở trong không gian riêng yên tĩnh để chơi game, đọc sách, nghe nhạc hoặccode một mình.' }
  },
  {
    id: 3,
    axisId: 'EI',
    scenario: 'Câu 3/12 (Năng lượng): Trong một lớp học hoặc câu lạc bộ mới, em thường là người:',
    optionA: { pole: 'E', text: 'Dễ dàng làm quen, kết nối mọi người và tạo không khí gắn kết trong nhóm.' },
    optionB: { pole: 'I', text: 'Quan sát kỹ, chỉ trò chuyện sâu với một vài người bạn thực sự hợp gu.' }
  },

  // Trục 2: S vs N (3 câu)
  {
    id: 4,
    axisId: 'SN',
    scenario: 'Câu 4/12 (Tiếp nhận thông tin): Khi thầy cô giảng một kiến thức mới (như lập trình hoặc vật lý), em dễ hiểu nhất khi:',
    optionA: { pole: 'S', text: 'Có hướng dẫn từng bước rõ ràng, ví dụ thực tế cụ thể và bài tập áp dụng ngay.' },
    optionB: { pole: 'N', text: 'Hiểu được nguyên lý tổng quát, ý tưởng đột phá và khả năng mở rộng trong tương lai.' }
  },
  {
    id: 5,
    axisId: 'SN',
    scenario: 'Câu 5/12 (Tiếp nhận thông tin): Khi làm việc với dữ liệu hoặc bài tập, điểm mạnh tự nhiên của em là:',
    optionA: { pole: 'S', text: 'Chú ý tới các chi tiết thực tế, số liệu cụ thể và kinh nghiệm đã được kiểm chứng.' },
    optionB: { pole: 'N', text: 'Liên tưởng nhanh giữa các khái niệm trừu tượng và nghĩ ra cách giải mới lạ.' }
  },
  {
    id: 6,
    axisId: 'SN',
    scenario: 'Câu 6/12 (Tiếp nhận thông tin): Khi hình dung về công việc tương lai, điều gì hấp dẫn em hơn?',
    optionA: { pole: 'S', text: 'Một công việc rõ ràng về quy trình, tạo ra sản phẩm hữu hình phục vụ đời sống thực tế.' },
    optionB: { pole: 'N', text: 'Một công việc nghiên cứu xu hướng mới, sáng tạo mô hình hoặc công nghệ chưa từng có.' }
  },

  // Trục 3: T vs F (3 câu)
  {
    id: 7,
    axisId: 'TF',
    scenario: 'Câu 7/12 (Ra quyết định): Khi hai thành viên trong nhóm làm đồ án có ý kiến trái ngược nhau, em thường:',
    optionA: { pole: 'T', text: 'Phân tích thẳng thắn xem phương án nào đúng logic và hiệu quả kỹ thuật cao hơn.' },
    optionB: { pole: 'F', text: 'Tìm cách dung hòa để cả hai đều thoải mái, giữ sự đoàn kết và không ai bị tổn thương.' }
  },
  {
    id: 8,
    axisId: 'TF',
    scenario: 'Câu 8/12 (Ra quyết định): Khi một người bạn gặp khó khăn trong học tập và tâm sự với em, phản ứng đầu tiên của em là:',
    optionA: { pole: 'T', text: 'Chỉ ngay nguyên nhân sai ở đâu và vạch ra các bước logic để sửa lỗi đó.' },
    optionB: { pole: 'F', text: 'Lắng nghe, động viên và chia sẻ cảm xúc để bạn yên tâm trước rồi mới cùng tìm cách.' }
  },
  {
    id: 9,
    axisId: 'TF',
    scenario: 'Câu 9/12 (Ra quyết định): Em cảm thấy tự hào nhất khi mọi người nhận xét mình là người:',
    optionA: { pole: 'T', text: 'Sắc bén, khách quan, tư duy logic chặt chẽ và giải quyết bài toán khó rất giỏi.' },
    optionB: { pole: 'F', text: 'Chu đáo, ấm áp, luôn quan tâm hỗ trợ đồng đội và là chỗ dựa tin cậy của tập thể.' }
  },

  // Trục 4: J vs P (3 câu)
  {
    id: 10,
    axisId: 'JP',
    scenario: 'Câu 10/12 (Phong cách tổ chức): Khi có kỳ thi quan trọng hoặc hạn nộp đồ án sau 3 tuần nữa, em thường:',
    optionA: { pole: 'J', text: 'Lên lịch chia nhỏ từng tuần, làm xong sớm để kiểm tra lại cho thật yên tâm.' },
    optionB: { pole: 'P', text: 'Tìm hiểu linh hoạt theo hứng thú và thường tập trung cao độ nhất ở giai đoạn nước rút.' }
  },
  {
    id: 11,
    axisId: 'JP',
    scenario: 'Câu 11/12 (Phong cách tổ chức): Trong môi trường học tập và làm việc nhóm, em thích nhất khi:',
    optionA: { pole: 'J', text: 'Mọi người được phân công vai trò rõ ràng, có quy định và kế hoạch ổn định ngay từ đầu.' },
    optionB: { pole: 'P', text: 'Không bị gò bó quy trình cố định, tự do thay đổi cách làm miễn là đạt kết quả.' }
  },
  {
    id: 12,
    axisId: 'JP',
    scenario: 'Câu 12/12 (Phong cách tổ chức): Bàn học hoặc thư mục máy tính của em thường ở trạng thái nào?',
    optionA: { pole: 'J', text: 'Được phân loại theo thứ tự rõ ràng, cái gì ra cái đó để cần là lấy được ngay.' },
    optionB: { pole: 'P', text: 'Để linh hoạt theo tiện ích cá nhân, đôi khi hơi ngẫu hứng nhưng mình vẫn biết đồ ở đâu.' }
  }
];

export function evaluateMbtiAssessment(answers: Record<number, 'A' | 'B'>): {
  code: string;
  axesSummary: Array<{
    axisId: 'EI' | 'SN' | 'TF' | 'JP';
    winnerCode: string;
    percentA: number;
    percentB: number;
  }>;
} {
  const counts: Record<'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P', number> = {
    E: 0,
    I: 0,
    S: 0,
    N: 0,
    T: 0,
    F: 0,
    J: 0,
    P: 0
  };

  for (const q of MBTI_ASSESSMENT_QUESTIONS_12) {
    const ans = answers[q.id];
    if (ans === 'A') counts[q.optionA.pole]++;
    else if (ans === 'B') counts[q.optionB.pole]++;
  }

  const computeAxis = (
    axisId: 'EI' | 'SN' | 'TF' | 'JP',
    cA: 'E' | 'S' | 'T' | 'J',
    cB: 'I' | 'N' | 'F' | 'P'
  ) => {
    const a = counts[cA];
    const b = counts[cB];
    const total = a + b || 1;
    const pA = Math.round((a / total) * 100);
    const pB = 100 - pA;
    const winnerCode = a >= b ? cA : cB;
    return { axisId, winnerCode, percentA: pA, percentB: pB };
  };

  const ei = computeAxis('EI', 'E', 'I');
  const sn = computeAxis('SN', 'S', 'N');
  const tf = computeAxis('TF', 'T', 'F');
  const jp = computeAxis('JP', 'J', 'P');

  return {
    code: `${ei.winnerCode}${sn.winnerCode}${tf.winnerCode}${jp.winnerCode}`,
    axesSummary: [ei, sn, tf, jp]
  };
}

