import type { Metadata } from "next";
import RegisterForm from "@/components/forms/register-form";
import { IntakeGate } from "@/components/intake-closed";
import AuthCardLayout from "@/components/layout/auth-layout";

export const metadata: Metadata = { title: "Create an account", description: "Create a parent or student account and start learning with STC Tutors." };

export default async function RegisterPage() {
    return (
        <AuthCardLayout title="Register" >
            <IntakeGate targets={["PARENT_SIGNUP", "STUDENT_SIGNUP"]} closedAll>
                <RegisterForm />
            </IntakeGate>
        </AuthCardLayout>
    );
}