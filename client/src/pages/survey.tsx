import { useState } from "react";
import { useLocation } from "wouter";
import SurveyContainer from "@/components/survey-container";
import ResultsDashboard from "@/components/results-dashboard";

export default function SurveyPage() {
  const [, navigate] = useLocation();
  const [currentView, setCurrentView] = useState<'survey' | 'results'>('survey');
  const [surveyData, setSurveyData] = useState<any>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const handleSurveyComplete = (data: any, result: any) => {
    setSurveyData(data);
    setAnalysisResult(result);
    setCurrentView('results');
  };

  return (
    <div className="min-h-screen">
      {/* Header - 원본 스타일 */}
      <header style={{
        background: 'var(--white)',
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
        position: 'fixed',
        width: '100%',
        top: 0,
        zIndex: 1000
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1rem 2rem'
        }}>
          <button
            onClick={() => navigate('/')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '1.5rem',
              fontWeight: '800',
              color: 'var(--primary-teal)',
              background: 'none',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            <div style={{
              width: '40px',
              height: '40px',
              background: 'var(--light-teal)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem'
            }}>
              💼
            </div>
            <span>보멘토</span>
          </button>
          <nav>
            <span style={{
              color: 'var(--gray-medium)',
              fontSize: '0.9rem'
            }}>보험료 절감 & 보장 최적화</span>
          </nav>
        </div>
      </header>

      {currentView === 'survey' && <SurveyContainer onComplete={handleSurveyComplete} />}
      {currentView === 'results' && <ResultsDashboard analysisResult={analysisResult} surveyData={surveyData} />}
    </div>
  );
}