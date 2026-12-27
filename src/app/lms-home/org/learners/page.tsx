"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Lock } from "lucide-react";
import { GetOrgLearnersAction } from "@/reads/organization";
import type { OrgLearner } from "@/types/organization";

export default function OrgLearnersPage() {
  const [data, setData] = useState<{ fullInfo: boolean; learners: OrgLearner[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(async () => {
      const [res, err] = await GetOrgLearnersAction();
      if (res?.data) setData(res.data);
      else setError(err || res?.message || "Could not load your learners");
    });
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <Loader2 className="mx-auto mt-20 size-8 animate-spin text-gray-400" aria-label="Loading" />;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Learners</h1>
        <p className="text-sm text-gray-600">Families who signed up from your page, and families STC referred to you (their contact details always stay hidden).</p>
      </div>
      {!data.fullInfo && (
        <div className="flex items-start gap-3 rounded-xl border bg-white p-4 text-sm text-gray-700">
          <Lock className="mt-0.5 size-4 shrink-0 text-gray-500" aria-hidden="true" />
          <p>
            Contact details are partly hidden. Add the <strong>Full student information</strong> module to see them in full.{" "}
            <Link href="/lms-home/org/modules" className="font-medium text-blue-600 hover:underline whitespace-nowrap">
              Choose modules
            </Link>
          </p>
        </div>
      )}
      {data.learners.length === 0 ? (
        <p className="rounded-2xl border bg-white p-8 text-center text-gray-500">No families have signed up from your page yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Account</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {data.learners.map((l) => (
                <tr key={l.id} className="border-t">
                  <td className="px-4 py-3 font-medium">
                    {l.firstName} {l.lastName}
                    {l.source === "STC" && <span className="ml-2 rounded-full bg-sky-50 px-2 py-0.5 text-xs font-normal text-sky-700 whitespace-nowrap shrink-0">Referred by STC</span>}
                  </td>
                  <td className="px-4 py-3">{l.role === "PARENT" ? "Parent" : "Student"}</td>
                  <td className="px-4 py-3">{l.email ?? "-"}</td>
                  <td className="px-4 py-3">{l.phone ?? "-"}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(l.joinedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
