"use client";

import React, { useState, useEffect } from "react";
import { getAllMahasiswa, searchMahasiswa, Mahasiswa } from "@/lib/sanity";
import { createMahasiswaAction, updateMahasiswaAction, deleteMahasiswaAction } from "@/app/actions/mahasiswa";

const MahasiswaCRUDPage = () => {
  const [mahasiswa, setMahasiswa] = useState<Mahasiswa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMahasiswa, setEditingMahasiswa] = useState<Mahasiswa | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    nama: "",
    nim: "",
    email: "",
  });

  // Load data saat component mount
  useEffect(() => {
    loadMahasiswa();
  }, []);

  const loadMahasiswa = async () => {
    setLoading(true);
    try {
      const result = await getAllMahasiswa();
      if (result.success && result.data) {
        setMahasiswa(result.data);
      } else {
        setError("Gagal memuat data mahasiswa");
      }
    } catch (err) {
      setError("Terjadi kesalahan saat memuat data");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (searchTerm.trim() === "") {
      loadMahasiswa();
      return;
    }

    setLoading(true);
    try {
      const result = await searchMahasiswa(searchTerm);
      if (result.success && result.data) {
        setMahasiswa(result.data);
      } else {
        setError("Gagal mencari data mahasiswa");
      }
    } catch (err) {
      setError("Terjadi kesalahan saat mencari data");
    } finally {
      setLoading(false);
    }
  };

  const openModal = (mahasiswa?: Mahasiswa) => {
    if (mahasiswa) {
      setEditingMahasiswa(mahasiswa);
      setFormData({
        nama: mahasiswa.nama,
        nim: mahasiswa.nim,
        email: mahasiswa.email,
      });
    } else {
      setEditingMahasiswa(null);
      setFormData({ nama: "", nim: "", email: "" });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingMahasiswa(null);
    setFormData({ nama: "", nim: "", email: "" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let result;
      if (editingMahasiswa) {
        // Update menggunakan server action
        result = await updateMahasiswaAction(editingMahasiswa._id!, formData);
      } else {
        // Create menggunakan server action
        result = await createMahasiswaAction(formData);
      }

      if (result.success) {
        await loadMahasiswa(); // Refresh data
        closeModal();
        setError(null);
      } else {
        setError(result.error || "Terjadi kesalahan");
      }
    } catch (err) {
      setError("Terjadi kesalahan saat menyimpan data");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, nama: string) => {
    if (!confirm(`Yakin ingin menghapus mahasiswa ${nama}?`)) {
      return;
    }

    setLoading(true);
    try {
      const result = await deleteMahasiswaAction(id);
      if (result.success) {
        await loadMahasiswa(); // Refresh data
        setError(null);
      } else {
        setError(result.error || "Gagal menghapus mahasiswa");
      }
    } catch (err) {
      setError("Terjadi kesalahan saat menghapus data");
    } finally {
      setLoading(false);
    }
  };

  if (loading && mahasiswa.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Daftar Mahasiswa</h1>
        <button onClick={() => openModal()} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" disabled={loading}>
          Tambah Mahasiswa
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
          <button onClick={() => setError(null)} className="float-right text-red-700 hover:text-red-900">
            ×
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Cari berdasarkan nama atau NIM..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button onClick={handleSearch} disabled={loading} className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50">
            Cari
          </button>
          <button onClick={loadMahasiswa} disabled={loading} className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50">
            Reset
          </button>
        </div>
      </div>

      {/* Loading overlay untuk operasi */}
      {loading && mahasiswa.length > 0 && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-center">Memproses...</p>
          </div>
        </div>
      )}

      {/* Tabel Mahasiswa */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">NIM</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {mahasiswa.map((m) => (
              <tr key={m._id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{m.nim}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{m.nama}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{m.email}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button onClick={() => openModal(m)} disabled={loading} className="text-indigo-600 hover:text-indigo-900 mr-3 disabled:opacity-50">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(m._id!, m.nama)} disabled={loading} className="text-red-600 hover:text-red-900 disabled:opacity-50">
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {mahasiswa.length === 0 && !loading && <div className="text-center py-8 text-gray-500">Tidak ada data mahasiswa</div>}
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">{editingMahasiswa ? "Edit Mahasiswa" : "Tambah Mahasiswa"}</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">NIM</label>
                  <input
                    type="text"
                    value={formData.nim}
                    onChange={(e) => setFormData({ ...formData, nim: e.target.value })}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    required
                    disabled={loading}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">Nama</label>
                  <input
                    type="text"
                    value={formData.nama}
                    onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    required
                    disabled={loading}
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    required
                    disabled={loading}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:opacity-50" disabled={loading}>
                    {loading ? "Menyimpan..." : editingMahasiswa ? "Update" : "Simpan"}
                  </button>
                  <button type="button" onClick={closeModal} className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline" disabled={loading}>
                    Batal
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MahasiswaCRUDPage;
