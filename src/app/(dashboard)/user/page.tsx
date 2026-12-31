"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { UserFormModal } from "@/components/users/UserFormModal";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable } from "@/components/ui/DataTable";
import type { Column } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { SearchInput } from "@/components/ui/SearchInput";
import { useToast } from "@/components/ui/Toast";
import { removeUser, userStore } from "@/data/hooks";
import type { User } from "@/data/types";

export default function UserPage() {
  const users = userStore.use();
  const toast = useToast();

  const [query, setQuery] = useState("");
  const [form, setForm] = useState<{ open: boolean; user: User | null }>({ open: false, user: null });
  const [toDelete, setToDelete] = useState<User | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q) || u.role.toLowerCase().includes(q),
    );
  }, [users, query]);

  const requestDelete = (user: User) => {
    // Menjaga akses: harus selalu ada minimal satu Super Admin
    const superAdmins = users.filter((u) => u.role === "Super Admin").length;
    if (user.role === "Super Admin" && superAdmins <= 1) {
      toast.show("Minimal harus ada satu Super Admin", "error");
      return;
    }
    setToDelete(user);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    removeUser(toDelete.id);
    toast.show(`${toDelete.name} berhasil dihapus`);
    setToDelete(null);
  };

  const columns: Column<User>[] = [
    { key: "name", header: "Nama Pengguna", cell: (u) => u.name, mobile: "title" },
    { key: "username", header: "Username", cell: (u) => u.username },
    { key: "role", header: "Peran", cell: (u) => u.role, width: "w-[200px]" },
    {
      key: "actions",
      header: "Aksi",
      align: "center",
      width: "w-[212px]",
      mobile: "actions",
      cell: (u) => (
        <span className="inline-flex items-center gap-2">
          <Button
            variant="secondary"
            size="xs"
            icon={<Pencil strokeWidth={1.75} aria-hidden />}
            aria-label={`Ubah ${u.name}`}
            onClick={() => setForm({ open: true, user: u })}
          >
            Ubah
          </Button>
          <Button
            variant="destructive"
            size="xs"
            icon={<Trash2 strokeWidth={1.75} aria-hidden />}
            aria-label={`Hapus ${u.name}`}
            onClick={() => requestDelete(u)}
          >
            Hapus
          </Button>
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Manajemen Pengguna"
        description="Kelola data akun dan hak akses pengguna sistem sesuai peran operasional."
      />

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          placeholder="Cari berdasarkan nama atau username.."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          containerClassName="sm:max-w-[616px]"
        />
        <Button icon={<Plus strokeWidth={1.75} aria-hidden />} onClick={() => setForm({ open: true, user: null })}>
          Tambah Pengguna
        </Button>
      </div>

      <DataTable
        caption="Daftar pengguna"
        columns={columns}
        rows={rows}
        rowKey={(u) => u.id}
        empty={
          users.length === 0 ? (
            <EmptyState
              title="Belum Ada Pengguna Lain"
              description="Daftarkan tim operasional Anda untuk membantu mengawasi kepatuhan APD bersama"
            />
          ) : (
            <EmptyState title="Pengguna Tidak Ditemukan" description="Coba kata kunci nama atau username yang lain." />
          )
        }
      />

      <UserFormModal
        open={form.open}
        user={form.user}
        users={users}
        onClose={() => setForm((f) => ({ ...f, open: false }))}
      />
      <ConfirmDialog
        open={toDelete !== null}
        title={`Hapus Pengguna ${toDelete?.username ?? ""}`}
        description={`Akun ${toDelete?.username ?? ""} tidak akan dapat lagi mengakses dashboard Simovis`}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
