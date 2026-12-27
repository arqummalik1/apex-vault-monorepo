import { View, useWindowDimensions } from 'react-native';

import { FilterPopUp } from '@/components/FilterPopUp';
import { CATEGORIES, SORTS, type Category, type SortKey } from '@/types/perk';

const CATEGORY_OPTIONS = CATEGORIES.map((value) => ({
  value,
  label: value === 'All' ? 'All perks' : value,
}));

const SORT_OPTIONS = SORTS.map((value) => ({
  value,
  label: sortLabel(value),
}));

export function sortLabel(sort: SortKey) {
  if (sort === 'Highest Value') return 'Highest';
  if (sort === 'Free Tier') return 'Free';
  if (sort === 'Zero-Equity') return 'No equity';
  return sort;
}

export function categoryLabel(category: Category) {
  return category === 'All' ? 'All perks' : category;
}

export function DiscoverFilters({
  category,
  sort,
  onCategoryChange,
  onSortChange,
}: {
  category: Category;
  sort: SortKey;
  onCategoryChange: (category: Category) => void;
  onSortChange: (sort: SortKey) => void;
}) {
  const { width } = useWindowDimensions();
  const pillMax = width >= 700 ? 240 : undefined;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ flex: 1, maxWidth: pillMax }}>
        <FilterPopUp
          value={category}
          defaultValue="All"
          options={CATEGORY_OPTIONS}
          displayLabel={categoryLabel(category)}
          accessibilityLabel={`Perk type, ${categoryLabel(category)}`}
          resetLabel="Reset category"
          onChange={onCategoryChange}
          onReset={() => onCategoryChange('All')}
        />
      </View>
      <View style={{ flex: 1, maxWidth: pillMax }}>
        <FilterPopUp
          value={sort}
          defaultValue="Highest Value"
          options={SORT_OPTIONS}
          displayLabel={sortLabel(sort)}
          leadingIcon="swap-vertical"
          accessibilityLabel={`Sort, ${sortLabel(sort)}`}
          align="right"
          resetLabel="Reset sort"
          onChange={onSortChange}
          onReset={() => onSortChange('Highest Value')}
        />
      </View>
    </View>
  );
}
