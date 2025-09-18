'use client'
import React, { useEffect, useState } from 'react'
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useProducts } from '@/hooks/useProducts'
import { cn } from '@/lib/utils'
import { Loader2, Plus, X } from 'lucide-react'
import { Reorder } from 'framer-motion'

function GroupProductsSheet({ open, onOpenChange, group, onProductsAdd, updatingProducts, updateProductsError }) {
    const { productsQuery, availableProductsQuery } = useProducts()
    const allProducts = availableProductsQuery?.data || productsQuery?.data || []

    const [searchTerm, setSearchTerm] = useState('')
    const [selectedProducts, setSelectedProducts] = useState([]) // ids
    const [visibleProducts, setVisibleProducts] = useState([]) // full product objects (orderable)

    // normalize group products into objects when sheet opens or allProducts change
    useEffect(() => {
        if (!open) return
        const ids = (group?.products ?? []).map(p => (typeof p === 'string' ? p : (p._id || p)))
        setSelectedProducts(ids)

        // Map to product objects (if available), otherwise keep placeholder id object
        const objs = ids.map(id => {
            const found = allProducts.find(ap => (ap._id || ap) === id)
            return found ? found : { _id: id } // fallback
        })
        setVisibleProducts(objs)
    }, [open, group, allProducts])

    // filtered left list (available products)
    const filteredProducts = allProducts
        .filter(p => p?.active && (p.totalStock ?? 0) > 0)
        .filter(p => p.fullName?.toLowerCase().includes(searchTerm.toLowerCase()))

    const isSelected = (productId) => selectedProducts.includes(productId)

    const addProduct = (product) => {
        const id = product._id || product
        if (isSelected(id)) return
        setSelectedProducts(prev => [...prev, id])
        setVisibleProducts(prev => [...prev, product])
    }

    const removeProductById = (productId) => {
        setSelectedProducts(prev => prev.filter(id => id !== productId))
        setVisibleProducts(prev => prev.filter(p => (p._id || p) !== productId))
    }

    const handleSave = async () => {
        const data = {
            products: selectedProducts,
            groupId: group._id
        }
        try {
            await onProductsAdd(data)
            onOpenChange(false)
        } catch (err) {
            console.log(err)
        }
        if (updateProductsError) {
            console.log(updateProductsError)
        }
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-[95vw] md:min-w-[90vw] overflow-hidden pb-1 flex flex-col items-start justify-start gap-0">
                <SheetHeader className={'pb-0'}>
                    <SheetTitle>{group?.name}</SheetTitle>
                    <SheetDescription>Add Products in Group</SheetDescription>
                </SheetHeader>

                <div className="px-4 mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* LEFT: All available products */}
                    <div className="border rounded-lg p-3 flex flex-col h-[88vh] overscroll-y-scroll bg-gray-100">
                        <div className="flex items-center gap-2 mb-3">
                            <Label className="min-w-0 flex-1">Search Products</Label>
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Type to search..."
                                className="border rounded px-2 py-1 w-full md:w-2/3 text-sm bg-white"
                            />
                        </div>

                        <div className="flex-1 h-[70vh] overflow-auto">
                            {filteredProducts.length === 0 && (
                                <p className="text-sm text-gray-500">No products found.</p>
                            )}

                            <div className="grid grid-cols-2 gap-3">
                                {filteredProducts.map(product => {
                                    const id = product._id || product
                                    const selected = isSelected(id)
                                    return (
                                        <div
                                            key={id}
                                            className={cn(
                                                "flex gap-3 p-2 border rounded-md items-start bg-white",
                                                selected ? "border-2 border-blue-400" : "border-gray-200"
                                            )}
                                        >
                                            <img
                                                src={product.images?.[0]}
                                                alt={product.fullName}
                                                className="w-16 h-16 object-cover rounded"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-medium line-clamp-3">{product.fullName}</p>

                                                <div className="mt-1 text-xs">
                                                    {product.regularPrice ? (
                                                        <span className="text-[11px] line-through mr-2">₹{product.regularPrice}</span>
                                                    ) : null}
                                                    <span className="text-[12px] font-semibold">
                                                        ₹{product.sellingPrice && product.sellingPrice.length
                                                            ? product.sellingPrice[product.sellingPrice.length - 1].price
                                                            : product.basePrice ?? 'N/A'}
                                                    </span>
                                                </div>

                                                <div className="mt-2 flex flex-wrap gap-1">
                                                    {product.variants && typeof product.variants === 'object' && Object.keys(product.variants).slice(0, 3).map((v, idx) => (
                                                        <span key={v + idx} className="text-[10px] px-2 py-0.5 border rounded-full">{v}</span>
                                                    ))}
                                                </div>

                                                <p className="mt-2 text-[11px] text-muted-foreground">Stock: {product.totalStock ?? 0}</p>
                                            </div>

                                            <div className="shrink-0 self-center">
                                                {!selected ? (
                                                    <button
                                                        onClick={() => addProduct(product)}
                                                        className="p-1 rounded-full border hover:bg-gray-100"
                                                        title="Add to group"
                                                    >
                                                        <Plus size={16} />
                                                    </button>
                                                ) : (
                                                    <div className="text-[11px] px-2 py-1 text-center">Added</div>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: Group products (orderable) */}
                    <div className="relative border rounded-lg p-3 flex flex-col h-[88vh] overscroll-y-scroll bg-gray-100">
                        {/* Static save button top-right */}
                        <div className="absolute top-1 right-3">
                            <Button onClick={handleSave} disabled={updatingProducts}>
                                {updatingProducts ? <Loader2 className="animate-spin mr-2" /> : null}
                                Save
                            </Button>
                        </div>

                        <div className="mb-5">
                            <Label>Products in Group</Label>
                        </div>

                        <div className="flex-1 h-[70vh] overflow-auto">
                            {visibleProducts.length === 0 && (
                                <p className="text-sm text-gray-500">No products in this group.</p>
                            )}

                            <Reorder.Group axis="y" values={visibleProducts} onReorder={(items) => {
                                setVisibleProducts(items)
                                setSelectedProducts(items.map(it => it._id || it))
                            }} className="space-y-3">
                                {visibleProducts.map(product => {
                                    const id = product._id || product
                                    return (
                                        <Reorder.Item key={id} value={product} className="cursor-grab">
                                            <div className="flex gap-3 p-2 border rounded-md items-start bg-white">
                                                <img
                                                    src={product.images?.[0]}
                                                    alt={product.fullName}
                                                    className="w-16 h-16 object-cover rounded"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-medium line-clamp-3">{product.fullName}</p>
                                                    <div className="mt-1 text-xs">
                                                        {product.regularPrice ? (
                                                            <span className="text-[11px] line-through mr-2">₹{product.regularPrice}</span>
                                                        ) : null}
                                                        <span className="text-[12px] font-semibold">
                                                            ₹{product.sellingPrice && product.sellingPrice.length
                                                                ? product.sellingPrice[product.sellingPrice.length - 1].price
                                                                : product.basePrice ?? 'N/A'}
                                                        </span>
                                                    </div>

                                                    <div className="mt-2 flex flex-wrap gap-1">
                                                        {product.variants && typeof product.variants === 'object' && Object.keys(product.variants).slice(0, 3).map((v, idx) => (
                                                            <span key={v + idx} className="text-[10px] px-2 py-0.5 border rounded-full">{v}</span>
                                                        ))}
                                                    </div>

                                                    <p className="mt-2 text-[11px] text-muted-foreground">Stock: {product.totalStock ?? 0}</p>
                                                </div>

                                                <div className="shrink-0 self-center">
                                                    <button
                                                        onClick={() => removeProductById(id)}
                                                        className="p-1 rounded-full border hover:bg-gray-100"
                                                        title="Remove from group"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </Reorder.Item>
                                    )
                                })}
                            </Reorder.Group>
                        </div>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    )
}

export default GroupProductsSheet
