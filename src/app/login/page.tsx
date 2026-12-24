import type { Metadata } from "next";
import AuthScreen from "../../components/auth/auth-screen";

export const metadata: Metadata = {
  title: "Sign in | Kaaru",
  description: "Sign in to your Kaaru account and return to the pieces made with care.",
};

export default function LoginPage() {
  return <AuthScreen mode="login" />;
}
