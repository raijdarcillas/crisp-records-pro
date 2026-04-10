import { useState } from "react";
import { Plus, X, GripVertical, Pencil, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Category,
  AVAILABLE_ICONS,
  getIconComponent,
} from "@/lib/categories";

interface CategoryChipEditorProps {
  categories: Category[];
  onChange: (cats: Category[]) => void;
  accentColor: string;
}

const SortableChip = ({
  cat,
  idx,
  accentColor,
  onRemove,
  onEditIcon,
  onRename,
  isEditingIcon: isEditingIconProp,
  isRenaming: isRenamingProp,
  editName,
  onEditNameChange,
  onEditNameConfirm,
}: {
  cat: Category;
  idx: number;
  accentColor: string;
  onRemove: () => void;
  onEditIcon: () => void;
  onRename: () => void;
  isEditingIcon: boolean;
  isRenaming: boolean;
  editName: string;
  onEditNameChange: (v: string) => void;
  onEditNameConfirm: () => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `cat-${idx}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.5 : 1,
  };

  const IconComp = getIconComponent(cat.icon);

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      <div className="flex items-center gap-0.5 rounded-xl bg-secondary py-2 pl-1 pr-3 text-xs font-semibold text-foreground transition-all hover:shadow-md">
        <span
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing touch-none p-1 text-muted-foreground/50 hover:text-muted-foreground"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </span>
        <button onClick={onEditIcon} className="mr-1">
          <IconComp className={`h-4 w-4 ${accentColor}`} />
        </button>
        {isRenaming ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onEditNameConfirm();
            }}
            className="flex items-center gap-1"
          >
            <input
              autoFocus
              value={editName}
              onChange={(e) => onEditNameChange(e.target.value)}
              onBlur={onEditNameConfirm}
              className="w-20 bg-transparent text-xs font-semibold outline-none border-b border-primary"
            />
            <button type="submit" className="text-primary">
              <Check className="h-3 w-3" />
            </button>
          </form>
        ) : (
          <button onClick={onRename} className="flex items-center gap-1 group/name">
            <span>{cat.name}</span>
            <Pencil className="h-3 w-3 text-muted-foreground/0 group-hover/name:text-muted-foreground/60 transition-opacity" />
          </button>
        )}
      </div>
      <button
        onClick={onRemove}
        className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
};

const CategoryChipEditor = ({
  categories,
  onChange,
  accentColor,
}: CategoryChipEditorProps) => {
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("tag");
  const [editingIconIdx, setEditingIconIdx] = useState<number | null>(null);
  const [renamingIdx, setRenamingIdx] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleAdd = () => {
    if (!newName.trim()) return;
    onChange([...categories, { name: newName.trim(), icon: newIcon }]);
    setNewName("");
    setNewIcon("tag");
    setAdding(false);
  };

  const handleRemove = (idx: number) => {
    onChange(categories.filter((_, i) => i !== idx));
  };

  const handleUpdateIcon = (idx: number, iconId: string) => {
    const updated = [...categories];
    updated[idx] = { ...updated[idx], icon: iconId };
    onChange(updated);
    setEditingIconIdx(null);
  };

  const handleStartRename = (idx: number) => {
    setRenamingIdx(idx);
    setEditName(categories[idx].name);
    setEditingIconIdx(null);
  };

  const handleConfirmRename = () => {
    if (renamingIdx === null) return;
    if (editName.trim()) {
      const updated = [...categories];
      updated[renamingIdx] = { ...updated[renamingIdx], name: editName.trim() };
      onChange(updated);
    }
    setRenamingIdx(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = categories.findIndex((_, i) => `cat-${i}` === active.id);
    const newIndex = categories.findIndex((_, i) => `cat-${i}` === over.id);
    onChange(arrayMove(categories, oldIndex, newIndex));
  };

  return (
    <div className="rounded-2xl bg-card p-4">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={categories.map((_, i) => `cat-${i}`)}
          strategy={horizontalListSortingStrategy}
        >
          <div className="flex flex-wrap gap-2">
            {categories.map((cat, idx) => (
              <div key={idx} className="relative">
                <SortableChip
                  cat={cat}
                  idx={idx}
                  accentColor={accentColor}
                  onRemove={() => handleRemove(idx)}
                  onEditIcon={() => setEditingIconIdx(editingIconIdx === idx ? null : idx)}
                  onRename={() => handleStartRename(idx)}
                  isEditingIcon={editingIconIdx === idx}
                  isRenaming={renamingIdx === idx}
                  editName={editName}
                  onEditNameChange={setEditName}
                  onEditNameConfirm={handleConfirmRename}
                />

                {/* Icon picker popover */}
                <AnimatePresence>
                  {editingIconIdx === idx && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="absolute top-full left-0 z-10 mt-2 w-64 rounded-2xl bg-card p-3 shadow-xl border border-border"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
                        Choose Icon
                      </p>
                      <div className="grid grid-cols-6 gap-1.5 max-h-40 overflow-y-auto">
                        {AVAILABLE_ICONS.map(({ id, icon: Ic }) => (
                          <button
                            key={id}
                            onClick={() => handleUpdateIcon(idx, id)}
                            className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all ${
                              cat.icon === id
                                ? "bg-primary text-primary-foreground"
                                : "bg-secondary text-muted-foreground hover:bg-muted"
                            }`}
                          >
                            <Ic className="h-4 w-4" />
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}

            {/* Add button / inline form */}
            {adding ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const iconIdx = AVAILABLE_ICONS.findIndex((i) => i.id === newIcon);
                    const nextIdx = (iconIdx + 1) % AVAILABLE_ICONS.length;
                    setNewIcon(AVAILABLE_ICONS[nextIdx].id);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-muted-foreground"
                >
                  {(() => {
                    const Ic = getIconComponent(newIcon);
                    return <Ic className="h-4 w-4" />;
                  })()}
                </button>
                <input
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  placeholder="Name"
                  className="w-24 rounded-xl bg-secondary px-3 py-2 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  onClick={handleAdd}
                  className="rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground"
                >
                  Add
                </button>
                <button onClick={() => setAdding(false)} className="text-xs text-muted-foreground">
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAdding(true)}
                className="flex items-center gap-1.5 rounded-xl border-2 border-dashed border-border py-2.5 px-3.5 text-xs font-semibold text-muted-foreground transition-all hover:border-primary hover:text-primary"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            )}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};

export default CategoryChipEditor;
