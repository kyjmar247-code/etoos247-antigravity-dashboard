import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { compactLabel, downloadJson, formatPercent, formatPp, rateTone, sortByPeriod, sortData } from './utils.js';

const DATA_FILES = {
  config: 'dashboard_config.json',
  branchSummary: 'branch_summary.json',
  branchKpi: 'branch_kpi.json',
  overallTrend: 'overall_trend.json',
  marketingPoints: 'marketing_points.json',
  improvementTasks: 'improvement_tasks.json',
  questionAnalysis: 'question_analysis.json',
  choiceOverall: 'choice_overall.json',
  choiceBranch: 'choice_branch.json',
  positiveMatrix: 'positive_matrix_2025h2.json',
  negativeMatrix: 'negative_matrix_2025h2.json',
};

async function loadData() {
  const base = import.meta.env.BASE_URL || './';
  const entries = await Promise.all(
    Object.entries(DATA_FILES).map(async ([key, file]) => {
      const response = await fetch(`${base}data/${file}`);
      if (!response.ok) throw new Error(`${file} 로딩 실패`);
      return [key, await response.json()];
    })
  );
  return Object.fromEntries(entries);
}

function MetricCard({ label, value, sub, tone = 'neutral' }) {
  return (
    <div className={`metric-card ${tone}`}>
      <p>{label}</p>
      <strong>{value}</strong>
      {sub && <span>{sub}</span>}
    </div>
  );
}

