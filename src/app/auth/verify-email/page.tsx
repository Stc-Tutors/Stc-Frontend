import type { Metadata } from "next";
import VerifyEmailStatus from "@/components/forms/verify-email-status";
import AuthCardLayout from "@/components/layout/auth-layout";

export const metadata: Metadata = { title: "Verify your email" };

export default async function VerifyEmailPage() {
    return (
        <AuthCardLayout title="Verify Email">
            <VerifyEmailStatus />
        </AuthCardLayout>
    );
}
