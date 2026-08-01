import { notFound } from "next/navigation";
import Image from "next/image";
import sql from "@/lib/db";
import { ROLE_LABEL } from "@/app/admin/(protected)/teams/constants";
import { ContractPrintButton } from "./print-button";
import { ContractSigning } from "../contract-signing";
import { SignatureVerify } from "../signature-verify";

type MemberRow = {
  id: number;
  name: string;
  email: string;
  role: string;
  rate: number;
};

type SignatureRow = {
  photo_data: string | null;
  fingerprint_data: string | null;
  signed_at: string;
};

const TERMS = [
  "The Contractor agrees to perform the services listed in the scope of work with professional skill and care.",
  "This agreement starts on the date of signing and continues until the agreed work is completed or the agreement is ended in writing.",
  "Rexalab will pay the Contractor the agreed rate for services rendered, payable on the schedule stated in the invoice.",
  "The Contractor shall keep all confidential information of Rexalab and its clients private, both during and after this agreement.",
  "All work, code, designs and documents produced under this agreement are the property of Rexalab Technologies Ltd.",
  "Either party may end this agreement with written notice. Payment will be made for work completed up to that date.",
];

export default async function ContractPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const rows = await sql<MemberRow[]>`
    SELECT id, name, email, role, rate
    FROM team_members
    WHERE id = ${Number(id)}
  `;
  const member = rows[0];
  if (!member) notFound();

  const signatureRows = await sql<SignatureRow[]>`
    SELECT photo_data, fingerprint_data, signed_at
    FROM contract_signatures
    WHERE team_member_id = ${Number(id)}
    LIMIT 1
  `;
  const signature = signatureRows[0];
  const signed = Boolean(signature);

  const issuedAt = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex min-h-screen flex-col items-center bg-gray-50 p-4 print:bg-white print:p-0">
      <div className="mb-4 flex w-full max-w-2xl justify-end print:hidden">
        <ContractPrintButton />
      </div>

      <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-lg print:shadow-none">
        <div className="h-2" style={{ background: "#0F766E" }} />

        <div className="p-6 sm:p-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image
                src="/brand/logo.png"
                alt="Rexalab"
                width={32}
                height={32}
                className="h-8 w-8"
              />
              <span className="text-sm font-bold" style={{ color: "#0F766E" }}>
                Rexalab
              </span>
            </div>
            <div className="text-right text-xs text-gray-500">
              <p className="font-semibold text-gray-700">Contract #{member.id}</p>
              <p>Issued {issuedAt}</p>
            </div>
          </div>

          <div className="my-6 border-t border-dashed" style={{ borderColor: "#0F766E20" }} />

          <div className="text-center">
            <p className="text-xs uppercase tracking-wider text-gray-500">
              Independent Contractor Agreement
            </p>
            <h1 className="mt-2 text-xl font-bold text-gray-900">
              Work Contract
            </h1>
          </div>

          <div className="mt-6 rounded-xl bg-gray-50 p-4 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Contractor
            </p>
            <p className="mt-1 font-medium text-gray-900">{member.name}</p>
            <p className="text-gray-600">{member.email}</p>
            <p className="text-gray-600">
              Role: {ROLE_LABEL[member.role] ?? member.role}
            </p>
            <p className="text-gray-600">
              Rate: ${Number(member.rate).toLocaleString()} / month
            </p>
          </div>

          <div className="mt-6 text-sm leading-relaxed text-gray-700">
            <p className="mb-4">
              This agreement is between <strong>Rexalab Technologies Ltd</strong>{" "}
              (Mbeya, Tanzania) and{" "}
              <strong>
                {member.name} ({ROLE_LABEL[member.role] ?? member.role})
              </strong>
              . By signing below, both parties agree to the terms that follow.
            </p>

            <ul className="list-disc space-y-2 pl-5">
              {TERMS.map((term, i) => (
                <li key={i}>{term}</li>
              ))}
            </ul>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-500">
                Contractor signature
              </p>
              {signed ? (
                <div className="mt-3 flex items-end gap-3">
                  {signature!.photo_data && (
                    <img
                      src={signature!.photo_data}
                      alt={`${member.name} photo`}
                      className="h-20 w-20 rounded-lg border border-gray-200 object-cover"
                    />
                  )}
                  {signature!.fingerprint_data && (
                    <img
                      src={signature!.fingerprint_data}
                      alt="Fingerprint"
                      className="h-20 w-20 rounded-lg border border-gray-200 bg-white object-cover"
                    />
                  )}
                </div>
              ) : null}
              <div
                className={`mt-3 border-t border-gray-300 pt-1 text-sm ${
                  signed ? "text-gray-900" : "text-gray-400"
                }`}
              >
                {signed ? (
                  <>
                    {member.name}
                    <span className="mt-0.5 block text-[11px] text-gray-400">
                      Signed{" "}
                      {new Date(signature!.signed_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </>
                ) : (
                  member.name
                )}
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-500">
                Rexalab signature
              </p>
              <div className="mt-6 border-t border-gray-300 pt-1 text-sm text-gray-400">
                Rexalab Technologies Ltd
              </div>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-gray-400">
            Rexalab Technologies Ltd · Mbeya, Tanzania
            <br />
            +255 713 150 407 · rexalab.com
          </div>
        </div>
      </div>

      <div className="mt-6 flex w-full max-w-2xl flex-col gap-6 print:hidden">
        <ContractSigning
          teamMemberId={member.id}
          name={member.name}
          memberEmail={member.email}
        />
        <SignatureVerify
          teamMemberId={member.id}
          signed={signed}
          fingerprintImage={signature?.fingerprint_data ?? undefined}
        />
      </div>
    </div>
  );
}
