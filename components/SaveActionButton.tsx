"use client";

import { useState } from "react";

type SaveActionButtonProps =
  | {
      kind: "college";
      collegeId: string | number;
      label?: string;
      className?: string;
    }
  | {
      kind: "comparison";
      leftCollegeId: string | number;
      rightCollegeId: string | number;
      label?: string;
      className?: string;
    };

export function SaveActionButton(props: SaveActionButtonProps) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [message, setMessage] = useState("");

  const canSave =
    props.kind === "college"
      ? Boolean(props.collegeId)
      : Boolean(props.leftCollegeId && props.rightCollegeId && props.leftCollegeId !== props.rightCollegeId);

  async function handleSave() {
    setStatus("saving");
    setMessage("");

    const response = await fetch(
      props.kind === "college" ? "/api/saved-colleges" : "/api/saved-comparisons",
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body:
          props.kind === "college"
            ? JSON.stringify({ collegeId: props.collegeId })
            : JSON.stringify({
                leftCollegeId: props.leftCollegeId,
                rightCollegeId: props.rightCollegeId,
              }),
      }
    );

    const data = (await response.json()) as { error?: string };

    if (!response.ok) {
      setStatus("idle");
      setMessage(data.error ?? "Sign in to save.");
      return;
    }

    setStatus("saved");
    setMessage("Saved");
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleSave}
        disabled={status === "saving" || !canSave}
        className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
          props.className ??
          "bg-blue-600 text-white hover:bg-blue-700 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/20"
        } ${status === "saving" || !canSave ? "opacity-70" : ""}`}
      >
        {status === "saving" ? "Saving..." : props.label ?? "Save"}
      </button>
      {message ? (
        <span className="text-xs font-medium text-slate-500">{message}</span>
      ) : null}
    </div>
  );
}
