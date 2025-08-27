import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";

interface CollectionFiltersProps {
  onFilterChange: (filters: FilterOptions) => void;
  filters: FilterOptions;
  category: string;
}

export interface FilterOptions {
  search: string;
  sortBy: 'title' | 'price' | 'author' | 'franchise' | 'label';
  sortOrder: 'asc' | 'desc';
}

export function CollectionFilters({ onFilterChange, filters, category }: CollectionFiltersProps) {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-6">
      <div className="flex-1">
        <Input
          placeholder={t.searchItems}
          value={filters.search}
          onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
          className="w-full"
        />
      </div>
      <div className="flex gap-2">
        <Select
          value={filters.sortBy}
          onValueChange={(value: 'title' | 'price' | 'author' | 'franchise' | 'label') =>
            onFilterChange({ ...filters, sortBy: value })
          }
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t.sortBy} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="title">{t.title}</SelectItem>
            <SelectItem value="price">{t.price}</SelectItem>
            <SelectItem value="author">{t.author}</SelectItem>
            {category === 'vinilos' ? (
              <SelectItem value="label">{t.label}</SelectItem>
            ) : (
              <SelectItem value="franchise">{t.franchise}</SelectItem>
            )}
          </SelectContent>
        </Select>
        <Select
          value={filters.sortOrder}
          onValueChange={(value: 'asc' | 'desc') =>
            onFilterChange({ ...filters, sortOrder: value })
          }
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder={t.order} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="asc">{t.ascending}</SelectItem>
            <SelectItem value="desc">{t.descending}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
