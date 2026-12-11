"use client";

import { useFormStatus } from "react-dom";

/** Tombol hapus dengan konfirmasi. Dipakai di dalam <form action={...}>. */
export function DeleteButton({ message = "Yakin ingin menghapus data ini?" }: { message?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      className="text-sm font-medium text-rose-600 hover:text-rose-500 disabled:opacity-50"
    >
      {pending ? "Menghapus..." : "Hapus"}
    </button>
  );
}
