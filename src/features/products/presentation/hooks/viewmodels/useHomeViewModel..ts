import { useShopStore } from "../../../../../store/useShopStore";
import { useCartViewModel } from "../../../../cart/presentation/viewmodels/useCartViewModel";
import { useWishlistViewModel } from "../../../../wishlist/presentation/viewmodels/useWishlistViewModel";
import { useHomeFeedQuery } from "../useHomeFeedQuery";

export const useHomeViewModel = () => {
    const {
        data: products = [],
        isLoading,
        isError,
        refetch,
    } = useHomeFeedQuery();

    const { wishlist, toggleWishlist, isInWishlist } = useWishlistViewModel();
    const { addToCart, cartCount } = useCartViewModel();
    const user = useShopStore((state) => state.user);

    return {
        products,
        isLoading,
        isError,
        refetch,

        wishlist,
        toggleWishlist,
        isInWishlist,
        addToCart,
        cartCount,
        user,
    };
};
