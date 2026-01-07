"use client"

import React, { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import CourierCard from "./CourierCard"
import LoaderButton from "@/components/custom/LoaderButton"
import { useOrders } from "@/hooks/useOrders"
import api from "@/lib/api"

export default function CourierDialog({ open, onOpenChange, order }) {
    const { acceptOrder } = useOrders()

    const [courierData, setCourierData] = useState(null)
    const [loading, setLoading] = useState(false)
    const [selectedCourier, setSelectedCourier] = useState(null)
    const [formValues, setFormValues] = useState({
        pickup_postcode: "110065",
        // pickup_postcode: "201206",
        delivery_postcode: order.pincode || "",
        cod: order.method === "COD" ? 1 : 0,
        weight: 0.5,
        length: 10,
        breadth: 10,
        height: 5,
    })

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormValues((prev) => ({ ...prev, [name]: value }))
    }

    const handleCheckServiceability = async () => {
        setLoading(true)
        try {
            const res = await api.get("/orders/serviceability", {
                params: { pincode: formValues.delivery_postcode }
            })
            setCourierData(res?.data?.data)
        } catch (error) {
            console.error("Serviceability Error:", error)
        } finally {
            setLoading(false)
        }
    }


    async function handlePlaceDelhiveryOrder() {
        try {
            await acceptOrder.mutateAsync({
                orderId: order._id
            })
            onOpenChange(false)
        } catch (error) {
            console.log(error)
        }
    }

    console.log(courierData)
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[900px] min-h-[50vh] max-h-[90vh] overflow-auto">
                <DialogHeader>
                    <DialogTitle>
                        Choose Courier for {order.name} — ₹{order.orderAmount} ({order.method})
                    </DialogTitle>
                </DialogHeader>

                {!courierData ? (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium">Pickup Pincode</label>
                                <Input
                                    name="pickup_postcode"
                                    value={formValues.pickup_postcode}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Delivery Pincode</label>
                                <Input
                                    name="delivery_postcode"
                                    value={formValues.delivery_postcode}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <LoaderButton
                                onClick={handleCheckServiceability}
                                loading={loading}
                            >
                                {loading ? "Checking..." : "Check Serviceability"}
                            </LoaderButton>
                        </DialogFooter>
                    </div>
                ) : (
                    <div className="mt-4 space-y-4">
                        {courierData.serviceable ? (
                            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                                <p className="text-green-700 font-medium">✅ Delhivery services this pincode!</p>
                                <p className="text-sm text-green-600 mt-1">
                                    Region: {courierData.details?.district}, {courierData.details?.state}
                                </p>
                            </div>
                        ) : (
                            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-red-700 font-medium">❌ Not Serviceable</p>
                                <p className="text-sm text-red-600 mt-1">Delhivery does not currently deliver to this pincode.</p>
                            </div>
                        )}

                        <div className="flex justify-between items-center mt-6">
                            <Button variant="outline" onClick={() => setCourierData(null)}>
                                Back
                            </Button>
                            {courierData.serviceable && (
                                <LoaderButton
                                    onClick={handlePlaceDelhiveryOrder}
                                    loading={acceptOrder.isPending}
                                    className="bg-primary text-white"
                                >
                                    Accept & Ship with Delhivery
                                </LoaderButton>
                            )}
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
