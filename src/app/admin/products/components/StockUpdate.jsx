"use client";

import React from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Check, Loader2 } from "lucide-react";
import { useProducts } from "@/hooks/useProducts";

/* ------------------ META CONFIG ------------------ */
const STOCK_TYPE_META = {
  "stock-in": {
    label: "Stock In",
    color: "bg-green-100 text-green-700",
    sign: "+",
  },
  "add-item": {
    label: "Order Edit: Add Item",
    color: "bg-pink-100 text-pink-700",
    sign: "-",
  },
  "remove-item": {
    label: "Order Edit: Remove Item",
    color: "bg-cyan-100 text-cyan-700",
    sign: "+",
  },
  purchase: {
    label: "Purchase",
    color: "bg-red-100 text-red-700",
    sign: "-",
  },
  "purchase-restore": {
    label: "Purchase Restore",
    color: "bg-lime-100 text-lime-700",
    sign: "+",
  },
  cancel: {
    label: "Order Cancel",
    color: "bg-blue-100 text-blue-700",
    sign: "+",
  },
  reject: {
    label: "Order Reject",
    color: "bg-purple-100 text-purple-700",
    sign: "+",
  },
  return: {
    label: "Return",
    color: "bg-yellow-100 text-yellow-800",
    sign: "+",
  },
};

/* ------------------ FORM ------------------ */
const formSchema = z.object({
  variantName: z.string({ required_error: "Variant Name is required" }),
  vendor: z.string().optional(),
  quantity: z.coerce.number({
    required_error: "Quantity is required",
  }),
  purchasePrice: z.coerce.number().optional(),
});

