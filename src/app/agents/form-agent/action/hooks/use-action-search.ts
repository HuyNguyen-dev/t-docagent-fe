import { useState, useCallback } from 'react';
import { useSmartLoading } from '@/hooks/use-smart-loading';
import { useDashboardAction } from '../../../hooks/use-agent';
import { META_DATA, PAGE_SIZE_VIEW_MORE } from '@/constants';

export const useActionSearch = () => {
  const [showSearchInput, setShowSearchInput] = useState(false);

  const {
    data: apiData,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
    isLoading,
    isError,
    searchParams,
    setSearchParams,
    refetch: refetchAction,
    isRefetching,
  } = useDashboardAction({
    page: META_DATA.DEFAULT_PAGE,
    pageSize: PAGE_SIZE_VIEW_MORE,
    filter_no_tools: true,
  });

  const { shouldShowLoading } = useSmartLoading({
    isLoading,
    minimumLoadingTime: 2000,
  });

  const isViewMoreDisabled = !hasNextPage || isFetchingNextPage;

  const handleSearchInputChange = useCallback((value: string) => {
    setSearchParams(value);
  }, [setSearchParams]);

  const handleViewMoreChange = useCallback(() => {
    fetchNextPage();
  }, [fetchNextPage]);

  return {
    showSearchInput,
    setShowSearchInput,
    apiData,
    isFetchingNextPage,
    isViewMoreDisabled,
    shouldShowLoading,
    isError,
    searchParams,
    setSearchParams,
    handleSearchInputChange,
    handleViewMoreChange,
    refetchAction,
    isFetchingAction: isRefetching,
  };
};
