import type { Metadata } from "next";
import LoginForm from "@/components/forms/login-form";
import AuthCardLayout from "@/components/layout/auth-layout";

export const metadata: Metadata = { title: "Login", description: "Sign in to your STC Tutors account." };

export default async function LoginPage() {
    return (
        <AuthCardLayout title="Login" >
            <LoginForm />
        </AuthCardLayout>
    );
}