'use client'
import React, { useState } from 'react'
import {
    Dialog,
    DialogTrigger,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { X, Eye } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
    Table,
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
} from '@/components/ui/table'
import { format } from 'date-fns'
import { useOrders } from '@/hooks/useOrders'
import AcceptDialog from './AcceptDialog'
import CancelDialog from './CancelDialog'
import RejectDialog from './RejectOrderDialog'
import HoldDialog from './HoldOrder'

// Map each order status to a Badge variant
const STATUS_VARIANTS = {
    New: 'default',
    Accepted: 'success',
    Rejected: 'destructive',
    Shipped: 'warning',
    Delivered: 'success',
    Cancelled: 'destructive',
    Returned: 'destructive',
    Replaced: 'outline',
    Hold: 'secondary',
}

const COUPON_TYPE = {
   online : "Prepaid", 
    oneTime: "One Time",
    firstTime: "First Time",
    general: "General"
}

export function OrderViewDialog({ order, children }) {
    const safe = (value) => (value !== null && value !== undefined && value !== '' ? value : '-')
    const [acceptDialog, setAcceptDialog] = useState(false)
    const [rejectDialog, setRejectDialog] = useState(false)
    const [rejectOrderDialog, setRejectOrderDialog] = useState(false)
    const [holdDialog, setHoldDialog] = useState(false)

    // console.log(order)

    const lastRequestOf = (order) =>
        Array.isArray(order.requests) && order.requests.length > 0
            ? order.requests[order.requests.length - 1]
            : null

    return (
        <>
            <Dialog>
                <DialogTrigger asChild>
                    {children}
                </DialogTrigger>

                <DialogContent className="max-w-3xl overflow-auto max-h-[90vh]">
                    <DialogHeader>
                        <div className="flex justify-between items-center">
                            <DialogTitle>Order #{safe(order?.orderId)}</DialogTitle>
                        </div>
                        <DialogDescription>
                            <Badge variant={STATUS_VARIANTS[order?.status] || 'default'}>
                                {safe(order?.status)}
                            </Badge>
                            {' • '}{safe(order?.type)}{' • '}{safe(order?.method)}{' • '}
                            {order?.isAppOrder ? 'App' : 'Website'}
                        </DialogDescription>
                    </DialogHeader>

                    {/* Customer & Shipping Info */}
                    <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2 text-sm">
                        <div>
                            <Badge variant={'secondary'} className={'mb-1'}>Customer Details</Badge>
                            <p><strong>Name:</strong> {safe(order?.name)}</p>
                            <p><strong>Email:</strong> {safe(order?.email)}</p>
                            <p><strong>Phone:</strong> {safe(order?.phoneNo)}</p>
                            <p><strong>Address:</strong> {safe(order?.address)}</p>
                        </div>
                        <div>
                            <Badge variant={'secondary'} className={'mb-1'}>Shipping</Badge>
                            <p><strong>Created:</strong>{' '}{order?.createdAt ? format(new Date(order?.createdAt), 'dd MMM yyyy, hh:mm a') : '-'}</p>
                            <p><strong>Ship Status:</strong> {safe(order?.shippingStatus)}</p>
                            <p><strong>AWB:</strong> {safe(order?.awbCode)}</p>
                            <p><strong>Courier:</strong> {safe(order?.courierName)}</p>
                            <p>
                                <strong>ETA:</strong>{' '}
                                {order?.expectedDeliveryDate ? format(new Date(order?.expectedDeliveryDate), 'dd MMM yyyy') : '-'}
                            </p>
                        </div>
                    </section>

                    {/* Return Shipping Data */}
                    {order?.returnData && order?.returnData && (
                        <section className="mb-2 text-sm">
                            <h4 className="font-bold mb-2">Return Shipment Details:</h4>
                            <div className="flex flex-col gap-1 border rounded p-2">
                                <p><strong>Ship Status:</strong> {safe(order?.returnData?.shippingStatus || order?.shippingStatus)}</p>
                                <p><strong>Shiprocket Return Order Id:</strong> {safe(order?.returnData?.orderId)}</p>
                                <p><strong>Courier Name:</strong> {safe(order?.returnData?.courier_name)}</p>
                                <p><strong>Courier Assigned At:</strong>{' '}{
                                    order?.returnData?.assigned_date_time
                                        ? format(new Date(order?.returnData?.assigned_date_time?.date), 'dd MMM yyyy, hh:mm a')
                                        : '-'
                                }</p>
                                <p><strong>AWB:</strong> {safe(order?.returnData?.awb_code)}</p>
                                <p>
                                    <strong>Pickup Scheduled At:</strong>{' '}
                                    {
                                        order?.returnData?.pickup_scheduled_date
                                            ? format(new Date(order?.returnData?.pickup_scheduled_date), 'dd MMM yyyy') : 'Not Scheduled Yet'
                                    }
                                </p>
                            </div>
                        </section>
                    )}

                    {/* Items Table */}
                    <Table className="text-sm">
                        <TableHeader>
                            <TableRow className="bg-gray-100">
                                <TableHead>#</TableHead>
                                <TableHead>Product</TableHead>
                                <TableHead>Variant</TableHead>
                                <TableHead>Qty</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(order?.items || []).map((it, i) => (
                                <TableRow key={i}>
                                    <TableCell>{i + 1}</TableCell>
                                    <TableCell><p className='max-w-50 text-wrap'>{safe(it?.productId?.fullName || it?.fullName)}</p></TableCell>
                                    <TableCell><p className='max-w-40 text-wrap'>{safe(it?.variantName)}</p></TableCell>
                                    <TableCell>{safe(it?.quantity)}</TableCell>
                                    <TableCell>{it?.price != null ? `₹${it?.price}` : '-'}</TableCell>
                                    <TableCell>{it?.price != null && it?.quantity != null ? `₹${(it?.price * it?.quantity)?.toFixed(2)}` : '-'}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    {/* Pricing Summary */}
                    {/* <section className="mt-4 space-y-1 text-sm">
                        <div className="flex justify-between">
                            <span>Subtotal</span><span>₹{order?.subtotal != null ? order?.subtotal?.toFixed(2) : '-'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Delivery Charge</span><span>₹{order?.deliveryCharge != null ? order?.deliveryCharge?.toFixed(2) : '-'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Discount</span><span>₹{order?.discount != null ? order?.discount?.toFixed(2) : '-'}</span>
                        </div>
                        <div className="flex justify-between font-bold border-t pt-1">
                            <span>Total</span><span>₹{order?.orderAmount != null ? order?.orderAmount?.toFixed(2) : '-'}</span>
                        </div>
                    </section> */}
                    {/* Pricing Summary */}
                    <section className="mt-4 space-y-1 text-sm">

                        <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span>₹{order?.subtotal != null ? order?.subtotal?.toFixed(2) : '-'}</span>
                        </div>

                        <div className="flex justify-between">
                            <span>Delivery Charge</span>
                            <span>₹{order?.deliveryCharge != null ? order?.deliveryCharge?.toFixed(2) : '-'}</span>
                        </div>

                        <div className="flex justify-between">
                            <span>Discount</span>
                            <span>₹{order?.discount != null ? order?.discount?.toFixed(2) : '-'}</span>
                        </div>

                        {
                        (order?.coupon?.code || order?.couponCode) && (
                            <div className="flex justify-between text-green-600">
                                <span>
                                    Coupon Applied (
                                    {order?.coupon?.code || order?.couponCode}
                                    {order?.coupon?.type || order?.couponType
                                        ? ` - ${COUPON_TYPE[order?.coupon?.type] || COUPON_TYPE[order?.couponType]}`
                                        : ""}
                                    )
                                </span>
                                <span>-₹{order?.discount != null ? order?.discount?.toFixed(2) : '-'}</span>
                            </div>
                        )
                        }

                        <div className="flex justify-between font-bold border-t pt-1">
                            <span>Total</span>
                            <span>₹{order?.orderAmount != null ? order?.orderAmount?.toFixed(2) : '-'}</span>
                        </div>

                    </section>

                    {/* Hold Order Display Reason */}
                    {
                        order?.status == "Hold" &&
                        <section className="mt-6 text-sm p-4 rounded-md border border-blue-600 bg-blue-100 text-blue-600">
                            <p>
                                <strong>Order on Hold: </strong>
                                <span>{order?.reason}</span>
                            </p>
                        </section>
                    }

                    {/* Requests History */}
                    {order?.requests && order?.requests?.length > 0 && (
                        <section className="mt-6 text-sm">
                            <h4 className="font-medium mb-2">Request History</h4>
                            <ul className="space-y-2">
                                {order?.requests.map((r, i) => (
                                    <li key={i} className="border rounded p-2">
                                        <p><strong>Type:</strong> {safe(r.type)}</p>
                                        <p><strong>Raised: </strong>
                                            {r.isRaised ? `Yes at ${format(new Date(r.raisedAt), 'dd MMM yyyy hh:mm a')}` : 'No'}
                                        </p>
                                        <p><strong>Status:</strong> {safe(r.status)}</p>
                                        <p><strong>Reason:</strong> {safe(r.reason)}</p>
                                        <p><strong>Resolved: </strong>
                                            {r.resolvedAt ? format(new Date(r.resolvedAt), 'dd MMM yyyy hh:mm a') : '-'}
                                        </p>
                                    </li>
                                ))}

                            </ul>
                        </section>
                    )}

                    {/* Action buttons */}
                    <DialogFooter className="mt-6 flex gap-1">

                        {/* accept order */}
                        {order?.status === 'New' && order?.requests?.length <= 0 && !order?.abondonedOrder &&
                            <div className=" flex gap-1">
                                <Button variant="outline" onClick={() => { setAcceptDialog(true) }}>Accept</Button>
                                <Button variant="outline" onClick={() => { setRejectOrderDialog(true) }}>Reject</Button>
                            </div>
                        }

                        {/* cancel order */}
                        {order?.requests && order?.requests?.length > 0
                            && lastRequestOf(order).type === 'Cancel' && lastRequestOf(order).isRaised
                            && lastRequestOf(order).status === 'Pending' && !order?.returnData
                            && !(order?.returnData?.pickupScheduled || order?.returnData?.pickup_generated)
                            && <div className=" flex flex-col gap-1">
                                <p className='text-sm text-gray-500'>Cancel Request</p>
                                <div className=" flex gap-1">
                                    <Button variant="outline" onClick={() => { setRejectDialog(true) }}>Accept</Button>
                                    <Button variant="outline">Reject</Button>
                                </div>
                            </div>
                        }

                        {order?.status == "New" &&
                            <Button variant="outline" onClick={() => { setHoldDialog(true) }}>Hold</Button>
                        }


                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <AcceptDialog
                open={acceptDialog}
                onOpenChange={setAcceptDialog}
                order={order}
            />

            <RejectDialog
                open={rejectOrderDialog}
                onOpenChange={setRejectOrderDialog}
                order={order}
            />

            <HoldDialog
                open={holdDialog}
                onOpenChange={setHoldDialog}
                order={order}
            />

            <CancelDialog
                open={rejectDialog}
                onOpenChange={setRejectDialog}
                order={order}
            />
        </>
    )
}
