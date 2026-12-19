"use client";
export default function LogoutButton() {
  return (
    <button
      className="btn ghost small"
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        location.href = "/admin/login";
      }}
    >
      Sortir
    </button>
  );
}
