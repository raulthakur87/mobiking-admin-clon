'use client'
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from 'lucide-react';
import toast from "react-hot-toast";
import api from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";

// GST number format validation
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export default function EditGSTDialog({ open, onOpenChange, order }) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const queryClient = useQueryClient();
    
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
        watch
    } = useForm({
        defaultValues: {
            gstNumber: order?.gstNumber || ''
        }
    });

    const gstValue = watch('gstNumber');

    // Reset form when order changes or dialog opens
    useEffect(() => {
        if (open && order) {
            reset({
                gstNumber: order?.gstNumber || ''
            });
        }
    }, [open, order, reset]);

    const onSubmit = async (data) => {
        try {
            setIsSubmitting(true);
            
            const payload = {
                gstNumber: data.gstNumber?.toUpperCase() || null
            };

            // Call backend endpoint to update GST
            const response = await api.put(`/orders/gst/${order._id}`, payload);
            
            // Check response status and data
            if (response?.status === 200 && response?.data?.data?.success) {
                const updatedOrder = response?.data?.data?.updatedOrder;
                
                // Show success message
                toast.success('GST Number updated successfully');
                
                // Invalidate related queries to refresh data
                queryClient.invalidateQueries({ queryKey: ["orders"] });
                queryClient.invalidateQueries({ queryKey: ["order", order._id] });
                
                // Close dialog and reset form
                onOpenChange(false);
                reset();
            } else {
                throw new Error(response?.data?.message || 'Failed to update GST number');
            }
        } catch (error) {
            console.error('Update Error:', error);
            
            // Handle different error scenarios
            if (error?.response?.status === 404) {
                toast.error('Order not found');
            } else if (error?.response?.status === 400) {
                toast.error(error?.response?.data?.message || 'Invalid request');
            } else if (error?.response?.status === 500) {
                toast.error('Server error: Failed to update GST number in database');
            } else {
                toast.error(error?.response?.data?.message || error.message || 'Failed to update GST number');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClear = () => {
        reset({
            gstNumber: ''
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Edit GST Number</DialogTitle>
                    <DialogDescription>
                        Update customer GST number for order <strong>{order?.orderId}</strong>
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-3">
                            <Label htmlFor="gstNumber" className="font-semibold">
                                GST Number (GSTIN)
                            </Label>
                            <div className="space-y-2">
                                <Input
                                    id="gstNumber"
                                    placeholder="e.g., 07BESPC8834B1ZG"
                                    {...register("gstNumber", {
                                        pattern: {
                                            value: GSTIN_REGEX,
                                            message: "Invalid GST number format. Must be 15 characters (e.g., 07BESPC8834B1ZG)"
                                        }
                                    })}
                                    className={`font-mono tracking-wider uppercase ${errors.gstNumber ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                                    maxLength={15}
                                    autoComplete="off"
                                />
                                
                                {/* Format Guide */}
                                <div className="bg-blue-50 border border-blue-200 rounded p-2 text-xs text-blue-800">
                                    <p className="font-semibold mb-1">GST Format: (15 characters)</p>
                                    <p>
                                        <span className="inline-block bg-blue-100 px-1 rounded mr-1">2 digits</span> State code (00-38)
                                    </p>
                                    <p>
                                        <span className="inline-block bg-blue-100 px-1 rounded mr-1">5 LETTERS</span> PAN first 5 characters
                                    </p>
                                    <p>
                                        <span className="inline-block bg-blue-100 px-1 rounded mr-1">4 digits</span> Sequence number
                                    </p>
                                    <p>
                                        <span className="inline-block bg-blue-100 px-1 rounded mr-1">1 letter</span> Check digit
                                    </p>
                                </div>

                                {/* Current Value */}
                                {order?.gstNumber && (
                                    <div className="bg-gray-50 p-2 rounded text-xs">
                                        <span className="text-gray-600">Current: </span>
                                        <span className="font-mono font-semibold text-gray-900">{order.gstNumber}</span>
                                    </div>
                                )}

                                {/* Error Message */}
                                {errors.gstNumber && (
                                    <p className="text-xs text-red-500 font-medium flex items-center gap-1">
                                        ⚠️ {errors.gstNumber.message}
                                    </p>
                                )}

                                {/* Live Validation Feedback */}
                                {gstValue && !errors.gstNumber && (
                                    <p className="text-xs text-green-600 font-medium flex items-center gap-1">
                                        ✓ Valid GST format
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        
                        {order?.gstNumber && (
                            <Button 
                                type="button" 
                                variant="outline"
                                onClick={handleClear}
                                disabled={isSubmitting || !gstValue}
                                className="text-red-600 hover:text-red-700"
                            >
                                Clear
                            </Button>
                        )}
                        
                        <Button 
                            type="submit" 
                            disabled={isSubmitting || !!errors.gstNumber}
                            className="gap-2"
                        >
                            {isSubmitting && <Loader2 className="animate-spin" size={16} />}
                            {isSubmitting ? 'Saving...' : 'Save GST Number'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
