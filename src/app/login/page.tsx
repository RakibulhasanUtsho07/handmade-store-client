import type { Metadata } from "next";
import AuthScreen from "../../components/auth/auth-screen";

export const metadata: Metadata = {
  title: "Sign in | Kaaru",
  description: "Sign in to your Kaaru account and return to the pieces made with care.",
};

function safeReturnPath(value?: string): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    value.includes("://")
  ) {
    return "/";
  }

  return value;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return <AuthScreen mode="login" redirectTo={safeReturnPath(params.next)} />;
}
