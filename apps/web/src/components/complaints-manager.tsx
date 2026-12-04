"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_CATEGORY_LABELS,
  COMPLAINT_PRIORITIES,
  COMPLAINT_PRIORITY_LABELS,
  COMPLAINT_STATUSES,
  COMPLAINT_STATUS_LABELS,
  type ComplaintCategory,
  type ComplaintPriority,
  type ComplaintStatus,
} from "@wasteconnect/contracts";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";
import {
  ErrorState,
  LoadingState,
  formatDateTime,
} from "@/components/client-app/client-ui";
import { inputClass } from "@/components/ui/field";

const c = fr.complaintsAdmin;

export function ComplaintsManager() {
  const utils = api.useUtils();
  const complaints = api.complaints.list.useQuery();
  const me = api.auth.me.useQuery();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | ComplaintStatus>("all");
  const [priority, setPriority] = useState<"all" | ComplaintPriority>("all");
  const [resolutionFor, setResolutionFor] = useState<string | null>(null);
  const [reopenFor, setReopenFor] = useState<string | null>(null);
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const [resolution, setResolution] = useState("");
  const [reason, setReason] = useState("");
  const [noteBody, setNoteBody] = useState("");

  function invalidate() {
    void utils.complaints.list.invalidate();
  }

  const assign = api.complaints.assign.useMutation({
    onSuccess: () => {
      toast.success(c.assignedToast);
      invalidate();
    },
    onError: (error) => toast.error(error.message || c.actionError),
  });
  const changePriority = api.complaints.setPriority.useMutation({
    onSuccess: () => {
      toast.success(c.priorityToast);
      invalidate();
    },
    onError: (error) => toast.error(error.message || c.actionError),
  });
  const changeCategory = api.complaints.setCategory.useMutation({
    onSuccess: () => {
      toast.success(c.categoryToast);
      invalidate();
    },
    onError: (error) => toast.error(error.message || c.actionError),
  });
  const addNote = api.complaints.addNote.useMutation({
    onSuccess: () => {
      toast.success(c.noteToast);
      setNoteFor(null);
      setNoteBody("");
      invalidate();
    },
    onError: (error) => toast.error(error.message || c.actionError),
  });
  const transition = api.complaints.transition.useMutation({
    onSuccess: () => {
      toast.success(c.statusToast);
      setResolutionFor(null);
      setReopenFor(null);
      setResolution("");
      setReason("");
      invalidate();
    },
    onError: (error) => toast.error(error.message || c.actionError),
  });

  const canWrite =
    me.data?.permissions.includes("complaints.write") ?? false;
  const currentUserId = me.data?.user.id;

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (complaints.data ?? []).filter((row) => {
      if (status !== "all" && row.status !== status) return false;
      if (priority !== "all" && row.priority !== priority) return false;
      if (!query) return true;
      return (
        row.subject.toLowerCase().includes(query) ||
        (row.clientName ?? "").toLowerCase().includes(query) ||
        (row.reference ?? "").toLowerCase().includes(query)
      );
    });
  }, [complaints.data, priority, search, status]);

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-bold text-ink">{c.title}</h1>
        <p className="mt-1 text-sm text-muted">{c.subtitle}</p>
      </header>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <label className="flex flex-col gap-1 text-xs font-medium text-muted md:col-span-2">
          {c.search}
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label={c.search}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          {c.statusFilter}
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as "all" | ComplaintStatus)
            }
            className={inputClass}
          >
            <option value="all">{c.all}</option>
            {COMPLAINT_STATUSES.map((value) => (
              <option key={value} value={value}>
                {COMPLAINT_STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          {c.priorityFilter}
          <select
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as "all" | ComplaintPriority)
            }
            className={inputClass}
          >
            <option value="all">{c.all}</option>
            {COMPLAINT_PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {COMPLAINT_PRIORITY_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {complaints.isLoading ? (
        <LoadingState />
      ) : complaints.error ? (
        <ErrorState
          message={complaints.error.message || c.error}
          onRetry={() => void complaints.refetch()}
        />
      ) : rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-surface px-4 py-6 text-sm text-muted">
          {c.empty}
        </p>
      ) : (
        <div className="grid gap-3" aria-label={c.aria}>
          {rows.map((complaint) => {
            const statusLabel =
              COMPLAINT_STATUS_LABELS[
                complaint.status as ComplaintStatus
              ] ?? complaint.status;
            const priorityLabel =
              COMPLAINT_PRIORITY_LABELS[
                complaint.priority as ComplaintPriority
              ] ?? complaint.priority;
            const categoryLabel =
              COMPLAINT_CATEGORY_LABELS[
                complaint.category as ComplaintCategory
              ] ?? complaint.category;
            const notes = Array.isArray(complaint.notes)
              ? complaint.notes
              : [];
            const canTake =
              canWrite &&
              currentUserId &&
              ["open", "qualification"].includes(complaint.status);
            return (
              <article
                key={complaint.id}
                className="rounded-xl border border-line bg-surface p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-ink">
                      {complaint.subject}
                    </h2>
                    <p className="mt-0.5 text-xs text-muted">
                      {complaint.clientName ?? "—"}
                      {complaint.reference
                        ? ` · ${complaint.reference}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-[var(--wc-surface-2)] px-3 py-1 text-xs font-medium text-muted">
                      {statusLabel}
                    </span>
                    <span className="rounded-full bg-[var(--wc-surface-2)] px-3 py-1 text-xs font-medium text-muted">
                      {priorityLabel}
                    </span>
                    <span className="rounded-full bg-[var(--wc-surface-2)] px-3 py-1 text-xs font-medium text-muted">
                      {categoryLabel}
                    </span>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink">
                  {complaint.description}
                </p>

                <dl className="mt-3 grid gap-2 text-xs text-muted sm:grid-cols-3">
                  <div>
                    <dt>{c.assigned}</dt>
                    <dd className="font-medium text-ink">
                      {complaint.assignedName ?? c.unassigned}
                    </dd>
                  </div>
                  <div>
                    <dt>{c.createdAt}</dt>
                    <dd>{formatDateTime(complaint.createdAt)}</dd>
                  </div>
                  <div>
                    <dt>{c.createdBy}</dt>
                    <dd>{complaint.createdByName ?? "—"}</dd>
                  </div>
                </dl>

                {complaint.resolution ? (
                  <div className="mt-3 rounded-md bg-[var(--wc-surface-2)] p-3 text-sm">
                    <p className="text-xs font-medium text-muted">
                      {c.resolution}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-ink">
                      {complaint.resolution}
                    </p>
                  </div>
                ) : null}

                <div className="mt-4 border-t border-line pt-3">
                  <h3 className="text-sm font-semibold text-ink">{c.notes}</h3>
                  {notes.length === 0 ? (
                    <p className="mt-1 text-xs text-muted">{c.noNotes}</p>
                  ) : (
                    <ul className="mt-2 grid gap-2">
                      {notes.map((note, index) => (
                        <li
                          key={`${note.createdAt}-${index}`}
                          className="rounded-md bg-[var(--wc-surface-2)] p-2 text-xs"
                        >
                          <p className="font-medium text-ink">
                            {note.authorName} · {formatDateTime(note.createdAt)}
                          </p>
                          <p className="mt-1 whitespace-pre-line text-ink">
                            {note.body}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                  {canWrite ? (
                    noteFor === complaint.id ? (
                      <div className="mt-2 flex flex-col gap-2">
                        <textarea
                          value={noteBody}
                          onChange={(event) => setNoteBody(event.target.value)}
                          placeholder={c.notePlaceholder}
                          className={`${inputClass} min-h-20`}
                        />
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="min-h-11 rounded-md bg-accent px-4 text-sm font-semibold text-white disabled:opacity-60"
                            disabled={addNote.isPending || !noteBody.trim()}
                            onClick={() =>
                              addNote.mutate({
                                id: complaint.id,
                                body: noteBody,
                              })
                            }
                          >
                            {c.confirmNote}
                          </button>
                          <button
                            type="button"
                            className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink"
                            onClick={() => setNoteFor(null)}
                          >
                            {c.cancel}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="mt-2 min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink"
                        onClick={() => {
                          setNoteFor(complaint.id);
                          setNoteBody("");
                        }}
                      >
                        {c.addNote}
                      </button>
                    )
                  ) : null}
                </div>

                {canWrite ? (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-2 text-xs text-muted">
                      {c.priority}
                      <select
                        value={complaint.priority}
                        onChange={(event) =>
                          changePriority.mutate({
                            id: complaint.id,
                            priority: event.target.value as ComplaintPriority,
                          })
                        }
                        className={`${inputClass} min-h-11 w-auto`}
                        disabled={changePriority.isPending}
                      >
                        {COMPLAINT_PRIORITIES.map((value) => (
                          <option key={value} value={value}>
                            {COMPLAINT_PRIORITY_LABELS[value]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-muted">
                      {c.category}
                      <select
                        value={complaint.category}
                        onChange={(event) =>
                          changeCategory.mutate({
                            id: complaint.id,
                            category: event.target.value as ComplaintCategory,
                          })
                        }
                        className={`${inputClass} min-h-11 w-auto`}
                        disabled={changeCategory.isPending}
                      >
                        {COMPLAINT_CATEGORIES.map((value) => (
                          <option key={value} value={value}>
                            {COMPLAINT_CATEGORY_LABELS[value]}
                          </option>
                        ))}
                      </select>
                    </label>

                    {canTake ? (
                      <button
                        type="button"
                        className="min-h-11 rounded-md bg-accent px-4 text-sm font-semibold text-white"
                        onClick={() =>
                          assign.mutate({
                            id: complaint.id,
                            assignedTo: currentUserId!,
                          })
                        }
                        disabled={assign.isPending}
                      >
                        {c.take}
                      </button>
                    ) : null}

                    {["assigned", "in_progress", "waiting_info"].includes(
                      complaint.status,
                    ) ? (
                      <button
                        type="button"
                        className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink"
                        onClick={() =>
                          transition.mutate({
                            id: complaint.id,
                            to:
                              complaint.status === "assigned"
                                ? "in_progress"
                                : complaint.status === "waiting_info"
                                  ? "in_progress"
                                  : "waiting_info",
                          })
                        }
                        disabled={transition.isPending}
                      >
                        {complaint.status === "waiting_info"
                          ? c.resume
                          : complaint.status === "assigned"
                            ? c.start
                            : c.wait}
                      </button>
                    ) : null}

                    {["in_progress", "waiting_info"].includes(
                      complaint.status,
                    ) ? (
                      resolutionFor === complaint.id ? (
                        <div className="flex w-full flex-col gap-2 rounded-md border border-line p-3">
                          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                            {c.resolution}
                            <textarea
                              value={resolution}
                              onChange={(event) =>
                                setResolution(event.target.value)
                              }
                              className={`${inputClass} min-h-20`}
                            />
                          </label>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              className="min-h-11 rounded-md bg-accent px-4 text-sm font-semibold text-white disabled:opacity-60"
                              disabled={
                                transition.isPending || !resolution.trim()
                              }
                              onClick={() =>
                                transition.mutate({
                                  id: complaint.id,
                                  to: "resolved",
                                  resolution,
                                })
                              }
                            >
                              {c.confirmResolve}
                            </button>
                            <button
                              type="button"
                              className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink"
                              onClick={() => setResolutionFor(null)}
                            >
                              {c.cancel}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink"
                          onClick={() => {
                            setResolutionFor(complaint.id);
                            setResolution("");
                          }}
                        >
                          {c.resolve}
                        </button>
                      )
                    ) : null}

                    {complaint.status === "resolved" ? (
                      <>
                        <button
                          type="button"
                          className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink"
                          onClick={() =>
                            transition.mutate({
                              id: complaint.id,
                              to: "closed",
                            })
                          }
                          disabled={transition.isPending}
                        >
                          {c.close}
                        </button>
                        <button
                          type="button"
                          className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink"
                          onClick={() =>
                            transition.mutate({
                              id: complaint.id,
                              to: "in_progress",
                            })
                          }
                          disabled={transition.isPending}
                        >
                          {c.resume}
                        </button>
                      </>
                    ) : null}

                    {complaint.status === "closed" ? (
                      reopenFor === complaint.id ? (
                        <div className="flex w-full flex-col gap-2 rounded-md border border-line p-3">
                          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                            {c.reopenReason}
                            <textarea
                              value={reason}
                              onChange={(event) => setReason(event.target.value)}
                              className={`${inputClass} min-h-20`}
                            />
                          </label>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              className="min-h-11 rounded-md bg-accent px-4 text-sm font-semibold text-white disabled:opacity-60"
                              disabled={transition.isPending || !reason.trim()}
                              onClick={() =>
                                transition.mutate({
                                  id: complaint.id,
                                  to: "open",
                                  reason,
                                })
                              }
                            >
                              {c.confirmReopen}
                            </button>
                            <button
                              type="button"
                              className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink"
                              onClick={() => setReopenFor(null)}
                            >
                              {c.cancel}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink"
                          onClick={() => {
                            setReopenFor(complaint.id);
                            setReason("");
                          }}
                        >
                          {c.reopen}
                        </button>
                      )
                    ) : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
