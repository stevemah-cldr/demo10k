import { NextRequest, NextResponse } from "next/server";
import { fetchAthleteActivities } from "@/lib/strava";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await auth();

  if (!session?.accessToken) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const activities = await fetchAthleteActivities(session.accessToken);

    // Filter to mountain bike rides only, with elevation data
    const mtbRides = activities
      .filter(
        (a: { sport_type: string; total_elevation_gain: number }) =>
          ["MountainBikeRide", "Ride", "GravelRide"].includes(a.sport_type) &&
          a.total_elevation_gain > 0
      )
      .map(
        (a: {
          id: number;
          name: string;
          distance: number;
          total_elevation_gain: number;
          sport_type: string;
          start_date: string;
        }) => ({
          id: a.id,
          name: a.name,
          distance: a.distance,
          total_elevation_gain: a.total_elevation_gain,
          sport_type: a.sport_type,
          start_date: a.start_date,
        })
      );

    return NextResponse.json({ activities: mtbRides });
  } catch (error) {
    console.error("Error fetching athlete activities:", error);
    return NextResponse.json(
      { error: "Failed to fetch activities" },
      { status: 500 }
    );
  }
}
