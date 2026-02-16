import { useState, useRef, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  fetchInventoryItem,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryImage,
  type InventoryItemPayload,
} from "../services/api";

type CategoryValue = "TOPS" | "BOTTOMS" | "SHOES" | "HATS";

interface FormData {
  name: string;
  description: string;
  category: CategoryValue;
  price: string;
}

interface ImagePreview {
  id: string;
  url: string;
  file?: File;
  serverId?: number;
}

interface ItemFormProps {
  itemId?: number | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function ItemForm({ itemId, onClose, onSaved }: ItemFormProps) {
  const isEditMode = !!itemId;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const priceInputRef = useRef<HTMLInputElement | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    setError,
    reset,
  } = useForm<FormData>({
    defaultValues: {
      name: "",
      description: "",
      category: "TOPS",
      price: "",
    },
  });

  const [images, setImages] = useState<ImagePreview[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [assignedSku, setAssignedSku] = useState<string | null>(null);
  const categoryValue = watch("category");
  const priceValue = watch("price");

  function parsePrice(value: string): number | null {
    const normalized = value.replace(/,/g, "").trim();
    if (!normalized) return null;
    const num = Number(normalized);
    if (!Number.isFinite(num)) return null;
    return num;
  }

  function formatPrice(value: string): string {
    const num = parsePrice(value);
    if (num === null) return value;
    return num.toFixed(2);
  }

  const loadItem = useCallback(async (id: number) => {
    setLoading(true);
    try {
      const item = await fetchInventoryItem(id);
      setAssignedSku(item.sku);
      setValue("name", item.name);
      setValue("description", item.description);
      setValue("category", item.category);
      setValue("price", (item.priceCents / 100).toFixed(2));

      const existingImages: ImagePreview[] = item.images.map((img) => ({
        id: `server-${img.id}`,
        url: img.url,
        serverId: img.id,
      }));
      setImages(existingImages);
    } catch {
      setServerError("Failed to load item.");
    } finally {
      setLoading(false);
    }
  }, [setValue]);

  useEffect(() => {
    if (isEditMode && itemId) {
      loadItem(itemId);
    } else {
      reset({ name: "", description: "", category: "TOPS", price: "" });
      setImages([]);
      setAssignedSku(null);
      setServerError(null);
    }
  }, [itemId, isEditMode, loadItem, reset]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = (files: File[]) => {
    const imageFiles = files.filter((file) => file.type.startsWith("image/"));
    const remainingSlots = 5 - images.length;
    const filesToAdd = imageFiles.slice(0, remainingSlots);

    const newImages: ImagePreview[] = filesToAdd.map((file) => ({
      id: `${Date.now()}-${Math.random()}`,
      url: URL.createObjectURL(file),
      file,
    }));

    setImages((prev) => [...prev, ...newImages]);
  };

  const removeImage = async (imgId: string) => {
    const image = images.find((img) => img.id === imgId);
    if (image?.serverId && itemId) {
      try {
        await deleteInventoryImage(itemId, image.serverId);
      } catch {
        setServerError("Failed to delete image.");
        return;
      }
    }
    setImages((prev) => prev.filter((img) => img.id !== imgId));
  };

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    setServerError(null);

    const parsedPrice = parsePrice(data.price);
    if (parsedPrice === null) {
      setError("price", { message: "Price must be a valid number" });
      setSubmitting(false);
      return;
    }

    const priceCents = Math.round(parsedPrice * 100);
    const payload: InventoryItemPayload = {
      name: data.name,
      description: data.description,
      category: data.category,
      priceCents,
      currencyCode: "USD",
    };

    const newFiles = images.filter((img) => img.file).map((img) => img.file!);

    const serverToFormField: Record<string, keyof FormData> = {
      name: "name",
      description: "description",
      category: "category",
      priceCents: "price",
    };

    try {
      if (isEditMode && itemId) {
        await updateInventoryItem(itemId, payload, newFiles.length > 0 ? newFiles : undefined);
      } else {
        await createInventoryItem(payload, newFiles.length > 0 ? newFiles : undefined);
      }
      onSaved();
    } catch (err: any) {
      if (err.body?.fieldErrors) {
        const fieldErrors = err.body.fieldErrors as Record<string, string>;
        let unmappedErrors: string[] = [];
        for (const [field, message] of Object.entries(fieldErrors)) {
          const formField = serverToFormField[field];
          if (formField) {
            setError(formField, { message });
          } else {
            unmappedErrors.push(message);
          }
        }
        if (unmappedErrors.length > 0) {
          setServerError(unmappedErrors.join(". "));
        }
      } else {
        setServerError(err.body?.error || err.message || "An error occurred.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Server Error */}
      {serverError && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {serverError}
        </div>
      )}

      {/* Basic Information */}
      <div className="grid gap-4">
        {/* SKU (read-only, shown only in edit mode) */}
        {isEditMode && assignedSku && (
          <div className="grid gap-1.5">
            <Label>SKU</Label>
            <div className="flex items-center h-9 px-3 rounded-md border border-gray-200 bg-gray-50 text-gray-700 font-mono text-sm">
              {assignedSku}
            </div>
            <p className="text-xs text-gray-500">Auto-generated, cannot be changed.</p>
          </div>
        )}

        {/* Item Name */}
        <div className="grid gap-1.5">
          <Label htmlFor="name">
            Item Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="name"
            {...register("name", {
              required: "Item name is required",
              minLength: { value: 3, message: "Must be at least 3 characters" },
            })}
            placeholder="e.g., Classic White T-Shirt"
            className={errors.name ? "border-red-500" : ""}
          />
          {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
        </div>

        {/* Description */}
        <div className="grid gap-1.5">
          <Label htmlFor="description">
            Description <span className="text-red-500">*</span>
          </Label>
          <Textarea
            id="description"
            {...register("description", {
              required: "Description is required",
              minLength: { value: 10, message: "Must be at least 10 characters" },
            })}
            placeholder="Enter a detailed description..."
            rows={3}
            className={errors.description ? "border-red-500" : ""}
          />
          {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
        </div>

        {/* Category and Price Row */}
        <div className="grid grid-cols-2 gap-4">
          {/* Category */}
          <div className="grid gap-1.5">
            <Label htmlFor="category">
              Category <span className="text-red-500">*</span>
            </Label>
            <Select
              value={categoryValue}
              onValueChange={(value) =>
                setValue("category", value as CategoryValue, { shouldValidate: true })
              }
            >
              <SelectTrigger id="category" className={errors.category ? "border-red-500" : ""}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TOPS">Tops</SelectItem>
                <SelectItem value="BOTTOMS">Bottoms</SelectItem>
                <SelectItem value="SHOES">Shoes</SelectItem>
                <SelectItem value="HATS">Hats</SelectItem>
              </SelectContent>
            </Select>
            {errors.category && <p className="text-sm text-red-500">{errors.category.message}</p>}
          </div>

          {/* Price */}
          <div className="grid gap-1.5">
            <Label htmlFor="price">
              Price (USD) <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
              {(() => {
                const priceRegister = register("price", {
                  required: "Price is required",
                  validate: (value) => {
                    const num = parsePrice(value);
                    if (num === null) return "Must be a valid number";
                    if (num <= 0) return "Must be greater than 0";
                    return true;
                  },
                });
                return (
                  <Input
                    id="price"
                    type="text"
                    inputMode="decimal"
                    placeholder="0.00"
                    className={`pl-7 ${errors.price ? "border-red-500" : ""}`}
                    {...priceRegister}
                    ref={(el) => {
                      priceInputRef.current = el;
                      priceRegister.ref(el);
                    }}
                    onFocus={() => {
                      if (!priceValue) {
                        setValue("price", "0.00", { shouldValidate: true });
                        requestAnimationFrame(() => priceInputRef.current?.select());
                      }
                    }}
                    onBlur={(event) => {
                      priceRegister.onBlur(event);
                      const formatted = formatPrice(event.target.value);
                      if (formatted !== event.target.value) {
                        setValue("price", formatted, { shouldValidate: true });
                      }
                    }}
                  />
                );
              })()}
            </div>
            {errors.price && <p className="text-sm text-red-500">{errors.price.message}</p>}
          </div>
        </div>
      </div>

      {/* Image Upload */}
      <div>
        <Label className="mb-2 block">Product Images</Label>
        <p className="text-xs text-gray-500 mb-3">Upload up to 5 images. Drag and drop or click to browse.</p>

        <div
          className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
            dragActive ? "border-gray-900 bg-gray-50" : "border-gray-300 hover:border-gray-400"
          } ${images.length >= 5 ? "opacity-50 pointer-events-none" : ""}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileInput}
            className="hidden"
            disabled={images.length >= 5}
          />
          <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
          <p className="text-sm text-gray-700">
            <span className="font-medium text-gray-900">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-gray-500 mt-1">PNG, JPG, GIF up to 10MB ({images.length}/5)</p>
        </div>

        {/* Image Previews */}
        {images.length > 0 && (
          <div className="grid grid-cols-5 gap-3 mt-4">
            {images.map((image, index) => (
              <div key={image.id} className="relative group">
                <div className="aspect-square rounded-lg border-2 border-gray-200 overflow-hidden bg-gray-50">
                  <img src={image.url} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeImage(image.id); }}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
                {index === 0 && (
                  <div className="absolute top-1 left-1 bg-gray-900 text-white text-[10px] px-1.5 py-0.5 rounded">
                    Primary
                  </div>
                )}
              </div>
            ))}
            {Array.from({ length: 5 - images.length }).map((_, index) => (
              <div
                key={`empty-${index}`}
                className="aspect-square rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center"
              >
                <ImageIcon className="w-6 h-6 text-gray-300" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {isEditMode ? "Save Changes" : "Create Item"}
        </Button>
      </div>
    </form>
  );
}
