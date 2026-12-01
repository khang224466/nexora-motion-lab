import React from 'react';
import {
  Sparkles,
  GraduationCap,
  Briefcase,
  Compass,
  TrendingUp,
  ShieldAlert,
  CheckCircle2,
  MapPin,
  DollarSign,
  Printer,
  RefreshCw,
  Award,
  CalendarCheck,
  Target,
  UserCheck
} from 'lucide-react';
import type {
  FuturePanoramaReport,
  GradebookAnalysisSummary
} from '../data/structuredAdmissionsCatalog';

interface FuturePanoramaReportViewProps {
  report: FuturePanoramaReport;
  gradebookSummary: GradebookAnalysisSummary;
  isRefreshingAI?: boolean;
  onRefreshWithDeepSeek?: () => void;
  onSelectMajorByName?: (majorName: string) => void;
  onSelectSchoolByCode?: (schoolCode: string) => void;
}

export const FuturePanoramaReportView: React.FC<FuturePanoramaReportViewProps> = ({
  report,
  gradebookSummary,
  isRefreshingAI = false,
  onRefreshWithDeepSeek,
  onSelectMajorByName,
  onSelectSchoolByCode
}) => {
  const handlePrintReport = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="rounded-3xl border border-cyan-500/40 bg-gradient-to-b from-[#0D1322] via-[#0A0E18] to-[#080B12] p-5 sm:p-8 shadow-2xl space-y-8 text-slate-100">
      {/* HEADER BÁO CÁO TOÀN CẢNH */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/40 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              BỨC TRANH TOÀN CẢNH TƯƠNG LAI 360° (AI DEEPSEEK CLASSIFIER)
            </span>
            <span className="text-xs font-mono text-slate-400">
              {report.generatedBy} · Lập ngày {report.reportDate}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            BÁO CÁO TƯ VẤN HƯỚNG NGHIỆP &amp; CHIẾN LƯỢC NGUYỆN VỌNG
          </h2>
          <p className="text-sm text-slate-300">
            Học sinh: <strong className="text-cyan-300 font-bold">{report.studentName}</strong> · Tính cách:{' '}
            <strong className="text-amber-300 font-mono">{report.identitySection.mbtiCode}</strong> · Mật mã Holland:{' '}
            <strong className="text-emerald-300 font-mono">{report.identitySection.hollandCode}</strong> · Tổ hợp mũi nhọn:{' '}
            <strong className="text-blue-300 font-mono">{report.academicSection.comboCode}</strong> · Ngân sách:{' '}
            <strong className="text-white font-mono">{report.budgetLocationSection.annualBudgetMln} triệu/năm</strong> · Địa điểm:{' '}
            <strong className="text-white">{report.budgetLocationSection.locationNames}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onRefreshWithDeepSeek && (
            <button
              type="button"
              disabled={isRefreshingAI}
              onClick={onRefreshWithDeepSeek}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer shadow-lg shadow-blue-900/30"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshingAI ? 'animate-spin' : ''}`} />
              <span>{isRefreshingAI ? 'DeepSeek đang phân loại...' : 'Phân tích sâu bằng DeepSeek AI'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handlePrintReport}
            className="px-4 py-2.5 rounded-xl bg-[#141923] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-cyan-400" />
            <span>In / Lưu PDF cho Phụ huynh</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          PHẦN 1: EM LÀ AI? (TÍNH CÁCH MBTI + MẬT MÃ HOLLAND + ĐÁNH GIÁ BẢN THÂN)
          ========================================================================= */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 font-mono font-bold">
            1
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Em là ai? Chân dung Tính cách, Năng lực &amp; Giao thoa Nghề nghiệp
            </h3>
            <p className="text-xs text-slate-400">
              Kết hợp 3 nguồn: Trắc nghiệm tính cách MBTI + Mô hình mật mã Holland (RIASEC) + Tự đánh giá bản thân
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* 1.1 Tính cách MBTI & 1.3 Tự đánh giá */}
          <div className="rounded-2xl bg-[#121723] border border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-mono uppercase text-amber-400 font-bold block">
                  1.1 Trắc nghiệm tính cách MBTI
                </span>
                <h4 className="text-base sm:text-lg font-bold text-white mt-0.5">
                  {report.identitySection.mbtiCode} — {report.identitySection.mbtiTitle}
                </h4>
              </div>
              <span className="px-3 py-1 rounded-lg bg-amber-950/70 border border-amber-500/40 text-amber-300 font-mono font-black text-base">
                {report.identitySection.mbtiCode}
              </span>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              {report.identitySection.mbtiExplanation}
            </p>

            {/* 1.3 Đánh giá bản thân */}
            <div className="pt-3 border-t border-slate-800/80 space-y-2">
              <span className="text-xs font-mono uppercase text-cyan-400 font-bold block">
                1.3 Em tự đánh giá bản thân
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#0A0E17] border border-blue-500/30">
                  <span className="text-slate-400 block font-mono">Đam mê &amp; Sở thích:</span>
                  <strong className="text-blue-300 text-sm block mt-0.5">
                    {report.identitySection.selfAssessment.passion}
                  </strong>
                </div>
                <div className="p-3 rounded-xl bg-[#0A0E17] border border-emerald-500/30">
                  <span className="text-slate-400 block font-mono">Năng lực &amp; Thế mạnh:</span>
                  <strong className="text-emerald-300 text-sm block mt-0.5">
                    {report.identitySection.selfAssessment.strength}
                  </strong>
                </div>
                <div className="p-3 rounded-xl bg-[#0A0E17] border border-amber-500/30">
                  <span className="text-slate-400 block font-mono">Điểm yếu &amp; Rào cản:</span>
                  <strong className="text-amber-300 text-sm block mt-0.5">
                    {report.identitySection.selfAssessment.barrier}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* 1.2 Bảng Mật mã Holland (RIASEC) */}
          <div className="rounded-2xl bg-[#121723] border border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-mono uppercase text-emerald-400 font-bold block">
                  1.2 Mô hình mật mã Holland (RIASEC)
                </span>
                <h4 className="text-base sm:text-lg font-bold text-white mt-0.5">
                  Mật mã nổi bật: {report.identitySection.hollandCode}
                </h4>
              </div>
              <span className="px-3 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-mono font-black text-base">
                {report.identitySection.hollandCode}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono text-xs">
                    <th className="py-2 pr-2">Nhóm Holland</th>
                    <th className="py-2 px-2 text-center">Điểm</th>
                    <th className="py-2 pl-2">Nhận xét chuyên môn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {report.identitySection.hollandBreakdown.map((item) => (
                    <tr key={item.code}>
                      <td className="py-2 pr-2 font-bold text-white whitespace-nowrap">
                        {item.code} – {item.name.split(' (')[0]}
                      </td>
                      <td className="py-2 px-2 text-center">
                        <span
                          className={`px-2 py-0.5 rounded font-mono font-bold text-xs ${
                            item.score >= 75
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                              : item.score >= 45
                                ? 'bg-blue-950 text-blue-300 border border-blue-500/30'
                                : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {item.score}
                        </span>
                      </td>
                      <td className="py-2 pl-2 text-slate-300 text-xs">{item.comment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 1.4 Nhận định chung (Giao thoa MBTI × Holland × Đam mê × Điểm yếu) */}
        <div className="rounded-2xl bg-gradient-to-r from-blue-950/50 via-indigo-950/40 to-cyan-950/40 border border-cyan-500/40 p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
            <UserCheck className="w-4 h-4 text-cyan-400" />
            <span>1.4 Nhận định giao thoa tổng hợp (Tại sao MBTI và Holland bổ trợ hoàn hảo cho nhau?)</span>
          </div>
          <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
            {report.identitySection.synthesisInsight}
          </p>
        </div>
      </section>

      {/* =========================================================================
          PHẦN 2: NGÀNH HỌC PHÙ HỢP & VAI TRÒ NGHỀ NGHIỆP TRONG TƯƠNG LAI
          ========================================================================= */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-mono font-bold">
            2
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Phân nhóm Ngành học &amp; Hình dung Vai trò Nghề nghiệp Tương lai
            </h3>
            <p className="text-xs text-slate-400">
              Chọn ngành theo Đam mê + Holland ({report.identitySection.hollandCode}), chọn vị trí công việc trong ngành theo tính cách ({report.identitySection.mbtiCode})
            </p>
          </div>
        </div>

        {/* Bảng phân nhóm ngành ưu tiên */}
        <div className="rounded-2xl bg-[#121723] border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#182032] border-b border-slate-700 text-slate-300 font-mono text-xs">
                  <th className="py-3 px-4">Nhóm ưu tiên</th>
                  <th className="py-3 px-4">Các ngành đào tạo phù hợp</th>
                  <th className="py-3 px-4">Vì sao hợp với hồ sơ của em</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {report.majorGroups.map((grp, i) => (
                  <tr key={i} className="hover:bg-slate-800/30">
                    <td className="py-3.5 px-4 font-bold text-cyan-300 whitespace-nowrap">
                      {grp.priorityLabel}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {grp.majors.map((mName) => (
                          <button
                            key={mName}
                            type="button"
                            onClick={() => onSelectMajorByName && onSelectMajorByName(mName)}
                            className="px-2.5 py-1 rounded-lg bg-blue-950/70 hover:bg-blue-600 border border-blue-500/40 text-xs font-bold text-white transition-colors cursor-pointer"
                            title="Bấm để chọn nhanh ngành này"
                          >
                            {mName}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">{grp.whyFit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Các vai trò nghề nghiệp cụ thể giúp học sinh hình dung công việc tương lai */}
        <div className="space-y-2.5">
          <h4 className="text-sm font-bold text-cyan-300 font-mono uppercase tracking-wider flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            <span>🎯 Hình dung Công việc &amp; Vai trò Nghề nghiệp hợp tính cách của em sau khi ra trường:</span>
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {report.recommendedCareerRoles.map((role, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#121723] border border-slate-800 hover:border-cyan-500/40 p-4 space-y-2 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <h5 className="text-base font-bold text-white">{role.roleTitle}</h5>
                  <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 text-[11px] font-mono font-bold shrink-0">
                    Vị trí #{idx + 1}
                  </span>
                </div>
                <p className="text-xs text-emerald-300 leading-relaxed">
                  <strong>Vì sao hợp với em:</strong> {role.whyMatchesPersonality}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  <strong>Một ngày làm việc thực tế:</strong> {role.dailyWorkSnapshot}
                </p>
                <div className="pt-1.5 border-t border-slate-800/80 text-xs font-mono text-amber-300">
                  <strong>💰 Lộ trình thu nhập:</strong> {role.salaryProgression}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          PHẦN 3: BẢNG ĐIỂM HỌC TẬP 6 HỌC KỲ + 2 MÔN TỰ CHỌN & ĐÁNH GIÁ MỨC ĐỘ
          ========================================================================= */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-mono font-bold">
            3
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Phân tích Bảng điểm Học tập 6 Học kỳ &amp; 2 Môn Tự chọn THPT
            </h3>
            <p className="text-xs text-slate-400">
              Đánh giá xu hướng tiến bộ Lớp 10 ➔ Lớp 12 và quy đổi từ Điểm Học bạ sang Điểm thi THPT thực tế dự kiến
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#121723] border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#182032] border-b border-slate-700 text-slate-300 font-mono text-xs">
                  <th className="py-2.5 px-3">Môn học</th>
                  <th className="py-2.5 px-2 text-center">HK1-L10</th>
                  <th className="py-2.5 px-2 text-center">HK2-L10</th>
                  <th className="py-2.5 px-2 text-center">HK1-L11</th>
                  <th className="py-2.5 px-2 text-center">HK2-L11</th>
                  <th className="py-2.5 px-2 text-center">HK1-L12</th>
                  <th className="py-2.5 px-2 text-center">HK2-L12</th>
                  <th className="py-2.5 px-2.5 text-center text-cyan-300">TB 6 kỳ</th>
                  <th className="py-2.5 px-2.5 text-center text-emerald-300">TB Lớp 12</th>
                  <th className="py-2.5 px-3">Xu hướng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono">
                {gradebookSummary.subjectRows
                  .filter((r) => !r.notStudied && r.avg6Semesters !== null)
                  .map((r) => (
                    <tr key={r.key} className="hover:bg-slate-800/30">
                      <td className="py-2.5 px-3 font-sans font-bold text-white whitespace-nowrap">
                        {r.label}
                        {r.isElective && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-500/40 text-[10px] font-mono">
                            Tự chọn
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-center text-slate-300">{r.semesters.hk1_10 ?? '--'}</td>
                      <td className="py-2.5 px-2 text-center text-slate-300">{r.semesters.hk2_10 ?? '--'}</td>
                      <td className="py-2.5 px-2 text-center text-slate-300">{r.semesters.hk1_11 ?? '--'}</td>
                      <td className="py-2.5 px-2 text-center text-slate-300">{r.semesters.hk2_11 ?? '--'}</td>
                      <td className="py-2.5 px-2 text-center text-white font-semibold">{r.semesters.hk1_12 ?? '--'}</td>
                      <td className="py-2.5 px-2 text-center text-white font-semibold">{r.semesters.hk2_12 ?? '--'}</td>
                      <td className="py-2.5 px-2.5 text-center font-bold text-cyan-300">
                        {r.avg6Semesters !== null ? r.avg6Semesters.toFixed(2) : '--'}
                      </td>
                      <td className="py-2.5 px-2.5 text-center font-bold text-emerald-300">
                        {r.avgGrade12 !== null ? r.avgGrade12.toFixed(2) : '--'}
                      </td>
                      <td className="py-2.5 px-3 font-sans text-xs text-slate-300">{r.trendLabel}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Hộp nhận xét điểm số & ước tính điểm thi THPT thực tế */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="p-4 rounded-2xl bg-[#121723] border border-emerald-500/40 space-y-1">
            <span className="text-xs font-mono text-emerald-400 uppercase font-bold">
              Tổ hợp từ 2 môn tự chọn ({report.academicSection.comboCode})
            </span>
            <div className="text-xl font-extrabold text-white font-mono">
              TB Lớp 12: {report.academicSection.grade12ComboScore} / 30
            </div>
            <p className="text-xs text-slate-300">{report.academicSection.comboName}</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#121723] border border-cyan-500/40 space-y-1">
            <span className="text-xs font-mono text-cyan-400 uppercase font-bold">
              Ước tính Điểm thi THPT Thực tế
            </span>
            <div className="text-xl font-extrabold text-cyan-300 font-mono">
              {report.academicSection.estimatedExamRange[0]} – {report.academicSection.estimatedExamRange[1]} / 30
            </div>
            <p className="text-xs text-slate-300">
              Đã trừ hao độ lệch giữa điểm học bạ và đề thi tốt nghiệp THPT
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#121723] border border-amber-500/40 space-y-1">
            <span className="text-xs font-mono text-amber-400 uppercase font-bold">
              Đà tăng trưởng &amp; Môn lưu ý
            </span>
            <p className="text-xs text-slate-200 leading-relaxed">{report.academicSection.growthTrendNote}</p>
            <p className="text-xs text-amber-300/90 leading-relaxed">{report.academicSection.mandatorySubjectNote}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-blue-950/30 border border-blue-500/30 text-sm text-slate-200 leading-relaxed">
          <strong className="text-blue-300">📊 Nhận xét năng lực thi cử: </strong>
          {report.academicSection.strongestSubjectsNote} {report.academicSection.examMethodAdvice}
        </div>
      </section>

      {/* =========================================================================
          PHẦN 4: NGÂN SÁCH & ĐỊA ĐIỂM HỌC TẬP
          ========================================================================= */}
      <section className="space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400 font-mono font-bold">
            4
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Bài toán Ngân sách ({report.budgetLocationSection.annualBudgetMln} triệu/năm) &amp; Địa điểm ({report.budgetLocationSection.locationNames})
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-[#121723] border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
              <DollarSign className="w-4 h-4" />
              <span>Đánh giá khả năng tài chính &amp; Học phí</span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              {report.budgetLocationSection.budgetEvaluation}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-[#121723] border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
              <MapPin className="w-4 h-4" />
              <span>So sánh Môi trường học tập &amp; Cơ hội thực tập</span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              {report.budgetLocationSection.locationComparison}
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================================
          PHẦN 5: KẾT QUẢ KHẢO SÁT TRƯỜNG, NGÀNH, ĐIỂM CHUẨN, HỌC PHÍ (4 TẦNG)
          ========================================================================= */}
      <section className="space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-mono font-bold">
            5
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Kết quả Phân tầng Trường, Ngành, Điểm chuẩn &amp; Học phí/năm
            </h3>
            <p className="text-xs text-slate-400">
              Lưu ý: Thang điểm 100 là phương thức xét tuyển tổng hợp của ĐHQG-HCM (gồm thi THPT, ĐGNL, học bạ, điểm cộng)
            </p>
          </div>
        </div>

        {/* 5.1 Nhóm An toàn */}
        <div className="rounded-2xl border border-emerald-500/40 bg-[#101917] overflow-hidden">
          <div className="px-4 py-3 bg-emerald-950/70 border-b border-emerald-500/30 flex items-center justify-between">
            <span className="font-bold text-sm sm:text-base text-emerald-300">
              🟢 Nhóm Vững / An toàn (Khả năng đậu rất cao, hợp khả năng nhất)
            </span>
            <span className="text-xs font-mono text-emerald-400">
              {report.universityTiers.safeGroup.length} chương trình
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono text-xs">
                  <th className="py-2.5 px-4">Trường đại học</th>
                  <th className="py-2.5 px-4">Ngành / Chương trình</th>
                  <th className="py-2.5 px-4">Điểm chuẩn tham khảo</th>
                  <th className="py-2.5 px-4">Học phí/năm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {report.universityTiers.safeGroup.map((item, idx) => (
                  <tr
                    key={idx}
                    onClick={() => onSelectSchoolByCode && onSelectSchoolByCode(item.schoolCode)}
                    className="hover:bg-emerald-950/30 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-white">
                      {item.schoolName}{' '}
                      <span className="text-xs font-mono text-slate-400">({item.city})</span>
                    </td>
                    <td className="py-3 px-4 text-emerald-200 font-medium">{item.programName}</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-300">{item.benchmarkDisplay}</td>
                    <td className="py-3 px-4 text-slate-300 text-xs">{item.tuitionDisplay}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 5.2 Nhóm Vừa sức */}
        <div className="rounded-2xl border border-blue-500/40 bg-[#101624] overflow-hidden">
          <div className="px-4 py-3 bg-blue-950/70 border-b border-blue-500/30 flex items-center justify-between">
            <span className="font-bold text-sm sm:text-base text-blue-300">
              🟡 Nhóm Vừa sức (Cần cố gắng &amp; chuẩn bị điểm thi ĐGNL ĐHQG tốt)
            </span>
            <span className="text-xs font-mono text-blue-400">
              {report.universityTiers.targetGroup.length} chương trình
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono text-xs">
                  <th className="py-2.5 px-4">Trường đại học</th>
                  <th className="py-2.5 px-4">Ngành / Chương trình</th>
                  <th className="py-2.5 px-4">Điểm chuẩn 2026</th>
                  <th className="py-2.5 px-4">Học phí/năm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {report.universityTiers.targetGroup.map((item, idx) => (
                  <tr
                    key={idx}
                    onClick={() => onSelectSchoolByCode && onSelectSchoolByCode(item.schoolCode)}
                    className="hover:bg-blue-950/30 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-white">
                      {item.schoolName}{' '}
                      <span className="text-xs font-mono text-slate-400">({item.city})</span>
                    </td>
                    <td className="py-3 px-4 text-blue-200 font-medium">{item.programName}</td>
                    <td className="py-3 px-4 font-mono font-bold text-blue-300">{item.benchmarkDisplay}</td>
                    <td className="py-3 px-4 text-slate-300 text-xs">{item.tuitionDisplay}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 5.3 Nhóm Thử sức (Mục tiêu cao) */}
        <div className="rounded-2xl border border-purple-500/40 bg-[#171224] overflow-hidden">
          <div className="px-4 py-3 bg-purple-950/70 border-b border-purple-500/30 flex items-center justify-between">
            <span className="font-bold text-sm sm:text-base text-purple-300">
              🔴 Nhóm Thử sức / Mục tiêu cao (Gồm cả chương trình Định hướng Nhật &amp; Chuyển tiếp Quốc tế)
            </span>
            <span className="text-xs font-mono text-purple-400">
              {report.universityTiers.reachGroup.length} chương trình
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono text-xs">
                  <th className="py-2.5 px-4">Trường đại học</th>
                  <th className="py-2.5 px-4">Ngành / Chương trình</th>
                  <th className="py-2.5 px-4">Điểm chuẩn 2026</th>
                  <th className="py-2.5 px-4">Học phí &amp; Ghi chú chiến lược</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {report.universityTiers.reachGroup.map((item, idx) => (
                  <tr
                    key={idx}
                    onClick={() => onSelectSchoolByCode && onSelectSchoolByCode(item.schoolCode)}
                    className="hover:bg-purple-950/30 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-white">
                      {item.schoolName}{' '}
                      <span className="text-xs font-mono text-slate-400">({item.city})</span>
                    </td>
                    <td className="py-3 px-4 text-purple-200 font-medium">{item.programName}</td>
                    <td className="py-3 px-4 font-mono font-bold text-purple-300">{item.benchmarkDisplay}</td>
                    <td className="py-3 px-4 text-slate-300 text-xs">
                      <div>{item.tuitionDisplay}</div>
                      <div className="text-purple-300/90 mt-0.5">{item.whyFit}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 5.4 Nhóm Cảnh báo không nên nhắm tới */}
        {report.universityTiers.avoidWarnings.length > 0 && (
          <div className="rounded-2xl border border-red-500/40 bg-red-950/20 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-red-300">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <span>⛔ Các ngành / chương trình điểm kịch trần nên tránh đặt rủi ro chính:</span>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200">
              {report.universityTiers.avoidWarnings.map((w, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-red-400 font-bold">•</span>
                  <span>
                    <strong className="text-white">{w.schoolAndProgram}</strong> — Điểm chuẩn:{' '}
                    <strong className="text-red-300 font-mono">{w.benchmarkDisplay}</strong> ({w.reason})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 5.5 Bảng Gợi ý Lộ trình Sắp xếp Thứ tự Nguyện vọng */}
        <div className="rounded-2xl bg-[#121723] border border-cyan-500/40 p-5 space-y-3">
          <h4 className="text-base font-bold text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-cyan-400" />
            <span>📌 Gợi ý Chiến lược Sắp xếp Thứ tự Nguyện vọng Tối ưu (NV1 ➔ NV4)</span>
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono text-xs">
                  <th className="py-2 pr-3">Thứ tự</th>
                  <th className="py-2 px-3">Nguyện vọng đề xuất</th>
                  <th className="py-2 pl-3">Lý do chiến lược</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {report.preferenceRoadmap.map((nv) => (
                  <tr key={nv.order}>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-lg bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-mono font-bold text-xs">
                        NV {nv.order}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-white">
                      <div>{nv.targetProgram}</div>
                      <span className="text-xs font-mono text-cyan-400 font-normal">{nv.tierLabel}</span>
                    </td>
                    <td className="py-3 pl-3 text-slate-300">{nv.rationale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* =========================================================================
          PHẦN 6: LỘ TRÌNH TƯƠNG LAI 5 NĂM & VIỆC NÊN LÀM NGAY
          ========================================================================= */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-mono font-bold">
            6
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Bản đồ Hành trình Tương lai 5 Năm &amp; Việc Nên Làm Ngay
            </h3>
            <p className="text-xs text-slate-400">
              Giúp học sinh và phụ huynh hình dung rõ từng cột mốc từ lớp 12, 4 năm đại học cho đến khi đi làm
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {report.futureTimeline.map((stage, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#121723] border border-slate-800 p-4 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-500/30 text-[11px] font-mono font-bold">
                  {stage.phase}
                </span>
                <h4 className="text-sm font-bold text-white leading-snug">{stage.title}</h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {stage.actions.map((act, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-cyan-400 font-bold">•</span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-2 border-t border-slate-800/80 text-xs text-emerald-300 font-medium">
                <strong>🎯 Đích đến:</strong> {stage.expectedOutcome}
              </div>
            </div>
          ))}
        </div>

        {/* Việc nên làm ngay */}
        <div className="rounded-2xl bg-emerald-950/30 border border-emerald-500/40 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-300 font-mono uppercase">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>✅ 3 Việc Học sinh &amp; Phụ huynh nên làm ngay:</span>
          </div>
          <ol className="space-y-2 text-sm text-slate-200 list-decimal pl-5">
            {report.immediateActions.map((act, idx) => (
              <li key={idx} className="leading-relaxed">
                {act}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
};