function Section({ title, description, children, right }) {
  return (
    <section className="section-card">
      <div className="section-head">
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}

function EmptyState({ children = '표시할 데이터가 없습니다.' }) {
  return <div className="empty-state">{children}</div>;
}

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedMetric, setSelectedMetric] = useState('전반 만족도');
  const [selectedType, setSelectedType] = useState('전체');
  const [choiceType, setChoiceType] = useState('선택이유');
  const [query, setQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'coreIndex', direction: 'desc' });

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc',
    }));
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? ' ↑' : ' ↓';
  };

  useEffect(() => {
    loadData()
      .then((loaded) => {
        setData(loaded);
        const firstNormal = loaded.branchSummary.find((row) => row.caution === '정상')?.branch;
        setSelectedBranch(firstNormal || loaded.branchSummary[0]?.branch || '');
      })
      .catch((err) => setError(err.message));
  }, []);

  const branchList = useMemo(() => {
    if (!data) return [];
    return [...data.branchSummary].sort((a, b) => {
      if (a.caution !== b.caution) return a.caution === '정상' ? -1 : 1;
      return (b.recentResponses || 0) - (a.recentResponses || 0);
    });
  }, [data]);

  const metrics = useMemo(() => {
    if (!data) return [];
    return data.config.coreIndicators || [...new Set(data.overallTrend.map((d) => d.indicator))];
  }, [data]);

  const typeOptions = useMemo(() => {
    if (!data) return ['전체'];
    return ['전체', ...Object.keys(data.config.typeDistribution || {})];
  }, [data]);

  const selectedBranchSummary = useMemo(() => {
    return data?.branchSummary.find((row) => row.branch === selectedBranch) || null;
  }, [data, selectedBranch]);

  const overallLatest = useMemo(() => {
    if (!data) return [];
    return data.overallTrend.filter((d) => d.period === data.config.latestPeriod);
  }, [data]);

  const branchMetricRows = useMemo(() => {
    if (!data || !selectedBranch) return [];
    return data.branchKpi
      .filter((d) => d.branch === selectedBranch && d.indicator === selectedMetric)
      .sort(sortByPeriod)
      .map((d) => ({
        ...d,
        branchPositive: d.positiveRate,
        overallPositive: d.overallPositiveRate,
        negative: d.negativeRate,
      }));
  }, [data, selectedBranch, selectedMetric]);

  const overallMetricRows = useMemo(() => {
    if (!data) return [];
    return data.overallTrend
      .filter((d) => d.indicator === selectedMetric)
      .sort(sortByPeriod)
      .map((d) => ({
        ...d,
        positive: d.positiveRate,
        negative: d.negativeRate,
      }));
  }, [data, selectedMetric]);

  const selectedBranchMatrix = useMemo(() => {
    if (!data || !selectedBranch) return [];
    const row = data.positiveMatrix.find((d) => d.branch === selectedBranch);
    if (!row) return [];
    return Object.entries(row)
      .filter(([key]) => key !== 'branch')
      .map(([indicator, value]) => ({ indicator, positiveRate: value }))
      .sort((a, b) => (b.positiveRate || 0) - (a.positiveRate || 0));
  }, [data, selectedBranch]);

  const selectedMarketing = useMemo(() => {
    if (!data || !selectedBranch) return [];
    return data.marketingPoints.filter((d) => d.branch === selectedBranch).sort((a, b) => a.rank - b.rank);
  }, [data, selectedBranch]);

  const selectedImprovements = useMemo(() => {
    if (!data || !selectedBranch) return [];
    return data.improvementTasks.filter((d) => d.branch === selectedBranch).sort((a, b) => a.rank - b.rank);
  }, [data, selectedBranch]);

  const filteredBranches = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    const filtered = data.branchSummary
      .filter((row) => selectedType === '전체' || row.branchType === selectedType)
      .filter((row) => !q || row.branch.toLowerCase().includes(q));
    
    return sortData(filtered, sortConfig.key, sortConfig.direction);
  }, [data, selectedType, query, sortConfig]);

  const choiceRows = useMemo(() => {
    if (!data) return [];
    
    const overall = data.choiceOverall
      .filter((d) => d.period === data.config.latestPeriod && d.choiceType === choiceType);
      
    const branchChoice = data.choiceBranch
      .filter((d) => d.branch === selectedBranch && d.period === data.config.latestPeriod && d.choiceType === choiceType);

    const mergedMap = new Map();
    overall.forEach(d => {
      mergedMap.set(d.option, { option: d.option, overallShare: d.share, branchShare: 0 });
    });
    branchChoice.forEach(d => {
      if (mergedMap.has(d.option)) {
        mergedMap.get(d.option).branchShare = d.share;
      } else {
        mergedMap.set(d.option, { option: d.option, overallShare: 0, branchShare: d.share });
      }
    });

    return Array.from(mergedMap.values())
      .sort((a, b) => (b.overallShare || 0) - (a.overallShare || 0))
      .slice(0, 8)
      .map((d) => ({ ...d, label: compactLabel(d.option, 18) }));
  }, [data, choiceType, selectedBranch]);

  const questionRows = useMemo(() => {
    if (!data) return [];
    return [...data.questionAnalysis].sort((a, b) => (b.latestPositiveRate || 0) - (a.latestPositiveRate || 0));
  }, [data]);

  if (error) {
    return <main className="page"><EmptyState>{error}</EmptyState></main>;
  }

  if (!data) {
    return <main className="page"><EmptyState>대시보드 데이터를 불러오는 중입니다.</EmptyState></main>;
  }

  return (
    <main className="page">
      <header className="hero">
        <div>
          <span className="eyebrow">2023~2025 재원생 만족도 조사</span>
          <h1>이투스247 지점별 만족도·마케팅 인사이트 대시보드</h1>
          <p>{data.config.analysisBasis}</p>
        </div>
        <div className="hero-actions">
          <span>최신 기준: {data.config.latestPeriod}</span>
        </div>
      </header>

      <div className="branch-selector-wrap">
        <label className="branch-selector-label">
          <span className="icon">📍</span> 분석할 지점을 선택하세요
          <select className="branch-selector" value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)}>
            {branchList.map((row) => (
              <option key={row.branch} value={row.branch}>{row.branch} ({row.branchType})</option>
            ))}
          </select>
        </label>
      </div>
      
      <div className="type-guide">
        <div className="type-guide-header">💡 지점 유형 가이드</div>
        <div className="type-guide-grid">
          <div className="type-guide-item">
            <b>고만족 안정형</b>
            전반적으로 만족도가 매우 높고 안정적인 지점입니다. 도출된 강점을 기반으로 적극적인 외부 마케팅과 상담을 진행하세요.
          </div>
          <div className="type-guide-item">
            <b>개선 성장형</b>
            최근 만족도가 뚜렷하게 상승하고 있는 지점입니다. "최근 원생 만족도 크게 개선" 등 긍정적인 변화 스토리를 상담에 적극 활용하세요.
          </div>
          <div className="type-guide-item">
            <b>편차 관리형</b>
            평균 만족도는 좋으나 특정 지표의 약점이 뚜렷한 지점입니다. 입학 상담 시 학원의 단점에 대해 투명하게 안내하여 사전 기대치 관리가 필요합니다.
          </div>
          <div className="type-guide-item">
            <b>리스크 관리형</b>
            전반적인 만족도 하락이 관찰되는 지점입니다. 외부 홍보보다는 내부 재원생의 불만 요소를 파악하고 운영을 우선 점검해야 합니다.
          </div>
          <div className="type-guide-item">
            <b>표본 주의형</b>
            설문 응답자 수가 너무 적어 데이터 해석에 주의가 필요한 지점입니다. 수치를 단정짓지 말고, 다음 조사 시 재원생 참여를 독려해야 합니다.
          </div>
        </div>
      </div>

      <section className="metric-grid">
        <MetricCard label="분석 지점 수" value={`${data.config.branchCount}개`} sub={`정상 ${data.config.normalBranchCount}개 / 주의 ${data.config.cautionBranchCount}개`} />
        <MetricCard label="2025 하반기 전반 만족도" value={formatPercent(data.config.latestOverallMetrics['전반 만족도']?.positiveRate)} sub="전체 긍정률" tone="strong" />
        <MetricCard label="2025 하반기 생활관리" value={formatPercent(data.config.latestOverallMetrics['생활관리']?.positiveRate)} sub="선택 이유 1위와 연결되는 핵심 소구점" tone="good" />
        <MetricCard label="2025 하반기 시설/환경" value={formatPercent(data.config.latestOverallMetrics['시설/환경']?.positiveRate)} sub="상대적으로 점검 우선 지표" tone="warning" />
      </section>

      <div className="grid two">
        <Section title={`${selectedBranch} 지점 한눈에 보기`} description="최근 시점 기준의 응답 수, 만족도, 유형, 강·약점 요약입니다.">
          {selectedBranchSummary ? (
            <div className="branch-summary">
              <div className="summary-line">
                <strong>{selectedBranchSummary.branchType}</strong>
                <span className={`badge ${selectedBranchSummary.caution === '정상' ? 'ok' : 'warn'}`}>
                  {selectedBranchSummary.caution === '해석 주의' ? '표본 주의' : selectedBranchSummary.caution}
                </span>
              </div>
              <div className="mini-metrics">
                <MetricCard label="최근 응답 수" value={`${selectedBranchSummary.recentResponses || 0}명`} />
                <MetricCard label="전반 만족도" value={formatPercent(selectedBranchSummary.latestOverallPositive)} sub={<span className={`diff-text ${selectedBranchSummary.vsOverallPositive > 0 ? 'pos' : selectedBranchSummary.vsOverallPositive < 0 ? 'neg' : ''}`}>전체 대비 {formatPp(selectedBranchSummary.vsOverallPositive)}</span>} tone={selectedBranchSummary.caution === '해석 주의' ? 'neutral' : rateTone(selectedBranchSummary.latestOverallPositive)} />
                <MetricCard label="핵심운영지수" value={formatPercent(selectedBranchSummary.coreIndex)} sub={<span className={`diff-text ${selectedBranchSummary.vsOverallCoreIndex > 0 ? 'pos' : selectedBranchSummary.vsOverallCoreIndex < 0 ? 'neg' : ''}`}>전체 대비 {formatPp(selectedBranchSummary.vsOverallCoreIndex)}</span>} tone={selectedBranchSummary.caution === '해석 주의' ? 'neutral' : rateTone(selectedBranchSummary.coreIndex)} />
                <MetricCard label="최근 추세" value={selectedBranchSummary.recentTrend || '-'} />
              </div>
              <div className="tag-wrap">
                <div><b>강점</b>{selectedBranchSummary.strengthCategories?.map((item) => <span className="tag" key={item}>{item}</span>)}</div>
                <div><b>보완</b>{selectedBranchSummary.weaknessCategories?.map((item) => <span className="tag muted" key={item}>{item}</span>)}</div>
              </div>
              <p className="strategy"><b>마케팅 제안:</b> {selectedBranchSummary.marketingAppeal}</p>
              <p className="strategy"><b>추천 전략:</b> {selectedBranchSummary.recommendedStrategy}</p>
            </div>
          ) : <EmptyState />}
        </Section>

        <Section title="2025 하반기 지표별 긍정률" description="선택한 지점의 최신 긍정률을 지표별로 비교합니다.">
          {selectedBranchMatrix.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={selectedBranchMatrix} layout="vertical" margin={{ left: 16, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => `${Math.round(v * 100)}%`} domain={[0.75, 1]} />
                <YAxis type="category" dataKey="indicator" width={92} />
                <Tooltip formatter={(value) => formatPercent(value)} />
                <Bar dataKey="positiveRate" name="긍정률" radius={[0, 8, 8, 0]}>
                  {selectedBranchMatrix.map((entry) => (
                    <Cell key={entry.indicator} className={`chart-cell ${rateTone(entry.positiveRate)}`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyState />}
        </Section>
      </div>

      <div className="grid two">
        <Section 
          title="전체 트렌드" 
          description={`선택 지표: ${selectedMetric}`}
          right={
            <div className="trend-filters">
              <label>지표: </label>
              <select value={selectedMetric} onChange={(e) => setSelectedMetric(e.target.value)}>
                {metrics.map((metric) => <option key={metric} value={metric}>{metric}</option>)}
              </select>
            </div>
          }
        >
          {overallMetricRows.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={overallMetricRows} margin={{ left: 8, right: 20, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis tickFormatter={(v) => `${Math.round(v * 100)}%`} domain={[0.85, 1]} />
                <Tooltip formatter={(value) => formatPercent(value)} />
                <Legend />
                <Line dataKey="positive" name="전체 긍정률" strokeWidth={3} dot />
                <Line dataKey="negative" name="전체 부정률" strokeWidth={3} dot />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyState>해당 지표의 전체 트렌드 데이터가 없습니다.</EmptyState>}
        </Section>

        <Section title="선택 지점 vs 전체" description={`${selectedBranch} · ${selectedMetric}`}>
          {branchMetricRows.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={branchMetricRows} margin={{ left: 8, right: 20, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis tickFormatter={(v) => `${Math.round(v * 100)}%`} domain={[0.75, 1]} />
                <Tooltip formatter={(value) => formatPercent(value)} />
                <Legend />
                <Line dataKey="branchPositive" name="지점 긍정률" strokeWidth={3} dot />
                <Line dataKey="overallPositive" name="전체 긍정률" strokeWidth={3} dot />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyState>선택한 지점/지표 조합의 비교 데이터가 없습니다.</EmptyState>}
        </Section>
      </div>

      <div className="grid two">
        <Section title="마케팅 소구점 TOP 3" description="데이터 근거가 있는 항목만 카드 형태로 노출합니다.">
          <div className="card-list">
            {selectedMarketing.length ? selectedMarketing.map((item) => (
              <article className="insight-card" key={`${item.branch}-${item.rank}`}>
                <div className="rank">{item.rank}</div>
                <div style={{ flex: 1 }}>
                  <h3>{item.appeal}</h3>
                  <p className="evidence">{item.evidence}</p>
                  <div className="marketing-advice">
                    <p className="advice-title">💡 마케팅 조언</p>
                    <p className="interpretation">{item.interpretation}</p>
                    <div className="message-box">
                      <strong>추천 메시지:</strong> "{item.message}"
                    </div>
                  </div>
                  <div className="tag-row">{item.channels?.map((c) => <span className="tag" key={c}>{c}</span>)}</div>
                </div>
              </article>
            )) : <EmptyState />}
          </div>
        </Section>

        <Section title="주요 운영 개선 과제 TOP 3" description="데이터를 기반으로 도출된 우선순위 높은 운영 개선 과제입니다.">
          <div className="card-list">
            {selectedImprovements.length ? selectedImprovements.map((item) => (
              <article className="insight-card task-card" key={`${item.branch}-${item.rank}`}>
                <div className="rank">{item.rank}</div>
                <div>
                  <h3>{item.issue} <span className="badge small">우선순위 {item.priority}</span></h3>
                  <p className="evidence">{item.evidence}</p>
                  <p><b>단기</b> {item.shortTerm}</p>
                  <p><b>중장기</b> {item.midTerm}</p>
                  <p className="caution"><b>주의</b> {item.cautionPhrase}</p>
                </div>
              </article>
            )) : <EmptyState />}
          </div>
        </Section>
      </div>

      <Section
        title="선택형 문항 인사이트"
        description="2025 하반기 기준 선택 이유, 인지 경로, 최만족 요소 등을 빠르게 확인합니다."
        right={
          <select value={choiceType} onChange={(e) => setChoiceType(e.target.value)}>
            {(data.config.choiceTypes || []).map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        }
      >
        {choiceRows.length ? (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={choiceRows} margin={{ left: 8, right: 20, top: 10 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" interval={0} angle={-20} textAnchor="end" height={70} />
              <YAxis tickFormatter={(v) => `${Math.round(v * 100)}%`} />
              <Tooltip formatter={(value) => formatPercent(value)} labelFormatter={(_, payload) => payload?.[0]?.payload?.option || ''} />
              <Legend />
              <Bar dataKey="branchShare" name={`${selectedBranch} 비중`} fill="#1f62d0" radius={[4, 4, 0, 0]} />
              <Bar dataKey="overallShare" name="전체 비중" fill="#a0b3c6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : <EmptyState />}
      </Section>

      <Section title="문항별 세부 분석" description="문항이 마케팅 소구점/운영 개선 지표로 적합한지 함께 확인합니다.">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>문항/지표</th>
                <th>카테고리</th>
                <th>2025하 긍정률</th>
                <th>최근 부정률</th>
                <th>전체 변화</th>
                <th>상위 지점</th>
                <th>하위 지점</th>
                <th>마케팅</th>
                <th>운영</th>
              </tr>
            </thead>
            <tbody>
              {questionRows.map((row) => (
                <tr key={row.metric}>
                  <td><b>{row.metric}</b></td>
                  <td>{row.category}</td>
                  <td>{formatPercent(row.latestPositiveRate)}</td>
                  <td>{formatPercent(row.latestNegativeRate)}</td>
                  <td>{formatPp(row.totalChange)}</td>
                  <td>{row.topBranches}</td>
                  <td>{row.bottomBranches}</td>
                  <td><span className="badge small">{row.marketingFit}</span></td>
                  <td><span className="badge small">{row.operationFit}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section 
        title="지점별 비교표" 
        description="지점 유형/검색 조건으로 필터링하고 핵심운영지수 순으로 비교합니다."
        right={
          <div className="table-filters">
            <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
              {typeOptions.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="지점명 검색" />
          </div>
        }
      >
        <div className="table-wrap branch-table-wrap">
          <table>
            <thead>
              <tr>
                <th onClick={() => handleSort('branch')} style={{cursor: 'pointer'}}>지점{renderSortIcon('branch')}</th>
                <th onClick={() => handleSort('recentResponses')} style={{cursor: 'pointer'}}>응답 수{renderSortIcon('recentResponses')}</th>
                <th onClick={() => handleSort('branchType')} style={{cursor: 'pointer'}}>유형{renderSortIcon('branchType')}</th>
                <th onClick={() => handleSort('caution')} style={{cursor: 'pointer'}}>해석{renderSortIcon('caution')}</th>
                <th onClick={() => handleSort('latestOverallPositive')} style={{cursor: 'pointer'}}>전반 만족도{renderSortIcon('latestOverallPositive')}</th>
                <th onClick={() => handleSort('coreIndex')} style={{cursor: 'pointer'}}>핵심운영지수{renderSortIcon('coreIndex')}</th>
                <th onClick={() => handleSort('recentTrend')} style={{cursor: 'pointer'}}>최근 추세{renderSortIcon('recentTrend')}</th>
                <th>강점</th>
                <th>보완</th>
                <th>추천 전략</th>
              </tr>
            </thead>
            <tbody>
              {filteredBranches.map((row) => (
                <tr key={row.branch} onClick={() => setSelectedBranch(row.branch)} className={row.branch === selectedBranch ? 'selected-row' : ''}>
                  <td data-label="지점"><b>{row.branch}</b></td>
                  <td data-label="응답 수">{row.recentResponses}</td>
                  <td data-label="유형">{row.branchType}</td>
                  <td data-label="해석"><span className={`badge small ${row.caution === '정상' ? 'ok' : 'warn'}`}>{row.caution === '해석 주의' ? '표본 주의' : row.caution}</span></td>
                  <td data-label="전반 만족도">{formatPercent(row.latestOverallPositive)}</td>
                  <td data-label="핵심운영지수">{formatPercent(row.coreIndex)}</td>
                  <td data-label="최근 추세">{row.recentTrend}</td>
                  <td data-label="강점">{row.strengthCategories?.join(', ')}</td>
                  <td data-label="보완">{row.weaknessCategories?.join(', ')}</td>
                  <td data-label="추천 전략">{row.recommendedStrategy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </main>
  );
}

export default App;
