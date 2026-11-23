import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/LoginScreen';
import MainTabNavigator from './MainTabNavigator';


export type RootStackParamList = {
    Login : undefined;
    MainTabs:{userName : string};
}

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator(){
    return(
        <Stack.Navigator initialRouteName="Login">
            <Stack.Screen
                name="Login"
                component={LoginScreen}
             />
            <Stack.Screen
                name = "MainTabs"
                component={MainTabNavigator}
                options={{headerShown : false}}
            />
        </Stack.Navigator>
    );
}
