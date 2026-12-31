"use client";

import { CircleUserRound, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { login, validateCredentials } from "@/lib/auth";
import type { CredentialErrors } from "@/lib/auth";

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<CredentialErrors>({});

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateCredentials(username, password);
    setErrors(found);
    if (found.username || found.password) return;
    login(username);
    router.replace("/monitoring/");
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full flex-col gap-11">
      <div className="flex flex-col gap-8">
        <Input
          label="Username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Masukan username"
          icon={<CircleUserRound size={20} strokeWidth={1.5} />}
          value={username}
          error={errors.username}
          onChange={(e) => {
            setUsername(e.target.value);
            if (errors.username) setErrors((p) => ({ ...p, username: undefined }));
          }}
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Masukan Password"
          icon={<Lock size={20} strokeWidth={1.5} />}
          value={password}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
          }}
        />
      </div>
      <Button type="submit" fullWidth>
        Login
      </Button>
    </form>
  );
}
