import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CustomButton from "../../components/CustomButton";
import { Card } from "../../components/Card";
import { ContentCard } from "../../components/ContentCard";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { RootStackParamList } from "../../utils/types/NavigationTypes";
import { Workout } from "../../utils/types/Workout";
import { supabase } from "../../lib/supabase";

type Props = NativeStackScreenProps<RootStackParamList, "WorkoutDetailScreen">;

function formatWorkoutDate(dateStr: string, locale: string): string {
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    if (!Number.isNaN(year) && !Number.isNaN(month) && !Number.isNaN(day)) {
      const localDate = new Date(year, month, day);
      return new Intl.DateTimeFormat(locale.startsWith("en") ? "en-US" : "es-ES", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(localDate);
    }
  }
  return dateStr;
}

export default function WorkoutDetail({ navigation, route }: Props) {
  const { id } = route.params;
  const { colors } = useTheme();
  useLanguage();
  const styles = getStyles(colors);

  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchWorkoutDetail = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    const { data, error } = await supabase
      .from("workouts")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      setWorkout(null);
      setErrorMessage(error.message || i18n.t("workoutNotFound"));
      setLoading(false);
      return;
    }

    if (!data) {
      setWorkout(null);
      setErrorMessage(i18n.t("workoutNotFound"));
      setLoading(false);
      return;
    }

    setWorkout(data as Workout);
    setLoading(false);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      fetchWorkoutDetail();
    }, [fetchWorkoutDetail])
  );

  const handleOnPressEdit = () => {};

  const handleOnPressDelete = () => {};

  const handleOnPressBack = () => {
    navigation.goBack();
  };

  if (loading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (errorMessage || !workout) {
    return (
      <View style={styles.centeredContainer}>
        <Card variant="outlined">
          <Text style={styles.bodyText}>{errorMessage ?? i18n.t("workoutNotFound")}</Text>
        </Card>
        <View style={styles.buttons}>
          <CustomButton
            title={i18n.t("backToWorkouts")}
            onPressButton={handleOnPressBack}
            variant="tertiary"
          />
        </View>
      </View>
    );
  }

  const formattedDate = formatWorkoutDate(workout.workout_date, i18n.locale || "es");
  const exercises = Array.isArray(workout.exercises) ? workout.exercises : [];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <ContentCard
        title={workout.title}
        subtitle={`${workout.category} · ${formattedDate}`}
        meta={`${workout.duration_minutes} min`}
        iconName="fitness-center"
      />

      <Card variant="outlined">
        <Text style={styles.sectionTitle}>{i18n.t("notes")}</Text>
        <Text style={styles.bodyText}>{workout.notes}</Text>
      </Card>

      <Text style={styles.sectionTitle}>{i18n.t("exercises")}</Text>
      {exercises.length === 0 ? (
        <Card variant="outlined">
          <Text style={styles.bodyText}>{i18n.t("noExercises")}</Text>
        </Card>
      ) : (
        exercises.map((exercise, index) => (
          <ContentCard
            key={`${exercise.name}-${index}`}
            title={exercise.name}
            subtitle={`${exercise.sets} ${i18n.t("sets")} · ${exercise.reps} ${i18n.t("reps")}`}
            iconName="check-circle-outline"
          />
        ))
      )}

      <View style={styles.buttons}>
        <CustomButton title={i18n.t("editWorkout")} onPressButton={handleOnPressEdit} />
        <CustomButton
          title={i18n.t("deleteWorkout")}
          onPressButton={handleOnPressDelete}
          variant="secondary"
        />
        <CustomButton
          title={i18n.t("backToWorkouts")}
          onPressButton={handleOnPressBack}
          variant="tertiary"
        />
      </View>
    </ScrollView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      padding: spacing.md,
      paddingTop: spacing.xl * 2,
      gap: spacing.md,
    },
    centeredContainer: {
      flex: 1,
      backgroundColor: colors.background,
      padding: spacing.md,
      justifyContent: "center",
      gap: spacing.md,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: fontSize.lg,
      fontWeight: "700",
      marginBottom: spacing.xs,
    },
    bodyText: {
      color: colors.textMuted,
      fontSize: fontSize.md,
    },
    buttons: {
      alignItems: "center",
    },
  });