import { ApiClient } from './client';

function getAuthHeaders(token: string): HeadersInit {
    return {
        'Authorization': `Bearer ${token}`
    };
}

type ActivityDay = {
    day: string;
    value: number | boolean;
};

type ActivityStreak = {
    from: string;
    to: string;
    length: number;
};

export interface BookStats {
    activity: Array<{
        day: string;
        value: number | boolean;
        score: string;
    }>;
    activityCalendar: Calendars.YearlyCalendar[];
    averages: Array<[string, number, number]>;
    highest: ActivityDay;
    lowest: ActivityDay;
    streaks: {
        active: ActivityStreak;
        inactive: ActivityStreak;
    };
}

export async function getBookStats(bookId: string, authToken: string): Promise<BookStats> {
    try {
        const [stats] = await Promise.all([
            // Fetch stats
            ApiClient.get(`/api/log/books/${bookId}/stats`, {
                headers: getAuthHeaders(authToken)
            }).then(async (response) => {
                if (!response.ok) throw new Error('Failed to fetch logbook activity calendar');

                // Handle 204 No Content response
                if (response.status === 204) {
                    return [];
                }

                try {
                    const data = await response.json();

                    return data || [];
                } catch (parseError) {
                    console.warn('Empty or invalid book stats, using default empty array');
                    return [];
                }
            }),
        ]);

        return {
            averages: stats.averages,
            activity: stats.heatmap,
            activityCalendar: stats.calendar,
            streaks: stats.streaks,
            highest: stats.max,
            lowest: stats.min
        };
    }
    catch (error) {
        console.error('Error fetching logbook data:', error);
        throw error;
    }
}
