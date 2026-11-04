
import {
    LucideFolder,
    RotateCcwIcon,
    Trash2Icon,
    TrashIcon
} from 'lucide-react';

import React, { useEffect, useState } from 'react';
import { useDrive } from '../hooks/useDrive';
import { useApp } from '../context/AppContext';
import toast from 'react-hot-toast';
import api from '../config/api.js';

import { Button } from '../components/ui/Button.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { formatBytes, getFileIcon } from '../assets/assets.jsx';

// Trash Card Component
function TrashCard({ item, isfolder, onRestore, onDelete }) {
    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between">

            <div className="flex items-center gap-3 min-w-0 pr-2">
                {isfolder ? (
                    <LucideFolder className="size-6 text-orange-600 shrink-0" />
                ) : (
                    getFileIcon(item.mime_type)
                )}

                <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                        {item.name}
                    </p>

                    {isfolder && (
                        <p className="text-[11px] text-slate-500">
                            {formatBytes(item.size)}
                        </p>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
                <button
                    className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition"
                    title="Restore"
                    onClick={() => onRestore(item)}
                >
                    <RotateCcwIcon className="size-4" />
                </button>

                <button
                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
                    title="Delete permanently"
                    onClick={() => onDelete(item)}
                >
                    <TrashIcon className="size-4" />
                </button>
            </div>
        </div>
    );
}

const Trash = () => {
    const [{ files, folders }, setTrash] = useState({
        files: [],
        folders: []
    });

    const [loading, setLoading] = useState(false);
    const [isEmpty, setIsEmpty] = useState(false);
    const [emptyConfirm, setEmptyConfirm] = useState(false);

    const { restoreitem, deletepermanent } = useDrive();
    const { refreshUser } = useApp();

    // Fetch trash items
    const fetchTrash = async () => {
        setLoading(true);

        try {
            const { data } = await api.get('/api/trash');

            setTrash({
                files: data.files || [],
                folders: data.folders || []
            });
        } catch (error) {
            toast.error("Error loading trash");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTrash();
    }, []);

    // Restore or permanently delete item
    const handleAction = async (actionFn, item, isfolder) => {
        const ok = await actionFn({
            id: item.id,
            item_type: isfolder ? "folder" : "file"
        });

        if (ok) {
            setTrash((prev) => ({
                files: isfolder
                    ? prev.files
                    : prev.files.filter((f) => f.id !== item.id),

                folders: isfolder
                    ? prev.folders.filter((f) => f.id !== item.id)
                    : prev.folders
            }));

            await refreshUser();
        }
    };

    // Empty entire trash
    const handleEmptyTrash = async () => {
        setIsEmpty(true);

        try {
            await api.post('/api/trash/empty');

            toast.success("Trash emptied");

            setTrash({
                files: [],
                folders: []
            });

            await refreshUser();
        } catch (error) {
            toast.error("Error emptying trash");
        } finally {
            setIsEmpty(false);
            setEmptyConfirm(false);
        }
    };

    const hasItems = files.length > 0 || folders.length > 0;

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-red-50 text-red-600 border border-red-200">
                        <Trash2Icon className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-xl font-medium text-slate-900">
                            Trash
                        </h2>

                        <p className="text-xs text-slate-500">
                            Items in trash are soft deleted
                        </p>
                    </div>
                </div>

                {hasItems && (
                    <Button
                        variant="danger"
                        size="sm"
                        icon={TrashIcon}
                        onClick={() => setEmptyConfirm(true)}
                    >
                        Empty Trash
                    </Button>
                )}
            </div>

            {/* Content */}
            {loading ? (
                <div className="py-20 flex justify-center">
                    <Spinner size="lg" className="text-orange-600" />
                </div>
            ) : !hasItems ? (
                <div className="py-20 text-center">
                    <Trash2Icon className="size-10 mx-auto text-slate-400" />

                    <h3 className="mt-3 font-medium">
                        Trash is empty
                    </h3>

                    <p className="text-sm text-slate-500">
                        Items you delete will show up here before being permanently deleted.
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    {[
                        { title: "Folders", items: folders, isfolder: true },
                        { title: "Files", items: files, isfolder: false }
                    ]
                        .filter(({ items }) => items.length > 0)
                        .map(({ title, items, isfolder }) => (
                            <div key={title}>
                                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                                    {title}
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                    {items.map((item) => (
                                        <TrashCard
                                            key={item.id}
                                            item={item}
                                            isfolder={isfolder}
                                            onRestore={(it) =>
                                                handleAction(restoreitem, it, isfolder)
                                            }
                                            onDelete={(it) =>
                                                handleAction(deletepermanent, it, isfolder)
                                            }
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                </div>
            )}

            {/* Empty Trash Confirmation */}
            <ConfirmDialog
                isOpen={emptyConfirm}
                onClose={() => setEmptyConfirm(false)}
                onConfirm={handleEmptyTrash}
                title="Empty trash"
                message="All items in trash will be permanently deleted by this action."
                confirmText="Empty trash"
                isLoading={isEmpty}
            />
        </div>
    );
};

export default Trash;
