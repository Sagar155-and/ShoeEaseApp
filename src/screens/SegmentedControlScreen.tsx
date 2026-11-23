
import { useState } from 'react';
import {
    View,
    Text,
    Pressable,
    StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const sortOptions = ['Popular', 'Price', 'Newest'];

export default function SegmentedControlScreen() {
    const [selectedOption, setSelectedOption] = useState('Popular');

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Sort Products</Text>

            <View style={styles.segmentContainer}>
                {sortOptions.map((option) => (
                    <Pressable
                        key={option}
                        style={[
                            styles.segment,
                            selectedOption === option && styles.activeSegment,
                        ]}
                        onPress={() => setSelectedOption(option)}
                    >
                        <Text
                            style={[
                                styles.segmentText,
                                selectedOption === option && styles.activeText,
                            ]}
                        >
                        {option}
                        </Text>
                    </Pressable>
                ))}
            </View>

            <Text style={styles.result}>
                Selected Sort: {selectedOption}
            </Text>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#FFFFFF',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    segmentContainer: {
        flexDirection: 'row',
        backgroundColor: '#EEEEEE',
        borderRadius: 12,
        padding: 4,
    },
    segment: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 10,
    },
    activeSegment: {
        backgroundColor: '#E83260',
    },
    segmentText: {
        color: '#333333',
        fontWeight: '500',
    },
    activeText: {
        color: '#FFFFFF',
    },
    result: {
        marginTop: 24,
        fontSize: 18,
        fontWeight: '600',
    },
});
