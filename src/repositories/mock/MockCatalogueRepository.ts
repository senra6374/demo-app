import { AppError } from '@/models/errors';
import { DiagnosticTest, TestCatalogueQuery, TestCategory } from '@/models/test';
import { ICatalogueRepository } from '@/repositories/contracts/ICatalogueRepository';
import { getStoredJson, simulateLatency } from '@/storage/asyncStorageAdapter';
import { ensureDemoDataSeeded } from '@/storage/seedManager';
import { STORAGE_KEYS } from '@/storage/storageKeys';

export class MockCatalogueRepository implements ICatalogueRepository {
  async getCategories(): Promise<TestCategory[]> {
    await ensureDemoDataSeeded();
    return (await getStoredJson<TestCategory[]>(STORAGE_KEYS.CATEGORIES)) ?? [];
  }

  async getTests(query?: TestCatalogueQuery): Promise<DiagnosticTest[]> {
    await ensureDemoDataSeeded();
    await simulateLatency(120);
    const all = (await getStoredJson<DiagnosticTest[]>(STORAGE_KEYS.TESTS)) ?? [];

    let filtered = all;
    if (query?.categoryId && query.categoryId !== 'ALL') {
      filtered = filtered.filter((t) => t.categoryId === query.categoryId);
    }

    if (query?.search && query.search.trim().length > 0) {
      const needle = query.search.trim().toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.name.toLowerCase().includes(needle) ||
          t.shortName.toLowerCase().includes(needle) ||
          t.categoryName.toLowerCase().includes(needle) ||
          t.description.toLowerCase().includes(needle) ||
          t.code.toLowerCase().includes(needle)
      );
    }

    const sortBy = query?.sortBy ?? 'RECOMMENDED';
    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'PRICE_ASC':
          return a.price - b.price;
        case 'PRICE_DESC':
          return b.price - a.price;
        case 'FASTEST':
          return a.turnaroundHours - b.turnaroundHours;
        case 'RECOMMENDED':
        default:
          return Number(b.isPopular) - Number(a.isPopular);
      }
    });
  }

  async getPopularTests(): Promise<DiagnosticTest[]> {
    const tests = await this.getTests();
    return tests.filter((t) => t.isPopular);
  }

  async getTestById(testId: string): Promise<DiagnosticTest> {
    await ensureDemoDataSeeded();
    await simulateLatency(100);
    const all = (await getStoredJson<DiagnosticTest[]>(STORAGE_KEYS.TESTS)) ?? [];
    const found = all.find((t) => t.id === testId);
    if (!found) {
      throw new AppError('NOT_FOUND', 'Diagnostic test not found.');
    }
    return found;
  }

  async getTestsByIds(testIds: string[]): Promise<DiagnosticTest[]> {
    await ensureDemoDataSeeded();
    const all = (await getStoredJson<DiagnosticTest[]>(STORAGE_KEYS.TESTS)) ?? [];
    const set = new Set(testIds);
    return all.filter((t) => set.has(t.id));
  }
}
