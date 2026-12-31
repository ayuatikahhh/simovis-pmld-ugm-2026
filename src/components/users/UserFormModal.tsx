"use client";

import { CircleUserRound, Lock, LockKeyhole, UserRound, UserRoundCog } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { addUser, updateUser } from "@/data/hooks";
import type { Role, User } from "@/data/types";

export const ROLES: Role[] = ["Super Admin", "Admin"];
const USERNAME_PATTERN = /^[a-z0-9._]+$/i;

export type UserFormValues = { name: string; username: string; role: string; password: string; confirm: string };
export type UserFormErrors = Partial<Record<keyof UserFormValues, string>>;

/**
 * Validasi form pengguna. Password hanya divalidasi (demo, tidak disimpan);
 * saat mengubah, password boleh dikosongkan.
 */
export function validateUser(values: UserFormValues, existing: Pick<User, "id" | "username">[], editingId?: string): UserFormErrors {
  const e: UserFormErrors = {};
  const name = values.name.trim();
  const username = values.username.trim();
  if (!name) e.name = "Nama lengkap wajib diisi";
  else if (name.length > 50) e.name = "Nama lengkap maksimal 50 karakter";

  if (!username) e.username = "Username wajib diisi";
  else if (username.length < 3 || username.length > 30) e.username = "Username 3–30 karakter";
  else if (!USERNAME_PATTERN.test(username)) e.username = "Hanya huruf, angka, titik, dan garis bawah";
  else if (existing.some((u) => u.id !== editingId && u.username.toLowerCase() === username.toLowerCase())) {
    e.username = "Username sudah digunakan";
  }

  if (!ROLES.includes(values.role as Role)) e.role = "Pilih peran pengguna";

  const passwordOptional = editingId !== undefined && !values.password && !values.confirm;
  if (!passwordOptional) {
    if (!values.password) e.password = "Password wajib diisi";
    else if (values.password.length < 8) e.password = "Password minimal 8 karakter";
    if (!values.confirm) e.confirm = "Konfirmasi password wajib diisi";
    else if (values.password && values.confirm !== values.password) e.confirm = "Konfirmasi password tidak sama";
  }
  return e;
}

type Props = { open: boolean; user: User | null; users: User[]; onClose: () => void };

function Form({ user, users, onClose }: Omit<Props, "open">) {
  const toast = useToast();
  const editing = user !== null;
  const [values, setValues] = useState<UserFormValues>({
    name: user?.name ?? "",
    username: user?.username ?? "",
    role: user?.role ?? "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState<UserFormErrors>({});

  const set = <K extends keyof UserFormValues>(key: K, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((p) => (p[key] ? { ...p, [key]: undefined } : p));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateUser(values, users, user?.id);
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    const input = { name: values.name, username: values.username, role: values.role as Role };
    if (editing) {
      updateUser(user.id, input);
      toast.show("Pengguna berhasil diperbarui");
    } else {
      addUser(input);
      toast.show(`${values.name.trim()} berhasil ditambahkan`);
    }
    onClose();
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-11">
      <div className="flex flex-col gap-6">
        <Input
          label="Nama Lengkap"
          name="name"
          placeholder="Masukan nama lengkap"
          autoComplete="off"
          icon={<CircleUserRound size={20} strokeWidth={1.5} />}
          value={values.name}
          error={errors.name}
          onChange={(e) => set("name", e.target.value)}
        />
        <Input
          label="Username"
          name="username"
          placeholder="Masukan username"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          icon={<UserRound size={20} strokeWidth={1.5} />}
          value={values.username}
          error={errors.username}
          onChange={(e) => set("username", e.target.value)}
        />
        <Select
          label="Peran"
          placeholder="Pilih Peran"
          icon={<UserRoundCog size={20} strokeWidth={1.5} />}
          options={ROLES.map((r) => ({ value: r, label: r }))}
          value={values.role}
          error={errors.role}
          onChange={(v) => set("role", v)}
        />
        <Input
          label="Password"
          name="password"
          type="password"
          placeholder={editing ? "Kosongkan jika tidak diubah" : "Masukan password"}
          autoComplete="new-password"
          icon={<Lock size={20} strokeWidth={1.5} />}
          value={values.password}
          error={errors.password}
          onChange={(e) => set("password", e.target.value)}
        />
        <Input
          label="Konfirmasi Password"
          name="confirm"
          type="password"
          placeholder={editing ? "Ulangi password baru" : "Masukan ulang password"}
          autoComplete="new-password"
          icon={<LockKeyhole size={20} strokeWidth={1.5} />}
          value={values.confirm}
          error={errors.confirm}
          onChange={(e) => set("confirm", e.target.value)}
        />
      </div>
      <div className="flex justify-end gap-4">
        <Button variant="borderless" onClick={onClose}>
          Batal
        </Button>
        <Button type="submit">{editing ? "Simpan Perubahan" : "Tambah"}</Button>
      </div>
    </form>
  );
}

export function UserFormModal({ open, user, users, onClose }: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      width="sm"
      title={user ? "Ubah Pengguna" : "Tambah Pengguna"}
      description={user ? "Ubah akun pengguna Simovis" : "Tambahkan akun pengguna baru Simovis"}
    >
      <Form key={user?.id ?? "new"} user={user} users={users} onClose={onClose} />
    </Modal>
  );
}
