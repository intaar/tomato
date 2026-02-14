
import React, { useState, useEffect, useRef } from 'react';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import { AuthState, AppState, TomatoStatus, SegregationSession, Prices } from './types';

const INITIAL_STATS = {
  unripe: 0,
  ripe: 0,
  overripe: 0,
  timestamp: new Date().toISOString()
};

const INITIAL_FINANCIALS = { gain: 0, loss: 0, net: 0 };

const DEFAULT_PRICES: Prices = {
  unripe: 0,
  ripe: 15.00, // Adjusted to 15 Pesos default
  overripe: 5.00 // Waste cost
};

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
  });

  const [appState, setAppState] = useState<AppState>({
    stats: INITIAL_STATS,
    financials: INITIAL_FINANCIALS,
    prices: DEFAULT_PRICES,
    isConnected: false,
    isSegregating: false,
    history: [],
    sessions: []
  });

  const simulationInterval = useRef<number | null>(null);

  // Load from local storage
  useEffect(() => {
    const savedAuth = localStorage.getItem('tomato_auth');
    if (savedAuth) {
      setAuth(JSON.parse(savedAuth));
    }
    
    const savedData = localStorage.getItem('tomato_data');
    if (savedData) {
      const parsedData = JSON.parse(savedData);
      // Ensure prices exist in migration
      if (!parsedData.prices) parsedData.prices = DEFAULT_PRICES;
      setAppState(parsedData);
    }
  }, []);

  // Persistence
  useEffect(() => {
    localStorage.setItem('tomato_auth', JSON.stringify(auth));
  }, [auth]);

  useEffect(() => {
    localStorage.setItem('tomato_data', JSON.stringify(appState));
  }, [appState]);

  // Segregation Simulation Logic
  useEffect(() => {
    if (appState.isSegregating && appState.isConnected) {
      simulationInterval.current = window.setInterval(() => {
        const statuses = [TomatoStatus.RIPE, TomatoStatus.UNRIPE, TomatoStatus.OVERRIPE, TomatoStatus.RIPE];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        simulateTomatoDetection(randomStatus);
      }, 2500);
    } else {
      if (simulationInterval.current) {
        clearInterval(simulationInterval.current);
      }
    }
    return () => {
      if (simulationInterval.current) clearInterval(simulationInterval.current);
    };
  }, [appState.isSegregating, appState.isConnected]);

  const handleLogin = (email: string, name: string) => {
    setAuth({
      user: { id: '1', email, name },
      isAuthenticated: true
    });
  };

  const handleLogout = () => {
    setAuth({ user: null, isAuthenticated: false });
    setAppState(prev => ({ ...prev, isSegregating: false }));
  };

  const simulateTomatoDetection = (status: TomatoStatus) => {
    setAppState(prev => {
      const newStats = { ...prev.stats };
      newStats[status]++;
      
      let newGain = prev.financials.gain;
      let newLoss = prev.financials.loss;
      
      if (status === TomatoStatus.RIPE) newGain += prev.prices.ripe;
      if (status === TomatoStatus.UNRIPE) newGain += prev.prices.unripe;
      if (status === TomatoStatus.OVERRIPE) newLoss += prev.prices.overripe;

      const newFinancials = {
        gain: newGain,
        loss: newLoss,
        net: newGain - newLoss
      };

      const historyEntry = { ...newStats, timestamp: new Date().toLocaleTimeString() };
      const newHistory = [...prev.history, historyEntry].slice(-15);

      return {
        ...prev,
        stats: newStats,
        financials: newFinancials,
        history: newHistory
      };
    });
  };

  const updatePrices = (newPrices: Prices) => {
    setAppState(prev => ({
      ...prev,
      prices: newPrices
    }));
  };

  const toggleConnection = () => {
    setAppState(prev => ({ 
      ...prev, 
      isConnected: !prev.isConnected,
      isSegregating: prev.isConnected ? false : prev.isSegregating 
    }));
  };

  const startSegregation = () => {
    setAppState(prev => ({ 
      ...prev, 
      isSegregating: true,
      stats: INITIAL_STATS,
      financials: INITIAL_FINANCIALS,
      history: []
    }));
  };

  const stopSegregation = () => {
    setAppState(prev => {
      const newSession: SegregationSession = {
        id: Math.random().toString(36).substr(2, 9),
        startTime: prev.history[0]?.timestamp || new Date().toLocaleTimeString(),
        endTime: new Date().toLocaleTimeString(),
        stats: prev.stats,
        financials: prev.financials
      };

      return {
        ...prev,
        isSegregating: false,
        sessions: [newSession, ...prev.sessions].slice(0, 50),
      };
    });
  };

  if (!auth.isAuthenticated) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <Dashboard 
      appState={appState} 
      onLogout={handleLogout} 
      onSimulate={simulateTomatoDetection}
      onToggleConnection={toggleConnection}
      onStartSegregation={startSegregation}
      onStopSegregation={stopSegregation}
      onUpdatePrices={updatePrices}
      user={auth.user}
    />
  );
};

export default App;
