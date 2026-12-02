import { useQuery } from '@tanstack/react-query';
import { TestCatalogueQuery } from '@/models/test';
import { repositories } from '@/repositories';

export function useCategories() {
  return useQuery({
    queryKey: ['catalogue', 'categories'],
    queryFn: () => repositories.catalogue.getCategories(),
  });
}

export function useDiagnosticTests(query?: TestCatalogueQuery) {
  return useQuery({
    queryKey: ['catalogue', 'tests', query],
    queryFn: () => repositories.catalogue.getTests(query),
  });
}

export function usePopularTests() {
  return useQuery({
    queryKey: ['catalogue', 'popular'],
    queryFn: () => repositories.catalogue.getPopularTests(),
  });
}

export function useTestDetail(testId: string) {
  return useQuery({
    queryKey: ['catalogue', 'test', testId],
    queryFn: () => repositories.catalogue.getTestById(testId),
    enabled: Boolean(testId),
  });
}
