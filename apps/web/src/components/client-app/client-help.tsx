"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import {
  ErrorState,
  LoadingState,
  formatDate,
} from "@/components/client-app/client-ui";

const c = fr.clientApp;

const STATUS_TONE: Record<string, "neutral" | "warning" | "success" | "info"> = {
  open: "warning",
  in_progress: "info",
  resolved: "success",
  closed: "neutral",
};

function complaintStatusLabel(status: string) {
  if (status === "open") return c.help.statusOpen;
  if (status === "in_progress") return c.help.statusInProgress;
  if (status === "resolved") return c.help.statusResolved;
  return c.help.statusClosed;
}

export function ClientHelp() {
  const searchParams = useSearchParams();
  const requests = api.clientApp.requests.listMine.useQuery();
  const complaints = api.clientApp.complaints.listMine.useQuery();
  const utils = api.useUtils();

  const [requestId, setRequestId] = useState(searchParams.get("requestId") ?? "");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const create = api.clientApp.complaints.create.useMutation({
    onSuccess: () => {
      toast.success(c.help.success);
      setSubject("");
      setDescription("");
      setError(null);
      void utils.clientApp.complaints.listMine.invalidate();
    },
    onError: (mutationError) => {
      setError(mutationError.message || c.help.error);
      toast.error(mutationError.message || c.help.error);
    },
  });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (subject.trim().length < 3 || description.trim().length < 10) {
      setError(c.newRequest.requiredError);
      return;
    }
    create.mutate({
      requestId: requestId || undefined,
      subject,
      description,
    });
  }

  return (
    <div className="px-4 pb-6 pt-5">
      <h1 className="text-2xl font-bold tracking-tight text-ink">{c.help.title}</h1>
      <p className="mt-1 text-sm text-muted">{c.help.subtitle}</p>

      <section className="mt-5 rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-base font-bold text-ink">{c.help.formTitle}</h2>
        <form onSubmit={submit} className="mt-3 grid gap-4">
          <Field label={c.help.request} htmlFor="complaint-request">
            <select
              id="complaint-request"
              value={requestId}
              onChange={(event) => setRequestId(event.target.value)}
              className={inputClass}
              disabled={requests.isLoading}
            >
              <option value="">{c.help.noRequest}</option>
              {(requests.data ?? []).map((request) => (
                <option key={request.id} value={request.id}>
                  {request.reference} —{" "}
                  {(
                    (request.addressSnapshot ?? {}) as { city?: string | null }
                  ).city ?? ""}
                </option>
              ))}
            </select>
          </Field>
          <Field label={c.help.subject} htmlFor="complaint-subject">
            <input
              id="complaint-subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className={inputClass}
              maxLength={200}
            />
          </Field>
          <Field label={c.help.description} htmlFor="complaint-description">
            <textarea
              id="complaint-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className={`${inputClass} min-h-28`}
              maxLength={4000}
            />
          </Field>
          {error ? (
            <p
              role="alert"
              className="rounded-md bg-[var(--wc-crit-bg)] px-3 py-2 text-sm font-medium text-[var(--wc-crit-text)]"
            >
              {error}
            </p>
          ) : null}
          <Button type="submit" size="lg" disabled={create.isPending}>
            {create.isPending ? c.common.sending : c.help.submit}
          </Button>
        </form>
      </section>

      <section className="mt-6" aria-labelledby="complaints-title">
        <h2 id="complaints-title" className="text-base font-bold text-ink">
          {c.help.listTitle}
        </h2>
        {complaints.isLoading ? (
          <LoadingState />
        ) : complaints.error ? (
          <ErrorState
            message={complaints.error.message}
            onRetry={() => void complaints.refetch()}
          />
        ) : (complaints.data ?? []).length === 0 ? (
          <p className="mt-2 rounded-xl border border-dashed border-line bg-surface px-4 py-4 text-sm text-muted">
            {c.help.empty}
          </p>
        ) : (
          <ul className="mt-2 grid gap-2">
            {(complaints.data ?? []).map((complaint) => (
              <li
                key={complaint.id}
                className="rounded-xl border border-line bg-surface p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-ink">
                    {complaint.subject}
                  </p>
                  <Badge tone={STATUS_TONE[complaint.status] ?? "neutral"}>
                    {complaintStatusLabel(complaint.status)}
                  </Badge>
                </div>
                <p className="mt-2 line-clamp-3 text-sm text-muted">
                  {complaint.description}
                </p>
                <p className="mt-2 text-xs text-muted">
                  {c.help.created} {formatDate(complaint.createdAt)}
                </p>
                {complaint.requestId ? (
                  <Link
                    href={`/espace-client/demandes/${complaint.requestId}`}
                    className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-accent"
                  >
                    {c.detail.title}
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
