"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTutorApplication } from "@/contexts/tutor-application-context";
import { useCustomFormFields } from "@/hooks/use-custom-form-fields";
import DynamicQuestionField from "@/components/forms/dynamic-question-field";
import { TutorApplicationStep10Payload, WhatsappChannelStatus } from "@/types/tutor-application";

interface StepProps {
  onNext: (errors: Record<string, string>, data?: TutorApplicationStep10Payload) => void;
  errors: Record<string, string>;
}

const STAGE = "tutor-onboarding:agreements-consent" as const;

export default function AgreementsStep({ onNext, errors }: StepProps) {
  const { draft, updateCustomFieldResponse } = useTutorApplication();
  const { fields: customFields } = useCustomFormFields(STAGE);
  const customFieldResponses = draft.customFieldResponses;

  const [termsAccepted, setTermsAccepted] = useState(draft.step10.termsAccepted ?? false);
  const [ethicsCommitmentAccepted, setEthicsCommitmentAccepted] = useState(draft.step10.ethicsCommitmentAccepted ?? false);
  const [dataPrivacyAgreed, setDataPrivacyAgreed] = useState(draft.step10.dataPrivacyAgreed ?? false);
  const [signature, setSignature] = useState(draft.step10.signature || "");
  const [whatsappChannelJoined, setWhatsappChannelJoined] = useState<WhatsappChannelStatus | "">(
    draft.step10.whatsappChannelJoined || ""
  );

  useEffect(() => {
    const handleValidation = () => {
      const stepErrors: Record<string, string> = {};

      if (!termsAccepted) stepErrors.termsAccepted = "You must agree to the platform terms and conditions";
      if (!ethicsCommitmentAccepted) {
        stepErrors.ethicsCommitmentAccepted = "You must commit to maintaining a professional and ethical standard";
      }
      if (!dataPrivacyAgreed) stepErrors.dataPrivacyAgreed = "You must consent to how your personal data is processed";
      if (signature.trim().length < 2) stepErrors.signature = "Please type your full name as your signature";
      if (!whatsappChannelJoined) stepErrors.whatsappChannelJoined = "Please select an option";

      for (const field of customFields) {
        if (field.required) {
          const value = customFieldResponses[field.id];
          const isEmpty = value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);
          if (isEmpty) stepErrors[`custom_${field.id}`] = `${field.label} is required`;
        }
      }

      if (Object.keys(stepErrors).length === 0) {
        onNext(stepErrors, {
          termsAccepted,
          ethicsCommitmentAccepted,
          dataPrivacyAgreed,
          signature,
          whatsappChannelJoined: whatsappChannelJoined as WhatsappChannelStatus,
        });
      } else {
        onNext(stepErrors);
      }
    };

    window.addEventListener("validateStep", handleValidation);
    return () => window.removeEventListener("validateStep", handleValidation);
  }, [
    termsAccepted,
    ethicsCommitmentAccepted,
    dataPrivacyAgreed,
    signature,
    whatsappChannelJoined,
    customFields,
    customFieldResponses,
    onNext,
  ]);

  return (
    <div className="space-y-6 w-full">
      <Card>
        <CardHeader>
          <CardTitle>Agreements & Consent</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-start space-x-2">
            <Checkbox checked={termsAccepted} onCheckedChange={(c) => setTermsAccepted(c as boolean)} />
            <span className="text-sm">
              I have read and agree to the STC Tutors{" "}
              <a href="/terms" target="_blank" rel="noreferrer" className="text-blue-700 underline">
                Terms &amp; Conditions<span className="sr-only"> (opens in a new tab)</span>
              </a>
              , including the rules for tutors and the behaviour and safety rules (sections 5 and 11) *
            </span>
          </label>
          {errors.termsAccepted && <p className="text-red-700 text-sm font-medium">{errors.termsAccepted}</p>}

          <label className="flex items-start space-x-2">
            <Checkbox checked={ethicsCommitmentAccepted} onCheckedChange={(c) => setEthicsCommitmentAccepted(c as boolean)} />
            <span className="text-sm">
              I understand and agree to the payment structure (revenue-share rate, withdrawal schedule, referral
              bonus terms) *
            </span>
          </label>
          {errors.ethicsCommitmentAccepted && <p className="text-red-700 text-sm font-medium">{errors.ethicsCommitmentAccepted}</p>}

          <label className="flex items-start space-x-2">
            <Checkbox checked={dataPrivacyAgreed} onCheckedChange={(c) => setDataPrivacyAgreed(c as boolean)} />
            <span className="text-sm">
              I consent to STC Tutors processing my personal data as described in the{" "}
              <a href="/privacy" target="_blank" rel="noreferrer" className="text-blue-700 underline">
                Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
              </a>{" "}
              *
            </span>
          </label>
          {errors.dataPrivacyAgreed && <p className="text-red-700 text-sm font-medium">{errors.dataPrivacyAgreed}</p>}

          <div className="space-y-2">
            <Label htmlFor="signature">Type your full name as your e-signature *</Label>
            <Input
              id="signature"
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              className={errors.signature ? "border-red-500" : ""}
            />
            {errors.signature && <p className="text-red-700 text-sm font-medium">{errors.signature}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="whatsappChannelJoined">
              Upon completion of this form, please join the tutors&apos; WhatsApp channel *
            </Label>
            <Select value={whatsappChannelJoined} onValueChange={(v) => setWhatsappChannelJoined(v as WhatsappChannelStatus)}>
              <SelectTrigger id="whatsappChannelJoined" className={errors.whatsappChannelJoined ? "border-red-500" : ""}>
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={WhatsappChannelStatus.JOINED}>Joined</SelectItem>
                <SelectItem value={WhatsappChannelStatus.YET_TO_JOIN}>Yet to join</SelectItem>
              </SelectContent>
            </Select>
            {errors.whatsappChannelJoined && <p className="text-red-700 text-sm font-medium">{errors.whatsappChannelJoined}</p>}
          </div>
        </CardContent>
      </Card>

      {customFields.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {customFields.map((field) => (
              <DynamicQuestionField
                key={field.id}
                field={field}
                value={customFieldResponses[field.id]}
                onChange={(value) => updateCustomFieldResponse(field.id, value)}
                error={errors[`custom_${field.id}`]}
              />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
