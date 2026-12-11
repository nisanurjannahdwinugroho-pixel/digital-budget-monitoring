import { inputClass, labelClass } from "@/components/ui";
import type { Acara } from "@/lib/types";

/** Dropdown pilihan acara. Kosong = kas umum. */
export function EventSelect({
  acara,
  defaultValue,
  name = "event_id",
}: {
  acara: Pick<Acara, "id" | "nama">[];
  defaultValue?: string | null;
  name?: string;
}) {
  return (
    <div>
      <label htmlFor={`${name}-select`} className={labelClass}>
        Acara
      </label>
      <select
        id={`${name}-select`}
        name={name}
        defaultValue={defaultValue ?? ""}
        className={inputClass}
      >
        <option value="">Kas umum (tanpa acara)</option>
        {acara.map((a) => (
          <option key={a.id} value={a.id}>
            {a.nama}
          </option>
        ))}
      </select>
    </div>
  );
}
