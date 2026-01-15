'use client'
import React, { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useOrders } from '@/hooks/useOrders'
import LoaderButton from '@/components/custom/LoaderButton'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function ReturnDialog({ open, onOpenChange, order }) {
    const { returnOrder } = useOrders()
    const [customerNumber, setCustomerNumber] = useState('')
    const [numberError, setNumberError] = useState('')

    const handleReturn = () => {
        if (!order?._id) return
        try {

            if (!order.phoneNo) {
                if (!customerNumber) {
                    setNumberError("Please provide customer contact number.")
                    return;
                }
                returnOrder.mutateAsync({
                    orderId: order._id,
                    phoneNo: customerNumber
                })

            } else {
                returnOrder.mutateAsync({
                    orderId: order._id,
                })
            }

            onOpenChange(false)
        } catch (error) {
            console.log(error)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Accept Return Request?</DialogTitle>
                    <div className="mt-2 space-y-1 text-sm">
                        <p><strong>Order ID:</strong> {order?.orderId || '-'}</p>
                        <p><strong>Customer:</strong> {order?.name || '-'} ({order?.phoneNo || '-'})</p>
                        <p><strong>Total:</strong> ₹{order?.orderAmount?.toFixed(2) ?? '-'}</p>
                    </div>
                </DialogHeader>

                {/* Textarea for "Other" */}
                {!order.phoneNo && (
                    <div className="mt-3 space-y-1">
                        <Label htmlFor="customNumber" className={'mb-2'}>Enter Customer Contact Number</Label>
                        <Input
                            id="customNumber"
                            value={customerNumber}
                            onChange={(e) => setCustomerNumber(e.target.value)}
                        />
                        {numberError && <p className='text-red-600 text-sm'>{numberError}</p>}
                    </div>
                )}

                <DialogFooter className="flex justify-end space-x-2 mt-4">
                    <Button
                        variant="ghost"
                        onClick={() => onOpenChange(false)}
                        disabled={returnOrder.isLoading}
                    >
                        Cancel
                    </Button>
                    <LoaderButton
                        onClick={handleReturn}
                        loading={returnOrder.isPending}
                        disabled={
                            returnOrder.isPending
                        }
                    >
                        Accept
                    </LoaderButton>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
