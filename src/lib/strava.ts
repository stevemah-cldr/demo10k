import { STRAVA_API_BASE, STRAVA_TOKEN_URL } from "./constants";

export async function refreshStravaToken(refreshToken: string): Promise<{
  access_token: string;
  refresh_token: string;
  expires_at: number;
}> {
  const res = await fetch(STRAVA_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to refresh Strava token: ${res.statusText}`);
  }

  return res.json();
}

export async function fetchStravaActivity(
  activityId: string,
  accessToken: string
) {
  const res = await fetch(
    `${STRAVA_API_BASE}/activities/${activityId}?include_all_efforts=true`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch activity ${activityId}: ${res.statusText}`);
  }

  return res.json();
}

export async function fetchStravaSegment(
  segmentId: number,
  accessToken: string
) {
  const res = await fetch(`${STRAVA_API_BASE}/segments/${segmentId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch segment ${segmentId}: ${res.statusText}`);
  }

  return res.json();
}

export async function fetchAthleteActivities(
  accessToken: string,
  page = 1,
  perPage = 50
) {
  const res = await fetch(
    `${STRAVA_API_BASE}/athlete/activities?page=${page}&per_page=${perPage}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch athlete activities: ${res.statusText}`);
  }

  return res.json();
}

export async function fetchAthleteStarredSegments(accessToken: string) {
  const res = await fetch(`${STRAVA_API_BASE}/segments/starred`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch starred segments: ${res.statusText}`);
  }

  return res.json();
}
