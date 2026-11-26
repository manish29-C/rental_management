import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiFilter, FiX, FiSliders, FiGrid, FiList } from 'react-icons/fi';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import PropertyCard from '../../components/property/PropertyCard';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { propertyService, categoryService, amenityService } from '../../services';

const PropertiesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [properties, setProperties] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    categoryId: searchParams.get('categoryId') || '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'createdAt',
    sortDir: 'DESC',
    page: 0,
    size: 12,
  });

  useEffect(() => {
    categoryService.getAll().then(r => setCategories(r.data.data || [])).catch(() => {});
  }, []);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.keyword) params.keyword = filters.keyword;
      if (filters.categoryId) params.categoryId = filters.categoryId;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      params.sortBy = filters.sortBy;
      params.sortDir = filters.sortDir;
      params.page = filters.page;
      params.size = filters.size;

      const res = await propertyService.getAll(params);
      const data = res.data.data;
      setProperties(data?.content || []);
      setTotalPages(data?.totalPages || 0);
      setTotalElements(data?.totalElements || 0);
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 0 }));
  };

  const clearFilters = () => {
    setFilters({ keyword: '', categoryId: '', minPrice: '', maxPrice: '', sortBy: 'createdAt', sortDir: 'DESC', page: 0, size: 12 });
    setSearchParams({});
  };

  const hasActiveFilters = filters.keyword || filters.categoryId || filters.minPrice || filters.maxPrice;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-16">
        {/* Search Header */}
        <div className="bg-white border-b border-gray-200 sticky top-16 z-30">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              {/* Search */}
              <div className="relative flex-1">
                <FiSearch className="absolute left-3.5 top-3.5 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search by name, city, location..."
                  value={filters.keyword}
                  onChange={e => handleFilterChange('keyword', e.target.value)}
                  className="input-field pl-10"
                />
              </div>

              {/* Category quick filter */}
              <select
                value={filters.categoryId}
                onChange={e => handleFilterChange('categoryId', e.target.value)}
                className="input-field sm:w-48"
              >
                <option value="">All Categories</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>

              {/* Sort */}
              <select
                value={`${filters.sortBy}:${filters.sortDir}`}
                onChange={e => {
                  const [by, dir] = e.target.value.split(':');
                  setFilters(prev => ({ ...prev, sortBy: by, sortDir: dir, page: 0 }));
                }}
                className="input-field sm:w-48"
              >
                <option value="createdAt:DESC">Newest First</option>
                <option value="pricePerNight:ASC">Price: Low to High</option>
                <option value="pricePerNight:DESC">Price: High to Low</option>
              </select>

              {/* Filter toggle */}
              <button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className={`btn-secondary flex items-center gap-2 ${hasActiveFilters ? 'border-brand-blue text-brand-blue' : ''}`}
              >
                <FiSliders size={16} />
                Filters
                {hasActiveFilters && <span className="w-2 h-2 bg-brand-blue rounded-full" />}
              </button>

              {hasActiveFilters && (
                <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm text-red-500 font-medium hover:text-red-700">
                  <FiX size={15} /> Clear
                </button>
              )}
            </div>

            {/* Price filters */}
            {filtersOpen && (
              <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200 flex flex-wrap gap-4 animate-fadeIn">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Min Price (₹/night)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={filters.minPrice}
                    onChange={e => handleFilterChange('minPrice', e.target.value)}
                    className="input-field w-32"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Max Price (₹/night)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Any"
                    value={filters.maxPrice}
                    onChange={e => handleFilterChange('maxPrice', e.target.value)}
                    className="input-field w-32"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <p className="text-gray-600 text-sm">
              {loading ? 'Searching...' : `${totalElements.toLocaleString()} properties found`}
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-24"><LoadingSpinner size="lg" /></div>
          ) : properties.length === 0 ? (
            <EmptyState
              icon={FiSearch}
              title="No properties found"
              description="Try adjusting your search filters or clearing them to see more results."
              action={<button onClick={clearFilters} className="btn-primary">Clear Filters</button>}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {properties.map(p => <PropertyCard key={p.id} property={p} />)}
              </div>
              <Pagination
                currentPage={filters.page}
                totalPages={totalPages}
                onPageChange={page => setFilters(prev => ({ ...prev, page }))}
              />
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PropertiesPage;
