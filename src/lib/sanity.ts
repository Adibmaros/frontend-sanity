import { createClient } from "next-sanity";
import imageUrlBuilder from "@sanity/image-url";
import { SanityImageSource } from "@sanity/image-url/lib/types/types";

// Konfigurasi Sanity client
export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: "2023-05-03",
  useCdn: false, // Set false untuk write operations
  token: process.env.SANITY_API_TOKEN,
  ignoreBrowserTokenWarning: true, // Untuk development
});

// Builder untuk URL gambar
const builder = imageUrlBuilder(client);

export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}

// Interface untuk Mahasiswa
export interface Mahasiswa {
  _id?: string;
  _type?: string;
  nama: string;
  nim: string;
  email: string;
  _createdAt?: string;
  _updatedAt?: string;
}

// QUERIES
export const allMahasiswaQuery = `*[_type == "mahasiswa"] | order(nim asc) {
  _id,
  nama,
  nim,
  email,
  _createdAt,
  _updatedAt
}`;

export const getMahasiswaByIdQuery = (id: string) =>
  `*[_type == "mahasiswa" && _id == "${id}"][0] {
    _id,
    nama,
    nim,
    email,
    _createdAt,
    _updatedAt
  }`;

export const getMahasiswaByNimQuery = (nim: string) =>
  `*[_type == "mahasiswa" && nim == "${nim}"][0] {
    _id,
    nama,
    nim,
    email,
    _createdAt,
    _updatedAt
  }`;

// CRUD OPERATIONS

// CREATE - Tambah mahasiswa baru
export async function createMahasiswa(mahasiswa: Omit<Mahasiswa, "_id" | "_type" | "_createdAt" | "_updatedAt">) {
  try {
    const result = await client.create({
      _type: "mahasiswa",
      ...mahasiswa,
    });
    return { success: true, data: result, error: null };
  } catch (error) {
    console.error("Error creating mahasiswa:", error);
    return { success: false, data: null, error: error };
  }
}

// READ - Ambil semua mahasiswa
export async function getAllMahasiswa(): Promise<{ success: boolean; data: Mahasiswa[] | null; error: any }> {
  try {
    const mahasiswa = await client.fetch<Mahasiswa[]>(allMahasiswaQuery);
    return { success: true, data: mahasiswa, error: null };
  } catch (error) {
    console.error("Error fetching mahasiswa:", error);
    return { success: false, data: null, error: error };
  }
}

// READ - Ambil mahasiswa berdasarkan ID
export async function getMahasiswaById(id: string): Promise<{ success: boolean; data: Mahasiswa | null; error: any }> {
  try {
    const mahasiswa = await client.fetch<Mahasiswa>(getMahasiswaByIdQuery(id));
    return { success: true, data: mahasiswa, error: null };
  } catch (error) {
    console.error("Error fetching mahasiswa by ID:", error);
    return { success: false, data: null, error: error };
  }
}

// READ - Ambil mahasiswa berdasarkan NIM
export async function getMahasiswaByNim(nim: string): Promise<{ success: boolean; data: Mahasiswa | null; error: any }> {
  try {
    const mahasiswa = await client.fetch<Mahasiswa>(getMahasiswaByNimQuery(nim));
    return { success: true, data: mahasiswa, error: null };
  } catch (error) {
    console.error("Error fetching mahasiswa by NIM:", error);
    return { success: false, data: null, error: error };
  }
}

// UPDATE - Update mahasiswa berdasarkan ID
export async function updateMahasiswa(id: string, updates: Partial<Omit<Mahasiswa, "_id" | "_type" | "_createdAt" | "_updatedAt">>) {
  try {
    const result = await client.patch(id).set(updates).commit();
    return { success: true, data: result, error: null };
  } catch (error) {
    console.error("Error updating mahasiswa:", error);
    return { success: false, data: null, error: error };
  }
}

// DELETE - Hapus mahasiswa berdasarkan ID
export async function deleteMahasiswa(id: string) {
  try {
    const result = await client.delete(id);
    return { success: true, data: result, error: null };
  } catch (error) {
    console.error("Error deleting mahasiswa:", error);
    return { success: false, data: null, error: error };
  }
}

// BULK OPERATIONS

// CREATE - Tambah banyak mahasiswa sekaligus
export async function createMultipleMahasiswa(mahasiswaList: Omit<Mahasiswa, "_id" | "_type" | "_createdAt" | "_updatedAt">[]) {
  try {
    const mutations = mahasiswaList.map((mahasiswa) => ({
      create: {
        _type: "mahasiswa",
        ...mahasiswa,
      },
    }));

    const result = await client.mutate(mutations);
    return { success: true, data: result, error: null };
  } catch (error) {
    console.error("Error creating multiple mahasiswa:", error);
    return { success: false, data: null, error: error };
  }
}

// DELETE - Hapus banyak mahasiswa sekaligus
export async function deleteMultipleMahasiswa(ids: string[]) {
  try {
    const mutations = ids.map((id) => ({ delete: { id } }));
    const result = await client.mutate(mutations);
    return { success: true, data: result, error: null };
  } catch (error) {
    console.error("Error deleting multiple mahasiswa:", error);
    return { success: false, data: null, error: error };
  }
}

// SEARCH - Cari mahasiswa berdasarkan nama atau NIM
export async function searchMahasiswa(searchTerm: string): Promise<{ success: boolean; data: Mahasiswa[] | null; error: any }> {
  try {
    const searchQuery = `*[_type == "mahasiswa" && (nama match "*${searchTerm}*" || nim match "*${searchTerm}*")] | order(nim asc) {
      _id,
      nama,
      nim,
      email,
      _createdAt,
      _updatedAt
    }`;

    const results = await client.fetch<Mahasiswa[]>(searchQuery);
    return { success: true, data: results, error: null };
  } catch (error) {
    console.error("Error searching mahasiswa:", error);
    return { success: false, data: null, error: error };
  }
}
