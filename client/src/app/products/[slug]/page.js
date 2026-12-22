
import ProductDetails from "./ProductDetails";

export const instant = false;

export default async function ProductPage({ params }) {
    const { slug } = await params;

    return <ProductDetails slug={slug} />;
}
