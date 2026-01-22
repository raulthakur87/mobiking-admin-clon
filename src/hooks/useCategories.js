import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import { Resources } from '@/lib/permissions';
import { usePermissions } from './usePermissions';

export const useCategories = () => {
    const queryClient = useQueryClient();

    const { checkView, checkAdd, checkEdit, checkDelete } = usePermissions()

    // Permissions
    const canView = checkView(Resources.CATEGORIES)
    const canAdd = checkAdd(Resources.CATEGORIES)
    const canEdit = checkEdit(Resources.CATEGORIES)
    const canDelete = checkDelete(Resources.CATEGORIES)

    // Get all Categories
    const categoriesQuery = useQuery({
        queryKey: ['categories'],
        enabled: canView,
        queryFn: () => api.get('/categories').then(res => res.data),
        staleTime: 1000 * 60 * 5, // 5 minutes cache
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to fetch categories');
        }
    });

    // Create Category mutation
    const createCategory = useMutation({
        mutationFn: ({ data }) => api.post('/categories/createCategory', data),
        enabled: canAdd,
        onSuccess: () => {
            queryClient.invalidateQueries(['categories']);
            toast.success('Category created successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to create category');
        }
    });

    // Update Category mutation
    const updateCategory = useMutation({
        mutationFn: ({ id, data }) => api.put(`/categories/${id}`, data, {
            timeout: 30000, // ✅ 30 second timeout for category update
        }),
        enabled: canEdit,
        onMutate: async ({ id, data }) => {
            // ✅ Optimistic update - don't wait for full refetch
            await queryClient.cancelQueries(['categories']);
            const previousCategories = queryClient.getQueryData(['categories']);
            
            queryClient.setQueryData(['categories'], (old) => ({
                ...old,
                data: old?.data?.map(cat => 
                    cat._id === id ? { ...cat, ...data } : cat
                ) || []
            }));
            
            return { previousCategories };
        },
        onSuccess: () => {
            // ✅ Only refetch in background - don't block UI
            queryClient.invalidateQueries(['categories'], { staleTime: 0 });
            toast.success('Category updated successfully');
        },
        onError: (err, variables, context) => {
            // ✅ Rollback on error
            if (context?.previousCategories) {
                queryClient.setQueryData(['categories'], context.previousCategories);
            }
            toast.error(err?.response?.data?.message || 'Failed to update Category');
        }
    });

    // Delete Category mutation
    const deleteCategory = useMutation({
        mutationFn: (id) => api.delete(`/categories/${id}`),
        enabled: canDelete,
        onSuccess: () => {
            queryClient.invalidateQueries(['categories']);
            toast.success('Category deleted successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to delete Category');
        }
    });

    return {
        // categoriesQuery, createCategory, deleteCategory,
        categoriesQuery, deleteCategory, updateCategory, createCategory,
        permissions: {
            canView,
            canAdd,
            canEdit,
            canDelete
        }
    };
};
