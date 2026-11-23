export type RootStackParamList = {
  Login: undefined;
  MainTabs: {
    userName: string;
  };
};

export type MainTabParamList = {
  HomeStack: {
    userName: string;
  };
  Wishlist: undefined;
  Cart: undefined;
  Profile: undefined;
};

export type HomeStackParamList={
    Home:{userName : string};
    ProductDetails :{
        productId : string;
        productName : string;
    }
}