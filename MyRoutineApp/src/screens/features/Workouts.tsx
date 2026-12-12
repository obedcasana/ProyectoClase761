import { FlatList, StyleSheet, Text, View } from "react-native";
import CustomButton from "../../components/CustomButton";
import { ContentCard } from "../../components/ContentCard";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { MainTabsScreenProps } from "../../utils/types/NavigationTypes";
import { Workout } from "../../utils/types/Workout";
import { useCallback, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useFocusEffect } from "@react-navigation/native";

export default function Workouts({ navigation }: MainTabsScreenProps<"Workouts">) {
  const { colors } = useTheme();
  useLanguage(); // suscribe la pantalla a los cambios de idioma
  const styles = getStyles(colors);
  const [workouts, setWorkouts] = useState<Workout[]>([]);

  const getWorkouts = async () => {
    //consulta a la tabla en la BDD
    const {data, error} = await supabase
      .from("workouts")
      .select("*")

    //revisar respuesta: manejar el error o guardar los datos en el estado local
    if (error){
      console.log("Error al obtener workouts: ", error.message);

    }else{
      setWorkouts(data as Workout[])
    }
  }

  //useFocusEffect: se ejecuta cada vez que la pantalla recibe el foco. 
  useFocusEffect(
    //useCallback: evita que la funcion getWorkouts se vuelva crear en cada renderizado de la pantalla
    useCallback(()=>{
      getWorkouts();
    }, [])
  );


  const handleOnPressNewWorkout = () => {
    navigation.navigate("NewWorkoutScreen");
  };

  const handleOnPressWorkout = (workoutId: string) => {
    navigation.navigate("WorkoutDetailScreen", { id: workoutId });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t("workouts")}</Text>
        <Text style={styles.subtitle}>{i18n.t("workoutsSubtitle")}</Text>
      </View>

      <FlatList
        data={workouts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ContentCard
            title={item.title}
            subtitle={item.category}
            meta={`${item.duration_minutes} min`}
            iconName="fitness-center"
            onPress={() => handleOnPressWorkout(item.id)}
          />
        )}
      />

      <View style={styles.footer}>
        <CustomButton title={i18n.t("createWorkout")} onPressButton={handleOnPressNewWorkout} />
      </View>
    </View>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.md,
    paddingTop: spacing.xl * 2,
  },
  header: {
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: "700",
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  list: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  footer: {
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
});
