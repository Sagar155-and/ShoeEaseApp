import { SafeAreaProvider } from "react-native-safe-area-context";
import LoginScreen from "./src/screens/LoginScreen";
import { NavigationContainer } from "@react-navigation/native";
import AppNavigator from "./src/navigation/AppNavigator";
import ResponsiveScreen from "./src/screens/ResponsiveScreen";
import SignUpScreen from "./src/screens/SignUpScreen";
import CategoryTabsScreen from "./src/screens/CategoryTabScreen";
import SegmentedControlScreen from "./src/screens/SegmentedControlScreen";
import CarouselScreen from "./src/screens/CarouselScreen";
import GestureScreen from "./src/screens/GestureScreen";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function App(){
  return (
    // <NavigationContainer>
    //   <AppNavigator/>
    // </NavigationContainer>
    //<ResponsiveScreen/>
    //<SignUpScreen/>
    //<CategoryTabsScreen/>
    //<SegmentedControlScreen/>
    <GestureHandlerRootView style={{ flex: 1 }}>
            {/* Keep your existing application here */}
            <GestureScreen />
        </GestureHandlerRootView>
  )
}
