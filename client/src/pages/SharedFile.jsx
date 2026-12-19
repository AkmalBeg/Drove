
import { useEffect, useState, useCallback } from 'react';
import {
    CheckIcon,
    CopyIcon,
    ExternalLinkIcon,
    Trash2Icon,
    UserIcon,
    LucideFolder
} from 'lucide-react';

import { format, isValid } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../config/api.js';

import { EmptyState } from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Spinner';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { copyShareLink, getFileIcon } from '../assets/assets';

const getId = (item) => item?._id || item?.id || null;

const formatDate = (value) => {
    if (!value) return 'Unknown';

    const date = new Date(value);

    return isValid(date)
        ? format(date, 'MMM d, yyyy')
        : 'Unknown';
};

const SharedFile = () => {
    const [share, setShare] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(null);
    const [isDeleted, setIsDeleted] = useState(false);
    const [copied, setCopied] = useState(null);

    // Fetch generated share links
    const fetchShare = useCallback(async () => {
        setLoading(true);

        try {
            const { data } = await api.get('/api/shares');

            // Backend may return either shares or share_links
            const links = data.shares || data.share_links || [];

            setShare(links);

        } catch (error) {
            console.error('Fetch shares error:', error);
            toast.error(
                error.response?.data?.message ||
                'Error loading shared links.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchShare();
    }, [fetchShare]);

    // Copy share link
    const handleCopy = async (token) => {
        if (!token) {
            toast.error('Share token not found');
            return;
        }

        const link = `${window.location.origin}/s/${token}`;

        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(link);
            } else {
                copyShareLink(token);
            }

            setCopied(token);
            toast.success('Share link copied');

            setTimeout(() => setCopied(null), 2000);

        } catch (error) {
            console.error('Copy error:', error);
            toast.error('Unable to copy link');
        }
    };

    // Delete share link
    const handleDelete = async () => {
        const shareId = getId(deleting);

        if (!shareId) {
            toast.error('Share ID not found');
            return;
        }

        setIsDeleted(true);

        try {
            await api.delete(`/api/shares/${shareId}`);

            toast.success('Share link deleted');

            setShare((prev) =>
                prev.filter(
                    (item) => String(getId(item)) !== String(shareId)
                )
            );

        } catch (error) {
            console.error('Delete share error:', error);

            toast.error(
                error.response?.data?.message ||
                'Error deleting share link'
            );
        } finally {
            setIsDeleted(false);
            setDeleting(null);
        }
    };

    // Get shared resource name
    const getResourceName = (item) => {
        return (
            item.resource?.name ||
            item.resourceId?.name ||
            item.resourceName ||
            'Shared item'
        );
    };

    // Check resource type
    const isFolder = (item) => {
        const type = item.resourceType || item.resource_type;

        return type === 'Folder' || type === 'folder';
    };

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-orange-50 text-orange-600 border border-orange-100">
                    <UserIcon className="size-5" />
                </div>

                <div>
                    <h2 className="text-xl font-medium text-slate-900">
                        Shared Links
                    </h2>

                    <p className="text-xs text-slate-500">
                        Share links you have created
                    </p>
                </div>
            </div>

            {/* Content */}
            {loading ? (

                <div className="py-20 flex justify-center">
                    <Spinner
                        size="lg"
                        className="text-orange-500"
                    />
                </div>

            ) : share.length === 0 ? (

                <EmptyState
                    title="No share links yet"
                    description="Links you generate for sharing files and folders will appear here"
                    icon={UserIcon}
                />

            ) : (

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                    {share.map((shares) => {
                        const shareId = getId(shares);
                        const token = shares.token;
                        const folder = isFolder(shares);
                        const resourceName = getResourceName(shares);

                        return (
                            <div
                                key={shareId || token}
                                className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 flex flex-col justify-between"
                            >

                                <div>

                                    {/* Resource Header */}
                                    <div className="flex items-start justify-between gap-2">

                                        <div className="flex items-center gap-2.5 min-w-0 pr-2">

                                            {folder ? (
                                                <LucideFolder className="size-6 text-orange-600 shrink-0" />
                                            ) : (
                                                getFileIcon(
                                                    shares.resource?.mimeType ||
                                                    shares.resource?.mime_type ||
                                                    shares.resourceId?.mimeType ||
                                                    shares.resourceId?.mime_type
                                                )
                                            )}

                                            <h4 className="text-sm font-semibold text-slate-900 truncate">
                                                {resourceName}
                                            </h4>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setDeleting(shares)}
                                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition shrink-0"
                                            title="Delete share link"
                                        >
                                            <Trash2Icon className="size-4" />
                                        </button>
                                    </div>

                                    {/* Details */}
                                    <div className="text-xs text-slate-500 space-y-1 mt-3">

                                        <p>
                                            Type:{' '}
                                            <span className="text-slate-800 font-medium">
                                                {folder ? 'Folder' : 'File'}
                                            </span>
                                        </p>

                                        <p>
                                            Access:{' '}
                                            <span className="text-slate-800 font-medium">
                                                Anyone with link
                                            </span>
                                        </p>

                                        <p>
                                            Views:{' '}
                                            <span className="text-slate-800 font-medium">
                                                {shares.accessCount ?? shares.access_count ?? 0}
                                            </span>
                                        </p>

                                        <p>
                                            Created:{' '}
                                            <span className="text-slate-800 font-medium">
                                                {formatDate(
                                                    shares.createdAt ||
                                                    shares.created_at
                                                )}
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">

                                    <button
                                        type="button"
                                        onClick={() => handleCopy(token)}
                                        className="inline-flex items-center gap-1.5 text-xs font-medium text-orange-600 hover:text-orange-700 transition"
                                    >
                                        {copied === token ? (
                                            <>
                                                <CheckIcon className="size-3.5 text-emerald-600" />
                                                <span className="text-emerald-600 font-semibold">
                                                    Copied
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <CopyIcon className="size-3.5" />
                                                <span>Copy link</span>
                                            </>
                                        )}
                                    </button>

                                    <a
                                        className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition"
                                        title="Open public link"
                                        href={`/s/${token}`}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <ExternalLinkIcon className="size-3.5" />
                                    </a>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Delete Confirmation */}
            {deleting && (
                <ConfirmDialog
                    isOpen={!!deleting}
                    onClose={() => setDeleting(null)}
                    onConfirm={handleDelete}
                    title={`Delete share link for "${getResourceName(deleting)}"?`}
                    message="Anyone who currently has this link will no longer be able to access the shared file or folder."
                    confirmText="Delete Link"
                    isLoading={isDeleted}
                />
            )}
        </div>
    );
};

export default SharedFile;
