import React, { useContext, useEffect, useState } from 'react'
import Header from '../components/Header'
import ExploreMenu from '../components/ExploreMenu'
import FoodDisplay from '../components/FoodDisplay'
import AppDownload from '../components/AppDownload'
import useCatalog from '../hooks/useCatalog'
import { StoreContext } from '../context/StoreContext'
import { LoaderCircle } from 'lucide-react'

const Home = ({ searchQuery, setSearchQuery }: {
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
}) => {
  const [category, setCategory] = useState("All");
  const { catalog, loading, error, success, errorMessage, refetch } = useCatalog();
  const { setFoodList, setMenuList } = useContext(StoreContext);

  useEffect(() => {
    if (catalog?.food_list) {
      setFoodList(catalog.food_list);
    }
    if (catalog?.menu_list) {
      setMenuList(catalog.menu_list);
    }
  }, [catalog, setFoodList, setMenuList]);

  return (
    <div>
      <Header />

      {loading && (
        <div className="flex min-h-[360px] items-center justify-center">
          <LoaderCircle className="h-10 w-10 animate-spin text-brand-text" />
        </div>
      )}

      {error && (
        <div className="my-12 flex min-h-[260px] flex-col items-center justify-center gap-4 rounded-2xl border border-danger-line bg-danger-soft px-6 text-center">
          <h2 className="text-2xl font-semibold text-ink">Oops, something went wrong</h2>
          <p className="max-w-md text-sm text-ink-soft">{errorMessage}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-on-brand transition hover:bg-brand-hover"
          >
            Try again
          </button>
        </div>
      )}

      {success && catalog && (
        <>
          <ExploreMenu
            category={category}
            setCategory={setCategory}
            menuList={catalog.menu_list}
          />
          <FoodDisplay
            category={category}
            foodList={catalog.food_list}
            searchQuery={searchQuery}
          />
        </>
      )}

      <AppDownload />
    </div>
  )
}

export default Home;
