// app/actions/mahasiswa.ts
"use server";

import { createClient } from "next-sanity";
import { revalidatePath } from "next/cache";

// Server-side client dengan token admin
const adminClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: "2023-05-03",
  useCdn: false,
  token: process.env.SANITY_API_TOKEN, // Token dengan permission Editor/Admin
});

export interface MahasiswaData {
  nama: string;
  nim: string;
  email: string;
}

// CREATE Action
export async function createMahasiswaAction(data: MahasiswaData) {
  try {
    const result = await adminClient.create({
      _type: "mahasiswa",
      ...data,
    });

    revalidatePath("/mahasiswa"); // Refresh cache
    return { success: true, data: result, error: null };
  } catch (error) {
    console.error("Error creating mahasiswa:", error);
    return { success: false, data: null, error: "Gagal membuat mahasiswa" };
  }
}

// UPDATE Action
export async function updateMahasiswaAction(id: string, data: Partial<MahasiswaData>) {
  try {
    const result = await adminClient.patch(id).set(data).commit();

    revalidatePath("/mahasiswa");
    return { success: true, data: result, error: null };
  } catch (error) {
    console.error("Error updating mahasiswa:", error);
    return { success: false, data: null, error: "Gagal mengupdate mahasiswa" };
  }
}

// DELETE Action
export async function deleteMahasiswaAction(id: string) {
  try {
    const result = await adminClient.delete(id);

    revalidatePath("/mahasiswa");
    return { success: true, data: result, error: null };
  } catch (error) {
    console.error("Error deleting mahasiswa:", error);
    return { success: false, data: null, error: "Gagal menghapus mahasiswa" };
  }
}

// READ Action (optional, bisa tetap menggunakan client-side)
export async function getAllMahasiswaAction() {
  try {
    const query = `*[_type == "mahasiswa"] | order(nim asc) {
      _id,
      nama,
      nim,
      email,
      _createdAt,
      _updatedAt
    }`;

    const mahasiswa = await adminClient.fetch(query);
    return { success: true, data: mahasiswa, error: null };
  } catch (error) {
    console.error("Error fetching mahasiswa:", error);
    return { success: false, data: null, error: "Gagal mengambil data mahasiswa" };
  }
}
