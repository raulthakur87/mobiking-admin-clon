'use client'
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import {
    Table,
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Download, Eye, MessageSquare, Pencil } from 'lucide-react'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import { FaWhatsapp } from 'react-icons/fa'
import AcceptDialog from './AcceptDialog'
import { OrderViewDialog } from './OrderViewDialog'
import { motion, AnimatePresence } from 'framer-motion'
import GSTBillDownload from '@/components/GSTBill'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import UpdateStatus from '../[id]/components/UpdateStatus'
import StatusUpdate from './StatusUpdate'
import PaymentUpdateDialog from '@/components/PaymentUpdateDialog'
import { BsPencil } from 'react-icons/bs'
import Link from 'next/link'
import EditGSTDialog from './EditGSTDialog'

// Map each order status to a Badge variant
const STATUS_VARIANTS = {
    New: 'default',           // neutral
    Accepted: 'success',      // green
    Shipped: 'warning',       // yellow/orange
    Delivered: 'success',     // green
    Cancelled: 'destructive', // red
    Returned: 'destructive',  // red
    Replaced: 'outline',      // purple/outline
    Hold: 'secondary',        // gray or custom secondary
}

export default function OrdersListView({ error, orders = [], canEdit, orderType }) {
    const router = useRouter()
    const [updatePayment, setUpdatePayment] = useState(false)
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [editGSTOpen, setEditGSTOpen] = useState(false)
    const [selectedOrderForGST, setSelectedOrderForGST] = useState(null)
    const [gstFilter, setGstFilter] = useState('all') // 'all', 'with-gst', 'without-gst'

    // Normalize orders so GST is available as gstNumber even when backend sends gst
    const normalizedOrders = (orders || []).map(o => ({
        ...o,
        gstNumber: o?.gstNumber ?? o?.gst ?? ''
    }));

    // Filter orders based on GST presence (frontend only)
    const filteredOrders = normalizedOrders.filter(order => {
        if (gstFilter === 'with-gst') {
            return order.gstNumber && order.gstNumber.trim() !== '';
        }
        if (gstFilter === 'without-gst') {
            return !order.gstNumber || order.gstNumber.trim() === '';
        }
        return true; // 'all' - show all orders
    });


    if (error) {
        return (
            <div className="text-red-600 p-4">
                Error: {error.message}
            </div>
        )
    }

    if (normalizedOrders.length === 0) {
        return (
            <div className="p-4 text-gray-500 text-center">
                No orders found.
            </div>
        )
    }

    const openWhatsApp = (phone) => {
        // sanitize phone: remove non-digits
        const digits = phone.replace(/\D/g, '')
        const url = `https://wa.me/${digits}`
        window.open(url, '_blank')
    }

    const abandoned = orderType && orderType === 'abandoned';

    return (
        <div className="space-y-4">
            {/* GST Filter Section */}
            <div className="flex items-center gap-3 px-4 py-3 bg-white rounded border border-gray-200">
                <span className="text-sm font-medium text-gray-700">GST Filter:</span>
                <div className="flex gap-2">
                    <Button
                        size="sm"
                        variant={gstFilter === 'all' ? 'default' : 'outline'}
                        onClick={() => setGstFilter('all')}
                        className="text-xs"
                    >
                        All Orders ({normalizedOrders.length})
                    </Button>
                    <Button
                        size="sm"
                        variant={gstFilter === 'with-gst' ? 'default' : 'outline'}
                        onClick={() => setGstFilter('with-gst')}
                        className="text-xs"
                    >
                        With GST ({normalizedOrders.filter(o => o.gstNumber && o.gstNumber.trim()).length})
                    </Button>
                    <Button
                        size="sm"
                        variant={gstFilter === 'without-gst' ? 'default' : 'outline'}
                        onClick={() => setGstFilter('without-gst')}
                        className="text-xs"
                    >
                        Without GST ({normalizedOrders.filter(o => !o.gstNumber || !o.gstNumber.trim()).length})
                    </Button>
                </div>
            </div>

            {/* Results Info */}
            {gstFilter !== 'all' && (
                <div className="px-4 py-2 bg-blue-50 border border-blue-200 rounded text-sm text-blue-800">
                    Showing {filteredOrders.length} order{filteredOrders.length !== 1 ? 's' : ''} 
                    {gstFilter === 'with-gst' ? ' with GST number' : ' without GST number'}
                </div>
            )}
            <Table className={'p-4 rounded-none shadow-none scrollbar-hide'}>
                <TableHeader className={''}>
                    <TableRow className="bg-gray-50">
                        <TableHead>#</TableHead>
                        <TableHead>Order No.</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>GST Number</TableHead>
                        <TableHead>Payment</TableHead>
                        {!abandoned &&
                            <TableHead>Status</TableHead>
                        }
                        <TableHead>Created At</TableHead>
                        <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody className={'scrollbar-hide'}>
                    {/* <AnimatePresence mode="wait"> */}
                    {filteredOrders.length > 0 ? 
                        filteredOrders.map((o, i) => {
                        const customerOrderNumber = o?.userId?.orders?.length || 0;
                        const returnedOrders = o?.userId?.orders?.filter(item => item.status === 'Returned')?.length || 0;
                        const returnPercent = customerOrderNumber > 0
                            ? ((returnedOrders / customerOrderNumber) * 100).toFixed(1)
                            : '0.0';

                        const cancelledOrders = o?.userId?.orders?.filter(item => item.status === 'Cancelled')?.length || 0;
                        const cancelPercent = customerOrderNumber > 0
                            ? ((cancelledOrders / customerOrderNumber) * 100).toFixed(1)
                            : '0.0';

                        return (
                            <motion.tr
                                key={o._id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.3 }}
                                className="hover:bg-gray-100 scrollbar-hide"
                            >
                                <TableCell>{i + 1}</TableCell>

                                <TableCell>
                                    <Link href={`/admin/orders/${o._id}`}>
                                        {o?.orderId || '-'}
                                    </Link>
                                </TableCell>

                                <TableCell className="capitalize flex-col">
                                    <div className='flex gap-1 items-center justify-start'>
                                        <span>
                                            {o.name || '—'}
                                        </span>
                                        <span className='bg-gray-200 px-1.5 text-[10px] py-0.5 rounded-full'>{o?.userId?.orders?.length}</span>
                                    </div>
                                    <div className='flex gap-1 mt-1'>
                                        <span className="bg-purple-100 text-purple-700 px-1 font-medium rounded text-[10px]">
                                            RTO: {returnPercent || 0} %
                                        </span>
                                        <span className="bg-amber-100 text-amber-700 px-1 font-medium rounded text-[10px]">
                                            Cancel: {cancelPercent || 0} %
                                        </span>
                                    </div>
                                </TableCell>

                                <TableCell >
                                    <div className="flex items-center space-x-2">
                                        <span>{o.phoneNo}</span>
                                        {o.phoneNo &&
                                            <FaWhatsapp
                                                className="cursor-pointer text-green-500 hover:text-green-600"
                                                size={18}
                                                onClick={() => openWhatsApp(o.phoneNo)}
                                            />
                                        }
                                    </div>
                                </TableCell>
                                <TableCell>₹{o.orderAmount.toFixed(2)}</TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        {o.gstNumber ? (
                                            <span className="font-mono bg-blue-50 px-2 py-1 rounded text-xs border border-blue-200">
                                                {o.gstNumber}
                                            </span>
                                        ) : (
                                            <span className="text-gray-400 text-xs">—</span>
                                        )}
                                        {canEdit && (
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="h-6 w-6 p-0 hover:bg-gray-200"
                                                onClick={() => {
                                                    setSelectedOrderForGST(o)
                                                    setEditGSTOpen(true)
                                                }}
                                                title="Edit GST Number"
                                            >
                                                <Pencil size={14} />
                                            </Button>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className='text-xs flex flex-col gap-1 items-start'>
                                        <div className='flex gap-2 items-center justify-between'>
                                            <p className='font-semibold'>{o?.method}</p>
                                            {!abandoned &&
                                            <div className='px-1 py-1 bg-gray-100 text-gray-500 border border-gray-300 rounded-md cursor-pointer'
                                                onClick={() => {
                                                    setSelectedOrder(o)
                                                    setUpdatePayment(true)
                                                }}
                                            >
                                                <BsPencil />
                                            </div>
                                            }
                                        </div>
                                        {o.paymentStatus == "Paid" ?
                                            <Badge className={'bg-emerald-600 text-white'} >Paid</Badge>
                                            : <Badge variant="destructive">Pending</Badge>
                                        }
                                    </div>
                                </TableCell>
                        {!abandoned &&
                                <TableCell>
                                    <StatusUpdate
                                        order={o}
                                        orderId={o?._id}
                                        status={o?.status}
                                        canEdit={canEdit}
                                    />
                                </TableCell>
                    }

                                <TableCell>
                                    <div>{format(new Date(o.createdAt), 'dd MMM yyyy')}</div>
                                    <div className="text-gray-500">
                                        {format(new Date(o.createdAt), 'hh:mm a')}
                                    </div>
                                </TableCell>
                                {/* action buttons */}
                                <TableCell className="text-center space-x-2 flex items-center justify-center">
                                    {/* {o.abondonedOrder && */}
                                    <OrderViewDialog order={o}>
                                        <Button variant="outline">
                                            <Eye />
                                        </Button>
                                    </OrderViewDialog>
                                    {/* } */}

                                    {/* {!o.abondonedOrder &&
                                            <Button
                                                // className={'h-7 w-7'}
                                                variant="outline"
                                                onClick={() => router.push(`/admin/orders/${o._id}`)}
                                            >
                                                <Eye />
                                            </Button>
                                        } */}
                                    {!o.abondonedOrder &&
                                        <GSTBillDownload billData={o} />
                                    }

                                </TableCell>
                            </motion.tr>
                        )
                    })
                     : (
                        <TableRow>
                            <TableCell colSpan="10" className="text-center py-8 text-gray-500">
                                <div>
                                    {gstFilter === 'with-gst' && "No orders with GST number found."}
                                    {gstFilter === 'without-gst' && "No orders without GST number found."}
                                </div>
                            </TableCell>
                        </TableRow>
                    )}
                    {/* </AnimatePresence> */}
                </TableBody>
            </Table>
            <PaymentUpdateDialog
                open={updatePayment}
                onOpenChange={setUpdatePayment}
                order={selectedOrder}
            />
            <EditGSTDialog
                open={editGSTOpen}
                onOpenChange={setEditGSTOpen}
                order={selectedOrderForGST}
            />
        </div>
    )
}
