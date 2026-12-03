export const useTreeSearch = () => {
  const searchQuery = useState<string>(
    'tree-search-query',
    () => ''
  )

  return {
    searchQuery
  }
}