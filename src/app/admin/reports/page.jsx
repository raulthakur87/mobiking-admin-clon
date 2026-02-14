"use client"
import React, { useState, useEffect } from "react"
import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout"
import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import LoaderButton from "@/components/custom/LoaderButton"
import { useReports } from "@/hooks/useReports"
import { exportToExcel } from "@/lib/exportToExcel"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import NotAuthorizedPage from "@/components/notAuthorized"
import PCard from "@/components/custom/PCard"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"

// Zod schema
const reportSchema = z.object({
    model: z.enum([
        "Order",
        "Category",
        "Group",
        "Product",
        "SubCategory",
        "User",
    ]),
    columns: z.array(z.string()).min(1, "At least one column is required"),
    method: z.array(z.string()).optional(),
    paymentStatus: z.array(z.string()).optional(),
    status: z.array(z.string()).optional(),
    type: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
})

// All possible fields per model
const columnOptions = {
    User: [
        "name", "email", "phoneNo", "address", "role", "departments",
        "profilePicture", "documents", "createdBy", "orders", "wishlist", "cart",
        "createdAt", "updatedAt",
    ],
    Order: [
        "status", "holdReason", "shippingStatus", "paymentStatus",
        "shipmentId", "awbCode", "courierName", "pickupDate",
        "expectedDeliveryDate", "orderId", "type", "method",
        "orderAmount", "deliveryCharge", "discount", "gst",
        "subtotal", "name", "email", "phoneNo", "address",
        "addressId", "userId", "items", "createdAt", "updatedAt",
    ],
    Category: [
        "name", "image", "slug", "active", "subCategories",
        "createdAt", "updatedAt",
    ],
    Group: [
        "name", "sequenceNo", "banner", "active", "isBannerVisble",
        "isSpecial", "products", "createdAt", "updatedAt",
    ],
    Product: [
        "name", "fullName", "slug", "description", "active",
        "newArrival", "liked", "bestSeller", "recommended",
        "sellingPrice", "gst", "category", "variants", "images",
        "totalStock", "stock", "orders", "groups",
        "createdAt", "updatedAt",
    ],
    SubCategory: [
        "name", "slug", "sequenceNo", "upperBanner", "lowerBanner",
        "active", "featured", "deliveryCharge", "minOrderAmount",
        "minFreeDeliveryOrderAmount", "photos", "parentCategory",
        "products", "createdAt", "updatedAt",
    ],
}

const method = ["COD", "Online", "Cash", "UPI"];
const paymentStatus = ['Pending', 'Paid'];
const type = ['regular', 'app&pos', 'web&pos', 'app', 'web', 'pos', 'abandoned']
const status = ["New", "Accepted", "Rejected", "Shipped", "Delivered", "Cancelled", "Returned", "Replaced", "Hold"]

const userTypeOptions = ["frequent", "oneOrder", "noOrder"]
const productTypeOptions = ["fast", "slow", "non"]

const formatDate = (date) => {
    if (!date) return undefined
    return date.toISOString().split("T")[0]
}

