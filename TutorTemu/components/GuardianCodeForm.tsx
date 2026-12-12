"use client";

import { useActionState } from "react";
import { createGuardianCodeAction, type GuardianCodeActionState } from "@/lib/actions";

export default function GuardianCodeForm() {
  const [state, formAction, pending] = useActionState<GuardianCodeActionState, FormData>(
    createGuardianCodeAction,
    {},
  );

  return (
    <div>
      <form action={formAction}>
        <button className="button button-small" disabled={pending}>
          {pending ? "Membuat kode..." : "Buat kode undangan"}
        </button>
      </form>
      {state.error && <p className="alert">{state.error}</p>}
      {state.code && (
        <div className="alert success" role="status" aria-live="polite">
          <strong>Kode tautan orang tua: {state.code}</strong>
          <p>
            Bagikan kode ini kepada orang tua. Kode berlaku 24 jam, hanya dapat
            digunakan sekali, dan tidak dimasukkan ke alamat halaman.
          </p>
        </div>
      )}
    </div>
  );
}