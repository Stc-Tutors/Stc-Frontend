"use client";

import Link from "next/link";
import { Settings, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ALL_CHILDREN_ID, useSelectedStudent } from "@/contexts/selected-student-context";

export default function ParentHeader() {
  const {
    children: childGroups,
    selectedId,
    setSelectedId,
    selectedStudent: selected,
    isAllSelected,
    isLoading,
  } = useSelectedStudent();

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      {/* Left Section */}
      <div>
        <h2 className="text-xl font-semibold text-gray-800">
          Parent Dashboard
        </h2>
        <p className="text-gray-500 text-sm">
          Manage your child education journey
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-4">
          {isLoading ? (
            <span className="text-sm text-gray-500">Loading students...</span>
          ) : childGroups.length === 0 ? (
            <span className="text-sm text-gray-500">No children linked to your account yet.</span>
          ) : (
            <>
              {/* One entry per physical child (deduped by childId), not per
                  enrollment - a child with 3 course enrollments used to show
                  up 3 times here. */}
              <Select value={selectedId} onValueChange={setSelectedId}>
                <SelectTrigger className="w-[180px] border-gray-300 text-gray-700 focus:ring-0">
                  <SelectValue placeholder="Select Student" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_CHILDREN_ID}>All Children</SelectItem>
                  {childGroups.map((child) => (
                    <SelectItem key={child.key} value={child.key}>
                      {child.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {isAllSelected ? (
                <span className="text-gray-500 text-sm">
                  Showing a combined summary for all {childGroups.length} children
                </span>
              ) : (
                selected && (
                  <span className="text-gray-500 text-sm">
                    {selected.serviceDetails?.ageLevel} · {selected.serviceDetails?.selectedSubjects?.join(", ")}
                  </span>
                )
              )}
            </>
          )}
        </div>
      </div>

      {/* Right Section (Buttons) */}
      <div className="flex flex-wrap gap-3">
        <Link href="/lms-home/parent/profile">
          <Button
            variant="outline"
            className="border-gray-300 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <Settings className="w-4 h-4" />
            Manage
          </Button>
        </Link>

        <Link href="/dashboard/enroll">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2">
            Add Student
            <Plus size={16} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
