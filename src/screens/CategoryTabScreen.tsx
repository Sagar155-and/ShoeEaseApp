
import { useState } from 'react';
import {
    View,
    Text,
    Pressable,
    StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const categories = ['All', 'Men', 'Women', 'Kids'];

export default function CategoryTabsScreen() {
    const [selectedCategory, setSelectedCategory] = useState('All');

    const categoryContent : Record<string , string> ={
        All :'Explore all shoes ',
        Men : 'Explore Men shoes ',
        Women : 'Explore Women shoes',
        Kids : 'Explore Kid shoes'
    }

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Categories</Text>

            <View style={styles.tabsContainer}>
                {categories.map((category) => (
                    <Pressable
                        key={category}
                        style={[
                            styles.tab,
                            selectedCategory === category && styles.activeTab,
                        ]}
                        onPress={() => setSelectedCategory(category)}
                    >
                        <Text
                            style={[
                                styles.tabText,
                                selectedCategory === category && styles.activeTabText,
                            ]}
                        >
                            {category}
                        </Text>
                    </Pressable>
                ))}
            </View>

            <View style={styles.content}>
                <Text style={styles.contentText}>
                    {categoryContent[selectedCategory]}
                </Text>
            </View>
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
        marginBottom: 24,
    },
    tabsContainer: {
        flexDirection: 'row',
        gap: 10,
    },
    tab: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: '#EEEEEE',
    },
    activeTab: {
        backgroundColor: '#E83260',
    },
    tabText: {
        color: '#333333',
        fontWeight: '500',
    },
    activeTabText: {
        color: '#FFFFFF',
    },
    content: {
        marginTop: 30,
        padding: 20,
        backgroundColor: '#FCE8EE',
        borderRadius: 12,
    },
    contentText: {
        fontSize: 18,
        fontWeight: '600',
    },
});
