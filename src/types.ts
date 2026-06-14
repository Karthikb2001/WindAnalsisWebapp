export interface AppState {
  project: {
    project_name: string;
    project_number: string;
    location: string;
    engineer: string;
    check: string;
    date: string;
    notes: string;
  };
  building: {
    length: string;
    width: string;
    height: string;
    eave_height: string;
    roof_type: string;
    roof_pitch: string;
    risk_category: string;
    building_use: string;
    notes: string;
    enclosure: {
      classification: string;
      GCpi: number;
    }
  };
  wind: {
    V: number;
    Kd: number;
    exposure: Record<string, string>;
    Kzt: Record<string, number>;
    Ke: number;
    G: number;
    flex_mode: string;
  };
  stories: Array<{
    name: string;
    hi: number;
    story_ht: number;
    esubr_x: number;
    esubr_y: number;
  }>;
  velocity: {
    qz_results: Record<number, Record<string, {kz: number, qz: number}>>;
    qh_values: Record<string, number>;
    calculated: boolean;
  };
  cp: {
    GCpi: number;
    wall_cp: Record<string, any>;
    roof_zones: Array<any>;
    calculated: boolean;
  };
  pressures: {
    results: Record<string, Array<any>>;
    roof_results: Array<any>;
    calculated: boolean;
  }
}
