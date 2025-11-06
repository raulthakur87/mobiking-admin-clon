"use client"

import React, { useRef, useEffect, useState } from 'react'
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { useSubCategories } from '@/hooks/useSubCategories';
import { uploadImage3 } from '@/lib/services/uploadImage2'; // <-- changed to uploadImage3
import { useCategories } from '@/hooks/useCategories';

const formSchema = z.object({
    name: z.string().min(1, "Name is required"),
    sequenceNo: z.number().optional(),
    active: z.boolean(),
    isBannerVisble: z.boolean(),
    bannerLink: z.string().optional(),
    isBackgroundColorVisible: z.boolean(),
    banner: z.string().nullable(),
    backgroundColor: z.string().optional(),
    categories: z.array(z.string()).nullable(),
    parentCategories: z.array(z.string()).nullable(),
});

function GroupDialog({ open, onOpenChange, selectedGroup, onCreate, onUpdate, isSubmitting, error, }) {

    const { subCategoriesQuery } = useSubCategories();
    const subCategoriesData = subCategoriesQuery?.data?.data || [];

    const { categoriesQuery } = useCategories();
    const categoriesRaw = categoriesQuery?.data?.data || [];
    const categoriesData = categoriesRaw?.filter(i => i.active === true)

    const initialCategories = selectedGroup?.categories?.map(s => s._id)
    const initialParentCategories = selectedGroup?.parentCategories?.map(s => s._id)

    const form = useForm({
        resolver: zodResolver(formSchema),
        mode: 'onSubmit',
        defaultValues: selectedGroup || {
            name: "",
            sequenceNo: 0,
            active: true,
            banner: "",
            bannerLink: "", // <-- default
            isBannerVisble: false,
            isBackgroundColorVisible: false,
            backgroundColor: "#ffffff",
            categories: initialCategories ?? [],
            parentCategories: initialParentCategories ?? [],
        }
    });
    const { watch, setValue, control, reset } = form;

    useEffect(() => {
        if (selectedGroup) {
            reset({
                name: selectedGroup.name,
                sequenceNo: selectedGroup.sequenceNo,
                active: selectedGroup.active,
                banner: selectedGroup.banner,
                bannerLink: selectedGroup.bannerLink || "", // <-- reset value from selectedGroup
                isBannerVisble: selectedGroup.isBannerVisble,
                isBackgroundColorVisible: selectedGroup.isBackgroundColorVisible,
                backgroundColor: selectedGroup?.backgroundColor || "#ffffff",
                categories: initialCategories ?? [],
                parentCategories: initialParentCategories ?? [],
            });
        } else {
            reset({
                name: "",
                sequenceNo: 0,
                active: true,
                banner: "",
                bannerLink: "", // <-- reset default for new
                isBannerVisble: false,
                isBackgroundColorVisible: false,
                backgroundColor: "#ffffff",
                categories: [],
                parentCategories: [],
            });
        }
    }, [selectedGroup, reset, open]);

    const bannerRef = useRef(null)
    const onBannerClick = () => bannerRef.current?.click()

    const [isUploading, setIsUploading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0) // 0..100

    const onBannerChange = async (e) => {
        const file = e.target.files?.[0]
        if (!file) return

        const toastId = toast.loading('Uploading...')
        try {
            setIsUploading(true)
            setUploadProgress(0)

            // uploadImage3 supports a progress callback (progress: 0..1)
            const url = await uploadImage3(file, (progressFraction) => {
                const pct = Math.round((progressFraction ?? 0) * 100)
                setUploadProgress(pct)
            })

            setValue('banner', url, { shouldValidate: true })
            toast.success('Banner Uploaded', { id: toastId })
        } catch (err) {
            console.error(err)
            toast.error('Error uploading banner', { id: toastId })
        } finally {
            setIsUploading(false)
            // small delay so the user sees 100%
            setTimeout(() => setUploadProgress(0), 600)
            if (e.target) e.target.value = ""
        }
    }

    const selectedIds = watch('categories') || [];
    const selectedParentIds = watch('parentCategories') || [];

    async function onSubmit(values) {
        try {
            if (selectedGroup) {
                await onUpdate({ id: selectedGroup._id, data: values })
                onOpenChange(false)
            } else {
                await onCreate(values)
                onOpenChange(false)
            }
        } catch (err) {
            console.error("Submit error:", err)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className=" max-h-[95vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {selectedGroup ? "Edit Product Group" : "Add Product Group"}
                    </DialogTitle>
                </DialogHeader>

                <div>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-5'>
                            {/* name */}
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name<span className="text-red-500"> *</span></FormLabel>
                                        <FormControl>
                                            <Input placeholder="JBL Smartwatch" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Active */}
                            <FormField
                                control={form.control}
                                name="active"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded border border-gray-500 p-3">
                                        <div className="space-y-0.5">
                                            <FormLabel>Active</FormLabel>
                                            <DialogDescription>This product is visible to users</DialogDescription>
                                        </div>
                                        <FormControl>
                                            <Input
                                                type="checkbox"
                                                className="w-5 h-5"
                                                checked={field.value}
                                                onChange={field.onChange}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* isBannerVisble */}
                            <FormField
                                control={form.control}
                                name="isBannerVisble"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded border border-gray-500 p-3">
                                        <div className="space-y-0.5">
                                            <FormLabel>Show Banner</FormLabel>
                                            <DialogDescription>Want to show the banner on App? </DialogDescription>
                                        </div>
                                        <FormControl>
                                            <Input
                                                type="checkbox"
                                                className="w-5 h-5"
                                                checked={field.value}
                                                onChange={field.onChange}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Banner */}
                            <input
                                type="file"
                                accept="image/*,.gif"
                                ref={bannerRef}
                                className="hidden"
                                onChange={onBannerChange}
                            />
                            <FormField
                                control={control}
                                name="banner"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Group Banner (1920px * 600px)<span className="text-red-500"> *</span></FormLabel>

                                        {!field.value ? (
                                            <div
                                                className="border-2 border-dashed border-gray-300 rounded-lg mt-3 h-36 flex items-center justify-center cursor-pointer"
                                                onClick={onBannerClick}
                                            >
                                                <span className="text-gray-500">Click to select Upper banner</span>
                                            </div>
                                        ) : (
                                            <div className="relative w-full aspect-[720/256] border rounded-lg mb-2">
                                                <Image
                                                    src={field.value}
                                                    alt="image"
                                                    fill
                                                    className="object-contain"
                                                />

                                                {/* overlay progress when uploading */}
                                                {isUploading && (
                                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                                        <div className="text-white text-sm">
                                                            Uploading... {uploadProgress}%
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                        )}

                                        {/* change button also triggers picker */}
                                        {field.value && (
                                            <div className="flex items-center gap-3">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={onBannerClick}
                                                    className="mt-1"
                                                    disabled={isUploading}
                                                >
                                                    Change Banner
                                                </Button>
                                                {isUploading && (
                                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                                        <Loader2 className="animate-spin" />
                                                        <span>{uploadProgress}%</span>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        <FormMessage />

                                    </FormItem>
                                )}
                            />

                            {/* Banner Link (new field right after banner upload) */}
                            <FormField
                                control={control}
                                name="bannerLink"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Banner Link</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="https://example.com/product-page"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Background color */}
                            <FormField
                                control={control}
                                name="backgroundColor"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Background Color</FormLabel>
                                        <FormControl>
                                            <input
                                                type="color"
                                                className="h-10 w-full p-0 border rounded cursor-pointer"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* isBackgroundColorVisible */}
                            <FormField
                                control={control}
                                name="isBackgroundColorVisible"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded border border-gray-500 p-3">
                                        <div className="space-y-0.5">
                                            <FormLabel>Show Background Color</FormLabel>
                                            <DialogDescription>Want to show the background color in App? </DialogDescription>
                                        </div>
                                        <FormControl>
                                            <Input
                                                type="checkbox"
                                                className="w-5 h-5"
                                                checked={field.value}
                                                onChange={field.onChange}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* categories */}
                            <FormField
                                control={control}
                                name="categories"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Sub-Categories</FormLabel>
                                        <FormDescription className={'-mt-2'}>Select all that apply</FormDescription>
                                        <FormControl>
                                            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border rounded">
                                                {subCategoriesData.map(sub => (
                                                    <label key={sub._id} className="flex items-center space-x-2">
                                                        <input
                                                            type="checkbox"
                                                            value={sub._id}
                                                            checked={selectedIds.includes(sub._id)}
                                                            onChange={e => {
                                                                const checked = e.target.checked;
                                                                if (checked) {
                                                                    setValue('categories', [...selectedIds, sub._id], { shouldDirty: true });
                                                                } else {
                                                                    setValue(
                                                                        'categories',
                                                                        selectedIds.filter(id => id !== sub._id),
                                                                        { shouldDirty: true }
                                                                    );
                                                                }
                                                            }}
                                                            className="w-4 h-4"
                                                        />
                                                        <span>{sub.name}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* parent categories */}
                            <FormField
                                control={control}
                                name="parentCategories"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Parent Categories</FormLabel>
                                        <FormDescription className={'-mt-2'}>Categories to show under this group.</FormDescription>
                                        <FormControl>
                                            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border rounded">
                                                {categoriesData.map(sub => (
                                                    <label key={sub._id} className="flex items-center space-x-2">
                                                        <input
                                                            type="checkbox"
                                                            value={sub._id}
                                                            checked={selectedParentIds.includes(sub._id)}
                                                            onChange={e => {
                                                                const checked = e.target.checked;
                                                                if (checked) {
                                                                    setValue('parentCategories', [...selectedParentIds, sub._id], { shouldDirty: true });
                                                                } else {
                                                                    setValue(
                                                                        'parentCategories',
                                                                        selectedParentIds.filter(id => id !== sub._id),
                                                                        { shouldDirty: true }
                                                                    );
                                                                }
                                                            }}
                                                            className="w-4 h-4"
                                                        />
                                                        <span>{sub.name}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <DialogFooter>
                                <Button type="submit" disabled={isSubmitting || isUploading}>
                                    {isSubmitting && <Loader2 className="animate-spin mr-1" />}
                                    {selectedGroup ? "Update" : "Create"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default GroupDialog