function StockUpdate({ open, onOpenChange, product }) {
  const { addProductStock, markProductChecked, getStockHistoryByProductQuery } = useProducts({
    page: 1,
    limit: 50,
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      variantName: "",
      vendor: "",
      quantity: 0,
      purchasePrice: 0,
    },
  });

  const SProduct = product || {}
  const stockRes = getStockHistoryByProductQuery(product?._id);
  const stockHistory = stockRes?.data || [];

  /* ------------------ FILTER STATE ------------------ */
  const [typeFilter, setTypeFilter] = React.useState("all");
  const [variantFilter, setVariantFilter] = React.useState("all");

  const variants = React.useMemo(
    () =>
      Array.from(
        new Set(stockHistory.map((s) => s.variantName).filter(Boolean))
      ),
    [stockHistory]
  );

  const filteredHistory = stockHistory.filter((item) => {
    if (typeFilter !== "all" && item.type !== typeFilter) return false;
    if (variantFilter !== "all" && item.variantName !== variantFilter)
      return false;
    return true;
  });

  async function checkProduct() {
    await markProductChecked.mutateAsync({
      id: product._id,
    });
    form.reset();
    onOpenChange(false);
  }

  async function onSubmit(values) {
    await addProductStock.mutateAsync({
      ...values,
      productId: product._id,
    });
    form.reset();
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full md:min-w-3xl overflow-y-auto pb-6">
        <SheetHeader>
          <SheetTitle>
            <div className="flex items-center">
              <button
                onClick={checkProduct}
                className={`
                  outline-none se text-xs flex justify-center items-center p-1 rounded-full 
                  ${product?.isChecked ? "cursor-not-allowed bggreen-100 text-green-500" : "bggray-100 text-gray-500"}`}
                  disabled={markProductChecked.isLoading || product?.isChecked}
                  >
                <Check size={14} />
              </button>
                Add Stock
            </div>
          </SheetTitle>
          <SheetDescription>
            {/* <div className="flex justify-center items-center"> */}
              {product?.fullName}
              {/* <button
                onClick={checkProduct}
                className={`cursor-text se text-xs flex justify-center items-center p-1 rounded-full ${product?.isChecked ? "cursor-not-allowed bg-green-100 text-green-500" : "bg-gray-100 text-gray-500"}`}
                disabled={markProductChecked.isLoading || product?.isChecked}
              >
                <Check size={14} />
              </button>
            </div> */}
          </SheetDescription>
        </SheetHeader>

        {/* ------------------ ADD STOCK FORM ------------------ */}
        <div className="px-4 mt-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="variantName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Variant</FormLabel>
                      <FormControl>
                        <Input placeholder="Blue" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="vendor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vendor</FormLabel>
                      <FormControl>
                        <Input placeholder="ABC Supplier" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="purchasePrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Purchase Price</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  "Add Stock"
                )}
              </Button>
            </form>
          </Form>
        </div>

        <div className="flex flex-wrap gap-2 px-4">
          {SProduct?.variants && Object.entries(SProduct.variants).length > 0 &&
            Object.entries(SProduct.variants).map(([key, value], idx) => (
              <div key={idx} className="bg-gray-100 rounded p-3 text-sm flex gap-1">
                <strong>{key}:</strong>
                <p>{value}</p>
              </div>
            ))
          }
        </div>
        {/* ------------------ FILTERS ------------------ */}
        <div className="px-4 mt-4 flex gap-3 flex-wrap">
          <select
            className="border rounded px-2 py-1 text-sm"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Types</option>
            {Object.keys(STOCK_TYPE_META).map((t) => (
              <option key={t} value={t}>
                {STOCK_TYPE_META[t].label}
              </option>
            ))}
          </select>

          <select
            className="border rounded px-2 py-1 text-sm"
            value={variantFilter}
            onChange={(e) => setVariantFilter(e.target.value)}
          >
            <option value="all">All Variants</option>
            {variants.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {/* ------------------ STOCK HISTORY TABLE ------------------ */}
        <div className="px-4 mt-2">
          {filteredHistory.length === 0 ? (
            <p className="text-sm text-gray-500">No stock history found.</p>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Variant</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredHistory.map((s, i) => {
                    const meta = STOCK_TYPE_META[s.type] || {};
                    return (
                      <TableRow key={s._id}>
                        <TableCell>{i + 1}</TableCell>

                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${meta.color}`}
                          >
                            {meta.label || s.type}
                          </span>
                        </TableCell>

                        <TableCell>
                          {s.variantName || "-"}
                        </TableCell>

                        <TableCell
                          className={`font-semibold ${meta.sign === "-"
                              ? "text-red-600"
                              : "text-green-600"
                            }`}
                        >
                          {meta.sign}
                          {s.quantity}
                        </TableCell>

                        <TableCell className="text-sm text-gray-600">
                          {s.previousStock ?? "-"} → {s.updatedStock ?? "-"}
                        </TableCell>

                        <TableCell>
                          {s.purchasePrice ? `₹${s.purchasePrice}` : "-"}
                        </TableCell>

                        <TableCell>
                          {s.vendor ? `${s.vendor}` : "-"}
                        </TableCell>

                        <TableCell>{s.orderId || "-"}</TableCell>

                        <TableCell className="text-sm">
                          {format(
                            new Date(s.createdAt),
                            "dd MMM yyyy, hh:mm a"
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default StockUpdate;



// import React from 'react'
// import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger, } from "@/components/ui/sheet"
// import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
// import { z } from 'zod'
// import { useForm } from 'react-hook-form'
// import { zodResolver } from '@hookform/resolvers/zod'
// import { Input } from '@/components/ui/input'
// import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, } from "@/components/ui/table"
// import { format } from "date-fns"
// import { Button } from '@/components/ui/button'
// import { Loader2 } from 'lucide-react'
// import { useProducts } from '@/hooks/useProducts'

// const formSchema = z.object({
//     variantName: z.string({
//         required_error: 'Variant Name is required',
//     }),
//     vendor: z.string().optional(),
//     quantity: z.coerce.number({
//         required_error: 'Quantity is required',
//         invalid_type_error: 'Quantity must be a number',
//     }),
//     purchasePrice: z.coerce.number().optional()
// });

// function StockUpdate({ open, onOpenChange, product }) {
//     const { addProductStock, getStockHistoryByProductQuery } = useProducts({ page: 1, limit: 10 })

//     const form = useForm({
//         resolver: zodResolver(formSchema),
//         mode: 'onSubmit',
//         defaultValues: {
//             variantName: '',
//             vendor: '',
//             quantity: 0,
//             purchasePrice: 0,
//         },
//     });

//     const SProduct = product || {}

//     // console.log(SProduct)

//     const st = getStockHistoryByProductQuery(product?._id) || [];
//     console.log("Stock: ", st?.data);

//     // const stockHistory = product?.stock || []
//     const stockHistory = st && st?.data || []

//     // console.log(product)

//     async function onSubmit(values) {
//         const data = {
//             ...values,
//             productId: product._id
//         }
//         await addProductStock.mutateAsync(data)

//         form.reset()
//         onOpenChange(false)
//     }


//     return (
//         <Sheet open={open} onOpenChange={onOpenChange}>
//             <SheetContent className={'w-full md:min-w-2xl overflow-y-auto pb-5'}>
//                 <SheetHeader>
//                     <SheetTitle>Add Stock</SheetTitle>
//                     <SheetDescription>{SProduct?.fullName}</SheetDescription>
//                 </SheetHeader>

//                 <div className='px-4'>
//                     <Form {...form}>
//                         <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-5'>
//                             <div className='grid grid-cols-2 gap-2'>
//                                 <FormField
//                                     control={form.control}
//                                     name='variantName'
//                                     render={({ field }) => (
//                                         <FormItem>
//                                             <FormLabel>Variant Name</FormLabel>
//                                             <FormControl>
//                                                 <Input placeholder="Navy Blue" {...field} />
//                                             </FormControl>
//                                             <FormMessage />
//                                         </FormItem>
//                                     )}
//                                 />
//                                 <FormField
//                                     control={form.control}
//                                     name='vendor'
//                                     render={({ field }) => (
//                                         <FormItem>
//                                             <FormLabel>Vendor</FormLabel>
//                                             <FormControl>
//                                                 <Input placeholder="ABC Enterprises" {...field} />
//                                             </FormControl>
//                                             <FormMessage />
//                                         </FormItem>
//                                     )}
//                                 />
//                             </div>
//                             <div className='grid grid-cols-2 gap-2'>
//                                 <FormField
//                                     control={form.control}
//                                     name='quantity'
//                                     render={({ field }) => (
//                                         <FormItem>
//                                             <FormLabel>Qty</FormLabel>
//                                             <FormControl>
//                                                 <Input placeholder="12" type={'number'} {...field} />
//                                             </FormControl>
//                                             <FormMessage />
//                                         </FormItem>
//                                     )}
//                                 />
//                                 <FormField
//                                     control={form.control}
//                                     name="purchasePrice"
//                                     render={({ field }) => (
//                                         <FormItem>
//                                             <FormLabel>Purchase Price</FormLabel>
//                                             <FormControl>
//                                                 <Input
//                                                     type="number"
//                                                     {...field}
//                                                     value={field.value ?? ''}
//                                                     onChange={e => field.onChange(Number(e.target.value))}
//                                                 />
//                                             </FormControl>
//                                             <FormMessage />
//                                         </FormItem>
//                                     )}
//                                 />
//                             </div>

//                             <Button
//                                 type="submit"
//                                 className="w-full"
//                                 disabled={form.formState.isSubmitting}
//                             >
//                                 {form.formState.isSubmitting ? (
//                                     <>
//                                         <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                                         Adding...
//                                     </>
//                                 ) : "Add"}
//                             </Button>
//                         </form>
//                     </Form>
//                 </div>

//                 <div className="flex flex-wrap gap-2 px-4">
//                     {SProduct?.variants && Object.entries(SProduct.variants).length > 0 &&
//                         Object.entries(SProduct.variants).map(([key, value], idx) => (
//                             <div key={idx} className="bg-gray-100 rounded p-3 text-sm flex gap-1">
//                                 <strong>{key}:</strong>
//                                 <p>{value}</p>
//                             </div>
//                         ))
//                     }
//                 </div>


//                 <div className="mt-6 px-4">
//                     <h3 className="text-lg font-semibold mb-2">Stock History</h3>

//                     {stockHistory?.length === 0 ? (
//                         <p className="text-sm text-gray-500">No stock history available.</p>
//                     ) : (
//                         <div className="rounded-md border">
//                             <Table>
//                                 <TableHeader>
//                                     <TableRow>
//                                         <TableHead>#</TableHead>
//                                         <TableHead>Variant</TableHead>
//                                         <TableHead>Quantity</TableHead>
//                                         <TableHead>Purchase Price</TableHead>
//                                         <TableHead>Vendor</TableHead>
//                                         <TableHead>Updated At</TableHead>
//                                     </TableRow>
//                                 </TableHeader>
//                                 <TableBody>
//                                     {stockHistory.map((stock, index) => (
//                                         <TableRow key={index}>
//                                             <TableCell>{index + 1}</TableCell>
//                                             <TableCell>{stock?.variantName || '-'}</TableCell>
//                                             <TableCell>{stock?.quantity || '-'}</TableCell>
//                                             <TableCell>₹{stock?.purchasePrice || '-'}</TableCell>
//                                             <TableCell>{stock?.vendor || '-'}</TableCell>
//                                             <TableCell>
//                                                 {(() => {
//                                                     try {
//                                                         return format(new Date(stock.updatedAt), "dd MMM yyyy, hh:mm a");
//                                                     } catch (e) {
//                                                         return "-";
//                                                     }
//                                                 })()}
//                                             </TableCell>
//                                         </TableRow>
//                                     ))}
//                                 </TableBody>
//                             </Table>
//                         </div>
//                     )}
//                 </div>

//             </SheetContent>
//         </Sheet>
//     )
// }

// export default StockUpdate