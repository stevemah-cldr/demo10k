export interface StravaSegment {
  id: number;
  name: string;
  distance: number; // meters
  average_grade: number;
  maximum_grade: number;
  elevation_high: number;
  elevation_low: number;
  total_elevation_gain: number;
  start_latlng: [number, number];
  end_latlng: [number, number];
  points: string; // encoded polyline
  city: string;
  state: string;
  country: string;
  climb_category: number; // 0-5
  starred: boolean;
  effort_count?: number;
  athlete_segment_stats?: AthleteSegmentStats;
}

export interface AthleteSegmentStats {
  pr_elapsed_time: number | null;
  pr_date: string | null;
  effort_count: number;
}

export interface SegmentWithCoords extends StravaSegment {
  coords: [number, number][]; // decoded lat/lng pairs
}

export interface BuiltRoute {
  segments: SegmentWithCoords[];
  totalDistance: number; // meters
  totalElevationGain: number; // feet
  coords: [number, number][];
  name: string;
}

export interface ElevationTier {
  label: string;
  targetFt: number;
  color: string;
}

export interface StravaAuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  athlete: StravaAthlete;
}

export interface StravaAthlete {
  id: number;
  firstname: string;
  lastname: string;
  profile: string;
  city: string;
  state: string;
  country: string;
  sex: string;
  premium: boolean;
}

export interface StravaActivity {
  id: number;
  name: string;
  distance: number;
  total_elevation_gain: number;
  sport_type: string;
  start_date: string;
  segment_efforts: SegmentEffort[];
}

export interface SegmentEffort {
  id: number;
  segment: StravaSegment;
  elapsed_time: number;
  moving_time: number;
  start_date: string;
  pr_rank: number | null;
}
