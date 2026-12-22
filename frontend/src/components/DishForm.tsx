import React, { useState, useEffect, useContext } from "react";
import { X } from "lucide-react";
import { StoreContext } from "../context/StoreContext";
import { DishPayload } from "../lib/api/catalogApi";

interface DishFormProps {
    show: boolean;
    setShow: (show: boolean) => void;
    onSubmit: (formData: DishPayload) => void;
    initialData?: {
        name?: string;
        description?: string;
        price?: number;
        category?: string;
        image?: string;
    } | null;
    isUpdating?: boolean;
    isSubmitting?: boolean;
}

const DishForm = ({ show, setShow, onSubmit, initialData, isUpdating, isSubmitting }: DishFormProps) => {
    const { menu_list } = useContext(StoreContext);
    const [data, setData] = useState({
        name: "",
        description: "",
        price: "",
        categoryName: "Salad",
        image: ""
    });

    useEffect(() => {
        if (initialData) {
            setData({
                name: initialData.name || "",
                description: initialData.description || "",
                price:
                    initialData.price !== undefined && initialData.price !== null
                        ? String(initialData.price)
                        : "",
                categoryName: initialData.category || "Salad",
                image: initialData.image || ""
            });
        } else {
            setData({
                name: "",
                description: "",
                price: "",
                categoryName: menu_list?.[0]?.menu_name || "Salad",
                image: ""
            });
        }
    }, [initialData, show, menu_list]);

    if (!show) return null;

    const busy = !!isSubmitting;

    const onChangeHandler = (event: any) => {
        if (busy) return;
        const name = event.target.name;
        const value = event.target.value;
        setData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (busy) return;
        onSubmit({
            ...data,
            price: Number(data.price),
        });
    };

    return (
        <div className="fixed inset-0 z-[110] bg-scrim/60 backdrop-blur-sm flex items-center justify-center animate-fadeIn px-4">
            <form onSubmit={handleSubmit} className="bg-surface w-full max-w-[500px] flex flex-col gap-5 p-8 rounded-2xl shadow-2xl text-ink-soft text-sm overflow-y-auto max-h-[90vh]">
                <div className="flex justify-between items-center text-ink border-b border-line pb-4">
                    <h2 className="text-2xl font-bold tracking-tight">{isUpdating ? "Edit Dish" : "Add New Dish"}</h2>
                    <button
                        type="button"
                        onClick={() => setShow(false)}
                        disabled={busy}
                        className="p-2 hover:bg-surface-strong rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                        <p className="font-semibold text-ink-soft">Image URL</p>
                        <input
                            name="image"
                            onChange={onChangeHandler}
                            value={data.image}
                            disabled={busy}
                            className="outline-none border border-line focus:border-tomato p-3 rounded-xl bg-surface-soft transition-all disabled:cursor-not-allowed disabled:opacity-70"
                            type="text"
                            placeholder="Paste image URL here"
                            required
                        />
                        {data.image && <img src={data.image} alt="preview" className="mt-2 h-20 w-20 object-cover rounded-lg border border-line" />}
                    </div>

                    <div className="flex flex-col gap-2">
                        <p className="font-semibold text-ink-soft">Product Name</p>
                        <input
                            name="name"
                            onChange={onChangeHandler}
                            value={data.name}
                            disabled={busy}
                            className="outline-none border border-line focus:border-tomato p-3 rounded-xl bg-surface-soft transition-all disabled:cursor-not-allowed disabled:opacity-70"
                            type="text"
                            placeholder="e.g. Greek Salad"
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <p className="font-semibold text-ink-soft">Product Description</p>
                        <textarea
                            name="description"
                            onChange={onChangeHandler}
                            value={data.description}
                            disabled={busy}
                            className="outline-none border border-line focus:border-tomato p-3 rounded-xl bg-surface-soft h-[100px] resize-none transition-all disabled:cursor-not-allowed disabled:opacity-70"
                            placeholder="Tell us about the dish..."
                            required
                        />
                    </div>

                    <div className="flex gap-4 sm:gap-6">
                        <div className="flex flex-col gap-2 flex-1">
                            <p className="font-semibold text-ink-soft">Category</p>
                            <select
                                name="categoryName"
                                onChange={onChangeHandler}
                                value={data.categoryName}
                                disabled={busy}
                                className="outline-none border border-line focus:border-tomato p-3 rounded-xl bg-surface-soft transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {menu_list?.map((item: any) => (
                                    <option key={item.id} value={item.menu_name}>{item.menu_name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <p className="font-semibold text-ink-soft">Price (₹)</p>
                            <input
                                name="price"
                                onChange={onChangeHandler}
                                value={data.price}
                                disabled={busy}
                                className="outline-none border border-line focus:border-tomato p-3 rounded-xl bg-surface-soft transition-all disabled:cursor-not-allowed disabled:opacity-70"
                                type="number"
                                placeholder="20"
                                required
                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={busy}
                    className="mt-4 p-4 bg-contrast text-on-contrast font-bold rounded-xl hover:bg-contrast/90 transition-all shadow-lg hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {busy
                        ? isUpdating
                            ? "UPDATING DISH..."
                            : "ADDING DISH..."
                        : isUpdating
                          ? "UPDATE DISH"
                          : "ADD DISH"}
                </button>
            </form>
        </div>
    );
};

export default DishForm;
