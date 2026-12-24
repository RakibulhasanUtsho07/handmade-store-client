import type { Metadata } from "next";
import AuthScreen from "../../components/auth/auth-screen";

export const metadata: Metadata = {
  title: "Create an account | Kaaru",
  description: "Join Kaaru, a marketplace for thoughtful handmade pieces and independent makers.",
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

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return <AuthScreen mode="register" redirectTo={safeReturnPath(params.next)} />;
}
