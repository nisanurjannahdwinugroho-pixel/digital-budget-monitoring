"use client";

import { useActionState, useEffect, useRef } from "react";
import { SubmitButton } from "@/components/submit-button";
import { EventSelect } from "@/components/event-select";
import { Notice, inputClass, labelClass } from "@/components/ui";
import { KATEGORI, type ActionState, type Acara } from "@/lib/types";

type Defaults = {
  tanggal: string;
  keterangan: string;
  kategori: string;
  nominal: number;
  event_id: string | null;
};

type Props = {
  /** Server Action. Untuk edit, sudah di-bind dengan id transaksi. */
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  acara: Acara[];
  today: string;
  defaults?: Defaults;
  submitLabel: string;
  /** Jika true, form dikosongkan setelah sukses (mode tambah). */
  resetOnSuccess?: boolean;
  onCancelHref?: string;
};

export function TransaksiForm({ action, acara, today, defaults, submitLabel, resetOnSuccess = false, onCancelHref }: Props) {
  const [state, formAction] = useActionState<ActionState, FormData>(action, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (resetOnSuccess && state?.success) formRef.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form ref={formRef} action={formAction} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="tanggal" className={labelClass}>
          Tanggal
        </label>
        <input id="tanggal" name="tanggal" type="date" required defaultValue={defaults?.tanggal ?? today} className={inputClass} />
      </div>

      <div>
        <label htmlFor="kategori" className={labelClass}>
          Kategori
        </label>
        <select id="kategori" name="kategori" required defaultValue={defaults?.kategori ?? ""} className={inputClass}>
          <option value="" disabled>
            Pilih kategori
          </option>
          {KATEGORI.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="keterangan" className={labelClass}>
          Keterangan
        </label>
        <input
          id="keterangan"
          name="keterangan"
          type="text"
          required
          maxLength={200}
          defaultValue={defaults?.keterangan ?? ""}
          placeholder="Mis. Konsumsi peserta seminar nasional"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="nominal" className={labelClass}>
          Nominal (Rp)
        </label>
        <input
          id="nominal"
          name="nominal"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          required
          defaultValue={defaults?.nominal ?? ""}
          placeholder="150000"
          className={inputClass}
        />
      </div>

      <EventSelect acara={acara} defaultValue={defaults?.event_id ?? null} />

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-h-[2.5rem] flex-1">
          {state?.error && <Notice kind="error">{state.error}</Notice>}
          {state?.success && <Notice kind="success">{state.success}</Notice>}
        </div>
        <div className="flex gap-2">
          {onCancelHref && (
            <a
              href={onCancelHref}
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </a>
          )}
          <SubmitButton>{submitLabel}</SubmitButton>
        </div>
      </div>
    </form>
  );
}
