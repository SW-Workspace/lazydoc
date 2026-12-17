import { supabaseClient } from "@/core/config/supabase";
import type { UserAuthCredentials } from "../types";
import type { Session, User } from "@supabase/supabase-js";

export async function signUpService(userData: UserAuthCredentials) {
  const { data, error } = await supabaseClient.auth.signUp({
    email: userData.email,
    password: userData.password ?? "",
    options: {
      data: {
        display_name: userData.displayName,
      },
    },
  });

  if (error) {
    console.error("Error registering user:", error.message);
    throw new Error(error.message);
  }

  return data;
}

export async function logInService(userData: UserAuthCredentials) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: userData.email,
    password: userData.password ?? "",
  });

  if (error) {
    console.error("Error logging in:", error.message);
    throw new Error(error.message);
  }

  return data;
}

export async function oAuthGitHubService() {
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "github",
    options: {
      redirectTo: window.location.origin + "/oauth/callback",
    },
  });

  if (error) {
    console.error("Error in oauth with github:", error.message);
    throw new Error(error.message);
  }
}

export async function forgotPasswordService(userData: UserAuthCredentials) {
  const { error } = await supabaseClient.auth.resetPasswordForEmail(
    userData.email,
    {
      redirectTo: window.location.origin + "/reset-password",
    },
  );

  if (error) {
    console.error("Error resetting password:", error.message);
    throw new Error(error.message);
  }
}

export async function updatePasswordService(newPassword: string) {
  const { error } = await supabaseClient.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    console.error("Error updating password:", error.message);
    throw new Error(error.message);
  }
}

export async function signOutService() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    console.error("Error logging out", error.message);
    throw new Error(error.message);
  }
}

export async function changePasswordService(
  oldPassword: string,
  newPassword: string,
) {
  const { data, error } = await supabaseClient.auth.updateUser({
    password: newPassword,
    current_password: oldPassword,
  });

  if (error) {
    throw new Error(
      `There was an error updating the password: ${error.message}`,
    );
  }

  return { success: true, user: data.user };
}

export async function changeUserNameService(newUserName: string) {
  const { data, error } = await supabaseClient.auth.updateUser({
    data: { full_name: newUserName },
  });

  if (error)
    throw new Error(
      `There was an error updating the userName: ${error.message}`,
    );

  return { success: true, user: data.user };
}

export async function getUserByTokenService(
  accessToken: string,
): Promise<User | null> {
  const { data, error } = await supabaseClient.auth.getUser(accessToken);

  if (error) return null;

  return data.user;
}

export async function getSessionService(): Promise<Session | null> {
  const {
    data: { session },
    error,
  } = await supabaseClient.auth.getSession();

  if (error) {
    console.error("Error retrieving session:", error.message);
    throw new Error(error.message);
  }

  return session;
}
