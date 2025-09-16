import { useState } from "react";
import HeroSection from "@/components/hero-section";
import SurveyContainer from "@/components/survey-container";
import ResultsDashboard from "@/components/results-dashboard";

export default function Home() {
  const [currentView, setCurrentView] = useState<'hero' | 'survey' | 'results'>('hero');
  const [surveyData, setSurveyData] = useState<any>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const startSurvey = () => {
    setCurrentView('survey');
  };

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
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '1.5rem',
            fontWeight: '800',
            color: 'var(--primary-teal)'
          }}>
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
              🕵️
            </div>
            <span>보탐정</span>
          </div>
          <nav>
            <span style={{
              color: 'var(--gray-medium)',
              fontSize: '0.9rem'
            }}>AI 보험 탐정 서비스</span>
          </nav>
        </div>
      </header>

      {currentView === 'hero' && <HeroSection onStartSurvey={startSurvey} />}
      {currentView === 'survey' && <SurveyContainer onComplete={handleSurveyComplete} />}
      {currentView === 'results' && <ResultsDashboard analysisResult={analysisResult} surveyData={surveyData} />}
    </div>
  );
}
