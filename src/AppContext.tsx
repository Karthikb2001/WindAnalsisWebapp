import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppState } from './types';

const defaultState: AppState = {
  project: {
    project_name: '',
    project_number: '',
    location: '',
    engineer: '',
    check: '',
    date: '',
    notes: '',
  },
  building: {
    length: '',
    width: '',
    height: '',
    eave_height: '',
    roof_type: 'Gable Roof',
    roof_pitch: '',
    risk_category: 'Risk Category II  —  Standard (residential, commercial)',
    building_use: '',
    notes: '',
    enclosure: {
      classification: 'Enclosed Building',
      GCpi: 0.18,
    }
  },
  wind: {
    V: 0,
    Kd: 0.85,
    exposure: { North: 'C', South: 'C', East: 'C', West: 'C' },
    Kzt: { North: 1.0, South: 1.0, East: 1.0, West: 1.0 },
    Ke: 1.0,
    G: 0.85,
    flex_mode: 'rigid',
  },
  stories: [],
  velocity: {
    qz_results: {},
    qh_values: {},
    calculated: false,
  },
  cp: {
    GCpi: 0.18,
    wall_cp: {},
    roof_zones: [
      { description: 'h/2', Cp: { North: -0.9, South: -0.9, East: -0.9, West: -0.9 }},
      { description: 'h', Cp: { North: -0.9, South: -0.9, East: -0.9, West: -0.9 }},
      { description: '2h', Cp: { North: -0.5, South: -0.5, East: -0.5, West: -0.5 }},
      { description: '> 2h', Cp: { North: -0.3, South: -0.3, East: -0.3, West: -0.3 }}
    ],
    calculated: false,
  },
  pressures: {
    results: {},
    roof_results: [],
    calculated: false,
  }
};

type AppContextType = {
  state: AppState;
  updateState: (section: keyof AppState, data: any) => void;
  resetState: () => void;
  loadState: (data: AppState) => void;
};

export const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);

  const updateState = (section: keyof AppState, data: any) => {
    setState((prev) => {
      const isArray = Array.isArray(prev[section]);
      return {
        ...prev,
        [section]: isArray ? data : {
          ...prev[section],
          ...data,
        },
      };
    });
  };

  const resetState = () => setState(defaultState);
  
  const loadState = (data: AppState) => {
    setState({ ...defaultState, ...data });
  };

  return (
    <AppContext.Provider value={{ state, updateState, resetState, loadState }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
}
