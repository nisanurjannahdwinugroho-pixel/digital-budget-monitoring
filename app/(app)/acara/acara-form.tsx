"use client";

import { useActionState, useEffect, useRef } from "react";
import { createAcara, deleteAcara } from "./actions";
import { SubmitButton } from "@/components/submit-button";
import { Notice, inputClass, labelClass } from "@/components/ui";
import type { ActionState } from "@/lib/types";

export function AcaraForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(createAcara, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="nama" className={labelClass}>
          Nama acara
        </label>
        <input id="nama" name="nama" type="text" required maxLength={150} placeholder="Mis. Seminar Nasional 2026" className={inputClass} />
      </div>

      <div>
        <label htmlFor="tanggal" className={labelClass}>
          Tanggal pelaksanaan
        </label>
        <input id="tanggal" name="tanggal" type="date" className={inputClass} />
      </div>

      <div>
        <label htmlFor="deskripsi" className={labelClass}>
          Deskripsi <span className="font-normal text-slate-400">(opsional)</span>
        </label>
        <input id="deskripsi" name="deskripsi" type="text" maxLength={300} className={inputClass} />
      </div>

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-h-[2.5rem] flex-1">
          {state?.error && <Notice kind="error">{state.error}</Notice>}
          {state?.success && <Notice kind="success">{state.success}</Notice>}
        </div>
        <SubmitButton>Tambah acara</SubmitButton>
      </div>
    </form>
  );
}

/** Tombol hapus acara. Menampilkan error (mis. acara masih punya transaksi). */
export function AcaraDelete({ id, nama }: { id: string; nama: string }) {
  const [state, formAction] = useActionState<ActionState, FormData>(
    deleteAcara.bind(null, id),
    null,
  );

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!window.confirm(`Hapus acara "${nama}"?`)) e.preventDefault();
      }}
      className="inline"
    >
      <button type="submit" className="text-sm font-medium text-rose-600 hover:text-rose-500">
        Hapus
      </button>
      {state?.error && <p className="mt-1 max-w-xs text-xs text-rose-600">{state.error}</p>}
    </form>
  );
}
