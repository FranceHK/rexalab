"use client";

import { useActionState, useState } from "react";
import { ShieldCheck, XCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/bos/button";
import { FingerprintSensor } from "./fingerprint-sensor";
import { verifySignature } from "./actions";

export function SignatureVerify({
  teamMemberId,
  signed,
  fingerprintImage,
}: {
  teamMemberId: number;
  signed: boolean;
  fingerprintImage?: string;
}) {
  const [fingerprint, setFingerprint] = useState<{ dataUrl: string; hash: string } | null>(null);
  const [state, action, pending] = useActionState(verifySignature, undefined);

  if (!signed) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm">
        <p className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[var(--bos-text-2)]" />
          This contract has not been signed yet.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-[#0F766E]" />
        <h2 className="text-lg font-semibold text-gray-900">
          Verify the signature
        </h2>
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-6 sm:grid-cols-2">
        <div className="rounded-xl bg-gray-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Stored fingerprint
          </p>
          {fingerprintImage ? (
            <img
              src={fingerprintImage}
              alt="Stored fingerprint"
              className="mt-3 h-40 w-40 rounded-xl border border-[var(--bos-border)] bg-white object-cover"
            />
          ) : (
            <p className="mt-3 text-sm text-gray-400">No fingerprint stored.</p>
          )}
        </div>

        <form action={action} className="flex flex-col items-center gap-4">
          <input type="hidden" name="team_member_id" value={teamMemberId} />
          <input type="hidden" name="fingerprint_hash" value={fingerprint?.hash ?? ""} />

          <FingerprintSensor
            onCapture={(dataUrl, hash) => setFingerprint({ dataUrl, hash })}
          />

          {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
          {state?.matched === true && (
            <p className="flex items-center gap-2 text-sm font-medium text-green-600">
              <CheckCircle2 className="h-4 w-4" />
              Signed by the contractor themselves.
            </p>
          )}
          {state?.matched === false && (
            <p className="flex items-center gap-2 text-sm font-medium text-red-600">
              <XCircle className="h-4 w-4" />
              No match — this fingerprint does not match the signed one.
            </p>
          )}

          <Button type="submit" disabled={pending || !fingerprint}>
            {pending ? "Checking…" : "Verify fingerprint"}
          </Button>
        </form>
      </div>
    </div>
  );
}
