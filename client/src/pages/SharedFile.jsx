import  { useEffect, useState } from 'react'
import { CheckIcon, CopyIcon, ExternalLinkIcon, Trash2Icon, UserIcon } from 'lucide-react'
import { format, isValid } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../config/api.js'
import { EmptyState } from '../components/ui/EmptyState'
import { Spinner } from '../components/ui/Spinner'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { copyShareLink, getFileIcon } from '../assets/assets'

const formatDate = (value) => {
  if (!value) return 'Unknown'
  const date = new Date(value)
  return isValid(date) ? format(date, 'MMM d, yyyy') : 'Unknown'
}

const SharedFile = () => {
  const [share, setshare] = useState([])
  const [loading, setloading] = useState(true)
  const [deleting, setdeleting] = useState(null)
  const [isdeleted, setisdeleted] = useState(false)
  const [copied, setcopied] = useState(null)

  const fetechshare = async () => {
    setloading(true)
    try {
      const { data } = await api.get('/api/shares')
      setshare(data.share_links || [])
    } catch {
      toast.error('Error loading shared links.')
    } finally {
      setloading(false)
    }
  }

  useEffect(() => {
    fetechshare()
  }, [])

  const handlecopy = (token) => {
    copyShareLink(token)
    setcopied(token)
    setTimeout(() => setcopied(null), 2000)
  }

  const handledelete = async () => {
    if (!deleting) return

    setisdeleted(true)
    try {
      await api.delete(`/api/shares/${deleting.id}`)
      toast.success('Share link deleted')
      setshare((prev) => prev.filter((s) => s.id !== deleting.id))
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error deleting share link')
    } finally {
      setisdeleted(false)
      setdeleting(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-orange-50 text-orange-600 border border-orange-100">
          <UserIcon className="size-5" />
        </div>
        <div>
          <h2 className="text-xl font-medium text-slate-900">Shared Links</h2>
          <p className="text-xs text-slate-500">Share links you have created</p>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" className="text-orange-500" />
        </div>
      ) : share.length === 0 ? (
        <EmptyState
          title="No share links yet"
          description="Links you generate for sharing files and folders will appear here"
          icon={UserIcon}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {share.map((shares) => (
            <div
              key={shares.id}
              className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    {getFileIcon(shares.resource?.mime_type || shares.resource?.mine_type)}
                    <h4 className="text-sm font-semibold text-slate-900 truncate">
                      {shares.resource?.name || 'Shared item'}
                    </h4>
                  </div>
                  <button
                    onClick={() => setdeleting(shares)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition shrink-0"
                    title="Delete share link"
                  >
                    <Trash2Icon className="size-4" />
                  </button>
                </div>

                <div className="text-xs text-slate-500 space-y-1 mt-3">
                  <p>
                    Access: <span className="text-slate-800 font-medium">Anyone with link</span>
                  </p>
                  <p>
                    Views:{' '}
                    <span className="text-slate-800 font-medium">{shares.access_count ?? 0}</span>
                  </p>
                  <p>
                    Created:{' '}
                    <span className="text-slate-800 font-medium">
                      {formatDate(shares.created_at)}
                    </span>
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => handlecopy(shares.token)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-orange-600 hover:text-orange-700 transition"
                >
                  {copied === shares.token ? (
                    <>
                      <CheckIcon className="size-3.5 text-emerald-600" />
                      <span className="text-emerald-600 font-semibold">Copied</span>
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
                  href={`/s/${shares.token}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLinkIcon className="size-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          isOpen={!!deleting}
          onClose={() => setdeleting(null)}
          onConfirm={handledelete}
          title={`Delete share link for "${deleting.resource?.name || 'this item'}"?`}
          message="Anyone who currently has this link will no longer be able to access the shared file or folder"
          confirmText="Delete Link"
          isLoading={isdeleted}
        />
      )}
    </div>
  )
}

export default SharedFile