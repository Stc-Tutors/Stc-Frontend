"use client"
import { useState, useEffect } from "react"
import { useEnrollment } from "@/contexts/enrollment-context"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { SearchableCombobox } from "../ui/searchable-combobox"
import { GetTaxonomyOptionsAction } from "@/reads/taxonomy-option";
import { ITaxonomyOption, TaxonomyOptionKind } from "@/types/service-catalog"
import { useCustomFormFields } from "@/hooks/use-custom-form-fields"
import DynamicQuestionField from "@/components/forms/dynamic-question-field"
import { useUser } from "@/contexts/user-context"
import { GetLinkedStudentsAction } from "@/reads/enrollment";
import { GetMyChildProfileAction } from "@/reads/child";
import type { Child } from "@/types/child"
import { groupStudentsByChild, defaultEnrollmentForChild, type ChildGroup } from "@/contexts/selected-student-context"


interface StepProps {
  onNext: (errors: Record<string, string>) => void
  errors: Record<string, string>
  // Set when this flow is embedded under a role-specific LMS route
  // (/lms-home/student/enrollment/new or /lms-home/parent/enrollment/new) -
  // the route already answers "who is signing up", so the toggle is hidden
  // and userType is seeded from this instead of defaulting to "parent".
  forcedUserType?: "parent" | "student"
}

const STAGE = "student-registration:child-info" as const;

// Below this age, a self-registering "student" still needs a parent/guardian
// on file (contact + consent). 16, not 18 - see child-info step ticket.
const PARENT_INFO_REQUIRED_UNDER_AGE = 16;

