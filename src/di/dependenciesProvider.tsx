import { createContext, useContext, useMemo } from 'react';

import { AuthRepositoryImpl } from '../features/auth/data/repositories/auth.repository.impl';
import { SignupUseCase } from '../features/auth/domain/usecases/signup.usecase';
import { SignInUseCase } from '../features/auth/domain/usecases/signin.usecase';
import { GetCurrentUserUseCase } from '../features/auth/domain/usecases/get_current_user.usecase';

import { CartRepositoryImpl } from '../features/cart/data/repositories/cart.repository.impl';
import { GetCartUseCase } from '../features/cart/domain/usecases/get_cart.usecase';
import { AddToCartUseCase } from '../features/cart/domain/usecases/add_to_cart.usecase';
import { UpdateCartItemUseCase } from '../features/cart/domain/usecases/update_cart_item.usecase';
import { RemoveCartItemUseCase } from '../features/cart/domain/usecases/remove_cart_item.usecase';
import { ClearCartUseCase } from '../features/cart/domain/usecases/clear_cart.usecase';

import { WishlistRepositoryImpl } from '../features/wishlist/data/repositories/wishlist.repository.impl';
import { GetWishlistUseCase } from '../features/wishlist/domain/usecases/get_wishlist.usecase';
import { ToggleWishlistUseCase } from '../features/wishlist/domain/usecases/toggle_wishlist.usecase';

import { PaymentRepositoryImpl } from '../features/payments/data/repositories/payment.repository.impl';
import { InitiatePaymentUseCase } from '../features/payments/domain/usecases/initiate_payment.usecase';
import { VerifyPaymentUseCase } from '../features/payments/domain/usecases/verify_payment.usecase';
import { GetPaymentStatusUseCase } from '../features/payments/domain/usecases/get_payment_status.usecase';

import { OrderRepositoryImpl } from '../features/orders/data/repositories/order.repository.impl';
import { GetOrdersUseCase } from '../features/orders/domain/usecases/get_orders.usecase';
import { GetOrderByIdUseCase } from '../features/orders/domain/usecases/get_order_by_id.usecase';
import { CancelOrderUseCase } from '../features/orders/domain/usecases/cancel_order.usecase';
import { AdvanceOrderStepUseCase } from '../features/orders/domain/usecases/advance_order_step.usecase';

import { AddressRepositoryImpl } from '../features/addresses/data/repositories/address.repository.impl';
import { ListAddressesUseCase } from '../features/addresses/domain/usecases/list_addresses.usecase';
import { CreateAddressUseCase } from '../features/addresses/domain/usecases/create_address.usecase';
import { DeleteAddressUseCase } from '../features/addresses/domain/usecases/delete_address.usecase';

import { ProductRepositoryImpl } from '../features/products/data/repositories/product.repository.impl';
import { GetProductsUseCase } from '../features/products/domain/usecases/get_products.usecase';

type AppDependencies = {
  signupUseCase: SignupUseCase;
  signInUseCase: SignInUseCase;
  getCurrentUserUseCase: GetCurrentUserUseCase;

  getCartUseCase: GetCartUseCase;
  addToCartUseCase: AddToCartUseCase;
  updateCartItemUseCase: UpdateCartItemUseCase;
  removeCartItemUseCase: RemoveCartItemUseCase;
  clearCartUseCase: ClearCartUseCase;

  getWishlistUseCase: GetWishlistUseCase;
  toggleWishlistUseCase: ToggleWishlistUseCase;

  initiatePaymentUseCase: InitiatePaymentUseCase;
  verifyPaymentUseCase: VerifyPaymentUseCase;
  getPaymentStatusUseCase: GetPaymentStatusUseCase;

  getOrdersUseCase: GetOrdersUseCase;
  getOrderByIdUseCase: GetOrderByIdUseCase;
  cancelOrderUseCase: CancelOrderUseCase;
  advanceOrderStepUseCase: AdvanceOrderStepUseCase;

  listAddressesUseCase: ListAddressesUseCase;
  createAddressUseCase: CreateAddressUseCase;
  deleteAddressUseCase: DeleteAddressUseCase;

  getProductsUseCase: GetProductsUseCase;
};

const DependenciesContext = createContext<AppDependencies | null>(null);

export const DependenciesProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const dependencies = useMemo(() => {
    const authRepository = new AuthRepositoryImpl();
    const cartRepository = new CartRepositoryImpl();
    const wishlistRepository = new WishlistRepositoryImpl();
    const paymentRepository = new PaymentRepositoryImpl();
    const orderRepository = new OrderRepositoryImpl();
    const addressRepository = new AddressRepositoryImpl();
    const productRepository = new ProductRepositoryImpl();

    return {
      signupUseCase: new SignupUseCase(authRepository),
      signInUseCase: new SignInUseCase(authRepository),
      getCurrentUserUseCase: new GetCurrentUserUseCase(authRepository),

      getCartUseCase: new GetCartUseCase(cartRepository),
      addToCartUseCase: new AddToCartUseCase(cartRepository),
      updateCartItemUseCase: new UpdateCartItemUseCase(cartRepository),
      removeCartItemUseCase: new RemoveCartItemUseCase(cartRepository),
      clearCartUseCase: new ClearCartUseCase(cartRepository),

      getWishlistUseCase: new GetWishlistUseCase(wishlistRepository),
      toggleWishlistUseCase: new ToggleWishlistUseCase(wishlistRepository),

      initiatePaymentUseCase: new InitiatePaymentUseCase(paymentRepository),
      verifyPaymentUseCase: new VerifyPaymentUseCase(paymentRepository),
      getPaymentStatusUseCase: new GetPaymentStatusUseCase(paymentRepository),

      getOrdersUseCase: new GetOrdersUseCase(orderRepository),
      getOrderByIdUseCase: new GetOrderByIdUseCase(orderRepository),
      cancelOrderUseCase: new CancelOrderUseCase(orderRepository),
      advanceOrderStepUseCase: new AdvanceOrderStepUseCase(orderRepository),

      listAddressesUseCase: new ListAddressesUseCase(addressRepository),
      createAddressUseCase: new CreateAddressUseCase(addressRepository),
      deleteAddressUseCase: new DeleteAddressUseCase(addressRepository),

      getProductsUseCase: new GetProductsUseCase(productRepository),
    };
  }, []);

  return (
    <DependenciesContext.Provider value={dependencies}>
      {children}
    </DependenciesContext.Provider>
  );
};

export const useDependencies = () => {
  const context = useContext(DependenciesContext);

  if (!context) {
    throw new Error(
      'useDependencies must be used inside DependenciesProvider',
    );
  }

  return context;
};
