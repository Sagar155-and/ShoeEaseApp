import {
    View,
    Text,
    Pressable,
    StyleSheet,
    Alert,
} from 'react-native';

import { useState } from 'react';

import {
    startLocationTracking,
    stopLocationTracking,
} from '../../services/locationService';

export default function LocationTrackingScreen() {
    const [isTracking, setIsTracking] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleStartTracking = async () => {
        try {
            setIsLoading(true);

            await startLocationTracking();

            setIsTracking(true);

            Alert.alert(
                'Tracking Started',
                'ShoeEase is now tracking your location.'
            );
        } catch (error) {
            Alert.alert(
                'Tracking Error',
                error instanceof Error
                    ? error.message
                    : 'Unable to start tracking.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleStopTracking = async () => {
        try {
            setIsLoading(true);

            await stopLocationTracking();

            setIsTracking(false);

            Alert.alert(
                'Tracking Stopped',
                'Location tracking has been stopped.'
            );
        } catch (error) {
            Alert.alert(
                'Tracking Error',
                error instanceof Error
                    ? error.message
                    : 'Unable to stop tracking.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.container}>

            <Text style={styles.title}>
                Delivery Tracking
            </Text>

            <View style={styles.statusCard}>
                <Text style={styles.statusLabel}>
                    Tracking Status
                </Text>

                <Text
                    style={[
                        styles.status,
                        {
                            color: isTracking ? '#16A34A' : '#DC2626',
                        },
                    ]}
                >
                    {isTracking ? '● Active' : '● Inactive'}
                </Text>
            </View>

            <Pressable
                style={[
                    styles.button,
                    { backgroundColor: '#16A34A' },
                ]}
                disabled={isLoading || isTracking}
                onPress={handleStartTracking}
            >
                <Text style={styles.buttonText}>
                    Start Tracking
                </Text>
            </Pressable>

            <Pressable
                style={[
                    styles.button,
                    { backgroundColor: '#DC2626' },
                ]}
                disabled={isLoading || !isTracking}
                onPress={handleStopTracking}
            >
                <Text style={styles.buttonText}>
                    Stop Tracking
                </Text>
            </Pressable>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
    },

    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 30,
    },

    statusCard: {
        padding: 20,
        backgroundColor: '#FCE8EE',
        borderRadius: 15,
        marginBottom: 25,
    },

    statusLabel: {
        fontSize: 16,
        marginBottom: 10,
    },

    status: {
        fontSize: 20,
        fontWeight: 'bold',
    },

    button: {
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 15,
    },

    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});