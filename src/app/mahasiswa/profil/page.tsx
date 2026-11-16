"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
    UserRound,
    Mail,
    GraduationCap,
    Building2,
    BookOpen,
    ShieldCheck,
    CalendarDays,
    Pencil,
    LockKeyhole,
    Save,
    X,
    Eye,
    EyeOff,
    Loader2,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Profile = {
    id: string;
    nama_lengkap: string;
    nim: string;
    fakultas: string;
    prodi: string;
    email: string;
    role: string;
    semester: number | null;
    created_at: string;
};

export default function ProfilMahasiswaPage() {
    const router = useRouter();

    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        nama_lengkap: "",
        nim: "",
        fakultas: "",
        prodi: "",
        semester: "",
    });

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [changingPassword, setChangingPassword] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Mengambil profil mahasiswa yang sedang login
    useEffect(() => {
        async function loadProfile() {
            const supabase = createClient();

            try {
                const {
                    data: { user },
                    error: authError,
                } = await supabase.auth.getUser();

                if (authError || !user) {
                    router.replace("/login");
                    return;
                }

                const { data, error: profileError } = await supabase
                    .from("login")
                    .select("*")
                    .eq("id", user.id)
                    .single();

                if (profileError || !data) {
                    setError("Data profil mahasiswa tidak ditemukan.");
                    return;
                }

                if (data.role !== "mahasiswa") {
                    router.replace("/admin");
                    return;
                }

                const result = data as Profile;

                setProfile(result);

                setForm({
                    nama_lengkap: result.nama_lengkap || "",
                    nim: result.nim || "",
                    fakultas: result.fakultas || "",
                    prodi: result.prodi || "",
                    semester: result.semester?.toString() || "",
                });
            } catch {
                setError("Terjadi kesalahan saat mengambil profil.");
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, [router]);

    // Mengubah data form
    function handleChange(
        e: React.ChangeEvent<HTMLInputElement>
    ) {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    // Menyimpan perubahan profil
    async function handleSave(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!profile) return;

        if (
            !form.nama_lengkap.trim() ||
            !form.nim.trim() ||
            !form.fakultas.trim() ||
            !form.prodi.trim()
        ) {
            setError("Semua data profil wajib diisi.");
            return;
        }

        if (
            form.semester &&
            (!Number.isInteger(Number(form.semester)) ||
                Number(form.semester) < 1 ||
                Number(form.semester) > 14)
        ) {
            setError("Semester harus berupa angka 1 sampai 14.");
            return;
        }

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const supabase = createClient();

            const { data, error: updateError } = await supabase
                .from("login")
                .update({
                    nama_lengkap: form.nama_lengkap.trim(),
                    nim: form.nim.trim(),
                    fakultas: form.fakultas.trim(),
                    prodi: form.prodi.trim(),
                    semester: form.semester
                        ? Number(form.semester)
                        : null,
                })
                .eq("id", profile.id)
                .select()
                .single();

            if (updateError) throw updateError;

            setProfile(data as Profile);
            setEditing(false);
            setMessage("Profil berhasil diperbarui.");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Gagal memperbarui profil."
            );
        } finally {
            setSaving(false);
        }
    }

    // Membatalkan edit
    function cancelEdit() {
        if (!profile) return;

        setForm({
            nama_lengkap: profile.nama_lengkap || "",
            nim: profile.nim || "",
            fakultas: profile.fakultas || "",
            prodi: profile.prodi || "",
            semester: profile.semester?.toString() || "",
        });

        setEditing(false);
        setError("");
        setMessage("");
    }

    // Mengubah password
    async function handlePasswordChange(
        e: FormEvent<HTMLFormElement>
    ) {
        e.preventDefault();

        setMessage("");
        setError("");

        if (password.length < 8) {
            setError("Password baru minimal 8 karakter.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Konfirmasi password tidak cocok.");
            return;
        }

        setChangingPassword(true);

        try {
            const supabase = createClient();

            const { error: passwordError } =
                await supabase.auth.updateUser({
                    password,
                });

            if (passwordError) throw passwordError;

            setPassword("");
            setConfirmPassword("");
            setMessage("Password berhasil diperbarui.");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Gagal mengubah password."
            );
        } finally {
            setChangingPassword(false);
        }
    }

    // Loading
    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <Loader2
                    className="animate-spin text-emerald-600"
                    size={32}
                />
            </div>
        );
    }

    // Jika profil tidak tersedia
    if (!profile) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
                {error || "Data profil tidak tersedia."}
            </div>
        );
    }

    const initials = profile.nama_lengkap
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase();

    return (
        <div className="mx-auto max-w-5xl space-y-6 pb-10">

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    Profil Saya
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Kelola informasi pribadi dan keamanan akun mahasiswa.
                </p>
            </div>

            {/* Notifikasi */}
            {message && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                    <CheckCircle2 size={19} />
                    {message}
                </div>
            )}

            {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle size={19} />
                    {error}
                </div>
            )}

            {/* Identitas Mahasiswa */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                <div className="h-28 bg-gradient-to-r from-emerald-700 to-emerald-500" />

                <div className="px-6 pb-6 pt-2">
                    <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
                        <div className="flex items-end gap-4">
                            <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-emerald-100 text-3xl font-bold text-emerald-700 shadow-sm">
                                {initials || "M"}
                            </div>

                            <div className="pb-2">
                                <h2 className="text-xl font-bold text-gray-900">
                                    {profile.nama_lengkap}
                                </h2>
                                <p className="text-sm text-gray-500">
                                    {profile.email}
                                </p>
                            </div>
                        </div>

                        <span className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                            <GraduationCap size={18} />
                            Mahasiswa
                        </span>
                    </div>
                </div>
            </div>

            {/* Informasi Profil */}
            <div className="rounded-xl border border-gray-200 bg-white p-6">

                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Informasi Profil
                        </h2>
                        <p className="text-sm text-gray-500">
                            Informasi pribadi dan akademik mahasiswa.
                        </p>
                    </div>

                    {!editing && (
                        <button
                            type="button"
                            onClick={() => {
                                setEditing(true);
                                setMessage("");
                                setError("");
                            }}
                            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
                        >
                            <Pencil size={17} />
                            Edit Profil
                        </button>
                    )}
                </div>

                <form onSubmit={handleSave}>
                    <div className="grid gap-5 md:grid-cols-2">

                        {/* Nama Lengkap */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Nama Lengkap
                            </label>
                            <div className="relative">
                                <UserRound
                                    className="absolute left-3 top-3 text-gray-400"
                                    size={19}
                                />
                                <input
                                    name="nama_lengkap"
                                    value={form.nama_lengkap}
                                    onChange={handleChange}
                                    disabled={!editing}
                                    required
                                    className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-gray-50 disabled:text-gray-600"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Email
                            </label>
                            <div className="relative">
                                <Mail
                                    className="absolute left-3 top-3 text-gray-400"
                                    size={19}
                                />
                                <input
                                    value={profile.email}
                                    disabled
                                    className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-500"
                                />
                            </div>
                            <p className="mt-1 text-xs text-gray-400">
                                Email tidak dapat diubah melalui formulir ini.
                            </p>
                        </div>

                        {/* NIM */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                NIM
                            </label>
                            <div className="relative">
                                <GraduationCap
                                    className="absolute left-3 top-3 text-gray-400"
                                    size={19}
                                />
                                <input
                                    name="nim"
                                    value={form.nim}
                                    onChange={handleChange}
                                    disabled={!editing}
                                    required
                                    className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 disabled:bg-gray-50 disabled:text-gray-600"
                                />
                            </div>
                        </div>

                        {/* Fakultas */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Fakultas
                            </label>
                            <div className="relative">
                                <Building2
                                    className="absolute left-3 top-3 text-gray-400"
                                    size={19}
                                />
                                <input
                                    name="fakultas"
                                    value={form.fakultas}
                                    onChange={handleChange}
                                    disabled={!editing}
                                    required
                                    className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 disabled:bg-gray-50 disabled:text-gray-600"
                                />
                            </div>
                        </div>

                        {/* Program Studi */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Program Studi
                            </label>
                            <div className="relative">
                                <BookOpen
                                    className="absolute left-3 top-3 text-gray-400"
                                    size={19}
                                />
                                <input
                                    name="prodi"
                                    value={form.prodi}
                                    onChange={handleChange}
                                    disabled={!editing}
                                    required
                                    className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 disabled:bg-gray-50 disabled:text-gray-600"
                                />
                            </div>
                        </div>

                        {/* Semester */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Semester
                            </label>
                            <div className="relative">
                                <BookOpen
                                    className="absolute left-3 top-3 text-gray-400"
                                    size={19}
                                />
                                <input
                                    type="number"
                                    name="semester"
                                    value={form.semester}
                                    onChange={handleChange}
                                    disabled={!editing}
                                    min="1"
                                    max="14"
                                    className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 disabled:bg-gray-50 disabled:text-gray-600"
                                />
                            </div>
                        </div>

                        {/* Role */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Role Akun
                            </label>
                            <div className="relative">
                                <ShieldCheck
                                    className="absolute left-3 top-3 text-gray-400"
                                    size={19}
                                />
                                <input
                                    value={profile.role}
                                    disabled
                                    className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm capitalize text-gray-500"
                                />
                            </div>
                        </div>

                        {/* Tanggal Bergabung */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Tanggal Bergabung
                            </label>
                            <div className="relative">
                                <CalendarDays
                                    className="absolute left-3 top-3 text-gray-400"
                                    size={19}
                                />
                                <input
                                    value={new Date(profile.created_at).toLocaleDateString(
                                        "id-ID",
                                        {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                        }
                                    )}
                                    disabled
                                    className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-500"
                                />
                            </div>
                        </div>

                    </div>

                    {/* Tombol Edit */}
                    {editing && (
                        <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-5">
                            <button
                                type="button"
                                onClick={cancelEdit}
                                disabled={saving}
                                className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                            >
                                <X size={17} />
                                Batal
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
                            >
                                {saving ? (
                                    <Loader2 size={17} className="animate-spin" />
                                ) : (
                                    <Save size={17} />
                                )}
                                {saving ? "Menyimpan..." : "Simpan Perubahan"}
                            </button>
                        </div>
                    )}
                </form>
            </div>

            {/* Keamanan Akun */}
            <div className="rounded-xl border border-gray-200 bg-white p-6">

                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-emerald-50 p-3 text-emerald-700">
                        <LockKeyhole size={22} />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Keamanan Akun
                        </h2>
                        <p className="text-sm text-gray-500">
                            Ubah password untuk menjaga keamanan akun.
                        </p>
                    </div>
                </div>

                <form onSubmit={handlePasswordChange}>
                    <div className="grid gap-5 md:grid-cols-2">

                        {/* Password Baru */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Password Baru
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    placeholder="Masukkan password baru"
                                    className="w-full rounded-lg border border-gray-200 px-4 py-3 pr-12 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-700"
                                    aria-label="Tampilkan atau sembunyikan password"
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Konfirmasi Password */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Konfirmasi Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    placeholder="Ulangi password baru"
                                    className="w-full rounded-lg border border-gray-200 px-4 py-3 pr-12 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-700"
                                    aria-label="Tampilkan atau sembunyikan konfirmasi password"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                    </div>

                    <div className="mt-5 flex justify-end border-t border-gray-100 pt-5">
                        <button
                            type="submit"
                            disabled={
                                changingPassword ||
                                !password ||
                                !confirmPassword
                            }
                            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {changingPassword ? (
                                <Loader2 size={17} className="animate-spin" />
                            ) : (
                                <LockKeyhole size={17} />
                            )}
                            {changingPassword
                                ? "Memproses..."
                                : "Ubah Password"}
                        </button>
                    </div>
                </form>
            </div>

        </div>
    );
}
