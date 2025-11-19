'use client';

import { useState } from "react";
import type { SessionUser } from "@/lib/session";

const apiBase =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type Props = {
  initialProfile: SessionUser & { bio?: string };
  token: string;
};

export default function ProfilePanel({ initialProfile, token }: Props) {
  const [profile, setProfile] = useState(initialProfile);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch(`${apiBase}/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profile.name,
          title: profile.title,
          team: profile.team,
          bio: profile.bio,
        }),
      });
      if (!response.ok) throw new Error("Unable to save profile");
      const nextProfile = await response.json();
      setProfile(nextProfile);
      setMessage("Profile updated");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unexpected error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <label className="text-sm font-medium">
          Full name
          <input
            value={profile.name}
            onChange={(event) =>
              setProfile((prev) => ({ ...prev, name: event.target.value }))
            }
            className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
          />
        </label>
        <label className="text-sm font-medium">
          Email
          <input
            value={profile.email}
            disabled
            className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2 text-muted"
          />
        </label>
        <label className="text-sm font-medium">
          Title
          <input
            value={profile.title || ""}
            onChange={(event) =>
              setProfile((prev) => ({ ...prev, title: event.target.value }))
            }
            className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
          />
        </label>
        <label className="text-sm font-medium">
          Team
          <input
            value={profile.team || ""}
            onChange={(event) =>
              setProfile((prev) => ({ ...prev, team: event.target.value }))
            }
            className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
          />
        </label>
      </div>
      <label className="text-sm font-medium">
        Bio
        <textarea
          value={profile.bio || ""}
          onChange={(event) =>
            setProfile((prev) => ({ ...prev, bio: event.target.value }))
          }
          rows={4}
          className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
        />
      </label>
      {message && (
        <p className="text-sm font-medium text-blue-600" role="status">
          {message}
        </p>
      )}
      <button
        type="submit"
        disabled={saving}
        className="rounded-2xl bg-blue-600 px-4 py-2 text-white"
      >
        {saving ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}

