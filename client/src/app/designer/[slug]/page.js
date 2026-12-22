
import DesignerEditor from "./DesignerEditor";

export const instant = false;

export default async function DesignerPage({ params, searchParams }) {
    const { slug } = await params;
    const query = await searchParams;

    const configuration = {
        size: query?.size || "Small",
        material: query?.material || "Standard",
        orientation: query?.orientation || "Portrait",
        quantity: Number(query?.quantity || 10)
    };

    return (
        <DesignerEditor
            slug={slug}
            configuration={configuration}
        />
    );
}
