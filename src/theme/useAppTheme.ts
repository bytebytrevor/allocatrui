import { useTheme } from "next-themes";
import { useCallback, type SetStateAction } from "react";

export type ThemePreference = "light" | "dark" | "system";

/** Navigation toggles and Settings share the same browser preference. */
export function useAppTheme() {
    const { theme, resolvedTheme, setTheme } = useTheme();
    const preference: ThemePreference =
        theme === "dark" || theme === "system" ? theme : "light";
    const currentTheme = resolvedTheme === "dark" ? "dark" : "light";
    // A quick toggle acts on the visible theme even when the saved choice is System.
    const changeTheme = useCallback(
        (next: SetStateAction<ThemePreference>) => {
            setTheme(typeof next === "function" ? next(currentTheme) : next);
        },
        [currentTheme, setTheme],
    );
    return { theme: currentTheme, preference, setTheme: changeTheme };
}
