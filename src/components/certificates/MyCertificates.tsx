"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Download, ExternalLink, Loader2 } from "lucide-react";
import { GetMyCertificatesAction } from "@/reads/certificate";
import type { Certificate } from "@/types/certificate";

const day = (d: string) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

// A family's / learner's certificates of completion, each downloadable as a PDF and checkable at /verify/<code>.
export default function MyCertificates() {
  const [rows, setRows] = useState<Certificate[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(async () => {
      const [res, err] = await GetMyCertificatesAction();
      if (res?.success) setRows(res.data ?? []);
      else setError(err || res?.message || "Could not load your certificates");
    });
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Certificates</h1>
        <p className="text-sm text-gray-600">Certificates of completion for courses and programmes that give one. Your tutor issues them when the course is finished.</p>
      </div>
      {error ? (
        <p className="text-red-600">{error}</p>
      ) : !rows ? (
        <Loader2 className="mx-auto mt-10 size-8 animate-spin text-gray-400" aria-label="Loading" />
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border bg-white p-10 text-center">
          <Award className="mx-auto size-10 text-gray-300" aria-hidden="true" />
          <p className="mt-3 text-gray-600">No certificates yet. They appear here as soon as a tutor issues one.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {rows.map((c) => (
            <li key={c.id} className="flex flex-col justify-between rounded-2xl border bg-white p-5">
              <div>
                <Award className="mb-3 size-7 text-blue-600" aria-hidden="true" />
                <p className="font-semibold text-gray-900">{c.title}</p>
                {c.serviceName && c.serviceName !== c.title && <p className="text-sm text-gray-500">{c.serviceName}</p>}
                <p className="mt-2 text-sm text-gray-700">
                  {c.learnerName} · completed {day(c.completedOn)}
                </p>
                {c.organizationName && <p className="text-sm text-gray-500">with {c.organizationName}</p>}
                <p className="mt-2 font-mono text-xs text-gray-500">{c.code}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={`/api/certificates/${c.id}/pdf`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 whitespace-nowrap"
                >
                  <Download className="size-4" aria-hidden="true" /> Download PDF
                </a>
                <Link href={`/verify/${c.code}`} target="_blank" className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-blue-600 hover:underline whitespace-nowrap">
                  Verification page <ExternalLink className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
