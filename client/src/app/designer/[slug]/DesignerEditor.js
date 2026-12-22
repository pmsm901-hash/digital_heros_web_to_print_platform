
"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, FabricText, FabricImage } from "fabric";

export default function DesignerEditor({ slug, configuration }) {
    const canvasElement = useRef(null);
    const fabricCanvas = useRef(null);

    const [product, setProduct] = useState(null);
    const [textValue, setTextValue] = useState("Your Custom Text");
    const [selectedColor, setSelectedColor] = useState("#222222");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [hasSelection, setHasSelection] = useState(false);
    const [canvasReady, setCanvasReady] = useState(false);

    const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    const storageKey = `digitalHeroesDesign_${slug}`;

    // Load product details
    useEffect(() => {
        let active = true;

        async function loadProduct() {
            try {
                const response = await fetch(`${apiUrl}/api/products`);
                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || "Unable to load product.");
                }

                const foundProduct = result.products.find(
                    (item) => item.slug === slug
                );

                if (!foundProduct) {
                    throw new Error("Product not found.");
                }

                if (active) {
                    setProduct(foundProduct);
                }
            } catch (error) {
                if (active) setMessage(error.message);
            } finally {
                if (active) setLoading(false);
            }
        }

        loadProduct();

        return () => {
            active = false;
        };
    }, [slug, apiUrl]);

    // Initialize Fabric canvas
    
useEffect(() => {
        if (!product) return;

    const element = canvasElement.current;

    if (!element) {
        console.error("Canvas HTML element not found.");
        return;
    }

    let canvas;

    try {
        canvas = new Canvas(element, {
            width: 900,
            height: 560,
            backgroundColor: "#ffffff",
            preserveObjectStacking: true,
            selection: true
        });

        fabricCanvas.current = canvas;
        setCanvasReady(true);

        console.log("Fabric canvas initialized:", canvas);

        const updateSelection = () => {
            const selected = canvas.getActiveObject();

            setHasSelection(Boolean(selected));

            if (
                selected &&
                typeof selected.fill === "string"
            ) {
                setSelectedColor(selected.fill);
            }
        };

        canvas.on("selection:created", updateSelection);
        canvas.on("selection:updated", updateSelection);
        canvas.on("selection:cleared", updateSelection);

        const savedDesign = localStorage.getItem(storageKey);

        if (savedDesign) {
            canvas.loadFromJSON(JSON.parse(savedDesign))
                .then(() => {
                    canvas.requestRenderAll();
                })
                .catch((error) => {
                    console.error("Design restore error:", error);
                    setMessage("Could not restore the saved design.");
                });
        }

    } catch (error) {
        console.error("Canvas initialization error:", error);
        setMessage("Unable to initialize the design canvas.");
    }

    return () => {
        setCanvasReady(false);
        fabricCanvas.current = null;

        if (canvas) {
            canvas.dispose();
        }
    };
}, [storageKey,product]);


    // Add text
    


