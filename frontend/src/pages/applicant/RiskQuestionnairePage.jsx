import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useRiskProfile, useSubmitRiskAssessment } from '../../hooks/useRisk';
import RiskClassBadge from '../../components/risk/RiskClassBadge';

const QUESTIONS = [
  {
    id: 'q1',
    label: 'Which best describes your investment goal?',
    options: [
      { label: 'Capital preservation', points: 5 },
      { label: 'Steady income', points: 15 },
      { label: 'Balanced growth', points: 25 },
      { label: 'Aggressive growth', points: 35 },
    ],
  },
  {
    id: 'q2',
    label: 'How long can you stay invested?',
    options: [
      { label: 'Less than 1 year', points: 5 },
      { label: '1 – 3 years', points: 15 },
      { label: '3 – 7 years', points: 25 },
      { label: 'More than 7 years', points: 35 },
    ],
  },
  {
    id: 'q3',
    label: 'How would you react to a 20% drawdown in 6 months?',
    options: [
      { label: 'Sell everything', points: 0 },
      { label: 'Sell some', points: 10 },
      { label: 'Hold', points: 20 },
      { label: 'Buy more', points: 30 },
    ],
  },
];

const classify = (score) => {
  if (score < 40) return 'CONSERVATIVE';
  if (score < 70) return 'MODERATE';
  return 'AGGRESSIVE';
};

export default function RiskQuestionnairePage() {
  const navigate = useNavigate();
  const { applicationId } = useParams();
  const existing = useRiskProfile(applicationId);
  const submit = useSubmitRiskAssessment(applicationId, {
    isUpdate: !!existing.data,
  });

  const [answers, setAnswers] = useState({});

  const score = QUESTIONS.reduce((acc, q) => {
    const idx = answers[q.id];
    if (idx == null) return acc;
    return acc + (q.options[idx]?.points ?? 0);
  }, 0);
  const allAnswered = QUESTIONS.every((q) => answers[q.id] != null);
  const previewClass = allAnswered ? classify(score) : null;

  const onSubmit = async () => {
    const payload = {
      version: 1,
      answers: QUESTIONS.map((q) => ({
        id: q.id,
        question: q.label,
        choice: q.options[answers[q.id]]?.label,
        points: q.options[answers[q.id]]?.points,
      })),
    };
    await submit.mutateAsync(JSON.stringify(payload));
    navigate(`/onboard/${applicationId}/agreements`);
  };

  return (
    <div className="vstack gap-3">
      <div className="bo-upload-card">
        <h3 className="bo-upload-card-title">Risk questionnaire</h3>
        <p className="bo-upload-card-desc">
          Your answers determine which products are available to you.
        </p>
        {QUESTIONS.map((q) => (
          <div key={q.id} className="mb-3">
            <div className="fw-semibold mb-2">{q.label}</div>
            <div className="d-flex flex-wrap gap-2">
              {q.options.map((opt, idx) => {
                const active = answers[q.id] === idx;
                return (
                  <button
                    type="button"
                    key={opt.label}
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-outline-secondary'}`}
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: idx }))}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="bo-upload-card">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <div className="bo-stat-label">Score (preview)</div>
            <div className="bo-stat-value">{allAnswered ? score : '—'}</div>
          </div>
          <div>
            <div className="bo-stat-label text-end">Risk class</div>
            <RiskClassBadge riskClass={previewClass} />
          </div>
        </div>
        <p className="text-body-secondary small mt-2 mb-0">
          Final risk class is calculated server-side and may include additional
          rules.
        </p>
      </div>

      <div className="d-flex justify-content-end">
        <button
          type="button"
          className="bo-btn-dark"
          disabled={!allAnswered || submit.isPending}
          onClick={onSubmit}
        >
          {submit.isPending ? 'Saving…' : 'Submit & continue'}
          <i className="bi bi-arrow-right" />
        </button>
      </div>
    </div>
  );
}
