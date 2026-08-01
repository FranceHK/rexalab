"use client";

import { useActionState, useState } from "react";
import { Camera, PenLine, UserPlus, CheckCircle2, Fingerprint } from "lucide-react";
import { Button } from "@/components/bos/button";
import { Input, Label } from "@/components/bos/input";
import { FingerprintSensor } from "./fingerprint-sensor";
import { signContract, registerAfterContract } from "./actions";

async function resizeImage(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = dataUrl;
  });

  const MAX = 480;
  const scale = Math.min(1, MAX / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

export function ContractSigning({
  teamMemberId,
  name,
  memberEmail,
}: {
  teamMemberId: number;
  name: string;
  memberEmail: string;
}) {
  const [photo, setPhoto] = useState("");
  const [fingerprint, setFingerprint] = useState<{ dataUrl: string; hash: string } | null>(null);

  const [signState, signAction, signPending] = useActionState(signContract, undefined);
  const [registerState, registerAction, registerPending] = useActionState(
    registerAfterContract,
    undefined
  );

  const signed = Boolean(signState?.ok);

  const handlePhoto = async (file: File | undefined) => {
    if (!file) return;
    const resized = await resizeImage(file);
    setPhoto(resized);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
      <div className="flex items-center gap-2">
        <PenLine className="h-5 w-5 text-[#0F766E]" />
        <h2 className="text-lg font-semibold text-gray-900">
          {signed ? "Registration" : "Sign the contract"}
        </h2>
      </div>

      {!signed ? (
        <form action={signAction} className="mt-6 flex flex-col gap-6">
          <input type="hidden" name="team_member_id" value={teamMemberId} />
          <input type="hidden" name="photo_data" value={photo} />
          <input type="hidden" name="fingerprint_data" value={fingerprint?.dataUrl ?? ""} />
          <input type="hidden" name="fingerprint_hash" value={fingerprint?.hash ?? ""} />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <div className="flex items-center gap-1.5">
                <Camera className="h-4 w-4 text-[#0F766E]" />
                <h3 className="text-sm font-semibold text-gray-800">
                  Weka picha yako
                </h3>
              </div>
              <label className="mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--bos-border)] bg-gray-50 p-6 text-center transition-colors hover:border-[#0F766E]">
                {photo ? (
                  <img
                    src={photo}
                    alt="Your photo"
                    className="h-36 w-36 rounded-xl object-cover"
                  />
                ) : (
                  <>
                    <Camera className="h-8 w-8 text-[var(--bos-text-2)]" />
                    <span className="text-xs text-[var(--bos-text-2)]">
                      Chagua picha yako (passport size)
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handlePhoto(e.target.files?.[0])}
                />
              </label>
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <Fingerprint className="h-4 w-4 text-[#0F766E]" />
                <h3 className="text-sm font-semibold text-gray-800">
                  Fingerprint
                </h3>
              </div>
              <div className="mt-3">
                <FingerprintSensor
                  onCapture={(dataUrl, hash) => setFingerprint({ dataUrl, hash })}
                />
              </div>
            </div>
          </div>

          {signState?.error && (
            <p className="text-sm text-red-600">{signState.error}</p>
          )}

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={signPending || !photo || !fingerprint}
            >
              {signPending
                ? "Saving…"
                : !photo || !fingerprint
                  ? "Weka picha + fingerprint kwanza"
                  : "Sign contract"}
            </Button>
          </div>
        </form>
      ) : (
        <form action={registerAction} className="mt-6 flex flex-col gap-5">
          <input type="hidden" name="team_member_id" value={teamMemberId} />

          <div className="rounded-xl bg-teal-50 p-4">
            <p className="flex items-center gap-2 text-sm font-medium text-[#0F766E]">
              <CheckCircle2 className="h-4 w-4" />
              Contract signed! Now create your developer account.
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <UserPlus className="h-4 w-4 text-[#0F766E]" />
            <h3 className="text-sm font-semibold text-gray-800">
              Register as a developer
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="reg-username">Username</Label>
              <Input
                id="reg-username"
                name="username"
                autoComplete="username"
                placeholder="e.g. aminahassan"
                defaultValue={name.toLowerCase().replace(/\s+/g, ".")}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="reg-email">Email</Label>
              <Input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={memberEmail}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="reg-password">Password</Label>
              <Input
                id="reg-password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 6 characters"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="reg-confirm">Verify password</Label>
              <Input
                id="reg-confirm"
                name="confirm"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat password"
                required
              />
            </div>
          </div>

          {registerState?.error && (
            <p className="text-sm text-red-600">{registerState.error}</p>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={registerPending}>
              {registerPending ? "Creating account…" : "Create account & enter dashboard"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
