import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';

export const LOCATION_TASK_NAME = 'shoe-ease-location-tracking';

TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
    if (error) {
        console.log('Location tracking error:', error.message);
        return;
    }

    if (data) {
        const { locations } = data as {
            locations: Location.LocationObject[];
        };

        locations.forEach((location) => {
            console.log('Latitude:', location.coords.latitude);
            console.log('Longitude:', location.coords.longitude);
        });
    }
});
