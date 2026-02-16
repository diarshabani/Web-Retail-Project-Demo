import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { ImageWithFallback } from "./ImageWithFallback";
import {
  fetchInventory,
  deleteInventoryItem,
  type InventoryItem,
} from "../services/api";
import ItemForm from "./ItemForm";

const CATEGORY_LABELS: Record<string, string> = {
  TOPS: "Tops",
  BOTTOMS: "Bottoms",
  SHOES: "Shoes",
  HATS: "Hats",
};

function formatPrice(cents: number, currency: string): string {
  const dollars = cents / 100;
  if (currency === "USD") return `$${dollars.toFixed(2)}`;
  return `${dollars.toFixed(2)} ${currency}`;
}

export default function InventoryList() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Delete dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Create/Edit modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editItemId, setEditItemId] = useState<number | null>(null);

  useEffect(() => {
    loadInventory();
  }, []);

  async function loadInventory() {
    setLoading(true);
    setError(null);
    try {
      const items = await fetchInventory();
      setInventory(items);
    } catch {
      setError("Failed to load inventory.");
    } finally {
      setLoading(false);
    }
  }

  const handleCreateNew = () => {
    setEditItemId(null);
    setIsFormOpen(true);
  };

  const handleEdit = (item: InventoryItem) => {
    setEditItemId(item.id);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditItemId(null);
  };

  const handleFormSaved = () => {
    setIsFormOpen(false);
    setEditItemId(null);
    loadInventory();
  };

  const handleDelete = (item: InventoryItem) => {
    setSelectedItem(item);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedItem) return;
    setDeleting(true);
    try {
      await deleteInventoryItem(selectedItem.id);
      setInventory(inventory.filter((item) => item.id !== selectedItem.id));
      setIsDeleteDialogOpen(false);
    } catch {
      setError("Failed to delete item.");
    } finally {
      setDeleting(false);
    }
  };

  const thumbnail = (item: InventoryItem) => {
    if (item.images && item.images.length > 0) {
      return item.images[0].url;
    }
    return "";
  };

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900">Inventory Management</h1>
            <p className="text-gray-600 mt-1">Manage your retail product inventory</p>
          </div>
          <Button onClick={handleCreateNew} className="gap-2">
            <Plus className="w-4 h-4" />
            Create New Item
          </Button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        ) : (
          /* Table */
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Image</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Item Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventory.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-gray-500">
                      No inventory items yet. Click "Create New Item" to add one.
                    </TableCell>
                  </TableRow>
                ) : (
                  inventory.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <ImageWithFallback
                          src={thumbnail(item)}
                          alt={item.name}
                          className="w-12 h-12 object-cover rounded"
                        />
                      </TableCell>
                      <TableCell className="font-medium">{item.sku}</TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {CATEGORY_LABELS[item.category] || item.category}
                        </span>
                      </TableCell>
                      <TableCell>{formatPrice(item.priceCents, item.currencyCode)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(item)}
                            className="gap-1"
                          >
                            <Edit className="w-4 h-4" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(item)}
                            className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Create/Edit Item Modal */}
      <Dialog open={isFormOpen} onOpenChange={(open) => { if (!open) handleFormClose(); }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editItemId ? "Edit Item" : "Create New Item"}</DialogTitle>
            <DialogDescription>
              {editItemId ? "Update product information" : "Add a new product to your inventory"}
            </DialogDescription>
          </DialogHeader>
          <ItemForm
            itemId={editItemId}
            onClose={handleFormClose}
            onSaved={handleFormSaved}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="max-w-md">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div className="flex-1">
              <AlertDialogHeader className="space-y-3">
                <AlertDialogTitle className="text-xl">
                  Delete Inventory Item?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-base space-y-2">
                  <p>
                    You are about to permanently delete{" "}
                    <span className="font-semibold text-gray-900">
                      "{selectedItem?.name}"
                    </span>
                    {" "}from your inventory.
                  </p>
                  <p className="text-red-600 font-medium">
                    This action cannot be undone.
                  </p>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-6">
                <AlertDialogCancel className="mr-2" disabled={deleting}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={confirmDelete}
                  className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                  disabled={deleting}
                >
                  {deleting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4 mr-2" />
                  )}
                  Confirm Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
