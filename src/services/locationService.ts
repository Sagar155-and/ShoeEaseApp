
import * as Location from 'expo-location';
import { Platform } from 'react-native';

import { LOCATION_TASK_NAME } from './locationTask';

export async function startLocationTracking() {
    if (Platform.OS !== 'android') {
        throw new Error('This example is for Android only.');
    }

    // Step 1: Request foreground location permission
    const foregroundPermission =
        await Location.requestForegroundPermissionsAsync();

    if (!foregroundPermission.granted) {
        throw new Error('Foreground location permission denied.');
    }

    // Step 2: Request background location permission
    const backgroundPermission =
        await Location.requestBackgroundPermissionsAsync();

    if (!backgroundPermission.granted) {
        throw new Error('Background location permission denied.');
    }

    // Step 3: Avoid starting an already-running task
    const isAlreadyTracking =
        await Location.hasStartedLocationUpdatesAsync(
            LOCATION_TASK_NAME
        );

    if (isAlreadyTracking) {
        return;
    }

    // Step 4: Start location foreground service
    await Location.startLocationUpdatesAsync(
        LOCATION_TASK_NAME,
        {
            accuracy: Location.Accuracy.High,
            timeInterval: 5000,
            distanceInterval: 5,

            foregroundService: {
                notificationTitle: 'ShoeEase Delivery Tracking',
                notificationBody: 'Your delivery tracking is active.',
                killServiceOnDestroy: false,
            },
        }
    );
}

export async function stopLocationTracking() {
    const isTracking =
        await Location.hasStartedLocationUpdatesAsync(
            LOCATION_TASK_NAME
        );

    if (isTracking) {
        await Location.stopLocationUpdatesAsync(
            LOCATION_TASK_NAME
        );
    }
}
