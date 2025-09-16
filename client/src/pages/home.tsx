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
      {/* Header */}
      <header className="fixed top-0 w-full bg-card/95 backdrop-blur-sm shadow-lg z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-2xl">
                🕵️
              </div>
              <div>
                <h1 className="text-2xl font-bold text-primary">보탐정</h1>
                <p className="text-sm text-muted-foreground">AI 보험 탐정 서비스</p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <span className="text-muted-foreground">숨은 보험금을 찾아드립니다</span>
            </div>
          </div>
        </div>
      </header>

      {currentView === 'hero' && <HeroSection onStartSurvey={startSurvey} />}
      {currentView === 'survey' && <SurveyContainer onComplete={handleSurveyComplete} />}
      {currentView === 'results' && <ResultsDashboard analysisResult={analysisResult} surveyData={surveyData} />}
    </div>
  );
}
