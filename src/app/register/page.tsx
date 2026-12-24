import type { Metadata } from "next";
import AuthScreen from "../../components/auth/auth-screen";

export const metadata: Metadata = {
  title: "Create an account | Kaaru",
  description: "Join Kaaru, a marketplace for thoughtful handmade pieces and independent makers.",
};

export default function RegisterPage() {
  return <AuthScreen mode="register" />;
}
