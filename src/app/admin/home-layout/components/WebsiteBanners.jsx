'use client'

import React, { useEffect, useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import { useHome } from '@/hooks/useHome'
import toast from 'react-hot-toast'
import LoaderButton from '@/components/custom/LoaderButton'
import { Reorder } from 'framer-motion'
import { uploadImage2 } from '@/lib/services/uploadImage2'
import { Card, CardContent } from '@/components/ui/card'
import { GripVertical, Trash2, Upload, ImageIcon } from 'lucide-react'

function WebsiteBanners({ canEdit }) {
    const { homeQuery, updateHome } = useHome()
    const homeData = homeQuery?.data?.data || {}
    const [bannerLoading, setBannerLoading] = useState(false)
    const [banners, setBanners] = useState([])
    const fileInputRef = useRef(null)

    useEffect(() => {
        if (homeData?.banners) {
            setBanners(homeData.banners)
        }
    }, [homeData])

    const handleImageUpload = async (e) => {
        const files = e.target.files
        if (!files || files.length === 0) return

        const toastId = toast.loading('Uploading images...')
        const urls = []

        try {
            for (let file of files) {
                const url = await uploadImage2(file)
                urls.push(url)
            }

            setBanners((prev) => [...prev, ...urls])
            toast.success('Images uploaded successfully!', { id: toastId })
        } catch (err) {
            console.error('Image upload failed:', err)
            toast.error('Failed to upload images', { id: toastId })
        } finally {
            e.target.value = '' // reset input
        }
    }

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <ImageIcon className="w-6 h-6" />
                        Website Banners
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Drag to reorder banners. The first banner will be featured most prominently.
                    </p>
                </div>
                {canEdit && (
                    <LoaderButton
                        loading={bannerLoading}
                        onClick={async () => {
                            try {
                                setBannerLoading(true)
                                await updateHome.mutateAsync({ banners })
                                toast.success('Banners saved successfully!')
                            } catch (err) {
                                toast.error('Failed to save banners')
                            } finally {
                                setBannerLoading(false)
                            }
                        }}
                    >
                        Save Changes
                    </LoaderButton>
                )}
            </div>

            {banners?.length === 0 ? (
                <Card className="border-dashed border-2 border-gray-300 bg-gray-50">
                    <CardContent className="flex flex-col items-center justify-center p-8 text-center">
                        <ImageIcon className="w-12 h-12 text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-600 mb-2">No banners added yet</h3>
                        <p className="text-gray-500 mb-4">Upload images to create engaging banners for your website</p>
                        <Button
                            onClick={() => fileInputRef.current?.click()}
                            className="bg-blue-600 hover:bg-blue-700"
                        >
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Images
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <>
                    <Reorder.Group
                        axis="y"
                        values={banners}
                        onReorder={setBanners}
                        className="space-y-4 mb-6"
                    >
                        {banners.map((url, idx) => (
                            <Reorder.Item
                                key={url}
                                value={url}
                                className="relative group cursor-grab active:cursor-grabbing"
                            >
                                <div className="overflow-hidden hover:shadow-sm transition-shadow">
                                    <div className="p-0 flex">
                                        <div className="flex items-center justify-center bg-gray-100 px-4 border-r">
                                            <GripVertical className="w-5 h-5 text-gray-400" />
                                        </div>
                                        <div className="relative flex-1">
                                            <Image
                                                src={url}
                                                alt={`banner-${idx + 1}`}
                                                height={200}
                                                width={600}
                                                className="h-48 w-full object-cover"
                                            />
                                            <div className="absolute top-2 right-2 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                                    onClick={() => {
                                                        setBanners((prev) => prev.filter((_, i) => i !== idx))
                                                    }}
                                                >
                                                    <Trash2 className="w-4 h-4 mr-1" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-xs text-gray-500 mt-1 ml-12">
                                    Banner {idx + 1} of {banners.length}
                                </div>
                            </Reorder.Item>
                        ))}
                    </Reorder.Group>

                    <Card className="bg-gray-50 border-dashed">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-medium text-gray-700">Add more banners</h3>
                                    <p className="text-sm text-gray-500">JPG, PNG or WebP (Max 5MB each)</p>
                                </div>
                                <Button
                                    onClick={() => fileInputRef.current?.click()}
                                    variant="outline"
                                >
                                    <Upload className="w-4 h-4 mr-2" />
                                    Select Images
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </>
            )}

            <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                ref={fileInputRef}
                onChange={handleImageUpload}
            />
        </div>
    )
}

export default WebsiteBanners