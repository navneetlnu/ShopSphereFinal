export interface Product {
    productID: number;
    SellerID: number;
    name: string;
    categoryID: number;
    sku: string;
    price: number;
    status: string;
}

export interface CreateProduct {
    name: string;
    categoryID: number;
    sku: string;
    price: number;
}

export interface category {
    categoryID: number;
    name: string;
    parentCategoryID: number | null;
}