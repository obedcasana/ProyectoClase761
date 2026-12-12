import {createNativeStackNavigator} from '@react-navigation/native-stack';
import Login from '../screens/Login';
import Register from '../screens/Register';
import { TabsNavigator } from './TabsNavigator';
import WorkoutDetail from '../screens/features/WorkoutDetail';
import NewWorkout from '../screens/features/NewWorkout';
import { RootStackParamList } from '../utils/types/NavigationTypes';
import EditWorkout from '../screens/features/EditWorkout';


//1. declarar tipado en NavigationTypes.ts: pantallas junto con sus parametros

//2. crear el componente StackNavigator, que se encarga de manejar la navegacion en la aplicacion
const Stack = createNativeStackNavigator<RootStackParamList>();

//3. utilizar el componente StackNavigator
export default function StackNavigator(){

    return(
        <Stack.Navigator
            initialRouteName='LoginScreen'
        >
            <Stack.Screen 
                name="LoginScreen"
                component={Login}
                options={{headerShown: false}}
            />
            <Stack.Screen
                name="RegisterScreen"
                component={Register}
            />
            
            <Stack.Screen 
                name="MainTabs"
                component={TabsNavigator}
                options={{headerShown: false}}
            />

            <Stack.Screen 
                name="WorkoutDetailScreen"
                component={WorkoutDetail}
                options={{headerShown: false}}
            />

            <Stack.Screen 
                name="NewWorkoutScreen"
                component={NewWorkout}
                options={{headerShown: false}}
            />
            
            <Stack.Screen 
                name="EditWorkoutScreen"
                component={EditWorkout}
                options={{headerShown: false}}
            />

        </Stack.Navigator>
    );
}