const addText = () => {
    const canvas = fabricCanvas.current;

    if (!canvas) {
        setMessage("Canvas is not initialized.");
        return;
    }

    if (!textValue.trim()) {
        setMessage("Please enter some text first.");
        return;
    }

    try {
        const text = new FabricText(textValue, {
            left: 150,
            top: 150,
            fontSize: 40,
            fill: selectedColor || "#222222",
            fontFamily: "Arial",
            fontWeight: "bold",
            opacity: 1,
            visible: true,
            selectable: true,
            evented: true
        });

        canvas.add(text);
        canvas.setActiveObject(text);
        canvas.bringObjectToFront(text);
        canvas.renderAll();

        setHasSelection(true);
        setMessage("Text added successfully. Drag, resize, or rotate it.");
    } catch (error) {
        console.error("Add text error:", error);
        setMessage(error.message || "Unable to add text.");
    }
};




    // Upload image
    const uploadImage = async (event) => {
        const file = event.target.files?.[0];
        const canvas = fabricCanvas.current;

        if (!file || !canvas) return;

        if (!file.type.startsWith("image/")) {
            setMessage("Please select a valid image file.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setMessage("Image size must be less than 5 MB.");
            event.target.value = "";
            return;
        }

        try {
            const imageUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(new Error("Image upload failed."));

                reader.readAsDataURL(file);
            });

            const image = await FabricImage.fromURL(imageUrl);

            image.set({
                left: 100,
                top: 100,
                scaleX: Math.min(250 / image.width, 1),
                scaleY: Math.min(250 / image.height, 1)
            });

            canvas.add(image);
            canvas.setActiveObject(image);
            canvas.renderAll();

            setMessage("Image added to your design.");
        } catch (error) {
            setMessage(error.message || "Unable to upload image.");
        }

        event.target.value = "";
    };

    // Change selected object color
    const changeColor = (color) => {
        setSelectedColor(color);

        const canvas = fabricCanvas.current;
        const selected = canvas?.getActiveObject();

        if (!selected) return;

        selected.set("fill", color);
        canvas.renderAll();
    };

    // Delete selected object
    const deleteSelected = () => {
        const canvas = fabricCanvas.current;
        const selected = canvas?.getActiveObject();

        if (!canvas || !selected) return;

        canvas.remove(selected);
        canvas.discardActiveObject();
        canvas.renderAll();
        setHasSelection(false);
    };

    // Save design locally
    const saveDesign = () => {
        const canvas = fabricCanvas.current;

        if (!canvas || !product) return;

        try {
            const designData = {
                productId: product.id,
                productSlug: slug,
                configuration,
                canvas: canvas.toJSON(),
                savedAt: new Date().toISOString()
            };

            localStorage.setItem(
                storageKey,
                JSON.stringify(designData.canvas)
            );

            localStorage.setItem(
                `${storageKey}_details`,
                JSON.stringify({
                    productId: designData.productId,
                    productSlug: designData.productSlug,
                    configuration: designData.configuration,
                    savedAt: designData.savedAt
                })
            );

            setMessage("Design saved successfully in this browser.");
        } catch {
            setMessage("Unable to save design. Please check browser storage.");
        }
    };

    if (loading) {
        return <main className="designer-page"><h2>Loading designer...</h2></main>;
    }

    if (!product) {
        return (
            <main className="designer-page">
                <h2>Unable to open designer</h2>
                <p>{message || "Product not found."}</p>
            </main>
        );
    }

    return (
        <main className="designer-page">
            <div className="designer-container">
                <div className="designer-heading">
                    <div>
                        <span className="eyebrow">ONLINE DESIGN STUDIO</span>
                        <h1>Customize {product.name}</h1>
                        <p>Create your own print design.</p>
                    </div>
                </div>

                <div className="designer-product-info">
                    <p><strong>Size:</strong> {configuration.size}</p>
                    <p><strong>Material:</strong> {configuration.material}</p>
                    <p><strong>Orientation:</strong> {configuration.orientation}</p>
                    <p><strong>Quantity:</strong> {configuration.quantity}</p>
                </div>

                <div className="designer-workspace">
                    <aside className="designer-toolbar">
                        <h2>Design Tools</h2>

                        <label htmlFor="design-text">Text</label>
                        <input
                            id="design-text"
                            type="text"
                            value={textValue}
                            onChange={(event) => setTextValue(event.target.value)}
                            placeholder="Enter your text"
                        />

                       <button
    type="button"
    onClick={addText}
    disabled={!canvasReady}
>
    {canvasReady ? "Add Text" : "Loading Canvas..."}
</button>

                        <label htmlFor="design-image">Upload Image</label>
                        <input
                            id="design-image"
                            type="file"
                            accept="image/*"
                            onChange={uploadImage}
                        />

                        <label htmlFor="design-color">Object Color</label>
                        <input
                            id="design-color"
                            type="color"
                            value={selectedColor}
                            onChange={(event) => changeColor(event.target.value)}
                        />

                        <button
                            type="button"
                            onClick={deleteSelected}
                            disabled={!hasSelection}
                            className="designer-delete-button"
                        >
                            Delete Selected
                        </button>

                        <button
                            type="button"
                            onClick={saveDesign}
                            className="designer-save-button"
                        >
                            Save Design
                        </button>

                        <p className="designer-help">
                            Select an object on the canvas to move, resize,
                            rotate, or change its color. Double-click text to edit it.
                        </p>
                    </aside>

                    <section className="designer-canvas-section">
                        <div className="designer-canvas-wrapper">
                            <canvas ref={canvasElement} />
                        </div>
                    </section>
                </div>

                {message && (
                    <p className="designer-message">{message}</p>
                )}
            </div>
        </main>
    );
}
