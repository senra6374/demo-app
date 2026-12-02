import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowUpDown, Check, FlaskConical } from 'lucide-react-native';
import { copy } from '@/content/copy';
import { useCategories, useDiagnosticTests, usePopularTests } from '@/hooks/useCatalogue';
import { TestCategoryId, TestSortOption } from '@/models/test';
import { useCart } from '@/providers/CartProvider';
import { useToast } from '@/providers/ToastProvider';
import { colors } from '@/theme/tokens';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { SearchBar } from '@/components/ui/SearchBar';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { BundleSavingsBanner } from '@/components/domain/BundleSavingsBanner';
import { FloatingCartBar } from '@/components/domain/FloatingCartBar';
import { TestCard } from '@/components/domain/TestCard';

const SORT_OPTIONS: Array<{ value: TestSortOption; label: string }> = [
  { value: 'RECOMMENDED', label: 'Recommended' },
  { value: 'PRICE_ASC', label: 'Price: Low to High' },
  { value: 'PRICE_DESC', label: 'Price: High to Low' },
  { value: 'FASTEST', label: 'Fastest Report Estimate' },
];

export default function TestCatalogueScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string; q?: string }>();
  const { isInCart, toggleTest, summary } = useCart();
  const { showToast } = useToast();

  const [search, setSearch] = useState(params.q ?? '');
  const [selectedCategory, setSelectedCategory] = useState<TestCategoryId | 'ALL'>(
    (params.category as TestCategoryId) ?? 'ALL'
  );
  const [sortBy, setSortBy] = useState<TestSortOption>('RECOMMENDED');
  const [sortOpen, setSortOpen] = useState(false);

  useEffect(() => {
    if (params.category) {
      setSelectedCategory(params.category as TestCategoryId);
    }
    if (params.q !== undefined) {
      setSearch(params.q);
    }
  }, [params.category, params.q]);

  const { data: categories = [] } = useCategories();
  const { data: popularTests = [] } = usePopularTests();
  const {
    data: tests = [],
    isLoading,
    isError,
    refetch,
  } = useDiagnosticTests({
    search,
    categoryId: selectedCategory,
    sortBy,
  });

  const isDefaultDiscovery =
    search.trim() === '' && selectedCategory === 'ALL' && sortBy === 'RECOMMENDED';

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]" edges={['top']}>
      <View className="border-b border-[#E2E8F0] bg-white px-4 pb-3 pt-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-[22px] font-bold leading-7 text-[#0F172A]">
              {copy.tests.title}
            </Text>
            <Text className="mt-1 text-[12px] font-medium text-[#64748B]">
              {tests.length} test{tests.length === 1 ? '' : 's'} available
            </Text>
          </View>
          <Pressable
            onPress={() => setSortOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Sort tests"
            className="min-h-[40px] flex-row items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2"
          >
            <ArrowUpDown size={15} color={colors.primary} />
            <Text className="text-[13px] font-semibold text-[#0F172A]">Sort</Text>
          </Pressable>
        </View>

        <View className="mt-3">
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder={copy.tests.searchPlaceholder}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-3"
          contentContainerClassName="gap-2 pr-2"
        >
          <Chip
            label="All"
            selected={selectedCategory === 'ALL'}
            onPress={() => setSelectedCategory('ALL')}
          />
          {categories.map((cat) => (
            <Chip
              key={cat.id}
              label={cat.name}
              selected={selectedCategory === cat.id}
              onPress={() => setSelectedCategory(cat.id)}
            />
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <View className="p-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ) : isError ? (
        <View className="p-4">
          <ErrorState
            title="Unable to load tests"
            message={copy.errors.catalogueLoadFailed}
            onRetry={() => refetch()}
          />
        </View>
      ) : (
        <FlatList
          data={tests}
          keyExtractor={(item) => item.id}
          contentContainerClassName="p-4 pb-8"
          ListHeaderComponent={
            <View className="mb-4 gap-5">
              <BundleSavingsBanner
                itemCount={summary.itemCount}
                subtotal={summary.pricingCentreVisit.subtotal}
                discountAmount={summary.pricingCentreVisit.discountAmount}
              />

              {isDefaultDiscovery && popularTests.length > 0 ? (
                <View>
                  <Text className="mb-3 text-[17px] font-bold text-[#0F172A]">
                    Popular Tests
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerClassName="gap-3 pr-2"
                  >
                    {popularTests.map((pop) => (
                      <TestCard
                        key={pop.id}
                        test={pop}
                        variant="compact"
                        inCart={isInCart(pop.id)}
                        onPress={() => router.push(`/test/${pop.id}`)}
                        onToggleCart={async () => {
                          const added = await toggleTest(pop.id);
                          showToast(
                            added
                              ? `${pop.shortName} added to your selection`
                              : `${pop.shortName} removed`,
                            'info'
                          );
                        }}
                      />
                    ))}
                  </ScrollView>
                </View>
              ) : null}

              <Text className="text-[17px] font-bold text-[#0F172A]">
                {isDefaultDiscovery ? 'All Available Tests' : `Results (${tests.length})`}
              </Text>
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon={<FlaskConical size={26} color={colors.primary} />}
              title={copy.tests.emptyTitle}
              description={copy.tests.emptyDesc}
              actionLabel={copy.tests.resetFilters}
              onAction={() => {
                setSearch('');
                setSelectedCategory('ALL');
                setSortBy('RECOMMENDED');
              }}
            />
          }
          renderItem={({ item }) => (
            <TestCard
              test={item}
              inCart={isInCart(item.id)}
              onPress={() => router.push(`/test/${item.id}`)}
              onToggleCart={async () => {
                const added = await toggleTest(item.id);
                showToast(
                  added
                    ? `${item.shortName} added to your selection`
                    : `${item.shortName} removed`,
                  'info'
                );
              }}
            />
          )}
        />
      )}

      <FloatingCartBar />

      <BottomSheetModal
        visible={sortOpen}
        onClose={() => setSortOpen(false)}
        title={copy.tests.sortTitle}
      >
        <View className="gap-3">
          {SORT_OPTIONS.map((opt) => {
            const active = sortBy === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => {
                  setSortBy(opt.value);
                  setSortOpen(false);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                className={`min-h-[48px] flex-row items-center justify-between rounded-2xl border px-4 py-3 ${
                  active ? 'border-[#0F4C81] bg-[#EFF6FF]' : 'border-[#E2E8F0] bg-white'
                }`}
              >
                <Text
                  className={`text-[14px] font-semibold ${
                    active ? 'text-[#0F4C81]' : 'text-[#334155]'
                  }`}
                >
                  {opt.label}
                </Text>
                {active ? <Check size={18} color={colors.primary} /> : null}
              </Pressable>
            );
          })}
        </View>
      </BottomSheetModal>
    </SafeAreaView>
  );
}
