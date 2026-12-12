import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CustomButton from "../../components/CustomButton";
import CustomInput from "../../components/CustomInput";
import { Card } from "../../components/Card";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { RootStackParamList } from "../../utils/types/NavigationTypes";
import {
  UpdateWorkoutInput,
  Workout,
  WORKOUT_CATEGORIES,
} from "../../utils/types/Workout";
import { supabase } from "../../lib/supabase";

type Props = NativeStackScreenProps<RootStackParamList, "EditWorkoutScreen">;

type FormErrors = {
  title?: string;
  category?: string;
  duration?: string;
  workoutDate?: string;
};

function isValidIsoDate(dateStr: string): boolean {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) return false;

  const [yearStr, monthStr, dayStr] = dateStr.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export default function EditWorkout({ navigation, route }: Props) {
  const { id } = route.params;
  const { colors } = useTheme();
  useLanguage();
  const styles = getStyles(colors);

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [title, setTitle] = useState<string>("");
  const [category, setCategory] = useState<string>(WORKOUT_CATEGORIES[0]);
  const [duration, setDuration] = useState<string>("");
  const [workoutDate, setWorkoutDate] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [errors, setErrors] = useState<FormErrors>({});

  const fetchWorkout = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    const { data, error } = await supabase
      .from("workouts")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      setLoadError(error?.message || i18n.t("workoutNotFound"));
      setLoading(false);
      return;
    }

    const workout = data as Workout;
    setTitle(workout.title ?? "");
    setCategory(workout.category || WORKOUT_CATEGORIES[0]);
    setDuration(String(workout.duration_minutes ?? ""));
    setWorkoutDate(workout.workout_date ?? "");
    setNotes(workout.notes ?? "");
    setLoading(false);
  }, [id]);

  useEffect(() => {
    void fetchWorkout();
  }, [fetchWorkout]);

  const validateForm = (): UpdateWorkoutInput | null => {
    const newErrors: FormErrors = {};
    const trimmedTitle = title.trim();
    const trimmedCategory = category.trim();
    const trimmedDuration = duration.trim();
    const trimmedDate = workoutDate.trim();
    const parsedDuration = Number(trimmedDuration);

    if (trimmedTitle === "") {
      newErrors.title = i18n.t("nameRequired");
    }

    if (trimmedCategory === "") {
      newErrors.category = i18n.t("categoryRequired");
    }

    if (trimmedDuration === "") {
      newErrors.duration = i18n.t("durationRequired");
    } else if (!Number.isInteger(parsedDuration) || parsedDuration <= 0) {
      newErrors.duration = i18n.t("durationInvalid");
    }

    if (trimmedDate === "") {
      newErrors.workoutDate = i18n.t("dateRequired");
    } else if (!isValidIsoDate(trimmedDate)) {
      newErrors.workoutDate = i18n.t("dateInvalid");
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return null;
    }

    return {
      title: trimmedTitle,
      category: trimmedCategory,
      duration_minutes: parsedDuration,
      workout_date: trimmedDate,
      notes: notes.trim(),
    };
  };

  const handleOnPressSave = async () => {
    if (saving) return;

    const payload = validateForm();
    if (!payload) return;

    setSaving(true);
    const { error } = await supabase
      .from("workouts")
      .update(payload)
      .eq("id", id);

    if (error) {
      setSaving(false);
      Alert.alert(
        i18n.t("updateErrorTitle"),
        error.message || i18n.t("updateErrorMessage")
      );
      return;
    }

    navigation.goBack();
  };

  const handleOnPressCancel = () => {
    if (saving) return;
    navigation.goBack();
  };

  if (loading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.centeredContainer}>
        <Card variant="outlined">
          <Text style={styles.errorText}>{loadError}</Text>
        </Card>
        <View style={styles.buttons}>
          <CustomButton
            title={i18n.t("backToWorkouts")}
            onPressButton={handleOnPressCancel}
            variant="tertiary"
          />
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t("editWorkout")}</Text>
        <Text style={styles.subtitle}>{i18n.t("editWorkoutSubtitle")}</Text>
      </View>

      <Card>
        <Text style={styles.label}>{i18n.t("name")}</Text>
        <CustomInput
          placeholder={i18n.t("workoutNamePlaceholder")}
          value={title}
          onChangeText={setTitle}
        />
        {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}

        <Text style={styles.label}>{i18n.t("category")}</Text>
        <View style={styles.categoriesRow}>
          {WORKOUT_CATEGORIES.map((item) => {
            const isSelected = category === item;
            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[
                  styles.categoryChip,
                  isSelected && styles.categoryChipSelected,
                ]}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    isSelected && styles.categoryChipTextSelected,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {errors.category && <Text style={styles.errorText}>{errors.category}</Text>}

        <Text style={styles.label}>{i18n.t("duration")}</Text>
        <CustomInput
          placeholder="45"
          type="number"
          value={duration}
          onChangeText={setDuration}
        />
        {errors.duration && <Text style={styles.errorText}>{errors.duration}</Text>}

        <Text style={styles.label}>{i18n.t("workoutDate")}</Text>
        <CustomInput
          placeholder="YYYY-MM-DD"
          value={workoutDate}
          onChangeText={setWorkoutDate}
        />
        {errors.workoutDate && (
          <Text style={styles.errorText}>{errors.workoutDate}</Text>
        )}

        <Text style={styles.label}>{i18n.t("notes")}</Text>
        <CustomInput
          placeholder={i18n.t("workoutNotesPlaceholder")}
          value={notes}
          onChangeText={setNotes}
        />
      </Card>

      <View style={styles.buttons}>
        <CustomButton
          title={i18n.t("saveChanges")}
          onPressButton={handleOnPressSave}
          disabled={saving}
        />
        <CustomButton
          title={i18n.t("cancel")}
          onPressButton={handleOnPressCancel}
          variant="tertiary"
          disabled={saving}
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
    header: {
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
    label: {
      color: colors.text,
      fontSize: fontSize.sm,
      fontWeight: "600",
      marginTop: spacing.sm,
      alignSelf: "center",
    },
    categoriesRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: spacing.xs,
      marginVertical: spacing.xs,
    },
    categoryChip: {
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.md,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.background,
    },
    categoryChipSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.primary,
    },
    categoryChipText: {
      color: colors.text,
      fontSize: fontSize.sm,
      fontWeight: "600",
    },
    categoryChipTextSelected: {
      color: colors.background,
    },
    errorText: {
      color: colors.error,
      fontSize: fontSize.sm,
      alignSelf: "center",
    },
    buttons: {
      alignItems: "center",
    },
  });