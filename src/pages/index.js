import { useState } from 'react';
import alphabetData from '../../data/alphabet.json';
import AlphabetGrid from '@/components/AlphabetGrid';
import PracticeView from '@/components/PracticeView';
import QuizSessionView from '@/components/QuizSessionView';
import SessionSummary from '@/components/SessionSummary';
import { useProgress } from '@/hooks/useProgress';
import { buildBalancedSeries, buildTargetedSeries } from '@/lib/alphabetUtils';

export default function Home() {
  // 'accueil' | 'entrainement' | 'serie' | 'bilan'
  const [vue, setVue] = useState('accueil');

  // État pour le mode entraînement libre (lettre par lettre)
  const [practiceConfig, setPracticeConfig] = useState({
    lettre: null,
    forme: 'isolee',
    mode: 'calque',
    boucle: false,
    sessionKey: 0,
  });

  // État pour le mode séries de mémoire
  const [seriesConfig, setSeriesConfig] = useState({
    cards: [],
    title: '',
    type: 'standard', // 'standard' | 'weak' | 'retry'
    size: 20,
    sessionKey: 0,
  });
  const [lastResults, setLastResults] = useState([]);

  const { weakCards, letterStatusMap, summary, recordResult, resetProgress } =
    useProgress(alphabetData);

  const handleSelectLetter = (lettre) => {
    setPracticeConfig((prev) => ({
      lettre,
      forme: 'isolee',
      mode: 'calque',
      boucle: false,
      sessionKey: prev.sessionKey + 1,
    }));
    setVue('entrainement');
  };

  const handlePracticeFromError = (lettre, forme) => {
    setPracticeConfig((prev) => ({
      lettre,
      forme,
      mode: 'calque',
      boucle: true,
      sessionKey: prev.sessionKey + 1,
    }));
    setVue('entrainement');
  };

  const handleStartSeries = (count) => {
    const cards = buildBalancedSeries(alphabetData, count);
    setSeriesConfig((prev) => ({
      cards,
      title: `Série de ${count}`,
      type: 'standard',
      size: count,
      sessionKey: prev.sessionKey + 1,
    }));
    setLastResults([]);
    setVue('serie');
  };

  const handleStartWeakSeries = () => {
    if (weakCards.length === 0) return;
    const cards = buildTargetedSeries(weakCards, 30);
    setSeriesConfig((prev) => ({
      cards,
      title: `Points faibles (${cards.length})`,
      type: 'weak',
      size: cards.length,
      sessionKey: prev.sessionKey + 1,
    }));
    setLastResults([]);
    setVue('serie');
  };

  const handleRetryErrors = (errorCards) => {
    if (!errorCards || errorCards.length === 0) return;
    const cards = buildTargetedSeries(errorCards);
    setSeriesConfig((prev) => ({
      cards,
      title: `Révision d'erreurs (${cards.length})`,
      type: 'retry',
      size: cards.length,
      sessionKey: prev.sessionKey + 1,
    }));
    setLastResults([]);
    setVue('serie');
  };

  const handleNewSameSeries = () => {
    if (seriesConfig.type === 'weak' && weakCards.length > 0) {
      handleStartWeakSeries();
    } else {
      handleStartSeries(seriesConfig.type === 'standard' ? seriesConfig.size : 20);
    }
  };

  const handleFinishSeries = (results) => {
    setLastResults(results);
    setVue('bilan');
  };

  if (vue === 'entrainement' && practiceConfig.lettre) {
    return (
      <PracticeView
        key={`${practiceConfig.lettre.id}-${practiceConfig.sessionKey}`}
        alphabetData={alphabetData}
        lettre={practiceConfig.lettre}
        initialForme={practiceConfig.forme}
        initialMode={practiceConfig.mode}
        initialBoucle={practiceConfig.boucle}
        onChangeLetter={(newLetter) =>
          setPracticeConfig((prev) => ({
            ...prev,
            lettre: newLetter,
            forme: 'isolee',
            boucle: false,
            sessionKey: prev.sessionKey + 1,
          }))
        }
        onBack={() => setVue('accueil')}
      />
    );
  }

  if (vue === 'serie' && seriesConfig.cards.length > 0) {
    return (
      <QuizSessionView
        key={seriesConfig.sessionKey}
        cards={seriesConfig.cards}
        sessionTitle={seriesConfig.title}
        onRecordAnswer={recordResult}
        onFinish={handleFinishSeries}
        onQuit={() => setVue('accueil')}
      />
    );
  }

  if (vue === 'bilan') {
    return (
      <SessionSummary
        results={lastResults}
        sessionTitle={seriesConfig.title}
        onRetryErrors={handleRetryErrors}
        onNewSameSeries={handleNewSameSeries}
        onPracticeCard={handlePracticeFromError}
        onBackHome={() => setVue('accueil')}
      />
    );
  }

  return (
    <AlphabetGrid
      alphabetData={alphabetData}
      letterStatusMap={letterStatusMap}
      summary={summary}
      weakCount={weakCards.length}
      onSelectLetter={handleSelectLetter}
      onStartSeries={handleStartSeries}
      onStartWeakSeries={handleStartWeakSeries}
      onResetProgress={resetProgress}
    />
  );
}