function calculateAge(dateOfBirth: string): number | null {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

// Everything this step would otherwise ask a self-registering student for -
// once a profile has all of it, there's nothing left to type. A student under
// PARENT_INFO_REQUIRED_UNDER_AGE also needs their parent/guardian contact on
// file, same rule as the form below.
function isProfileComplete(profile: Child): boolean {
  if (!profile.fullName || !profile.gender || !profile.dateOfBirth || !profile.countryOfResidence || !profile.primaryLanguage) {
    return false
  }
  const age = calculateAge(profile.dateOfBirth)
  if (age === null || age < PARENT_INFO_REQUIRED_UNDER_AGE) {
    return !!(profile.parentName && profile.parentPhone && profile.parentEmail)
  }
  return true
}

function profileToFormFields(profile: Child) {
  return {
    fullName: profile.fullName,
    gender: profile.gender || "",
    dateOfBirth: profile.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().slice(0, 10) : "",
    phone: profile.phone || "",
    email: profile.email || "",
    countryOfResidence: profile.countryOfResidence || "",
    primaryLanguage: profile.primaryLanguage || "",
    parentName: profile.parentName || "",
    parentPhone: profile.parentPhone || "",
    parentEmail: profile.parentEmail || "",
  }
}

export default function ChildInfoStep({ onNext, errors, forcedUserType }: StepProps) {
  const { enrollmentData, updateChildInfo, updateCustomFieldResponse, setEnrollmentData } = useEnrollment()
  const { user } = useUser()
  const [formData, setFormData] = useState({
    userType: forcedUserType || enrollmentData.childInfo?.userType || "parent",
    fullName: enrollmentData.childInfo?.fullName || "",
    gender: enrollmentData.childInfo?.gender || "",
    dateOfBirth: enrollmentData.childInfo?.dateOfBirth || "",
    phone: enrollmentData.childInfo?.phone || "",
    email: enrollmentData.childInfo?.email || "",
    countryOfResidence: enrollmentData.childInfo?.countryOfResidence || "",
    primaryLanguage: enrollmentData.childInfo?.primaryLanguage || "",
    parentName: enrollmentData.childInfo?.parentName || "",
    parentPhone: enrollmentData.childInfo?.parentPhone || "",
    parentEmail: enrollmentData.childInfo?.parentEmail || "",
  })

  // A parent adding another service enrollment shouldn't have to retype an
  // already-registered child's details from scratch (that used to spawn a
  // duplicate-looking Child every time) - offer picking one of their
  // existing children instead, which links the new enrollment via `childId`
  // (see EnrollmentData.childId) rather than creating a new one.
  const [childMode, setChildMode] = useState<"new" | "existing">(enrollmentData.childId ? "existing" : "new")
  const [existingChildren, setExistingChildren] = useState<ChildGroup[]>([])
  const [isLoadingChildren, setIsLoadingChildren] = useState(false)
  const [selectedChildKey, setSelectedChildKey] = useState(enrollmentData.childId || "")

  useEffect(() => {
    queueMicrotask(() => {
      if (formData.userType !== "parent") return
      setIsLoadingChildren(true)
      GetLinkedStudentsAction().then(([res]) => {
        setExistingChildren(groupStudentsByChild(res?.data ?? []))
        setIsLoadingChildren(false)
      })
    });
  }, [formData.userType])

  const handleSelectExistingChild = (key: string) => {
    setSelectedChildKey(key)
    const group = existingChildren.find((g) => g.key === key)
    if (!group) return
    const enrollment = defaultEnrollmentForChild(group)
    setFormData((prev) => ({
      ...prev,
      fullName: enrollment.fullName,
      gender: enrollment.gender || "",
      dateOfBirth: enrollment.dateOfBirth ? new Date(enrollment.dateOfBirth).toISOString().slice(0, 10) : "",
      phone: enrollment.phone || "",
      email: enrollment.email || "",
      countryOfResidence: enrollment.countryOfResidence || "",
      primaryLanguage: enrollment.primaryLanguage || "",
      parentName: enrollment.parentName || "",
      parentPhone: enrollment.parentPhone || "",
      parentEmail: enrollment.parentEmail || "",
    }))
    // childId (not the copied fields above) is what actually links this new
    // enrollment to the existing Child on the backend - see
    // StudentService.resolveChildForEnrollment.
    setEnrollmentData((prev) => ({ ...prev, childId: enrollment.childId || group.key }))
  }

  const handleChildModeChange = (mode: "new" | "existing") => {
    setChildMode(mode)
    if (mode === "new") {
      setSelectedChildKey("")
      setEnrollmentData((prev) => ({ ...prev, childId: undefined }))
      setFormData((prev) => ({
        ...prev,
        fullName: "",
        gender: "",
        dateOfBirth: "",
        phone: "",
        email: "",
        countryOfResidence: "",
        primaryLanguage: "",
        parentName: "",
        parentPhone: "",
        parentEmail: "",
      }))
    }
  }

  // A self-registering student is their own Child record - whatever they
  // entered here on their first enrollment lives on their profile, so a
  // second enrollment shouldn't ask again (same idea as the parent's
  // "Existing Child" picker above, minus the picker since there's only ever
  // one of them). A complete profile collapses this step to a read-only
  // summary and links the enrollment to it via childId; an incomplete one
  // (older/partial record) just prefills whatever it has, and the backend
  // (StudentService.resolveChildForEnrollment) backfills the rest from
  // what they type.
  const [savedProfile, setSavedProfile] = useState<Child | null>(null)
  const usingSavedProfile = formData.userType === "student" && !!savedProfile && isProfileComplete(savedProfile)

  useEffect(() => {
    if (formData.userType !== "student") return
    GetMyChildProfileAction().then(([res]) => {
      const profile = res?.data
      if (!profile) return
      setSavedProfile(profile)
      const fields = profileToFormFields(profile)
      if (isProfileComplete(profile)) {
        setFormData((prev) => ({ ...prev, ...fields }))
        setEnrollmentData((prev) => ({ ...prev, childId: profile.id }))
      } else {
        setFormData((prev) => {
          const next = { ...prev }
          for (const key of Object.keys(fields) as (keyof typeof fields)[]) {
            if (!next[key]?.trim()) next[key] = fields[key]
          }
          return next
        })
      }
    })
  }, [formData.userType, setEnrollmentData])

  // Task 2 - Country of residence / Primary language now come from the
  // admin-managed taxonomy-options catalog (GET /public/taxonomy-options)
  // instead of world-countries free text / a hardcoded single-language list.
  const [countries, setCountries] = useState<ITaxonomyOption[]>([])
  const [languages, setLanguages] = useState<ITaxonomyOption[]>([])
  const [isLoadingOptions, setIsLoadingOptions] = useState(true)

  useEffect(() => {
    Promise.all([
      GetTaxonomyOptionsAction(TaxonomyOptionKind.COUNTRY),
      GetTaxonomyOptionsAction(TaxonomyOptionKind.LANGUAGE),
    ]).then(([[countryRes], [languageRes]]) => {
      setCountries(countryRes?.data ?? [])
      setLanguages(languageRes?.data ?? [])
      setIsLoadingOptions(false)
    })
  }, [])

  const countryOptions = countries.map((c) => ({ value: c.value, label: c.label }))
  const languageOptions = languages.map((l) => ({ value: l.value, label: l.label }))

  // A self-registering student already gave their name and phone number when
  // they created their account (see auth/register) - don't make them retype
  // what's already on file. Only fills fields still blank, so it never
  // clobbers a value they've since edited or a resumed draft.
  useEffect(() => {
    queueMicrotask(() => {
      if (formData.userType !== "student" || !user) return
      setFormData((prev) => {
        if (prev.fullName.trim() && prev.phone.trim()) return prev
        const fullName = prev.fullName.trim() || `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
        const phone = prev.phone.trim() || user.phone || ""
        if (fullName === prev.fullName && phone === prev.phone) return prev
        return { ...prev, fullName, phone }
      })
    });
  }, [user, formData.userType])

  const { fields: customFields } = useCustomFormFields(STAGE, enrollmentData.serviceDetails?.serviceType)
  const customFieldResponses = enrollmentData.customFieldResponses ?? {}

  const age = calculateAge(formData.dateOfBirth)
  // A self-registering student only needs a parent/guardian on file while
  // under PARENT_INFO_REQUIRED_UNDER_AGE. Until a DOB is entered we don't
  // know their age yet, so default to requiring it (dateOfBirth's own
  // "required" error blocks progression either way).
  const isMinorStudent = formData.userType === "student" && (age === null || age < PARENT_INFO_REQUIRED_UNDER_AGE)

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  useEffect(() => {
    const handleValidation = () => {
      const stepErrors: Record<string, string> = {}

      if (!formData.userType) {
        stepErrors.userType = "Please select who is signing up"
      }

      if (formData.userType === "parent" && childMode === "existing" && !selectedChildKey) {
        stepErrors.existingChild = "Please select which child this enrollment is for"
      }

      if (!formData.fullName.trim()) {
        stepErrors.fullName =
          formData.userType === "parent" ? "Child's full name is required" : "Your full name is required"
      }

      if (!formData.gender) {
        stepErrors.gender = "Please select gender"
      }

      if (!formData.dateOfBirth) {
        stepErrors.dateOfBirth = "Date of birth is required"
      }

      if (formData.userType === "parent" && formData.email.trim() && !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
        stepErrors.email = "Please enter a valid email, or leave it blank"
      }

      // if (!formData.phone.trim()) {
      //   stepErrors.phone = "Phone number is required"
      // }

      if (!formData.countryOfResidence) {
        stepErrors.countryOfResidence = "Please select country of residence"
      }

      if (!formData.primaryLanguage) {
        stepErrors.primaryLanguage = "Please select primary language"
      }

      // Additional validation for students under PARENT_INFO_REQUIRED_UNDER_AGE
      if (isMinorStudent) {
        if (!formData.parentName.trim()) {
          stepErrors.parentName = "Parent/Guardian name is required"
        }
        if (!formData.parentPhone.trim()) {
          stepErrors.parentPhone = "Parent/Guardian phone is required"
        }
        if (!formData.parentEmail.trim()) {
          stepErrors.parentEmail = "Parent/Guardian email is required"
        } else if (!/\S+@\S+\.\S+/.test(formData.parentEmail)) {
          stepErrors.parentEmail = "Please enter a valid email address"
        }
      }

      for (const field of customFields) {
        if (field.required) {
          const value = customFieldResponses[field.id]
          const isEmpty = value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0)
          if (isEmpty) stepErrors[`custom_${field.id}`] = `${field.label} is required`
        }
      }

      if (Object.keys(stepErrors).length === 0) {
        updateChildInfo(formData)
      }

      // updateChildInfo(formData); // ✅ Always save the data before continuing
      onNext(stepErrors);
    };

    window.addEventListener("validateStep", handleValidation)
    return () => window.removeEventListener("validateStep", handleValidation)
  }, [formData, customFields, customFieldResponses, isMinorStudent, onNext, updateChildInfo, childMode, selectedChildKey])

  return (
    <div className="space-y-6 w-full">
      {/* User Type Selection - hidden when the route already determines this */}
      {!forcedUserType && (
      <Card>
        <CardHeader>
          <CardTitle>Who is signing up?</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={formData.userType}
            onValueChange={(value) => handleChange("userType", value)}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="flex items-center space-x-2 border rounded-lg p-4">
              <RadioGroupItem value="parent" id="parent" />
              <Label htmlFor="parent" className="flex-1 cursor-pointer">
                <div>
                  <p className="font-medium">Parent/Guardian</p>
                  <p className="text-sm text-gray-600">I&apos;m enrolling my child</p>
                </div>
              </Label>
            </div>
            <div className="flex items-center space-x-2 border rounded-lg p-4">
              <RadioGroupItem value="student" id="student" />
              <Label htmlFor="student" className="flex-1 cursor-pointer">
                <div>
                  <p className="font-medium">Student (16+)</p>
                  <p className="text-sm text-gray-600">I&apos;m enrolling myself</p>
                </div>
              </Label>
            </div>
          </RadioGroup>
          {errors.userType && <p className="text-red-600 text-sm mt-2">{errors.userType}</p>}
        </CardContent>
      </Card>
      )}

      {/* New vs Existing Child - only meaningful for a parent, who may
          already have other children/enrollments registered. */}
      {formData.userType === "parent" && (
        <Card>
          <CardHeader>
            <CardTitle>Are you enrolling a new child or an existing child?</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={childMode}
              onValueChange={(value) => handleChildModeChange(value as "new" | "existing")}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div className="flex items-center space-x-2 border rounded-lg p-4">
                <RadioGroupItem value="new" id="new-child" />
                <Label htmlFor="new-child" className="flex-1 cursor-pointer">
                  <div>
                    <p className="font-medium">New Child</p>
                    <p className="text-sm text-gray-600">Register a child we haven&apos;t enrolled before</p>
                  </div>
                </Label>
              </div>
              <div className="flex items-center space-x-2 border rounded-lg p-4">
                <RadioGroupItem value="existing" id="existing-child" disabled={existingChildren.length === 0} />
                <Label htmlFor="existing-child" className="flex-1 cursor-pointer">
                  <div>
                    <p className="font-medium">Existing Child</p>
                    <p className="text-sm text-gray-600">Add another course for a child already registered</p>
                  </div>
                </Label>
              </div>
            </RadioGroup>

            {childMode === "existing" && (
              <div className="mt-4 space-y-2">
                <Label htmlFor="existingChild">Select Child *</Label>
                <Select value={selectedChildKey} onValueChange={handleSelectExistingChild}>
                  <SelectTrigger className={errors.existingChild ? "border-red-500" : ""}>
                    <SelectValue placeholder={isLoadingChildren ? "Loading children..." : "Select a child"} />
                  </SelectTrigger>
                  <SelectContent>
                    {existingChildren.map((group) => (
                      <SelectItem key={group.key} value={group.key}>
                        {group.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.existingChild && <p className="text-red-600 text-sm">{errors.existingChild}</p>}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Student/Child Information - collapsed to a summary once an existing
          child is selected, since re-entering their details would just be
          re-typing what's already on file for them. */}
      {usingSavedProfile ? (
        <Card>
          <CardHeader>
            <CardTitle>Your Saved Details</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-600 space-y-3">
            <p>You&apos;ve already given us these details, so there&apos;s nothing to fill in again.</p>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
              <div>
                <dt className="text-gray-500">Full name</dt>
                <dd className="font-medium text-gray-900">{formData.fullName}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Gender</dt>
                <dd className="font-medium text-gray-900">{formData.gender}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Date of birth</dt>
                <dd className="font-medium text-gray-900">{formData.dateOfBirth}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Country of residence</dt>
                <dd className="font-medium text-gray-900">
                  {countries.find((c) => c.value === formData.countryOfResidence)?.label ?? formData.countryOfResidence}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Primary language</dt>
                <dd className="font-medium text-gray-900">
                  {languages.find((l) => l.value === formData.primaryLanguage)?.label ?? formData.primaryLanguage}
                </dd>
              </div>
              {formData.phone && (
                <div>
                  <dt className="text-gray-500">Phone</dt>
                  <dd className="font-medium text-gray-900">{formData.phone}</dd>
                </div>
              )}
            </dl>
            <p>
              Something changed?{" "}
              <a href="/lms-home/student/profile" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline whitespace-nowrap">
                Update your profile
              </a>{" "}
              (opens in a new tab, so your enrollment here isn&apos;t lost), then reload this page.
            </p>
          </CardContent>
        </Card>
      ) : childMode === "existing" && selectedChildKey ? (
        <Card>
          <CardHeader>
            <CardTitle>Child Information</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-600 space-y-1">
            <p className="font-medium text-gray-900">{formData.fullName}</p>
            <p>This new enrollment will be added to {formData.fullName}&apos;s existing profile.</p>
          </CardContent>
        </Card>
      ) : (
      <Card>
        <CardHeader>
          <CardTitle>{formData.userType === "parent" ? "Child Information" : "Student Information"}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="fullName">
                {formData.userType === "parent" ? "Child's Full Name" : "Your Full Name"} *
              </Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => handleChange("fullName", e.target.value)}
                placeholder={formData.userType === "parent" ? "Enter child's full name" : "Enter your full name"}
                className={errors.fullName ? "border-red-500" : ""}
              />
              {errors.fullName && <p className="text-red-600 text-sm">{errors.fullName}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Gender *</Label>
              <Select value={formData.gender} onValueChange={(value) => handleChange("gender", value)}>
                <SelectTrigger className={errors.gender ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
              {errors.gender && <p className="text-red-600 text-sm">{errors.gender}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth *</Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => handleChange("dateOfBirth", e.target.value)}
                className={errors.dateOfBirth ? "border-red-500" : ""}
              />
              {errors.dateOfBirth && <p className="text-red-600 text-sm">{errors.dateOfBirth}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">{formData.userType === "parent" ? "Child's Phone (optional)" : "Phone Number"}</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder={formData.userType === "parent" ? "If your child has their own number" : "Enter phone number"}
                className={errors.phone ? "border-red-500" : ""}
              />
              {errors.phone && <p className="text-red-600 text-sm">{errors.phone}</p>}
            </div>

            {formData.userType === "parent" && (
              <div className="space-y-2">
                <Label htmlFor="childEmail">Child&apos;s Email (optional)</Label>
                <Input
                  id="childEmail"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="If your child has their own email"
                  className={errors.email ? "border-red-500" : ""}
                />
                {errors.email && <p className="text-red-600 text-sm">{errors.email}</p>}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="countryOfResidence">Country of Residence *</Label>
              <SearchableCombobox
                options={countryOptions}
                value={formData.countryOfResidence}
                onChange={(value) => handleChange("countryOfResidence", value)}
                placeholder={isLoadingOptions ? "Loading countries..." : "Select country"}
              />
              {errors.countryOfResidence && (
                <p className="text-red-600 text-sm">{errors.countryOfResidence}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="primaryLanguage">Primary Language *</Label>
              <SearchableCombobox
                options={languageOptions}
                value={formData.primaryLanguage}
                onChange={(value) => handleChange("primaryLanguage", value)}
                placeholder={isLoadingOptions ? "Loading languages..." : "Select language"}
              />
              {errors.primaryLanguage && <p className="text-red-600 text-sm">{errors.primaryLanguage}</p>}
            </div>
          </div>
        </CardContent>
      </Card>
      )}

      {/* Parent/Guardian Information (for students under PARENT_INFO_REQUIRED_UNDER_AGE) */}
      {isMinorStudent && childMode !== "existing" && !usingSavedProfile && (
        <Card>
          <CardHeader>
            <CardTitle>Parent/Guardian Information</CardTitle>
            <p className="text-sm text-gray-600">
              We need parent/guardian details for students under {PARENT_INFO_REQUIRED_UNDER_AGE}
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="parentName">Parent/Guardian Name *</Label>
                <Input
                  id="parentName"
                  value={formData.parentName}
                  onChange={(e) => handleChange("parentName", e.target.value)}
                  placeholder="Enter parent/guardian name"
                  className={errors.parentName ? "border-red-500" : ""}
                />
                {errors.parentName && <p className="text-red-600 text-sm">{errors.parentName}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="parentPhone">Parent/Guardian Phone *</Label>
                <Input
                  id="parentPhone"
                  value={formData.parentPhone}
                  onChange={(e) => handleChange("parentPhone", e.target.value)}
                  placeholder="Enter parent/guardian phone"
                  className={errors.parentPhone ? "border-red-500" : ""}
                />
                {errors.parentPhone && <p className="text-red-600 text-sm">{errors.parentPhone}</p>}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="parentEmail">Parent/Guardian Email *</Label>
                <Input
                  id="parentEmail"
                  type="email"
                  value={formData.parentEmail}
                  onChange={(e) => handleChange("parentEmail", e.target.value)}
                  placeholder="Enter parent/guardian email"
                  className={errors.parentEmail ? "border-red-500" : ""}
                />
                {errors.parentEmail && <p className="text-red-600 text-sm">{errors.parentEmail}</p>}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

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
  )
}
