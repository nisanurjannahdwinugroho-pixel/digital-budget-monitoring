"use client";

import { useActionState, useEffect, useRef } from "react";
import { createAnggaran } from "./actions";
import { SubmitButton } from "@/components/submit-button";
import { EventSelect } from "@/components/event-select";
import { Notice, inputClass, labelClass } from "@/components/ui";
import type { Acara, ActionState } from "@/lib/types";

export function AnggaranForm({ acara, today }: { acara: Acara[]; today: string }) {
  const [state, formAction] = useActionState<ActionState, FormData>(createAnggaran, null);
  const formRef = useRef<HTMLFormElement>(null);

  // Kosongkan form setelah berhasil disimpan.
  useEffect(() => {
    if (state?.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="tanggal" className={labelClass}>
          Tanggal
        </label>
        <input id="tanggal" name="tanggal" type="date" required defaultValue={today} className={inputClass} />
      </div>

      <div>
        <label htmlFor="jumlah" className={labelClass}>
          Jumlah (Rp)
        </label>
        <input
          id="jumlah"
          name="jumlah"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          required
          placeholder="500000"
          className={inputClass}
        />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="keterangan" className={labelClass}>
          Keterangan sumber dana
        </label>
        <input
          id="keterangan"
          name="keterangan"
          type="text"
          required
          maxLength={200}
          placeholder="Mis. Iuran kas semester ganjil / Sponsor dari PT ..."
          className={inputClass}
        />
      </div>

      <div className="sm:col-span-2">
        <EventSelect acara={acara} />
        <p className="mt-1 text-xs text-slate-500">
          Pilih acara jika dana ini khusus untuk kegiatan tertentu. Kosongkan untuk kas umum.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-h-[2.5rem] flex-1">
          {state?.error && <Notice kind="error">{state.error}</Notice>}
          {state?.success && <Notice kind="success">{state.success}</Notice>}
        </div>
        <SubmitButton>Tambah anggaran</SubmitButton>
      </div>
    </form>
  );
}
