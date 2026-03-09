"use client"
import React, { useEffect } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter
} from "@/components/ui/dialog"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import LoaderButton from "@/components/custom/LoaderButton"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import FormInputField from "@/components/custom/FormInputField"
import { useCoupons } from "@/hooks/useCoupons"
import moment from "moment-timezone";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const formSchema = z.object({
    code: z.string().min(1, "Code is required"),
    active: z.string().min(1, "Status is required"),
    type: z.string().min(1, "Type is required"),
    value: z.string().min(1, "Value is required"),
    percent: z.string().min(1, "Percent is required"),
    startDate: z.string().min(1, "Start Date is required"),
    endDate: z.string().min(1, "End Date is required")
})

export default function CouponDialog({ open, onOpenChange, selectedCoupon = {} }) {
    const { createCoupon, updateCoupon } = useCoupons()

    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: {
            code: "",
            active: "true",
            type: "general",
            value: "",
            percent: "",
            startDate: "",
            endDate: ""
        }
    })

    // Converts a local IST date string (e.g. "2025-09-19T11:54")
    // into UTC ISO string (e.g. "2025-09-19T06:24:00.000Z")
    function istToUTC(dateStr) {
        return moment
            .tz(dateStr, "YYYY-MM-DDTHH:mm", "Asia/Kolkata")
            .utc()
            .toISOString();
    }

    function formatDateTimeLocal(date) {
        const d = new Date(date);
        d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); // shift to local time
        return d.toISOString().slice(0, 16);
    }

    useEffect(() => {
        if (selectedCoupon.code) {
            form.reset({
                code: selectedCoupon.code,
                active: selectedCoupon.active ? "true" : "false",
                type: selectedCoupon.type,
                value: selectedCoupon.value,
                percent: selectedCoupon.percent,
                startDate: formatDateTimeLocal(selectedCoupon.startDate),
                endDate: formatDateTimeLocal(selectedCoupon.endDate)
                // startDate: new Date(selectedCoupon.startDate),
                // endDate: new Date(selectedCoupon.endDate)
            })
        } else {
        }
    }, [selectedCoupon, form])

    const onSubmit = async (values) => {
        try {
            // console.log("Before", values)
            // return;
            values = {
                ...values,
                active: values?.active == "true" ? true : false,
                startDate: istToUTC(values?.startDate),
                endDate: istToUTC(values?.endDate)
            }
            // console.log("After", values)
            if (selectedCoupon.code) {
                // editing
                await updateCoupon.mutateAsync({ id: selectedCoupon._id, ...values })
            } else {
                // creating
                await createCoupon.mutateAsync(values)
            }
            onOpenChange(false)
        } catch (err) {
            console.error(err)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>
                        {selectedCoupon.code ? "Edit" : "Create"} Coupon
                    </DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-4 pt-4"
                    >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* TYPE FIELD */}
                            <FormField
                                control={form.control}
                                name="type"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Coupon Type</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select coupon type" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="general">General</SelectItem>
                                                <SelectItem value="online">Prepaid</SelectItem>
                                                <SelectItem value="oneTime">One Time</SelectItem>
                                                <SelectItem value="firstTime">First Time Users</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Active FIELD */}
                            <FormField
                                control={form.control}
                                name="active"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Status</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select Status" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="true">Active</SelectItem>
                                                <SelectItem value="false">In Active</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* <FormInputField
                                control={form.control}
                                name="code"
                                disabled={selectedCoupon._id}
                                
                                label="Coupon Code"
                                placeholder="Enter coupon code"
                            /> */}
                            <FormField
                                control={form.control}
                                name="code"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Coupon Code</FormLabel>
                                        <FormControl>
                                            <input
                                                {...field}
                                                disabled={selectedCoupon._id}
                                                placeholder="coupon code"
                                                className="w-full border border-gray-500 rounded px-3 py-1 uppercase"
                                                onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormInputField
                                control={form.control}
                                name="value"
                                disabled={selectedCoupon._id}
                                label="Discount Value"
                                placeholder="e.g. 500"
                            />
                            <FormInputField
                                control={form.control}
                                name="percent"
                                disabled={selectedCoupon._id}
                                label="Discount Percent"
                                placeholder="e.g. 10"
                            />
                            <FormInputField
                                control={form.control}
                                name="startDate"
                                label="Start Date & Time"
                                type="datetime-local"
                            />
                            <FormInputField
                                control={form.control}
                                name="endDate"
                                label="End Date & Time"
                                type="datetime-local"
                            />
                        </div>

                        <DialogFooter>
                            <LoaderButton
                                loading={createCoupon.isPending || updateCoupon.isPending}
                                type="submit"
                            >
                                Save Coupon
                            </LoaderButton>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
