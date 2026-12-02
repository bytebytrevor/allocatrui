import { isAxiosError } from "axios";
import api from "./axios";

export type NotificationPreferences = {
    emailProjectInvitations: boolean;
    emailInvitationResponses: boolean;
    emailProjectChanges: boolean;
};

export type AccountSettings = {
    userId: string;
    email: string;
    emailConfirmed: boolean;
    isAllocat: boolean;
    isProfileVisible: boolean | null;
    notifications: NotificationPreferences;
};

export async function getAccountSettings(signal?: AbortSignal) {
    return (await api.get<AccountSettings>("/account/settings", { signal }))
        .data;
}

export async function saveNotificationPreferences(
    preferences: NotificationPreferences,
) {
    return (
        await api.put<NotificationPreferences>(
            "/account/settings/notifications",
            preferences,
        )
    ).data;
}

export function settingsError(error: unknown, fallback: string): string {
    if (!isAxiosError(error)) return fallback;
    if (error.response?.status === 401)
        return "Your session has expired. Sign in again to continue.";
    if (error.response?.status === 429)
        return "Please wait a minute before trying again.";
    const data = error.response?.data;
    if (typeof data?.message === "string") return data.message;
    if (data?.errors && typeof data.errors === "object") {
        const messages = Object.values(data.errors)
            .flat()
            .filter((value): value is string => typeof value === "string");
        if (messages.length) return messages.join(" ");
    }
    return fallback;
}