export default function Page() {
    const { reportMutation, permissions: {
        canView,
        canAdd,
        canEdit,
        canDelete,
    } } = useReports()

    const form = useForm({
        resolver: zodResolver(reportSchema),
        mode: "onSubmit",
        defaultValues: {
            model: "User",
            columns: [],
            method: [],
        },
    })
    const { control, watch, setValue, handleSubmit, formState: { errors } } = form
    const selectedModel = watch("model")
    const selectedCols = watch("columns")
    const [selectAll, setSelectAll] = useState(false)

    // Reset selectAll when model changes
    useEffect(() => {
        setSelectAll(false)
        setValue("columns", [])
    }, [selectedModel, setValue])

    const toggleColumn = (column) => {
        const current = form.getValues("columns")
        const next = current.includes(column)
            ? current.filter(c => c !== column)
            : [...current, column]
        setValue("columns", next)
    }

    const toggleSelectAll = () => {
        if (selectAll) {
            setValue("columns", [])
        } else {
            setValue("columns", [...columnOptions[selectedModel]])
        }
        setSelectAll(!selectAll)
    }

    const toggleArrayValue = (fieldName, value) => {
        const current = form.getValues(fieldName) || []
        const next = current.includes(value)
            ? current.filter(v => v !== value)
            : [...current, value]
        setValue(fieldName, next)
    }

    const onSubmit = async (values) => {
        // console.log(values)
        const res = await reportMutation.mutateAsync(values)
        const data = res?.data?.data || []
        console.log(data)
        exportToExcel(values.columns, data, `${values.model}-report.xlsx`)
    }

    if (!canView) {
        return <NotAuthorizedPage />
    }

    return (
        <InnerDashboardLayout>
            <div className="flex items-center justify-between mb-3">
                <h1 className="text-primary font-bold text-2xl">Generate Report</h1>
                {canAdd &&
                    <LoaderButton
                        loading={reportMutation.isPending}
                        onClick={handleSubmit(onSubmit)}
                    >
                        Generate Report
                    </LoaderButton>
                }
            </div>

            <div className="mb-10">
                <Form {...form}>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
                        {/* Model Selection */}
                        <PCard>
                            <FormField
                                control={control}
                                name="model"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className={'font-bold'}>Module</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Select a model" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {Object.keys(columnOptions).map((model) => (
                                                    <SelectItem key={model} value={model}>
                                                        {model}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </PCard>

                        {/* Columns Selection */}
                        <PCard>
                            <FormField
                                control={control}
                                name="columns"
                                render={() => (
                                    <FormItem>
                                        <div className="flex justify-between items-center mb-4">
                                            <FormLabel className={'font-bold'}>Columns</FormLabel>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={toggleSelectAll}
                                            >
                                                {selectAll ? "Deselect All" : "Select All"}
                                            </Button>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 max-h-[300px] overflow-y-auto p-2 border rounded-lg">
                                            {columnOptions[selectedModel].map((column) => (
                                                <div key={column} className="flex items-center space-x-2">
                                                    <Checkbox
                                                        id={column}
                                                        checked={selectedCols.includes(column)}
                                                        onCheckedChange={() => toggleColumn(column)}
                                                    />
                                                    <label
                                                        htmlFor={column}
                                                        className="text-sm capitalize font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                                    >
                                                        {column}
                                                    </label>
                                                </div>
                                            ))}
                                        </div>

                                        {errors.columns && (
                                            <p className="text-sm font-medium text-destructive mt-2">
                                                {errors.columns.message}
                                            </p>
                                        )}
                                        {/* 
                                        <div className="mt-4">
                                            <FormLabel>Selected Columns:</FormLabel>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {selectedCols.length > 0 ? (
                                                    selectedCols.map(col => (
                                                        <Badge key={col} variant="secondary">{col}</Badge>
                                                    ))
                                                ) : (
                                                    <span className="text-muted-foreground text-sm">No columns selected</span>
                                                )}
                                            </div>
                                        </div> */}
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </PCard>

                        {selectedModel === "Order" && (
                            <>
                                {/* Date Range */}
                                <PCard>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* Start Date */}
                                        <FormField
                                            control={control}
                                            name="startDate"
                                            render={({ field }) => (
                                                <FormItem className="flex flex-col">
                                                    <FormLabel className="font-bold">From Date</FormLabel>
                                                    <Popover>
                                                        <PopoverTrigger asChild>
                                                            <FormControl>
                                                                <Button
                                                                    variant="outline"
                                                                    className={`w-full pl-3 text-left font-normal ${!field.value && "text-muted-foreground"
                                                                        }`}
                                                                >
                                                                    {field.value || "Pick a date"}
                                                                </Button>
                                                            </FormControl>
                                                        </PopoverTrigger>
                                                        <PopoverContent align="start" className="p-0">
                                                            <Calendar
                                                                mode="single"
                                                                selected={field.value ? new Date(field.value) : undefined}
                                                                onSelect={(date) => field.onChange(formatDate(date))}
                                                                initialFocus
                                                            />
                                                        </PopoverContent>
                                                    </Popover>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        {/* End Date */}
                                        <FormField
                                            control={control}
                                            name="endDate"
                                            render={({ field }) => (
                                                <FormItem className="flex flex-col">
                                                    <FormLabel className="font-bold">To Date</FormLabel>
                                                    <Popover>
                                                        <PopoverTrigger asChild>
                                                            <FormControl>
                                                                <Button
                                                                    variant="outline"
                                                                    className={`w-full pl-3 text-left font-normal ${!field.value && "text-muted-foreground"
                                                                        }`}
                                                                >
                                                                    {field.value || "Pick a date"}
                                                                </Button>
                                                            </FormControl>
                                                        </PopoverTrigger>
                                                        <PopoverContent align="start" className="p-0">
                                                            <Calendar
                                                                mode="single"
                                                                selected={field.value ? new Date(field.value) : undefined}
                                                                onSelect={(date) => field.onChange(formatDate(date))}
                                                                initialFocus
                                                            />
                                                        </PopoverContent>
                                                    </Popover>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </PCard>

                                {/* Order Type */}
                                <PCard>
                                    <FormField
                                        control={control}
                                        name="type"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="font-bold">Order Type</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue placeholder="Select an order type" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {type.map((t) => (
                                                            <SelectItem key={t} value={t} className={'capitalize'}>
                                                                {t}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </PCard>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {/* Methods */}
                                    <PCard>
                                        <FormField
                                            control={control}
                                            name="method"
                                            render={() => (
                                                <FormItem>
                                                    <FormLabel className="font-bold">Methods</FormLabel>
                                                    <div className="grid grid-cols-1 capitalize sm:grid-cols-2 md:grid-cols-3 gap-4 p-2 border rounded-lg">
                                                        {method.map((m) => (
                                                            <div key={m} className="flex items-center space-x-2">
                                                                <Checkbox
                                                                    id={`method-${m}`}
                                                                    checked={(watch("method") || []).includes(m)}
                                                                    onCheckedChange={() => toggleArrayValue("method", m)}
                                                                />
                                                                <label htmlFor={`method-${m}`} className="text-sm font-medium">
                                                                    {m}
                                                                </label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </FormItem>
                                            )}
                                        />
                                    </PCard>

                                    {/* Payment Status */}
                                    <PCard>
                                        <FormField
                                            control={control}
                                            name="paymentStatus"
                                            render={() => (
                                                <FormItem>
                                                    <FormLabel className="font-bold">Payment Status</FormLabel>
                                                    <div className="grid grid-cols-1 capitalize sm:grid-cols-2 md:grid-cols-3 gap-4 p-2 border rounded-lg">
                                                        {paymentStatus.map((p) => (
                                                            <div key={p} className="flex items-center space-x-2">
                                                                <Checkbox
                                                                    id={`payment-${p}`}
                                                                    checked={(watch("paymentStatus") || []).includes(p)}
                                                                    onCheckedChange={() => toggleArrayValue("paymentStatus", p)}
                                                                />
                                                                <label htmlFor={`payment-${p}`} className="text-sm font-medium">
                                                                    {p}
                                                                </label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </FormItem>
                                            )}
                                        />
                                    </PCard>
                                </div>
                                {/* Order Status */}
                                <PCard>
                                    <FormField
                                        control={control}
                                        name="status"
                                        render={() => (
                                            <FormItem>
                                                <FormLabel className="font-bold">Order Status</FormLabel>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-2 border rounded-lg">
                                                    {status.map((s) => (
                                                        <div key={s} className="flex items-center space-x-2">
                                                            <Checkbox
                                                                id={`status-${s}`}
                                                                checked={(watch("status") || []).includes(s)}
                                                                onCheckedChange={() => toggleArrayValue("status", s)}
                                                            />
                                                            <label htmlFor={`status-${s}`} className="text-sm font-medium capitalize">
                                                                {s}
                                                            </label>
                                                        </div>
                                                    ))}
                                                </div>
                                            </FormItem>
                                        )}
                                    />
                                </PCard>
                            </>
                        )}

                        {/* USER FILTERS */}
                        {selectedModel === "User" && (
                            <>
                                {/* Date Range */}
                                <PCard>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {["startDate", "endDate"].map((name, i) => (
                                            <FormField
                                                key={name}
                                                control={control}
                                                name={name}
                                                render={({ field }) => (
                                                    <FormItem className="flex flex-col">
                                                        <FormLabel className="font-bold">
                                                            {i === 0 ? "From Date" : "To Date"}
                                                        </FormLabel>
                                                        <Popover>
                                                            <PopoverTrigger asChild>
                                                                <FormControl>
                                                                    <Button
                                                                        variant="outline"
                                                                        className={`w-full pl-3 text-left font-normal ${!field.value && "text-muted-foreground"
                                                                            }`}
                                                                    >
                                                                        {field.value || "Pick a date"}
                                                                    </Button>
                                                                </FormControl>
                                                            </PopoverTrigger>
                                                            <PopoverContent align="start" className="p-0">
                                                                <Calendar
                                                                    mode="single"
                                                                    selected={field.value ? new Date(field.value) : undefined}
                                                                    onSelect={(date) => field.onChange(formatDate(date))}
                                                                    initialFocus
                                                                />
                                                            </PopoverContent>
                                                        </Popover>
                                                    </FormItem>
                                                )}
                                            />
                                        ))}
                                    </div>
                                </PCard>

                                {/* User Type */}
                                <PCard>
                                    <FormField
                                        control={control}
                                        name="type"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="font-bold">User Type</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue placeholder="Select user type" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {userTypeOptions.map((t) => (
                                                            <SelectItem key={t} value={t}>
                                                                {t}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </FormItem>
                                        )}
                                    />
                                </PCard>
                            </>
                        )}

                        {/* PRODUCT FILTERS */}
                        {/* {selectedModel === "Product" && (
                            <PCard>
                                <FormField
                                    control={control}
                                    name="type"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="font-bold">Product Type</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue placeholder="Select product type" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {productTypeOptions.map((t) => (
                                                        <SelectItem key={t} value={t}>
                                                            {t}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormItem>
                                    )}
                                />
                            </PCard>
                        )} */}

                    </form>
                </Form>
            </div>
            {/* </Card> */}
        </InnerDashboardLayout>
    )
}