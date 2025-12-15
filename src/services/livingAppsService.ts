// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { Briefe, Uebungen, SenecaUebungsheft, Loesungen } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  const parts = url.split('/');
  return parts[parts.length - 1];
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

export class LivingAppsService {
  // --- BRIEFE ---
  static async getBriefe(): Promise<Briefe[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.BRIEFE}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getBriefeEntry(id: string): Promise<Briefe | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.BRIEFE}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createBriefeEntry(fields: Briefe['fields']) {
    return callApi('POST', `/apps/${APP_IDS.BRIEFE}/records`, { fields });
  }
  static async updateBriefeEntry(id: string, fields: Partial<Briefe['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.BRIEFE}/records/${id}`, { fields });
  }
  static async deleteBriefeEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.BRIEFE}/records/${id}`);
  }

  // --- UEBUNGEN ---
  static async getUebungen(): Promise<Uebungen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.UEBUNGEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getUebungenEntry(id: string): Promise<Uebungen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.UEBUNGEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createUebungenEntry(fields: Uebungen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.UEBUNGEN}/records`, { fields });
  }
  static async updateUebungenEntry(id: string, fields: Partial<Uebungen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.UEBUNGEN}/records/${id}`, { fields });
  }
  static async deleteUebungenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.UEBUNGEN}/records/${id}`);
  }

  // --- SENECA_UEBUNGSHEFT ---
  static async getSenecaUebungsheft(): Promise<SenecaUebungsheft[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.SENECA_UEBUNGSHEFT}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getSenecaUebungsheftEntry(id: string): Promise<SenecaUebungsheft | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.SENECA_UEBUNGSHEFT}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createSenecaUebungsheftEntry(fields: SenecaUebungsheft['fields']) {
    return callApi('POST', `/apps/${APP_IDS.SENECA_UEBUNGSHEFT}/records`, { fields });
  }
  static async updateSenecaUebungsheftEntry(id: string, fields: Partial<SenecaUebungsheft['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.SENECA_UEBUNGSHEFT}/records/${id}`, { fields });
  }
  static async deleteSenecaUebungsheftEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.SENECA_UEBUNGSHEFT}/records/${id}`);
  }

  // --- LOESUNGEN ---
  static async getLoesungen(): Promise<Loesungen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.LOESUNGEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getLoesungenEntry(id: string): Promise<Loesungen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.LOESUNGEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createLoesungenEntry(fields: Loesungen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.LOESUNGEN}/records`, { fields });
  }
  static async updateLoesungenEntry(id: string, fields: Partial<Loesungen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.LOESUNGEN}/records/${id}`, { fields });
  }
  static async deleteLoesungenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.LOESUNGEN}/records/${id}`);
  }

}